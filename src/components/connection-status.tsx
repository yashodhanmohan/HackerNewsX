'use client';

import React, { memo } from 'react';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConnectionStatusProps {
  status: 'connecting' | 'connected' | 'disconnected' | 'error';
  onRetry?: () => void;
  className?: string;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = memo(({
  status,
  onRetry,
  className = ''
}) => {
  const getStatusInfo = () => {
    switch (status) {
      case 'connecting':
        return {
          icon: Loader2,
          text: 'Connecting...',
          color: 'text-primary',
          bgColor: 'bg-primary/10',
          borderColor: 'border-primary/20',
        };
      case 'connected':
        return {
          icon: Wifi,
          text: 'Live',
          color: 'text-primary',
          bgColor: 'bg-primary/10',
          borderColor: 'border-primary/20',
        };
      case 'disconnected':
        return {
          icon: WifiOff,
          text: 'Offline',
          color: 'text-muted-foreground',
          bgColor: 'bg-muted/50',
          borderColor: 'border-muted',
        };
      case 'error':
        return {
          icon: WifiOff,
          text: 'Connection Error',
          color: 'text-destructive',
          bgColor: 'bg-destructive/10',
          borderColor: 'border-destructive/20',
        };
      default:
        return {
          icon: WifiOff,
          text: 'Unknown',
          color: 'text-muted-foreground',
          bgColor: 'bg-muted/50',
          borderColor: 'border-muted',
        };
    }
  };

  const { icon: Icon, text, color, bgColor, borderColor } = getStatusInfo();

  return (
    <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-sm ${bgColor} ${borderColor} ${color} ${className}`}>
      <Icon
        className={`w-4 h-4 ${status === 'connecting' ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
      <span className="font-medium">{text}</span>
      {status === 'error' && onRetry && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onRetry}
          className="h-6 px-2 text-xs hover:bg-white/50"
        >
          Retry
        </Button>
      )}
    </div>
  );
});

ConnectionStatus.displayName = 'ConnectionStatus';

export default ConnectionStatus;
