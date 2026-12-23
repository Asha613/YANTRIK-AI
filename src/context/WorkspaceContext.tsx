import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, testFirestoreConnection } from '../lib/firebase';
import { OperationType, handleFirestoreError } from '../lib/firestoreError';
import {
  DEMO_OWNER,
  INITIAL_DEMO_CRACKS,
  INITIAL_DEMO_DOCUMENTS,
  INITIAL_DEMO_ESTIMATES,
  INITIAL_DEMO_NOTIFICATIONS,
  INITIAL_DEMO_PROJECTS,
  INITIAL_DEMO_REPORTS,
  INITIAL_DEMO_SAFETY,
  INITIAL_DEMO_SITE_LOGS,
  INITIAL_DEMO_TASKS,
} from '../data/demoData';
import {
  CopilotMessageRecord,
  CrackInspectionRecord,
  DocumentRecord,
  EstimateRecord,
  NotificationRecord,
  ProjectRecord,
  ReportRecord,
  SafetyInspectionRecord,
  SiteLogRecord,
  TaskRecord,
} from '../types/yantrik';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  variant: 'info' | 'success' | 'warning' | 'error';
}

interface LocalSnapshot {
  projects: ProjectRecord[];
  tasks: TaskRecord[];
  safetyInspections: SafetyInspectionRecord[];
  crackInspections: CrackInspectionRecord[];
  estimates: EstimateRecord[];
  siteLogs: SiteLogRecord[];
  documents: DocumentRecord[];
  reports: ReportRecord[];
  copilotMessages: CopilotMessageRecord[];
  notifications: NotificationRecord[];
}

const LOCAL_KEY = 'yantrik_ai_demo_workspace_v1';

