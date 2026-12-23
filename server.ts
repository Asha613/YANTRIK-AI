import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL = 'gemini-helium';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Audio transcription (gemini-3.5-transcribe) requires v1beta.
function getAudioGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string; code: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      code: 'API_KEY_ERROR',
      message: 'The Gemini API key is invalid or unauthorized. Please check Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message: 'Gemini API quota reached. Please wait briefly or check your API plan in Settings > Secrets.',
    };
  }
  return {
    status: 502,
    code: 'GEMINI_ERROR',
    message: `Gemini request failed: ${raw.slice(0, 220)}`,
  };
}

function stripDataUrlPrefix(input: string): { mimeType: string; data: string } {
  const match = input.match(/^data:([^;]+);base64,(.+)$/);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: 'image/jpeg', data: input };
}

async function extractDocumentContent(
  fileName: string,
  mimeType: string,
  base64Data: string
): Promise<{ mode: 'pdf' | 'image' | 'text'; text?: string; mimeType: string; data: string }> {
  const clean = stripDataUrlPrefix(base64Data);
  const resolvedMime = mimeType || clean.mimeType || 'application/octet-stream';
  const ext = fileName.split('.').pop()?.toLowerCase() || '';

  if (resolvedMime === 'application/pdf' || ext === 'pdf') {
    return { mode: 'pdf', mimeType: 'application/pdf', data: clean.data };
  }
  if (resolvedMime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
    return { mode: 'image', mimeType: resolvedMime.startsWith('image/') ? resolvedMime : `image/${ext === 'jpg' ? 'jpeg' : ext}`, data: clean.data };
  }

  const buffer = Buffer.from(clean.data, 'base64');

  if (ext === 'docx' || resolvedMime.includes('wordprocessingml')) {
    const result = await mammoth.extractRawText({ buffer });
    return { mode: 'text', text: result.value.slice(0, 30000), mimeType: resolvedMime, data: '' };
  }
  if (['xlsx', 'xls', 'csv'].includes(ext) || resolvedMime.includes('spreadsheet') || resolvedMime.includes('csv')) {
    const wb = XLSX.read(buffer, { type: 'buffer' });
    const parts: string[] = [];
    for (const sheetName of wb.SheetNames.slice(0, 4)) {
      const sheet = wb.Sheets[sheetName];
      const csv = XLSX.utils.sheet_to_csv(sheet);
      parts.push(`--- Sheet: ${sheetName} ---\n${csv.slice(0, 8000)}`);
    }
    return { mode: 'text', text: parts.join('\n\n').slice(0, 30000), mimeType: resolvedMime, data: '' };
  }
  return { mode: 'text', text: buffer.toString('utf-8').slice(0, 30000), mimeType: 'text/plain', data: '' };
}

// Lightweight in-memory response cache (max 30 entries) for identical re-scans
const SCAN_CACHE_MAX = 30;
const scanCache = new Map<string, Record<string, unknown>>();

function getCachedScan(key: string): Record<string, unknown> | null {
  if (!key) return null;
  const hit = scanCache.get(key);
  if (!hit) return null;
  // Refresh LRU ordering
  scanCache.delete(key);
  scanCache.set(key, hit);
  return hit;
}

function setCachedScan(key: string, value: Record<string, unknown>) {
  if (!key) return;
  if (scanCache.has(key)) scanCache.delete(key);
  scanCache.set(key, value);
  if (scanCache.size > SCAN_CACHE_MAX) {
    const oldest = scanCache.keys().next().value;
    if (oldest) scanCache.delete(oldest);
  }
}

const OptionalRegionSchema = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      label: { type: 'string' },
      box2d: {
        type: 'array',
        items: { type: 'number' },
        minItems: 4,
        maxItems: 4,
      },
    },
    required: ['label', 'box2d'],
  },
};

const SafetyRequestSchema = z.object({
  imageData: z.string().min(20).max(16_000_000),
  imageName: z.string().max(180).optional(),
  imageHash: z.string().max(80).optional(),
  projectContext: z.string().max(1200).optional(),
});

const CrackRequestSchema = z.object({
  imageData: z.string().min(20).max(16_000_000),
  imageName: z.string().max(180).optional(),
  imageHash: z.string().max(80).optional(),
  elementType: z.string().max(80).optional(),
  notes: z.string().max(800).optional(),
});

