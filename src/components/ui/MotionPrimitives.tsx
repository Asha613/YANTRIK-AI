import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X, Building2 } from 'lucide-react';
import { SeverityLevel } from '../../types/yantrik';
import { ToastItem } from '../../context/WorkspaceContext';

export const AnimatedCounter: React.FC<{
  value: number;
  formatter?: (val: number) => string;
  durationMs?: number;
  className?: string;
}> = ({ value, formatter = (v) => Math.round(v).toLocaleString('en-IN'), durationMs = 700, className = '' }) => {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const from = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (value - from) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  return <span className={`tabular-nums ${className}`}>{formatter(display)}</span>;
};

/**
 * Unboxed semantic severity text paired with icon (never hue-only or candy pills).
 */
export const SeverityIndicator: React.FC<{ severity: SeverityLevel; prefix?: string }> = ({ severity, prefix }) => {
  const colorMap: Record<SeverityLevel, string> = {
    Low: 'text-lime-400',
    Medium: 'text-amber-300',
    High: 'text-orange-400',
    Critical: 'text-rose-400',
  };
  const Icon = severity === 'Low' ? CheckCircle2 : severity === 'Critical' ? ShieldAlert : AlertTriangle;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${colorMap[severity]}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{prefix ? `${prefix}: ${severity}` : severity}</span>
    </span>
  );
};

export const ModuleHeader: React.FC<{
  title: string;
  description: string;
  demoNote?: boolean;
  actions?: React.ReactNode;
}> = ({ title, description, demoNote = false, actions }) => (
  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-5 border-b border-slate-800/80 mb-6">
    <div className="max-w-3xl">
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
        {title}
      </h1>
      <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{description}</p>
      {demoNote && (
        <p className="mt-1.5 text-xs text-cyan-300/90">
          Showing clearly labeled DEMO DATA until you create or save your own records.
        </p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="rounded-xl border border-slate-800/80 bg-[#0A1426]/60 px-6 py-12 text-center">
    <Building2 className="w-8 h-8 mx-auto text-slate-500 mb-3" />
    <h3 className="text-base font-semibold text-white">{title}</h3>
    <p className="mt-1 text-sm text-slate-400 max-w-md mx-auto">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const ResilientImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}> = ({ src, alt, className = 'w-full h-full object-cover', fallbackTitle }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B172C] to-[#060E1C] text-slate-400 ${className}`}>
        <Building2 className="w-8 h-8 text-cyan-400/70 mb-2" />
        <span className="text-xs px-3 text-center">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const ToastStack: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => (
  <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0">
    <AnimatePresence>
      {toasts.map((t) => {
        const accent =
          t.variant === 'success'
            ? 'border-lime-400/40 text-lime-300'
            : t.variant === 'warning'
            ? 'border-amber-400/40 text-amber-300'
            : t.variant === 'error'
            ? 'border-rose-400/40 text-rose-300'
            : 'border-cyan-400/40 text-cyan-300';
        return (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto rounded-xl bg-[#0A1529]/95 backdrop-blur-md border ${accent} p-3.5 shadow-xl shadow-black/40`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <Info className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{t.title}</p>
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{t.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                className="text-slate-400 hover:text-white p-0.5"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        );
      })}
    </AnimatePresence>
  </div>
);

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorText: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorText: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorText: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050B16] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-xl border border-slate-800 bg-[#0A1426] p-8 text-center">
            <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h1 className="text-xl font-semibold text-white">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed break-words">
              {this.state.errorText.slice(0, 320)}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
