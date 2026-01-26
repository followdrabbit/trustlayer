import { ReactNode } from 'react';
import { ShieldAlert, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface DisabledByAdminProps {
  message?: string;
  className?: string;
  variant?: 'inline' | 'overlay' | 'badge' | 'wrapper';
  disabled?: boolean;
  feature?: string;
  children?: ReactNode;
}

export function DisabledByAdmin({ 
  message, 
  className,
  variant = 'overlay',
  disabled = true,
  feature = 'Este recurso',
  children,
}: DisabledByAdminProps) {
  const displayMessage = message || `${feature} foi desabilitado pelo administrador`;

  // Wrapper variant - wraps children with tooltip when disabled
  if (variant === 'wrapper' || children) {
    if (!disabled) {
      return <>{children}</>;
    }
    
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn("relative", className)}>
            <div className="opacity-50 pointer-events-none">
              {children}
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent className="flex items-center gap-2">
          <Lock className="h-3 w-3" />
          <span>{displayMessage}</span>
        </TooltipContent>
      </Tooltip>
    );
  }

  if (!disabled) {
    return null;
  }

  if (variant === 'badge') {
    return (
      <span className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-muted text-muted-foreground",
        className
      )}>
        <Lock className="h-3 w-3" />
        {displayMessage}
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
        <span>{displayMessage}</span>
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
        <p className="text-sm font-medium text-muted-foreground">{displayMessage}</p>
      </div>
    </div>
  );
}
