import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'error' | 'warning' | 'info' | 'purple';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}: BadgeProps) {
  const baseStyles = 'inline-flex items-center font-medium rounded-md border';

  const variantStyles = {
    default: 'bg-dark-bg-tertiary text-dark-text-primary border-dark-border',
    success: 'bg-status-success/10 text-status-success border-status-success/30',
    error: 'bg-status-error/10 text-status-error border-status-error/30',
    warning: 'bg-accent-yellow/10 text-accent-yellow border-accent-yellow/30',
    info: 'bg-accent-blue/10 text-accent-blue border-accent-blue/30',
    purple: 'bg-accent-purple/10 text-accent-purple border-accent-purple/30',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
  };

  return (
    <span
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
}

interface StatusDotProps {
  status: 'success' | 'error' | 'warning' | 'info' | 'loading';
  className?: string;
}

export function StatusDot({ status, className = '' }: StatusDotProps) {
  const colors = {
    success: 'bg-status-success',
    error: 'bg-status-error',
    warning: 'bg-accent-yellow',
    info: 'bg-accent-blue',
    loading: 'bg-accent-purple animate-pulse',
  };

  return (
    <span className={`w-2 h-2 rounded-full ${colors[status]} ${className}`} />
  );
}
