import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label = 'Loading data from Firebase...',
  size = 'md',
  fullScreen = false,
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-3 text-slate-600">
      <Loader2 className={`${sizeClasses[size]} animate-spin text-indigo-600`} />
      {label && <p className="text-sm font-medium text-slate-500 animate-pulse">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div
        id="loading-fullscreen-overlay"
        className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 max-w-xs w-full text-center">
          {content}
        </div>
      </div>
    );
  }

  return <div className="py-12 flex justify-center items-center">{content}</div>;
};
