// src/components/ui/Alert.tsx
import { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

type AlertVariant = 'success' | 'error' | 'warning' | 'info';

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  message?: string;
  onClose?: () => void;
  className?: string;
}

const variantConfig: Record<
  AlertVariant,
  { icon: ReactNode; bg: string; border: string; text: string }
> = {
  success: {
    icon: <CheckCircle2 className="w-5 h-5" />,
    bg: 'bg-emerald-50 border-emerald-600',
    border: 'border-emerald-600',
    text: 'text-emerald-900',
  },
  error: {
    icon: <XCircle className="w-5 h-5" />,
    bg: 'bg-red-50 border-red-600',
    border: 'border-red-600',
    text: 'text-red-900',
  },
  warning: {
    icon: <AlertCircle className="w-5 h-5" />,
    bg: 'bg-amber-50 border-amber-600',
    border: 'border-amber-600',
    text: 'text-amber-900',
  },
  info: {
    icon: <Info className="w-5 h-5" />,
    bg: 'bg-indigo-50 border-indigo-600',
    border: 'border-indigo-600',
    text: 'text-indigo-900',
  },
};

export default function Alert({
  variant = 'info',
  title,
  message,
  onClose,
  className = '',
}: AlertProps) {
  const config = variantConfig[variant];

  return (
    <div
      className={`flex items-start gap-3 p-4 border-l-4 rounded-lg shadow-sm ${config.bg} ${config.border} ${className}`}
      role="alert"
    >
      <div className={`${config.text}`}>{config.icon}</div>

      <div className="flex-1 min-w-0">
        {title && <div className={`font-semibold ${config.text}`}>{title}</div>}
        {message && <div className={`text-sm mt-1 ${config.text}`}>{message}</div>}
      </div>

      {onClose && (
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 mt-0.5"
          aria-label="Close"
        >
          ✕
        </button>
      )}
    </div>
  );
}