
import React from 'react';
import { X } from 'lucide-react';

// --- Button ---
interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export const PixelButton: React.FC<PixelButtonProps> = ({ 
  children, 
  className = '', 
  variant = 'primary',
  disabled,
  ...props 
}) => {
  const baseStyles = "relative font-bold uppercase transition-transform active:translate-y-1 px-4 py-2 text-xl outline-none";
  
  // Minimalist B&W styling
  const variants = {
    primary: "bg-black text-white border-4 border-black hover:bg-gray-800 disabled:bg-gray-400 disabled:border-gray-400",
    secondary: "bg-white text-black border-4 border-black hover:bg-gray-100 disabled:text-gray-400 disabled:border-gray-400",
    danger: "bg-white text-black border-4 border-black hover:bg-red-50 disabled:opacity-50" // Still B&W mostly, maybe slight pattern
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {/* Decorative corners for pixel look */}
      <div className="absolute top-0 left-0 w-1 h-1 bg-white" />
      <div className="absolute top-0 right-0 w-1 h-1 bg-white" />
      <div className="absolute bottom-0 left-0 w-1 h-1 bg-white" />
      <div className="absolute bottom-0 right-0 w-1 h-1 bg-white" />
      {children}
    </button>
  );
};

// --- Progress Bar ---
interface PixelProgressProps {
  label: React.ReactNode;
  value: number; // 0-100
  max?: number;
}

export const PixelProgress: React.FC<PixelProgressProps> = ({ label, value, max = 100 }) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  return (
    <div className="flex flex-col w-full mb-3">
      <div className="flex justify-between mb-1 items-end">
        <span className="text-sm md:text-base font-bold uppercase tracking-wider flex items-center gap-2">
            {label}
        </span>
        <span className="text-sm font-mono font-bold">{Math.round(value)}/{max}</span>
      </div>
      <div className="h-5 w-full border-2 border-black p-0.5 relative bg-white">
        <div 
          className="h-full bg-black transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
        {/* Striped pattern overlay for texture */}
        <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: 'linear-gradient(45deg, transparent 25%, rgba(255,255,255,0.2) 25%, rgba(255,255,255,0.2) 50%, transparent 50%, transparent 75%, rgba(255,255,255,0.2) 75%, rgba(255,255,255,0.2) 100%)',
            backgroundSize: '4px 4px'
        }}></div>
      </div>
    </div>
  );
};

// --- Card ---
export const PixelCard: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => {
  return (
    <div className={`bg-white border-4 border-black p-4 relative shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${className}`} {...props}>
        {children}
    </div>
  );
};

// --- Input ---
export const PixelInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => {
    return (
        <input 
            {...props} 
            className={`w-full bg-white text-black border-2 border-black p-2 font-mono text-xl outline-none focus:bg-gray-50 placeholder:text-gray-400 ${props.className}`}
        />
    )
}

// --- Modal ---
interface PixelModalProps {
    title: string;
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    footer?: React.ReactNode;
    maxWidthClassName?: string;
}

export const PixelModal: React.FC<PixelModalProps> = ({ 
    title, 
    isOpen, 
    onClose, 
    children, 
    footer,
    maxWidthClassName = "max-w-sm" 
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <PixelCard className={`w-full ${maxWidthClassName} animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col shadow-2xl`}>
                <div className="flex justify-between items-center mb-4 border-b-2 border-gray-100 pb-2 flex-shrink-0">
                    <h3 className="text-xl font-bold uppercase tracking-widest">{title}</h3>
                    <button onClick={onClose} className="hover:bg-gray-200 p-2 rounded transition-colors" aria-label="Close">
                        <X size={28} />
                    </button>
                </div>
                <div className="overflow-y-auto flex-1 custom-scrollbar px-1">
                    {children}
                </div>
                {footer && (
                    <div className="mt-4 pt-2 border-t-2 border-gray-100 flex-shrink-0">
                        {footer}
                    </div>
                )}
            </PixelCard>
        </div>
    );
};