const DamageRequestSchema = z.object({
  imageData: z.string().min(20).max(16_000_000),
  imageName: z.string().max(180).optional(),
  imageHash: z.string().max(80).optional(),
  elementType: z.string().max(80).optional(),
  notes: z.string().max(800).optional(),
});

const CopilotRequestSchema = z.object({
  message: z.string().min(1).max(4000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(4000),
      })
    )
    .max(20)
    .optional(),
  projectContext: z.string().max(4000).optional(),
  attachment: z
    .object({
      name: z.string().max(180),
      mimeType: z.string().max(120),
      data: z.string().max(16_000_000),
    })
    .optional(),
});

const ScheduleSuggestSchema = z.object({
  projectSummary: z.string().min(1).max(4000),
});

const SiteSummarySchema = z.object({
  date: z.string().max(30),
  completedWork: z.string().max(2000),
  pendingWork: z.string().max(1500).optional(),
  workforce: z.number().min(0).max(100000),
  equipment: z.string().max(800).optional(),
  deliveries: z.string().max(800).optional(),
  observations: z.string().max(1200).optional(),
  delays: z.string().max(800).optional(),
});

const DocumentAnalyzeSchema = z.object({
  fileName: z.string().min(1).max(180),
  mimeType: z.string().max(120).optional(),
  fileData: z.string().min(4).max(18_000_000),
  question: z.string().max(1000).optional(),
});

const DashboardSummarySchema = z.object({
  portfolioSummary: z.string().min(1).max(4500),
});

