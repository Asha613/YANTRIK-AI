import React, { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ModuleHeader } from '../ui/MotionPrimitives';
import { CustomerReview } from '../../types/yantrik';
import { useWorkspace } from '../../context/WorkspaceContext';

const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-tpl-1',
    projectId: 'sample',
    projectName: 'Sample Commercial Plaza (DEMO)',
    reviewerName: 'Sample Review Template',
    role: 'Client Feedback Placeholder',
    rating: 5,
    comment: 'This is a clearly labeled demonstration feedback card illustrating how completed client reviews appear. Submit a real review using the form to add authentic feedback.',
    date: '2026-12-10',
    isDemoTemplate: true,
  },
];

export const ReviewsModule: React.FC = () => {
  const { projects, pushToast } = useWorkspace();
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [form, setForm] = useState({
    projectName: projects[0]?.name || 'General Project',
    reviewerName: '',
    role: 'Homeowner / Client',
    rating: 5,
    comment: '',
  });

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  }, [reviews]);

  const distribution = useMemo(() => {
    return [5, 4, 3, 2, 1].map((stars) => ({
      stars: `${stars}★`,
      count: reviews.filter((r) => r.rating === stars).length,
    }));
  }, [reviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.reviewerName.trim() || !form.comment.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        projectId: 'custom',
        projectName: form.projectName,
        reviewerName: form.reviewerName.trim(),
        role: form.role.trim() || 'Client',
        rating: form.rating,
        comment: form.comment.trim(),
        date: new Date().toISOString().slice(0, 10),
        isDemoTemplate: false,
      },
      ...prev,
    ]);
    setForm({ ...form, reviewerName: '', comment: '', rating: 5 });
    pushToast('Feedback Added', 'Your review has been recorded.', 'success');
  };

  return (
    <div>
      <ModuleHeader
        title="Customer Reviews & Feedback"
        description="Collect genuine feedback and star ratings on completed construction projects. No fake customer identities or fabricated testimonials are presented as real."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-5 glow-surface rounded-xl p-6 space-y-4">
          <div>
            <p className="font-mono text-xs text-[#21D4FD]">Average Rating (Incl. Templates)</p>
            <div className="flex items-center gap-3 mt-1">
              <span className="font-hero text-4xl font-bold text-[#F4FAFF] tabular-nums">{avgRating.toFixed(1)}</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className={`w-5 h-5 ${i <= Math.round(avgRating) ? 'fill-[#FFB547] text-[#FFB547]' : 'text-slate-600'}`} />
                ))}
              </div>
            </div>
            <p className="text-xs text-[#94A9BF] mt-1">{reviews.length} total entry(ies)</p>
          </div>

          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" allowDecimals={false} stroke="#94A9BF" fontSize={11} />
                <YAxis type="category" dataKey="stars" stroke="#94A9BF" fontSize={11} width={36} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1424', borderColor: '#21D4FD', fontSize: 12 }} />
                <Bar dataKey="count" fill="#21D4FD" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 glow-surface rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#F4FAFF]">Submit Project Feedback</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-[#94A9BF]">Project</span>
              <input value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white" />
            </label>
            <label className="block">
              <span className="text-xs text-[#94A9BF]">Your Name *</span>
              <input required value={form.reviewerName} onChange={(e) => setForm({ ...form, reviewerName: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white" />
            </label>
            <label className="block">
              <span className="text-xs text-[#94A9BF]">Role</span>
              <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white" />
            </label>
            <div>
              <span className="text-xs text-[#94A9BF] block mb-1.5">Star Rating</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => setForm({ ...form, rating: s })} className="p-1" aria-label={`Rate ${s} stars`}>
                    <Star className={`w-6 h-6 ${s <= form.rating ? 'fill-[#FFB547] text-[#FFB547]' : 'text-slate-600'}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <label className="block">
            <span className="text-xs text-[#94A9BF]">Feedback Comment *</span>
            <textarea required rows={3} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Share honest feedback about quality, communication, or timeline..." className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white" />
          </label>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#087BFF] hover:bg-[#21D4FD] text-[#050A14] font-display font-bold text-sm transition-colors">
            Submit Review
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reviews.map((r) => (
          <div key={r.id} className="glow-surface rounded-xl p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className={`w-4 h-4 ${i <= r.rating ? 'fill-[#FFB547] text-[#FFB547]' : 'text-slate-700'}`} />
                ))}
              </div>
              <span className="text-xs font-mono text-[#94A9BF]">
                {r.isDemoTemplate ? 'DEMO TEMPLATE' : r.date}
              </span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{r.comment}</p>
            <p className="text-xs text-[#8CEBFF] pt-2 border-t border-slate-800/70">
              {r.reviewerName} · {r.role} · {r.projectName}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
