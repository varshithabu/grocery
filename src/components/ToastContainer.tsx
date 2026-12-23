import {AlertCircle, CheckCircle2, Info, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export default function ToastContainer() {
  const {toasts, dismissToast} = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === 'error'
            ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            : toast.type === 'warning'
            ? 'bg-[#FDF3E7] border-[#F0D3AE] text-[#8A470E]'
            : toast.type === 'info'
            ? 'bg-white border-[#DDE1DA] text-[#16241B]'
            : 'bg-[#145335] border-[#145335] text-white';

        const Icon =
          toast.type === 'error' || toast.type === 'warning'
            ? AlertCircle
            : toast.type === 'info'
            ? Info
            : CheckCircle2;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium animate-toast-in ${styles}`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-75 hover:opacity-100 transition-opacity shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