const TranscribeRequestSchema = z.object({
  audioData: z.string().min(20).max(16_000_000),
  mimeType: z.string().max(120).optional(),
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  app.get('/api/health', (_req, res) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      geminiConfigured: Boolean(ai),
      model: MODEL,
    });
  });

  app.post('/api/ai/safety-inspect', async (req, res) => {
    const parsed = SafetyRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid image payload provided.' });
      return;
    }
    const cacheKey = parsed.data.imageHash
      ? `safety:${parsed.data.imageHash}:${(parsed.data.projectContext || '').trim().toLowerCase()}`
      : '';
    const cached = getCachedScan(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini AI is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live safety analysis.',
      });
      return;
    }
    try {
      const { mimeType, data } = stripDataUrlPrefix(parsed.data.imageData);
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a construction site safety visual reviewer. Inspect ONLY what is clearly visible in the photo. Check for missing helmets, reflective vests, gloves, safety footwear (when feet are visible), fall protection, work-at-height risks, open edges, unsafe scaffolding, electrical hazards, cluttered debris, unsafe material storage, and equipment proximity. NEVER declare a site completely safe just because no hazard is visible. NEVER invent hidden hazards or numeric confidence scores. For each visible hazard provide concise 8-point guidance. Optional regions: include normalized box2d [ymin, xmin, ymax, xmax] on 0-1000 scale ONLY if clearly localizable; otherwise return [].',
        input: [
          { type: 'image', mime_type: mimeType, data },
          {
            type: 'text',
            text: `Fast safety scan of "${parsed.data.imageName || 'site photo'}". ${
              parsed.data.projectContext ? `Context: ${parsed.data.projectContext}. ` : ''
            }Return concise valid JSON with summary, overallSeverity, visibilityNote (what cannot be confirmed), findings (with location, severity, whyItMatters, precaution, requiredPPE, immediateAction, followUpInspection), and optional regions.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              overallSeverity: { type: 'string', enum: ['Low', 'Medium', 'High', 'Critical'] },
              visibilityNote: { type: 'string' },
              findings: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    category: { type: 'string' },
                    location: { type: 'string' },
                    description: { type: 'string' },
                    severity: { type: 'string', enum: ['Low', 'Medium', 'High', 'Critical'] },
                    whyItMatters: { type: 'string' },
                    correctiveAction: { type: 'string' },
                    requiredPPE: { type: 'string' },
                    immediateAction: { type: 'string' },
                    followUpInspection: { type: 'string' },
                  },
                  required: ['name', 'category', 'location', 'description', 'severity', 'whyItMatters', 'correctiveAction', 'requiredPPE', 'immediateAction', 'followUpInspection'],
                },
              },
              regions: OptionalRegionSchema,
            },
            required: ['summary', 'overallSeverity', 'visibilityNote', 'findings'],
          },
        },
      });
      const jsonText = interaction.output_text?.trim();
      if (!jsonText) {
        throw new Error('Empty response from Gemini.');
      }
      const dataOut = { ...JSON.parse(jsonText), sourceMode: 'gemini' };
      setCachedScan(cacheKey, dataOut);
      res.json({ ...dataOut, cached: false });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  app.post('/api/ai/crack-inspect', async (req, res) => {
    const parsed = CrackRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid crack inspection payload.' });
      return;
    }
    const cacheKey = parsed.data.imageHash
      ? `crack:${parsed.data.imageHash}:${(parsed.data.elementType || '').toLowerCase()}:${(parsed.data.notes || '').trim().toLowerCase()}`
      : '';
    const cached = getCachedScan(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini AI is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live crack analysis.',
      });
      return;
    }
    try {
      const { mimeType, data } = stripDataUrlPrefix(parsed.data.imageData);
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a civil engineering visual screening assistant analyzing concrete/masonry photographs for CRACKS ONLY. Report whether visible cracks appear, approximate location in the frame, pattern (hairline, vertical, horizontal, diagonal, stair-step, map/crazing, none clearly visible), preliminary visual severity, possible causes, next steps, limitations, a clear qualified structural engineer inspection recommendation, and a separate list of general repair approaches (clearly marked non-prescriptive). NEVER invent crack width in mm, crack depth, or load capacity. Optional regions: include normalized box2d [ymin, xmin, ymax, xmax] (0-1000) ONLY for clearly visible cracks; otherwise [].',
        input: [
          { type: 'image', mime_type: mimeType, data },
          {
            type: 'text',
            text: `Fast structural crack scan of "${parsed.data.imageName || 'surface photo'}". Element: ${
              parsed.data.elementType || 'Concrete / masonry surface'
            }. Notes: ${parsed.data.notes || 'None'}. Return concise valid JSON.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              crackDetected: { type: 'boolean' },
              approximateLocation: { type: 'string' },
              crackPattern: { type: 'string' },
              visualSeverity: { type: 'string', enum: ['Low', 'Medium', 'High', 'Critical'] },
              summary: { type: 'string' },
              observations: { type: 'array', items: { type: 'string' } },
              contributingFactors: { type: 'array', items: { type: 'string' } },
              nextSteps: { type: 'array', items: { type: 'string' } },
              repairApproaches: { type: 'array', items: { type: 'string' } },
              limitations: { type: 'string' },
              engineerDisclaimer: { type: 'string' },
              regions: OptionalRegionSchema,
            },
            required: ['crackDetected', 'approximateLocation', 'crackPattern', 'visualSeverity', 'summary', 'observations', 'contributingFactors', 'nextSteps', 'repairApproaches', 'limitations', 'engineerDisclaimer'],
          },
        },
      });
      const jsonText = interaction.output_text?.trim();
      if (!jsonText) {
        throw new Error('Empty response from Gemini.');
      }
      const dataOut = { ...JSON.parse(jsonText), sourceMode: 'gemini' };
      setCachedScan(cacheKey, dataOut);
      res.json({ ...dataOut, cached: false });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  app.post('/api/ai/damage-inspect', async (req, res) => {
    const parsed = DamageRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid structural damage payload.' });
      return;
    }
    const cacheKey = parsed.data.imageHash
      ? `damage:${parsed.data.imageHash}:${(parsed.data.elementType || '').toLowerCase()}:${(parsed.data.notes || '').trim().toLowerCase()}`
      : '';
    const cached = getCachedScan(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini AI is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live structural damage analysis.',
      });
      return;
    }
    try {
      const { mimeType, data } = stripDataUrlPrefix(parsed.data.imageData);
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a civil engineering visual defect reviewer inspecting photographs for NON-CRACK STRUCTURAL DAMAGE & DEFECTS: spalling, exposed reinforcement/rebar corrosion, honeycombing, water leakage/dampness/efflorescence, surface deterioration, visible deformation/bowing, damaged components, and visible workmanship indicators. Inspect ONLY what is clearly visible. NEVER invent depth, strength loss %, mm measurements, or claim a structure is safe. Always note visibility limits and recommend licensed structural engineer assessment for severe or progressive defects. Optional regions: include normalized box2d [ymin, xmin, ymax, xmax] (0-1000) ONLY for clearly visible defects; otherwise [].',
        input: [
          { type: 'image', mime_type: mimeType, data },
          {
            type: 'text',
            text: `Fast structural damage & defect scan of "${parsed.data.imageName || 'defect photo'}". Element: ${
              parsed.data.elementType || 'Building component'
            }. Notes: ${parsed.data.notes || 'None'}. Return concise valid JSON.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              overallSeverity: { type: 'string', enum: ['Low', 'Medium', 'High', 'Critical'] },
              defects: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    type: { type: 'string' },
                    location: { type: 'string' },
                    severity: { type: 'string', enum: ['Low', 'Medium', 'High', 'Critical'] },
                    description: { type: 'string' },
                    possibleCauses: { type: 'string' },
                    recommendedActions: { type: 'string' },
                  },
                  required: ['type', 'location', 'severity', 'description', 'possibleCauses', 'recommendedActions'],
                },
              },
              workmanshipNotes: { type: 'string' },
              limitations: { type: 'string' },
              engineerRecommendation: { type: 'string' },
              regions: OptionalRegionSchema,
            },
            required: ['summary', 'overallSeverity', 'defects', 'workmanshipNotes', 'limitations', 'engineerRecommendation'],
          },
        },
      });
      const jsonText = interaction.output_text?.trim();
      if (!jsonText) {
        throw new Error('Empty response from Gemini.');
      }
      const dataOut = { ...JSON.parse(jsonText), sourceMode: 'gemini' };
      setCachedScan(cacheKey, dataOut);
      res.json({ ...dataOut, cached: false });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  app.post('/api/ai/copilot', async (req, res) => {
    const parsed = CopilotRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid chat message.' });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini AI is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to chat live with YANTRIK AI Copilot.',
      });
      return;
    }
    try {
      const contentBlocks: Array<Record<string, string>> = [];
      if (parsed.data.attachment) {
        const extracted = await extractDocumentContent(
          parsed.data.attachment.name,
          parsed.data.attachment.mimeType,
          parsed.data.attachment.data
        );
        if (extracted.mode === 'pdf') {
          contentBlocks.push({ type: 'document', mime_type: 'application/pdf', data: extracted.data });
        } else if (extracted.mode === 'image') {
          contentBlocks.push({ type: 'image', mime_type: extracted.mimeType, data: extracted.data });
        } else if (extracted.text) {
          contentBlocks.push({
            type: 'text',
            text: `Attached file "${parsed.data.attachment.name}" contents:\n${extracted.text}`,
          });
        }
      }

      const historyText = (parsed.data.history || [])
        .slice(-8)
        .map((m) => `${m.role === 'user' ? 'User' : 'YANTRIK AI Copilot'}: ${m.text}`)
        .join('\n\n');

      const promptParts = [
        parsed.data.projectContext ? `Current Workspace Project Data:\n${parsed.data.projectContext}` : '',
        historyText ? `Recent Conversation:\n${historyText}` : '',
        `User Question: ${parsed.data.message}`,
      ].filter(Boolean);

      contentBlocks.push({ type: 'text', text: promptParts.join('\n\n') });

      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are YANTRIK AI Copilot, a helpful construction management and civil engineering assistant designed for beginners, contractors, site engineers, and project managers. Use simple, clear English and well-structured markdown (short headings, bullet points, or compact tables when estimating). Default currency is INR (₹). When workspace project data is provided, reference the exact numbers truthfully and clearly note if any figures are marked DEMO DATA. Never invent unseen image detections, fake document contents, or claim photo analysis proves structural safety.',
        input: contentBlocks as never,
      });

      res.json({
        reply: interaction.output_text?.trim() || 'I did not receive a readable answer. Please try rephrasing your question.',
        sourceMode: 'gemini',
      });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  app.post('/api/ai/schedule-suggest', async (req, res) => {
    const parsed = ScheduleSuggestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid schedule data.' });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini AI is not configured on the server.',
      });
      return;
    }
    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a construction scheduling specialist. Review the provided project tasks, dates, dependencies, and status. Give concise, practical scheduling advice in plain English with concrete sequencing recommendations and delay recovery options.',
        input: `Analyze this construction schedule and suggest improvements:\n\n${parsed.data.projectSummary}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              overview: { type: 'string' },
              suggestions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    priority: { type: 'string', enum: ['Low', 'Medium', 'High'] },
                    detail: { type: 'string' },
                  },
                  required: ['title', 'priority', 'detail'],
                },
              },
            },
            required: ['overview', 'suggestions'],
          },
        },
      });
      const jsonText = interaction.output_text?.trim();
      if (!jsonText) throw new Error('Empty response from Gemini.');
      res.json({ ...JSON.parse(jsonText), sourceMode: 'gemini' });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  app.post('/api/ai/site-summary', async (req, res) => {
    const parsed = SiteSummarySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid site log entry.' });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini AI is not configured on the server.',
      });
      return;
    }
    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You summarize daily construction site diaries into crisp, executive-ready 3-to-5 sentence progress briefs highlighting completed work, workforce, material arrivals, blockers/delays, and tomorrow’s priority. Do not invent facts not present in the log.',
        input: JSON.stringify(parsed.data, null, 2),
      });
      res.json({ summary: interaction.output_text?.trim() || '', sourceMode: 'gemini' });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  app.post('/api/ai/document-analyze', async (req, res) => {
    const parsed = DocumentAnalyzeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid document payload.' });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini AI is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to analyze uploaded documents.',
      });
      return;
    }
    try {
      const extracted = await extractDocumentContent(
        parsed.data.fileName,
        parsed.data.mimeType || '',
        parsed.data.fileData
      );
      const contentBlocks: Array<Record<string, string>> = [];
      if (extracted.mode === 'pdf') {
        contentBlocks.push({ type: 'document', mime_type: 'application/pdf', data: extracted.data });
      } else if (extracted.mode === 'image') {
        contentBlocks.push({ type: 'image', mime_type: extracted.mimeType, data: extracted.data });
      } else {
        contentBlocks.push({
          type: 'text',
          text: `Document "${parsed.data.fileName}" extracted content:\n${extracted.text || '(No readable text extracted)'}`,
        });
      }
      contentBlocks.push({
        type: 'text',
        text: `Summarize this construction document truthfully in plain English. Extract key structured facts (such as project name, dates, amounts, quantities, specifications, contractors, or action items) strictly from the document—NEVER invent facts not present.${
          parsed.data.question ? ` Also answer the user's question: ${parsed.data.question}` : ''
        }`,
      });

      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a construction document analyst. Extract and summarize ONLY facts explicitly present in the provided file. If a detail is absent or illegible, say so clearly. Never invent figures, dates, or clauses.',
        input: contentBlocks as never,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              documentCategory: { type: 'string' },
              answer: { type: 'string' },
              extractedFields: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    value: { type: 'string' },
                  },
                  required: ['label', 'value'],
                },
              },
            },
            required: ['summary', 'documentCategory', 'extractedFields'],
          },
        },
      });
      const jsonText = interaction.output_text?.trim();
      if (!jsonText) throw new Error('Empty response from Gemini.');
      res.json({ ...JSON.parse(jsonText), sourceMode: 'gemini' });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  app.post('/api/ai/dashboard-summary', async (req, res) => {
    const parsed = DashboardSummarySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid portfolio summary.' });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini AI is not configured on the server.',
      });
      return;
    }
    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You write concise, plain-English executive summaries for construction project managers. Highlight progress, budget health, overdue tasks, safety/crack follow-ups, and one recommended action. Use exact figures provided.',
        input: `Write a crisp 4-sentence executive brief for this construction portfolio:\n${parsed.data.portfolioSummary}`,
      });
      res.json({ summary: interaction.output_text?.trim() || '', sourceMode: 'gemini' });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  app.post('/api/ai/transcribe', async (req, res) => {
    const parsed = TranscribeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid audio payload provided.' });
      return;
    }
    const audioAi = getAudioGeminiClient();
    if (!audioAi) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Voice transcription fallback requires GEMINI_API_KEY configured on the server.',
      });
      return;
    }
    try {
      const cleaned = stripDataUrlPrefix(parsed.data.audioData);
      const rawMime = (parsed.data.mimeType || cleaned.mimeType || 'audio/webm').split(';')[0].trim();
      const allowedMime = rawMime.startsWith('audio/') ? rawMime : 'audio/webm';
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: cleaned.data,
            mime_type: allowedMime,
          },
          {
            type: 'text',
            text: 'Transcribe this speech accurately into plain text. Return only the spoken words without commentary.',
          },
        ],
        store: false,
      });
      res.json({ text: interaction.output_text?.trim() || '', sourceMode: 'gemini-transcribe' });
    } catch (err) {
      const f = formatGeminiError(err);
      res.status(f.status).json({ code: f.code, error: f.message });
    }
  });

  // Mount Vite in dev or serve static dist in production
  const isProd = process.env.NODE_ENV === 'production' || fs.existsSync(path.join(__dirname, 'dist', 'index.html')) && process.env.VITE_DEV !== 'true' && process.argv[1]?.includes('server.ts') && process.env.npm_lifecycle_event !== 'dev';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YANTRIK AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start YANTRIK AI server:', err);
  process.exit(1);
});
