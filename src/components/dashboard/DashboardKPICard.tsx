import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface DashboardKPICardProps {
  label: string;
  value: string | number;
  suffix?: string;
  helpTooltip?: ReactNode;
  progress?: number;
  trend?: {
    value: number;
    isPositive?: boolean;
    label?: string;
  };
  subtitle?: string;
  icon?: ReactNode;
  className?: string;
  onClick?: () => void;
  animationDelay?: number;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

const variantStyles = {
  default: 'border-border',
  success: 'border-success/30 bg-success/10',
  warning: 'border-warning/30 bg-warning/10',
  danger: 'border-destructive/30 bg-destructive/10',
  info: 'border-primary/30 bg-primary/10',
};

export function DashboardKPICard({
  label,
  value,
  suffix = '',
  helpTooltip,
  progress,
  trend,
  subtitle,
  icon,
  className,
  onClick,
  animationDelay = 0,
  variant = 'default',
}: DashboardKPICardProps) {
  return (
    <div 
      className={cn(
        "kpi-card relative overflow-hidden animate-in fade-in-0 slide-in-from-bottom-4 duration-500",
        "hover:shadow-lg transition-shadow p-3 sm:p-4",
        onClick && "cursor-pointer",
        variantStyles[variant],
        className
      )}
      style={{ 
        animationDelay: `${animationDelay}ms`, 
        animationFillMode: 'backwards' 
      }}
      onClick={onClick}
    >
      {/* Decorative element */}
      <div className="absolute top-0 right-0 w-12 h-12 sm:w-16 sm:h-16 bg-primary/10 rounded-bl-full" />
      
      {/* Header */}
      <div className="flex items-center justify-between mb-1 gap-1">
        <div className="kpi-label flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm truncate">
          {icon}
          <span className="truncate">{label}</span>
        </div>
        {helpTooltip}
      </div>

      {/* Value */}
      <div className="kpi-value text-xl sm:text-2xl md:text-3xl">
        {value}{suffix}
      </div>

      {/* Progress bar */}
      {progress !== undefined && (
        <div className="mt-3">
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-700 ease-out" 
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      )}

      {/* Trend indicator */}
      {trend && (
        <div className={cn(
          "text-sm font-medium mt-2",
          trend.isPositive === true && "text-success",
          trend.isPositive === false && "text-destructive",
          trend.isPositive === undefined && "text-muted-foreground"
        )}>
          {trend.value > 0 ? '+' : ''}{trend.value}{trend.label || ''}
        </div>
      )}

      {/* Subtitle */}
      {subtitle && (
        <div className="text-sm text-muted-foreground mt-2">
          {subtitle}
        </div>
      )}
    </div>
  );
}
