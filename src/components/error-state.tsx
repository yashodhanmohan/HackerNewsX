'use client';

import React, { memo } from 'react';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  error: string;
  onRetry: () => void;
  title?: string;
  className?: string;
}

const ErrorState: React.FC<ErrorStateProps> = memo(({
  error,
  onRetry,
  title = 'Failed to load',
  className = ''
}) => (
  <div className={`p-8 text-center ${className}`} role="alert">
    <div className="text-red-500 mb-4">
      <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    </div>
    <h3 className="text-lg font-semibold mb-2">{title}</h3>
    <p className="text-muted-foreground mb-4">{error}</p>
    <Button
      onClick={onRetry}
      className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
      aria-label="Try again"
    >
      Try Again
    </Button>
  </div>
));

ErrorState.displayName = 'ErrorState';

export default ErrorState;
