import * as React from 'react';
import { Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ContextualTooltipProps {
  content: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
  iconClassName?: string;
  children?: React.ReactNode;
}

export function ContextualTooltip({
  content,
  side = 'top',
  className,
  iconClassName,
  children,
}: ContextualTooltipProps) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          {children || (
            <button
              type="button"
              className={cn(
                "inline-flex items-center justify-center p-0.5 rounded-full",
                "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                "transition-colors cursor-help focus:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                className
              )}
              aria-label="Mais informações"
            >
              <Info className={cn("h-3.5 w-3.5", iconClassName)} />
            </button>
          )}
        </TooltipTrigger>
        <TooltipContent 
          side={side} 
          className="max-w-[280px] text-xs leading-relaxed"
        >
          <p>{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface ContextualTooltipWrapperProps {
  content: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  children: React.ReactNode;
  className?: string;
}

export function ContextualTooltipWrapper({
  content,
  side = 'top',
  children,
  className,
}: ContextualTooltipWrapperProps) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className={cn("cursor-help", className)}>
            {children}
          </span>
        </TooltipTrigger>
        <TooltipContent 
          side={side} 
          className="max-w-[280px] text-xs leading-relaxed"
        >
          <p>{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
