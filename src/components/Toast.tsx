import { Check, TriangleAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface ToastMessage {
  kind: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  reducedMotion: boolean | null;
}

export function Toast({ toast, reducedMotion }: ToastProps) {
  return (
    <div className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 md:bottom-6">
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm shadow-float ${
              toast.kind === 'success' ? 'bg-foreground text-canvas' : 'bg-red-600 text-white'
            }`}
          >
            {toast.kind === 'success' ? (
              <Check size={16} aria-hidden="true" className="text-green-400" />
            ) : (
              <TriangleAlert size={16} aria-hidden="true" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
