import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'info' | 'error';

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  notify: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast doit être utilisé dans un ToastProvider');
  }
  return context.notify;
};

const toneStyles: Record<ToastTone, string> = {
  success: 'border-[#7A9E7E] bg-white text-[#2F5D50]',
  info: 'border-[#D9BE96] bg-white text-[#2F5D50]',
  error: 'border-[#C96E4B] bg-white text-[#9A3F22]',
};

const toneIcons: Record<ToastTone, React.ReactNode> = {
  success: <CheckCircle2 size={18} className="shrink-0 text-[#7A9E7E]" />,
  info: <Info size={18} className="shrink-0 text-[#D9A441]" />,
  error: <AlertTriangle size={18} className="shrink-0 text-[#C96E4B]" />,
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      const timer = setTimeout(() => dismiss(id), 4500);
      timers.current.set(id, timer);
    },
    [dismiss]
  );

  useEffect(() => {
    const currentTimers = timers.current;
    return () => {
      currentTimers.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="fixed bottom-5 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2"
        role="status"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-toast-in relative flex items-start gap-2.5 overflow-hidden rounded-lg border px-4 py-3 text-xs font-semibold shadow-xl ${toneStyles[toast.tone]}`}
          >
            {toneIcons[toast.tone]}
            <p className="flex-1 leading-relaxed">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="rounded-full p-0.5 text-gray-400 transition-colors hover:text-black"
              aria-label="Fermer la notification"
            >
              <X size={14} />
            </button>
            <span
              aria-hidden="true"
              className="toast-progress absolute inset-x-0 bottom-0 h-0.5 bg-[#2F5D50]/25"
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
