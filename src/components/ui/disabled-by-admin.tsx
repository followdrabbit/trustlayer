import { ShieldAlert, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DisabledByAdminProps {
  message?: string;
  className?: string;
  variant?: 'inline' | 'overlay' | 'badge';
}

export function DisabledByAdmin({ 
  message = 'Desabilitado pelo administrador', 
  className,
  variant = 'overlay'
}: DisabledByAdminProps) {
  if (variant === 'badge') {
    return (
      <span className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-muted text-muted-foreground",
        className
      )}>
        <Lock className="h-3 w-3" />
        {message}
      </span>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground",
        className
      )}>
        <ShieldAlert className="h-4 w-4" />
        <span>{message}</span>
      </div>
    );
  }

  return (
    <div className={cn(
      "absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center rounded-lg z-10",
      className
    )}>
      <div className="flex flex-col items-center gap-2 text-center p-4">
        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
          <Lock className="h-5 w-5 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}
