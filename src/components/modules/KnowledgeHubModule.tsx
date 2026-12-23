import React, { useState } from 'react';
import { ModuleHeader } from '../ui/MotionPrimitives';
import { KNOWLEDGE_HUB_ARTICLES } from '../../data/demoData';

export const KnowledgeHubModule: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  const categories = ['All', ...Array.from(new Set(KNOWLEDGE_HUB_ARTICLES.map((a) => a.category)))];

  const visible = KNOWLEDGE_HUB_ARTICLES.filter((a) => {
    const matchCat = selectedCat === 'All' || a.category === selectedCat;
    const q = search.trim().toLowerCase();
    const matchQ = !q || a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div>
      <ModuleHeader
        title="Construction Knowledge Hub"
        description="Beginner-friendly guides explaining essential building materials, structural components, safety guidelines, crack concepts, BOQs, and quality control."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCat === cat ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-[#0A1426] border border-slate-800 text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search topics..."
          className="px-3.5 py-2 rounded-lg bg-[#0A1426] border border-slate-800 text-sm text-white placeholder:text-slate-500 w-full sm:w-60"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visible.map((article) => (
          <div key={article.id} className="glow-surface rounded-xl p-6 space-y-3">
            <p className="text-xs text-cyan-300">{article.category}</p>
            <h2 className="font-display text-xl font-semibold text-white">{article.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{article.summary}</p>
            <ul className="space-y-1.5 pt-2 border-t border-slate-800/70 text-xs text-slate-400 list-disc pl-4">
              {article.keyPoints.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
