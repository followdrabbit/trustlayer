import { ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface FilterOption {
  value: string;
  label: string;
  count?: number;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'neutral';
}

interface DashboardFilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: FilterOption[];
  activeFilter?: string;
  onFilterChange?: (value: string) => void;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  className?: string;
  children?: ReactNode;
}

const filterVariantClasses = {
  default: '',
  success: 'bg-success/10 text-success hover:bg-success/20 border-success/30',
  warning: 'bg-warning/20 text-warning hover:bg-warning/30 border-warning/30',
  danger: 'bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/30',
  neutral: 'bg-muted text-muted-foreground hover:bg-muted/80 border-border',
};

export function DashboardFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar...',
  filters,
  activeFilter,
  onFilterChange,
  hasActiveFilters,
  onClearFilters,
  className,
  children,
}: DashboardFilterBarProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {/* Search input */}
      {onSearchChange && (
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchValue || ''}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9 h-9"
          />
        </div>
      )}

      {/* Filter pills */}
      {filters && filters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const isActive = activeFilter === filter.value;
            const variantClass = filter.variant && !isActive 
              ? filterVariantClasses[filter.variant] 
              : '';
            
            return (
              <Badge
                key={filter.value}
                variant={isActive ? 'default' : 'outline'}
                className={cn(
                  "cursor-pointer transition-all duration-200 hover:scale-105",
                  !isActive && variantClass
                )}
                onClick={() => onFilterChange?.(filter.value)}
              >
                {filter.label}
                {filter.count !== undefined && ` (${filter.count})`}
              </Badge>
            );
          })}
        </div>
      )}

      {/* Clear filters button */}
      {hasActiveFilters && onClearFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearFilters}
          className="h-7 text-xs gap-1"
        >
          <X className="h-3 w-3" />
          Limpar filtros
        </Button>
      )}

      {/* Additional actions */}
      {children}
    </div>
  );
}
