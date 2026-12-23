import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { YantrikLogo } from './YantrikLogo';

export const OpeningSplash: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 1750);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
      className="fixed inset-0 z-50 bg-[#050A14] engineering-grid flex flex-col items-center justify-center p-6"
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex flex-col items-center text-center"
      >
        <div className="relative mb-6">
          <div className="absolute inset-0 rounded-full bg-[#087BFF]/25 blur-2xl scale-150" />
          <YantrikLogo size={88} animated className="relative" />
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.35 }}
          className="font-display text-4xl md:text-5xl font-bold tracking-wider text-[#F4FAFF]"
        >
          YANTRIK AI
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.6 }}
          className="mt-2.5 text-sm md:text-base text-[#8CEBFF] tracking-wide"
        >
          Intelligence. Engineering. Future.
        </motion.p>
        <div className="mt-8 w-44 h-0.5 bg-[#0B1424] rounded-full overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full bg-gradient-to-r from-[#087BFF] via-[#21D4FD] to-[#8CEBFF]"
          />
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="mt-6 text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          Skip intro
        </button>
      </motion.div>
    </motion.div>
  );
};