function loadLocalSnapshot(): LocalSnapshot {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
      if (Array.isArray(parsed.projects)) {
        return {
          projects: parsed.projects,
          tasks: parsed.tasks || INITIAL_DEMO_TASKS,
          safetyInspections: parsed.safetyInspections || INITIAL_DEMO_SAFETY,
          crackInspections: parsed.crackInspections || INITIAL_DEMO_CRACKS,
          estimates: parsed.estimates || INITIAL_DEMO_ESTIMATES,
          siteLogs: parsed.siteLogs || INITIAL_DEMO_SITE_LOGS,
          documents: parsed.documents || INITIAL_DEMO_DOCUMENTS,
          reports: parsed.reports || INITIAL_DEMO_REPORTS,
          copilotMessages: parsed.copilotMessages || [],
          notifications: parsed.notifications || INITIAL_DEMO_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    projects: INITIAL_DEMO_PROJECTS,
    tasks: INITIAL_DEMO_TASKS,
    safetyInspections: INITIAL_DEMO_SAFETY,
    crackInspections: INITIAL_DEMO_CRACKS,
    estimates: INITIAL_DEMO_ESTIMATES,
    siteLogs: INITIAL_DEMO_SITE_LOGS,
    documents: INITIAL_DEMO_DOCUMENTS,
    reports: INITIAL_DEMO_REPORTS,
    copilotMessages: [],
    notifications: INITIAL_DEMO_NOTIFICATIONS,
  };
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}-${Date.now()}-${rand}`;
}

function safeTimestampString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function clampStr(v: string | undefined, max: number): string {
  return (v || '').trim().slice(0, max);
}

interface WorkspaceContextValue {
  user: User | null;
  authReady: boolean;
  isCloudMode: boolean;
  loadingData: boolean;
  geminiConfigured: boolean | null;
  projects: ProjectRecord[];
  tasks: TaskRecord[];
  safetyInspections: SafetyInspectionRecord[];
  crackInspections: CrackInspectionRecord[];
  estimates: EstimateRecord[];
  siteLogs: SiteLogRecord[];
  documents: DocumentRecord[];
  reports: ReportRecord[];
  copilotMessages: CopilotMessageRecord[];
  notifications: NotificationRecord[];
  toasts: ToastItem[];
  pushToast: (title: string, message: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  loadSampleDataToCloud: () => Promise<void>;
  addProject: (data: Omit<ProjectRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateProject: (id: string, patch: Partial<ProjectRecord>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addTask: (data: Omit<TaskRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTask: (id: string, patch: Partial<TaskRecord>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  addSafetyInspection: (data: Omit<SafetyInspectionRecord, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  updateSafetyInspectionFindings: (id: string, findings: SafetyInspectionRecord['findings'], summary: string) => Promise<void>;
  addCrackInspection: (data: Omit<CrackInspectionRecord, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  addEstimate: (data: Omit<EstimateRecord, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  addSiteLog: (data: Omit<SiteLogRecord, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  addDocumentRecord: (data: Omit<DocumentRecord, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  addReportRecord: (data: Omit<ReportRecord, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  addCopilotMessage: (data: Omit<CopilotMessageRecord, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  resetDemoData: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const initial = loadLocalSnapshot();
  const [projects, setProjects] = useState<ProjectRecord[]>(initial.projects);
  const [tasks, setTasks] = useState<TaskRecord[]>(initial.tasks);
  const [safetyInspections, setSafetyInspections] = useState<SafetyInspectionRecord[]>(initial.safetyInspections);
  const [crackInspections, setCrackInspections] = useState<CrackInspectionRecord[]>(initial.crackInspections);
  const [estimates, setEstimates] = useState<EstimateRecord[]>(initial.estimates);
  const [siteLogs, setSiteLogs] = useState<SiteLogRecord[]>(initial.siteLogs);
  const [documents, setDocuments] = useState<DocumentRecord[]>(initial.documents);
  const [reports, setReports] = useState<ReportRecord[]>(initial.reports);
  const [copilotMessages, setCopilotMessages] = useState<CopilotMessageRecord[]>(initial.copilotMessages);
  const [notifications, setNotifications] = useState<NotificationRecord[]>(initial.notifications);

  const isCloudMode = Boolean(user);

  const pushToast = useCallback((title: string, message: string, variant: ToastItem['variant'] = 'info') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, title, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setGeminiConfigured(Boolean(d.geminiConfigured)))
      .catch(() => setGeminiConfigured(false));

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Persist local demo state when not signed in
  useEffect(() => {
    if (!authReady || isCloudMode) return;
    try {
      const snapshot: LocalSnapshot = {
        projects,
        tasks,
        safetyInspections,
        crackInspections,
        estimates,
        siteLogs,
        documents,
        reports,
        copilotMessages,
        notifications,
      };
      localStorage.setItem(LOCAL_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore quota errors on localStorage
    }
  }, [
    authReady,
    isCloudMode,
    projects,
    tasks,
    safetyInspections,
    crackInspections,
    estimates,
    siteLogs,
    documents,
    reports,
    copilotMessages,
    notifications,
  ]);

  const loadCloudData = useCallback(async (uid: string) => {
    setLoadingData(true);
    try {
      const fetchCol = async <T extends { id: string; createdAt?: string; updatedAt?: string }>(colName: string): Promise<T[]> => {
        try {
          const q = query(collection(db, colName), where('ownerId', '==', uid), limit(50));
          const snap = await getDocs(q);
          return snap.docs.map((d) => {
            const raw = d.data() as Record<string, unknown>;
            return {
              ...raw,
              id: d.id,
              createdAt: safeTimestampString(raw.createdAt),
              updatedAt: raw.updatedAt ? safeTimestampString(raw.updatedAt) : undefined,
            } as T;
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, colName);
        }
      };

      const [
        cloudProjects,
        cloudTasks,
        cloudSafety,
        cloudCracks,
        cloudEstimates,
        cloudLogs,
        cloudDocs,
        cloudReports,
        cloudMessages,
        cloudNotifs,
      ] = await Promise.all([
        fetchCol<ProjectRecord>('projects'),
        fetchCol<TaskRecord>('tasks'),
        fetchCol<SafetyInspectionRecord>('safetyInspections'),
        fetchCol<CrackInspectionRecord>('crackInspections'),
        fetchCol<EstimateRecord>('estimates'),
        fetchCol<SiteLogRecord>('siteLogs'),
        fetchCol<DocumentRecord>('documents'),
        fetchCol<ReportRecord>('reports'),
        fetchCol<CopilotMessageRecord>('copilotMessages'),
        fetchCol<NotificationRecord>('notifications'),
      ]);

      setProjects(cloudProjects);
      setTasks(cloudTasks);
      setSafetyInspections(cloudSafety);
      setCrackInspections(cloudCracks);
      setEstimates(cloudEstimates);
      setSiteLogs(cloudLogs);
      setDocuments(cloudDocs);
      setReports(cloudReports);
      setCopilotMessages(
        cloudMessages.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''))
      );
      setNotifications(cloudNotifs);
    } catch {
      pushToast('Cloud Load Issue', 'Could not load all cloud records. Check permissions or connection.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [pushToast]);

  useEffect(() => {
    if (!authReady) return;
    if (user) {
      loadCloudData(user.uid);
    } else {
      const snap = loadLocalSnapshot();
      setProjects(snap.projects);
      setTasks(snap.tasks);
      setSafetyInspections(snap.safetyInspections);
      setCrackInspections(snap.crackInspections);
      setEstimates(snap.estimates);
      setSiteLogs(snap.siteLogs);
      setDocuments(snap.documents);
      setReports(snap.reports);
      setCopilotMessages(snap.copilotMessages);
      setNotifications(snap.notifications);
    }
  }, [authReady, user, loadCloudData]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast('Signed In', 'Your workspace is now synced to Firebase Firestore.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or failed.';
      pushToast('Sign-In Failed', msg, 'error');
    }
  }, [pushToast]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      pushToast('Signed Out', 'Switched back to local demo workspace.', 'info');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not sign out.';
      pushToast('Sign-Out Error', msg, 'error');
    }
  }, [pushToast]);

  const loadSampleDataToCloud = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const batch = writeBatch(db);
      const proj1Id = 'sample-kaveri-tower';
      const proj2Id = 'sample-deccan-homes';

      batch.set(doc(db, 'projects', proj1Id), {
        name: 'Kaveri Business Tower (Sample)',
        location: 'Hyderabad, Telangana',
        client: 'Kaveri Urban Infra',
        projectType: 'Commercial',
        status: 'Active',
        progress: 64,
        estimatedCost: 48500000,
        actualCost: 31800000,
        builtUpArea: 24000,
        floors: 6,
        startDate: '2026-02-10',
        endDate: '2027-04-30',
        description: 'Sample six-floor commercial project loaded into your cloud workspace.',
        isDemo: true,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'projects', proj2Id), {
        name: 'Deccan Courtyard Residences (Sample)',
        location: 'Bengaluru, Karnataka',
        client: 'Sahyadri Estates',
        projectType: 'Residential',
        status: 'Active',
        progress: 42,
        estimatedCost: 16200000,
        actualCost: 7950000,
        builtUpArea: 8600,
        floors: 4,
        startDate: '2026-05-01',
        endDate: '2027-03-15',
        description: 'Sample residential apartment project for quick demonstration.',
        isDemo: true,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      const taskBatch = writeBatch(db);
      taskBatch.set(doc(db, 'tasks', 'sample-task-1'), {
        projectId: proj1Id,
        title: 'Floors 5–6 Formwork & Rebar Fixing',
        phase: 'Superstructure',
        startDate: '2026-10-01',
        endDate: '2026-12-18',
        assignee: 'A. Kulkarni',
        progress: 72,
        priority: 'Critical',
        status: 'Delayed',
        dependency: 'Floors 1–4 RCC Columns',
        milestone: false,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      taskBatch.set(doc(db, 'tasks', 'sample-task-2'), {
        projectId: proj2Id,
        title: 'Second Floor Roof Slab Casting',
        phase: 'Superstructure',
        startDate: '2026-12-01',
        endDate: '2026-12-28',
        assignee: 'M. Reddy',
        progress: 55,
        priority: 'High',
        status: 'In Progress',
        dependency: 'Second Floor Columns',
        milestone: true,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      taskBatch.set(doc(db, 'siteLogs', 'sample-log-1'), {
        projectId: proj1Id,
        date: '2026-12-21',
        completedWork: 'Completed rebar tying for Level 5 north bay slab.',
        pendingWork: 'Electrical conduit laying in east zone.',
        workforce: 46,
        equipment: '1 Tower Crane, 1 Concrete Boom Pump',
        deliveries: '320 bags PPC Cement',
        observations: 'Good curing temperature.',
        delays: '2-hour transit mixer gate delay.',
        aiSummary: 'Sample diary log synced to Firestore.',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
      });
      await taskBatch.commit();

      await loadCloudData(user.uid);
      pushToast('Sample Data Saved', 'Sample projects, tasks, and a site log were saved to your cloud account.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'projects');
    } finally {
      setLoadingData(false);
    }
  }, [user, loadCloudData, pushToast]);

  const addProject = useCallback(async (data: Omit<ProjectRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    const id = makeId('proj');
    const now = new Date().toISOString();
    const record: ProjectRecord = {
      ...data,
      id,
      name: clampStr(data.name, 140),
      location: clampStr(data.location, 140),
      client: clampStr(data.client, 120),
      description: clampStr(data.description, 1200),
      progress: Math.min(100, Math.max(0, Number(data.progress) || 0)),
      estimatedCost: Math.max(0, Number(data.estimatedCost) || 0),
      actualCost: Math.max(0, Number(data.actualCost) || 0),
      builtUpArea: Math.max(0, Number(data.builtUpArea) || 0),
      floors: Math.max(0, Math.min(200, Number(data.floors) || 1)),
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: now,
      updatedAt: now,
    };

    if (user) {
      try {
        await setDoc(doc(db, 'projects', id), {
          name: record.name,
          location: record.location,
          client: record.client || '',
          projectType: record.projectType,
          status: record.status,
          progress: record.progress,
          estimatedCost: record.estimatedCost,
          actualCost: record.actualCost,
          builtUpArea: record.builtUpArea,
          floors: record.floors,
          startDate: clampStr(record.startDate, 20),
          endDate: clampStr(record.endDate, 20),
          description: record.description || '',
          isDemo: Boolean(record.isDemo),
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `projects/${id}`);
      }
    }
    setProjects((prev) => [record, ...prev]);
    pushToast('Project Saved', `${record.name} is ready in your workspace.`, 'success');
    return id;
  }, [user, pushToast]);

  const updateProject = useCallback(async (id: string, patch: Partial<ProjectRecord>) => {
    const existing = projects.find((p) => p.id === id);
    if (!existing) return;
    if (existing.status === 'Completed' && user) {
      pushToast('Locked Project', 'Completed projects are locked in cloud storage to preserve final records.', 'warning');
      return;
    }
    const updated: ProjectRecord = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };

    if (user) {
      try {
        await updateDoc(doc(db, 'projects', id), {
          name: clampStr(updated.name, 140),
          location: clampStr(updated.location, 140),
          client: clampStr(updated.client, 120),
          projectType: updated.projectType,
          status: updated.status,
          progress: Math.min(100, Math.max(0, Number(updated.progress) || 0)),
          estimatedCost: Math.max(0, Number(updated.estimatedCost) || 0),
          actualCost: Math.max(0, Number(updated.actualCost) || 0),
          builtUpArea: Math.max(0, Number(updated.builtUpArea) || 0),
          floors: Math.max(0, Math.min(200, Number(updated.floors) || 1)),
          startDate: clampStr(updated.startDate, 20),
          endDate: clampStr(updated.endDate, 20),
          description: clampStr(updated.description, 1200),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `projects/${id}`);
      }
    }
    setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    pushToast('Project Updated', `Saved changes to ${updated.name}.`, 'success');
  }, [projects, user, pushToast]);

  const deleteProject = useCallback(async (id: string) => {
    if (user) {
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
      }
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    pushToast('Project Deleted', 'The project record was removed.', 'info');
  }, [user, pushToast]);

  const addTask = useCallback(async (data: Omit<TaskRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => {
    const id = makeId('task');
    const now = new Date().toISOString();
    const record: TaskRecord = {
      ...data,
      id,
      title: clampStr(data.title, 140),
      phase: clampStr(data.phase, 80),
      assignee: clampStr(data.assignee, 80),
      dependency: clampStr(data.dependency, 140),
      progress: Math.min(100, Math.max(0, Number(data.progress) || 0)),
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: now,
      updatedAt: now,
    };
    if (user) {
      try {
        await setDoc(doc(db, 'tasks', id), {
          projectId: record.projectId || 'general',
          title: record.title,
          phase: record.phase,
          startDate: clampStr(record.startDate, 20),
          endDate: clampStr(record.endDate, 20),
          assignee: record.assignee,
          progress: record.progress,
          priority: record.priority,
          status: record.status,
          dependency: record.dependency || '',
          milestone: Boolean(record.milestone),
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `tasks/${id}`);
      }
    }
    setTasks((prev) => [record, ...prev]);
    pushToast('Task Added', `${record.title} added to schedule.`, 'success');
  }, [user, pushToast]);

  const updateTask = useCallback(async (id: string, patch: Partial<TaskRecord>) => {
    const existing = tasks.find((t) => t.id === id);
    if (!existing) return;
    const updated: TaskRecord = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    if (user) {
      try {
        await updateDoc(doc(db, 'tasks', id), {
          title: clampStr(updated.title, 140),
          phase: clampStr(updated.phase, 80),
          startDate: clampStr(updated.startDate, 20),
          endDate: clampStr(updated.endDate, 20),
          assignee: clampStr(updated.assignee, 80),
          progress: Math.min(100, Math.max(0, Number(updated.progress) || 0)),
          priority: updated.priority,
          status: updated.status,
          dependency: clampStr(updated.dependency, 140),
          milestone: Boolean(updated.milestone),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `tasks/${id}`);
      }
    }
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }, [tasks, user]);

  const deleteTask = useCallback(async (id: string) => {
    if (user) {
      try {
        await deleteDoc(doc(db, 'tasks', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `tasks/${id}`);
      }
    }
    setTasks((prev) => prev.filter((t) => t.id !== id));
    pushToast('Task Removed', 'Schedule item deleted.', 'info');
  }, [user, pushToast]);

  const addSafetyInspection = useCallback(async (data: Omit<SafetyInspectionRecord, 'id' | 'ownerId' | 'createdAt'>) => {
    const id = makeId('safe');
    const safeFindings = data.findings.slice(0, 25);
    const record: SafetyInspectionRecord = {
      ...data,
      id,
      title: clampStr(data.title, 140),
      imageName: clampStr(data.imageName, 180),
      imageRef: clampStr(data.imageRef, 300),
      summary: clampStr(data.summary, 1800),
      findings: safeFindings,
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: new Date().toISOString(),
    };
    if (user) {
      try {
        await setDoc(doc(db, 'safetyInspections', id), {
          projectId: record.projectId || 'general',
          title: record.title,
          imageName: record.imageName,
          imageRef: record.imageRef || '',
          summary: record.summary,
          overallSeverity: record.overallSeverity,
          sourceMode: record.sourceMode,
          findings: safeFindings,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `safetyInspections/${id}`);
      }
    }
    setSafetyInspections((prev) => [record, ...prev]);
    pushToast('Inspection Logged', `Safety review saved (${record.overallSeverity} severity).`, 'success');
  }, [user, pushToast]);

  const updateSafetyInspectionFindings = useCallback(
    async (id: string, findings: SafetyInspectionRecord['findings'], summary: string) => {
      const bounded = findings.slice(0, 25);
      if (user) {
        try {
          await updateDoc(doc(db, 'safetyInspections', id), {
            findings: bounded,
            summary: clampStr(summary, 1800),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `safetyInspections/${id}`);
        }
      }
      setSafetyInspections((prev) => prev.map((s) => (s.id === id ? { ...s, findings: bounded, summary } : s)));
    },
    [user]
  );

  const addCrackInspection = useCallback(async (data: Omit<CrackInspectionRecord, 'id' | 'ownerId' | 'createdAt'>) => {
    const id = makeId('crack');
    const record: CrackInspectionRecord = {
      ...data,
      id,
      title: clampStr(data.title, 140),
      elementType: clampStr(data.elementType, 60),
      imageName: clampStr(data.imageName, 180),
      imageRef: clampStr(data.imageRef, 300),
      crackPattern: clampStr(data.crackPattern, 100),
      summary: clampStr(data.summary, 1800),
      observations: data.observations.slice(0, 25),
      contributingFactors: data.contributingFactors.slice(0, 25),
      nextSteps: data.nextSteps.slice(0, 25),
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: new Date().toISOString(),
    };
    if (user) {
      try {
        await setDoc(doc(db, 'crackInspections', id), {
          projectId: record.projectId || 'general',
          title: record.title,
          elementType: record.elementType,
          imageName: record.imageName,
          imageRef: record.imageRef || '',
          crackPattern: record.crackPattern,
          visualSeverity: record.visualSeverity,
          summary: record.summary,
          observations: record.observations,
          contributingFactors: record.contributingFactors,
          nextSteps: record.nextSteps,
          sourceMode: record.sourceMode,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `crackInspections/${id}`);
      }
    }
    setCrackInspections((prev) => [record, ...prev]);
    pushToast('Crack Analysis Saved', 'Structural screening record saved to history.', 'success');
  }, [user, pushToast]);

  const addEstimate = useCallback(async (data: Omit<EstimateRecord, 'id' | 'ownerId' | 'createdAt'>) => {
    const id = makeId('est');
    const record: EstimateRecord = {
      ...data,
      id,
      name: clampStr(data.name, 140),
      boqItems: data.boqItems.slice(0, 30),
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: new Date().toISOString(),
    };
    if (user) {
      try {
        await setDoc(doc(db, 'estimates', id), {
          projectId: record.projectId || 'general',
          name: record.name,
          lengthFt: record.lengthFt,
          widthFt: record.widthFt,
          floors: record.floors,
          builtUpArea: record.builtUpArea,
          constructionType: clampStr(record.constructionType, 60),
          qualityLevel: record.qualityLevel,
          grandTotal: record.grandTotal,
          currency: clampStr(record.currency, 10),
          boqItems: record.boqItems,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `estimates/${id}`);
      }
    }
    setEstimates((prev) => [record, ...prev]);
    pushToast('BOQ Saved', `${record.name} saved to your estimates.`, 'success');
  }, [user, pushToast]);

  const addSiteLog = useCallback(async (data: Omit<SiteLogRecord, 'id' | 'ownerId' | 'createdAt'>) => {
    const id = makeId('log');
    const record: SiteLogRecord = {
      ...data,
      id,
      completedWork: clampStr(data.completedWork, 1200),
      pendingWork: clampStr(data.pendingWork, 1000),
      equipment: clampStr(data.equipment, 500),
      deliveries: clampStr(data.deliveries, 600),
      observations: clampStr(data.observations, 800),
      delays: clampStr(data.delays, 600),
      aiSummary: clampStr(data.aiSummary, 1600),
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: new Date().toISOString(),
    };
    if (user) {
      try {
        await setDoc(doc(db, 'siteLogs', id), {
          projectId: record.projectId || 'general',
          date: clampStr(record.date, 20),
          completedWork: record.completedWork,
          pendingWork: record.pendingWork,
          workforce: Math.max(0, Number(record.workforce) || 0),
          equipment: record.equipment || '',
          deliveries: record.deliveries || '',
          observations: record.observations || '',
          delays: record.delays || '',
          aiSummary: record.aiSummary || '',
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `siteLogs/${id}`);
      }
    }
    setSiteLogs((prev) => [record, ...prev]);
    pushToast('Site Diary Saved', `Daily log for ${record.date} recorded.`, 'success');
  }, [user, pushToast]);

  const addDocumentRecord = useCallback(async (data: Omit<DocumentRecord, 'id' | 'ownerId' | 'createdAt'>) => {
    const id = makeId('doc');
    const record: DocumentRecord = {
      ...data,
      id,
      fileName: clampStr(data.fileName, 180),
      fileType: clampStr(data.fileType, 80),
      summary: clampStr(data.summary, 2500),
      extractedFields: data.extractedFields.slice(0, 30),
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: new Date().toISOString(),
    };
    if (user) {
      try {
        await setDoc(doc(db, 'documents', id), {
          projectId: record.projectId || 'general',
          fileName: record.fileName,
          fileType: record.fileType,
          fileSize: Math.max(0, Number(record.fileSize) || 0),
          summary: record.summary,
          extractedFields: record.extractedFields,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `documents/${id}`);
      }
    }
    setDocuments((prev) => [record, ...prev]);
    pushToast('Document Analyzed', `${record.fileName} saved to Document Intelligence.`, 'success');
  }, [user, pushToast]);

  const addReportRecord = useCallback(async (data: Omit<ReportRecord, 'id' | 'ownerId' | 'createdAt'>) => {
    const id = makeId('rep');
    const record: ReportRecord = {
      ...data,
      id,
      title: clampStr(data.title, 160),
      reportType: clampStr(data.reportType, 60),
      summary: clampStr(data.summary, 800),
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: new Date().toISOString(),
    };
    if (user) {
      try {
        await setDoc(doc(db, 'reports', id), {
          projectId: record.projectId || 'general',
          reportType: record.reportType,
          title: record.title,
          format: record.format,
          summary: record.summary,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reports/${id}`);
      }
    }
    setReports((prev) => [record, ...prev]);
  }, [user]);

  const addCopilotMessage = useCallback(async (data: Omit<CopilotMessageRecord, 'id' | 'ownerId' | 'createdAt'>) => {
    const id = makeId('msg');
    const record: CopilotMessageRecord = {
      ...data,
      id,
      text: clampStr(data.text, 4500),
      attachmentName: clampStr(data.attachmentName, 180),
      ownerId: user ? user.uid : DEMO_OWNER,
      createdAt: new Date().toISOString(),
    };
    if (user) {
      try {
        await setDoc(doc(db, 'copilotMessages', id), {
          projectId: record.projectId || 'general',
          role: record.role,
          text: record.text,
          attachmentName: record.attachmentName || '',
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `copilotMessages/${id}`);
      }
    }
    setCopilotMessages((prev) => [...prev, record]);
  }, [user]);

  const markNotificationRead = useCallback(async (id: string) => {
    if (user) {
      try {
        await updateDoc(doc(db, 'notifications', id), { read: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
      }
    }
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, [user]);

  const resetDemoData = useCallback(() => {
    if (isCloudMode) return;
    localStorage.removeItem(LOCAL_KEY);
    setProjects(INITIAL_DEMO_PROJECTS);
    setTasks(INITIAL_DEMO_TASKS);
    setSafetyInspections(INITIAL_DEMO_SAFETY);
    setCrackInspections(INITIAL_DEMO_CRACKS);
    setEstimates(INITIAL_DEMO_ESTIMATES);
    setSiteLogs(INITIAL_DEMO_SITE_LOGS);
    setDocuments(INITIAL_DEMO_DOCUMENTS);
    setReports(INITIAL_DEMO_REPORTS);
    setCopilotMessages([]);
    setNotifications(INITIAL_DEMO_NOTIFICATIONS);
    pushToast('Demo Reset', 'Restored fresh sample construction data.', 'info');
  }, [isCloudMode, pushToast]);

  return (
    <WorkspaceContext.Provider
      value={{
        user,
        authReady,
        isCloudMode,
        loadingData,
        geminiConfigured,
        projects,
        tasks,
        safetyInspections,
        crackInspections,
        estimates,
        siteLogs,
        documents,
        reports,
        copilotMessages,
        notifications,
        toasts,
        pushToast,
        dismissToast,
        signInWithGoogle,
        signOutUser,
        loadSampleDataToCloud,
        addProject,
        updateProject,
        deleteProject,
        addTask,
        updateTask,
        deleteTask,
        addSafetyInspection,
        updateSafetyInspectionFindings,
        addCrackInspection,
        addEstimate,
        addSiteLog,
        addDocumentRecord,
        addReportRecord,
        addCopilotMessage,
        markNotificationRead,
        resetDemoData,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
