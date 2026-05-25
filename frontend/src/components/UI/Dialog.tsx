import React from 'react';
import { AlertCircle, Check, Info, AlertTriangle } from 'lucide-react';
import { Button } from './Button';
import clsx from 'clsx';

type DialogType = 'info' | 'success' | 'warning' | 'error';

interface DialogProps {
  type?: DialogType;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  isOpen: boolean;
}

export const Dialog: React.FC<DialogProps> = ({
  type = 'info',
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  isOpen,
}) => {
  if (!isOpen) return null;

  const iconMap = {
    info: <Info className="w-6 h-6 text-blue-400" />,
    success: <Check className="w-6 h-6 text-green-400" />,
    warning: <AlertTriangle className="w-6 h-6 text-yellow-400" />,
    error: <AlertCircle className="w-6 h-6 text-red-400" />,
  };

  const colorMap = {
    info: 'text-blue-400',
    success: 'text-green-400',
    warning: 'text-yellow-400',
    error: 'text-red-400',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-[#111118] border border-white/10 rounded-lg p-6 max-w-sm w-full mx-4">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">{iconMap[type]}</div>
          <div className="flex-1">
            <h3 className={clsx('font-semibold text-lg mb-1', colorMap[type])}>
              {title}
            </h3>
            <p className="text-white/70">{message}</p>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          {onCancel && (
            <Button variant="ghost" onClick={onCancel} className="flex-1">
              {cancelText}
            </Button>
          )}
          {onConfirm && (
            <Button
              variant={type === 'error' ? 'danger' : 'primary'}
              onClick={onConfirm}
              className="flex-1"
            >
              {confirmText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
