import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChatConversation } from '../types/yantrik';
import { AssistantWorkspace } from './AssistantWorkspace';

export const PersistentAIOrb: React.FC<{
  open: boolean;
  onOpenChange: (v: boolean) => void;
  contextSummary: string;
  conversations: ChatConversation[];
  setConversations: React.Dispatch<React.SetStateAction<ChatConversation[]>>;
  activeId: string;
  setActiveId: (id: string) => void;
  hideButton?: boolean;
}> = ({
  open,
  onOpenChange,
  contextSummary,
  conversations,
  setConversations,
  activeId,
  setActiveId,
  hideButton = false,
}) => {
  return (
    <>
      {!hideButton && (
        <motion.button
          type="button"
          onClick={() => onOpenChange(!open)}
          whileHover={{ scale: 1.09 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Open YANTRIK AI Assistant"
          className="fixed bottom-6 right-6 z-40 w-16 h-16 rounded-full flex items-center justify-center focus:outline-none"
        >
          <svg viewBox="0 0 80 80" className="absolute inset-0 w-full h-full animate-[spin_9s_linear_infinite]">
            <circle
              cx="40"
              cy="40"
              r="35"
              fill="none"
              stroke="#087BFF"
              strokeWidth="2"
              strokeDasharray="18 10 6 10"
              opacity="0.9"
            />
            <circle cx="40" cy="40" r="29" fill="none" stroke="#21D4FD" strokeWidth="1.2" opacity="0.85" />
          </svg>
          <span className="relative w-11 h-11 rounded-full bg-gradient-to-br from-[#8CEBFF] via-[#21D4FD] to-[#087BFF] shadow-[0_0_24px_rgba(8,123,255,0.65),inset_0_0_10px_#ffffff] flex items-center justify-center">
            <svg viewBox="0 0 28 28" className="w-6 h-6">
              <polygon
                points="14,3 24,14 14,25 4,14"
                fill="none"
                stroke="#0B2545"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="14" cy="14" r="3.2" fill="#0B2545" />
            </svg>
          </span>
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onOpenChange(false)}
              className="fixed inset-0 z-40 bg-[#0B2545]/45"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-lg border-l border-[#21D4FD]/40 shadow-2xl"
            >
              <AssistantWorkspace
                conversations={conversations}
                setConversations={setConversations}
                activeId={activeId}
                setActiveId={setActiveId}
                contextSummary={contextSummary}
                variant="dark"
                onClose={() => onOpenChange(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
