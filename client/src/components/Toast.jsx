import React, { useContext } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ShopContext } from '../context/shopContextDef';

const Toast = () => {
    const { toasts, dismissToast } = useContext(ShopContext);

    if (!toasts || toasts.length === 0) return null;

    const stylesByType = {
        success: {
            wrap: 'bg-emerald-950 text-white border-emerald-800',
            icon: <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />,
        },
        error: {
            wrap: 'bg-rose-950 text-white border-rose-800',
            icon: <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />,
        },
        info: {
            wrap: 'bg-slate-900 text-white border-slate-700',
            icon: <Info className="h-4 w-4 text-indigo-400 shrink-0" />,
        },
    };

    return (
        <div
            aria-live="polite"
            className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
        >
            {toasts.map((toast) => {
                const cfg = stylesByType[toast.type] || stylesByType.info;
                return (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto animate-slide-in flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium ${cfg.wrap}`}
                    >
                        {cfg.icon}
                        <span className="flex-1 leading-snug">{toast.message}</span>
                        <button
                            type="button"
                            onClick={() => dismissToast(toast.id)}
                            aria-label="Dismiss notification"
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
};

export default Toast;
