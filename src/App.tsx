import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { AppErrorBoundary, ToastStack } from './components/ui/MotionPrimitives';
import { CinematicIntro3D } from './components/CinematicIntro3D';
import { YantrikPortal } from './components/YantrikPortal';
import { LiquidEnergyCursor } from './components/LiquidEnergyCursor';

const CURSOR_STORAGE_KEY = 'yantrik_cursor_enabled';
const REDUCED_MOTION_KEY = 'yantrik_reduced_motion';

function YantrikRoot() {
  const { toasts, dismissToast } = useWorkspace();
  // Dedicated cinematic homepage welcome screen — stays visible until user clicks ENTER YANTRIK AI
  const [showWelcome, setShowWelcome] = useState(true);

  const [cursorEnabled, setCursorEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(CURSOR_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return localStorage.getItem(REDUCED_MOTION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CURSOR_STORAGE_KEY, String(cursorEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [cursorEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(REDUCED_MOTION_KEY, String(reducedMotion));
    } catch {
      // Ignore storage errors
    }
    document.body.classList.toggle('yantrik-reduced-motion', reducedMotion);
  }, [reducedMotion]);

  return (
    <>
      <LiquidEnergyCursor enabled={cursorEnabled && !reducedMotion} />

      {/* Keep YantrikPortal mounted in background so all saved work & state survive returning Home */}
      <div className={showWelcome ? 'pointer-events-none opacity-0 h-screen overflow-hidden' : ''}>
        <YantrikPortal
          cursorEnabled={cursorEnabled}
          onToggleCursor={setCursorEnabled}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={setReducedMotion}
          onReplayIntro={() => setShowWelcome(true)}
        />
      </div>

      <AnimatePresence>
        {showWelcome && (
          <CinematicIntro3D
            reducedMotion={reducedMotion}
            onEnter={() => setShowWelcome(false)}
          />
        )}
      </AnimatePresence>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <WorkspaceProvider>
        <YantrikRoot />
      </WorkspaceProvider>
    </AppErrorBoundary>
  );
}
