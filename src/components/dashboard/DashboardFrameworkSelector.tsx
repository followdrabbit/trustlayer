import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Framework } from '@/lib/frameworks';
import { ContextualTooltip } from '@/components/ui/contextual-tooltip';

interface DashboardFrameworkSelectorProps {
  frameworks: Framework[];
  selectedIds: string[];
  onToggle: (frameworkId: string) => void;
  helpTooltip?: ReactNode;
  className?: string;
}

export function DashboardFrameworkSelector({
  frameworks,
  selectedIds,
  onToggle,
  helpTooltip,
  className,
}: DashboardFrameworkSelectorProps) {
  const { t } = useTranslation();
  const selectionCount = selectedIds.length;
  
  return (
    <div className={cn("border-t pt-3 sm:pt-4", className)}>
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
        <span className="text-xs sm:text-sm font-medium">{t('dashboard.frameworksInAnalysis', 'Frameworks em Análise')}</span>
        {helpTooltip}
        <ContextualTooltip 
          content={t('tooltips.frameworkFilter')} 
          side="right"
        />
        <span className="text-[10px] sm:text-xs text-muted-foreground">
          ({selectionCount === 0 ? t('common.all', 'Todos') : t('dashboard.selectedCount', '{{count}} selecionados', { count: selectionCount })})
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {frameworks.map(fw => {
          const isSelected = selectionCount === 0 || selectedIds.includes(fw.frameworkId);
          return (
            <Badge
              key={fw.frameworkId}
              variant={isSelected ? "default" : "outline"}
              className={cn(
                "cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-md text-[10px] sm:text-xs py-0.5 px-1.5 sm:px-2",
                isSelected 
                  ? "bg-primary hover:bg-primary/90" 
                  : "opacity-50 hover:opacity-100 hover:border-primary/50"
              )}
              onClick={() => onToggle(fw.frameworkId)}
            >
              {fw.shortName}
            </Badge>
          );
        })}
      </div>

      <p className="text-[10px] sm:text-xs text-muted-foreground mt-1.5 sm:mt-2">
        {t('dashboard.clickToFilter', 'Clique nos frameworks acima para filtrar os dados exibidos.')}
        {selectionCount > 0 && ` (${selectionCount} ${t('dashboard.selected', 'selecionados')})`}
      </p>
    </div>
  );
}
