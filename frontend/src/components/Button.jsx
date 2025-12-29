import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({ children, isLoading, variant = 'primary', className = '', ...props }) => {
    return (
        <button
            className={`custom-btn ${variant} ${className}`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? (
                <span className="flex-center">
                    <Loader2 className="spinner" size={18} />
                    processing...
                </span>
            ) : (
                children
            )}
            <style jsx>{`
        .custom-btn {
          width: 100%;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .custom-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .primary {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
          box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
        }
        .primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 8px -1px rgba(59, 130, 246, 0.4);
        }
        .secondary {
          background: transparent;
          border: 1px solid var(--color-border);
          color: var(--color-text-primary);
        }
        .secondary:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.05);
        }
        .flex-center {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .spinner {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </button>
    );
};

export default Button;
