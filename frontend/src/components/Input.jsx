import React from 'react';

const Input = ({ label, type = 'text', id, error, ...props }) => {
    return (
        <div className="form-group">
            {label && <label htmlFor={id} className="form-label">{label}</label>}
            <input
                id={id}
                type={type}
                className={`custom-input ${error ? 'input-error' : ''}`}
                {...props}
            />
            {error && <p className="error-text">{error}</p>}
            <style jsx>{`
        .custom-input {
          width: 100%;
          padding: 0.75rem 1rem;
          background-color: rgba(30, 41, 59, 0.5);
          border: 1px solid var(--color-border);
          border-radius: 0.5rem;
          color: var(--color-text-primary);
          font-size: 1rem;
          transition: all 0.2s ease;
          outline: none;
        }
        .custom-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
          background-color: rgba(30, 41, 59, 0.8);
        }
        .input-error {
          border-color: var(--color-error);
        }
        .error-text {
          color: var(--color-error);
          font-size: 0.875rem;
          margin-top: 0.25rem;
        }
      `}</style>
        </div>
    );
};

export default Input;
