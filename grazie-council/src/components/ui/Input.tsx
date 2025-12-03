import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Input({
  label,
  error,
  helperText,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-dark-text-primary mb-1.5">
          {label}
        </label>
      )}
      <input
        className={`w-full px-3 py-2 bg-dark-bg-primary border rounded-lg text-dark-text-primary placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-accent-purple transition-colors ${
          error
            ? 'border-status-error focus:ring-status-error'
            : 'border-dark-border focus:border-accent-purple'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm text-status-error">{error}</p>}
      {helperText && !error && (
        <p className="mt-1.5 text-sm text-dark-text-muted">{helperText}</p>
      )}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Textarea({
  label,
  error,
  helperText,
  className = '',
  ...props
}: TextareaProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-dark-text-primary mb-1.5">
          {label}
        </label>
      )}
      <textarea
        className={`w-full px-3 py-2 bg-dark-bg-primary border rounded-lg text-dark-text-primary placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-accent-purple transition-colors resize-none ${
          error
            ? 'border-status-error focus:ring-status-error'
            : 'border-dark-border focus:border-accent-purple'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm text-status-error">{error}</p>}
      {helperText && !error && (
        <p className="mt-1.5 text-sm text-dark-text-muted">{helperText}</p>
      )}
    </div>
  );
}
