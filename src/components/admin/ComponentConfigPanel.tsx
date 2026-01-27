import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings2,
  X,
  Hash,
  BarChart2,
  TrendingUp,
  PieChart,
  Radar,
  AreaChart,
  AlertTriangle,
  Map,
  Filter,
  Layers,
  CalendarRange,
  Activity,
  Palette,
  Type,
  Maximize2,
  Eye,
  EyeOff,
  Info,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  DashboardComponent,
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';
import { getCategoryColors } from '@/lib/colorTokens';

interface ComponentConfigPanelProps {
  component: DashboardComponent | null;
  layoutColumns: number;
  onUpdate: (updates: Partial<DashboardComponent>) => void;
  onClose: () => void;
}

const componentIcons: Record<DashboardComponentType, React.ElementType> = {
  kpi_card: Hash,
  chart_bar: BarChart2,
  chart_line: TrendingUp,
  chart_pie: PieChart,
  chart_radar: Radar,
  chart_area: AreaChart,
  gaps_list: AlertTriangle,
  roadmap_grid: Map,
  framework_selector: Filter,
  domain_switcher: Layers,
  period_comparison: CalendarRange,
  maturity_trend: TrendingUp,
  domain_indicators: Activity,
};

// Category colors moved to getCategoryColors from colorTokens

// Size presets for quick sizing
const SIZE_PRESETS = [
  { labelKey: 'admin.dashboards.config.sizePreset.1x1', label: '1×1', width: 1, height: 1, icon: '▪' },
  { labelKey: 'admin.dashboards.config.sizePreset.2x1', label: '2×1', width: 2, height: 1, icon: '▬' },
  { labelKey: 'admin.dashboards.config.sizePreset.1x2', label: '1×2', width: 1, height: 2, icon: '▮' },
  { labelKey: 'admin.dashboards.config.sizePreset.2x2', label: '2×2', width: 2, height: 2, icon: '■' },
  { labelKey: 'admin.dashboards.config.sizePreset.full', label: 'Full', width: 0, height: 1, icon: '━' }, // 0 = full width
];

// Color options for component accent - i18n keys
const ACCENT_COLOR_KEYS = [
  { value: 'default', labelKey: 'admin.dashboards.config.colors.default', class: 'bg-primary' },
  { value: 'blue', labelKey: 'admin.dashboards.config.colors.blue', class: 'bg-primary' },
  { value: 'green', labelKey: 'admin.dashboards.config.colors.green', class: 'bg-success' },
  { value: 'orange', labelKey: 'admin.dashboards.config.colors.orange', class: 'bg-warning' },
  { value: 'purple', labelKey: 'admin.dashboards.config.colors.purple', class: 'bg-accent' },
  { value: 'red', labelKey: 'admin.dashboards.config.colors.red', class: 'bg-destructive' },
  { value: 'cyan', labelKey: 'admin.dashboards.config.colors.cyan', class: 'bg-secondary' },
];

export function ComponentConfigPanel({
  component,
  layoutColumns,
  onUpdate,
  onClose,
}: ComponentConfigPanelProps) {
  const { t } = useTranslation();
  const [expandedSections, setExpandedSections] = useState(['appearance', 'size']);

  if (!component) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="py-3 px-4 border-b">
          <CardTitle className="text-sm flex items-center gap-2">
            <Settings2 className="h-4 w-4" />
            {t('admin.dashboardsPanel.config.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center p-6">
          <div className="text-center text-muted-foreground">
            <Settings2 className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm font-medium">
              {t('admin.dashboardsPanel.config.noSelection')}
            </p>
            <p className="text-xs mt-1">
              {t('admin.dashboardsPanel.config.selectHint')}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  const Icon = componentIcons[component.componentType];
  const colors = getCategoryColors(meta.category);

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const handleSizePreset = (preset: typeof SIZE_PRESETS[0]) => {
    const width = preset.width === 0 ? layoutColumns : preset.width;
    onUpdate({ width, height: preset.height });
  };

  const handleConfigChange = (key: string, value: unknown) => {
    onUpdate({
      config: {
        ...component.config,
        [key]: value,
      },
    });
  };

  return (
    <Card className="h-full flex flex-col overflow-hidden">
      <CardHeader className="py-3 px-4 border-b bg-muted/30 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <div className={cn('h-6 w-6 rounded flex items-center justify-center', colors.bg)}>
              <Icon className={cn('h-3.5 w-3.5', colors.text)} />
            </div>
            <span className="truncate">
              {component.title || t(meta.labelKey, component.componentType)}
            </span>
          </CardTitle>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <Badge variant="secondary" className="w-fit mt-2 text-[10px]">
          {meta.category.toUpperCase()} • {component.width}×{component.height}
        </Badge>
      </CardHeader>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Appearance Section */}
          <Collapsible
            open={expandedSections.includes('appearance')}
            onOpenChange={() => toggleSection('appearance')}
          >
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between h-auto py-2">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-sm">
                    {t('admin.dashboardsPanel.config.appearance')}
                  </span>
                </div>
                {expandedSections.includes('appearance') ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 pt-2"
              >
                {/* Title */}
                <div className="space-y-2">
                  <Label className="text-xs flex items-center gap-1.5">
                    <Type className="h-3 w-3" />
                    {t('admin.dashboardsPanel.config.customTitle')}
                  </Label>
                  <Input
                    value={component.title || ''}
                    onChange={(e) => onUpdate({ title: e.target.value || undefined })}
                    placeholder={t(meta.labelKey, component.componentType)}
                    className="h-8 text-sm"
                  />
                </div>

                {/* Visibility Toggle */}
                <div className="flex items-center justify-between">
                  <Label className="text-xs flex items-center gap-1.5">
                    {component.isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {t('admin.dashboardsPanel.config.visible')}
                  </Label>
                  <Switch
                    checked={component.isVisible}
                    onCheckedChange={(checked) => onUpdate({ isVisible: checked })}
                  />
                </div>

                {/* Accent Color */}
                <div className="space-y-2">
                  <Label className="text-xs">
                    {t('admin.dashboardsPanel.config.accentColor')}
                  </Label>
                  <div className="flex flex-wrap gap-1.5">
                    {ACCENT_COLOR_KEYS.map((color) => (
                      <Tooltip key={color.value}>
                        <TooltipTrigger asChild>
                          <button
                            className={cn(
                              'h-6 w-6 rounded-full transition-all',
                              color.class,
                              component.config.accentColor === color.value
                                ? 'ring-2 ring-offset-2 ring-offset-background ring-primary'
                                : 'hover:scale-110'
                            )}
                            onClick={() => handleConfigChange('accentColor', color.value)}
                          />
                        </TooltipTrigger>
                        <TooltipContent side="bottom">{t(`admin.dashboardsPanel.config.colors.${color.value}`)}</TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>
              </motion.div>
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Size Section */}
          <Collapsible
            open={expandedSections.includes('size')}
            onOpenChange={() => toggleSection('size')}
          >
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between h-auto py-2">
                <div className="flex items-center gap-2">
                  <Maximize2 className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-sm">
                    {t('admin.dashboardsPanel.config.size')}
                  </span>
                </div>
                {expandedSections.includes('size') ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 pt-2"
              >
                {/* Size Presets */}
                <div className="space-y-2">
                  <Label className="text-xs">
                    {t('admin.dashboardsPanel.config.quickSizes')}
                  </Label>
                  <div className="flex gap-1.5">
                    {SIZE_PRESETS.map((preset) => (
                      <Tooltip key={preset.label}>
                        <TooltipTrigger asChild>
                          <Button
                            variant={
                              (preset.width === 0 ? layoutColumns : preset.width) === component.width &&
                              preset.height === component.height
                                ? 'default'
                                : 'outline'
                            }
                            size="sm"
                            className="flex-1 text-xs h-8"
                            onClick={() => handleSizePreset(preset)}
                          >
                            {preset.label}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {preset.width === 0 ? t('admin.dashboardsPanel.config.fullWidth') : `${preset.width} × ${preset.height}`}
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>

                {/* Width Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">
                      {t('admin.dashboardsPanel.config.width')}
                    </Label>
                    <Badge variant="outline" className="text-[10px]">
                      {component.width} / {layoutColumns}
                    </Badge>
                  </div>
                  <Slider
                    value={[component.width]}
                    onValueChange={([value]) => onUpdate({ width: value })}
                    min={1}
                    max={layoutColumns}
                    step={1}
                    className="py-2"
                  />
                </div>

                {/* Height Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">
                      {t('admin.dashboardsPanel.config.height')}
                    </Label>
                    <Badge variant="outline" className="text-[10px]">
                      {component.height}
                    </Badge>
                  </div>
                  <Slider
                    value={[component.height]}
                    onValueChange={([value]) => onUpdate({ height: value })}
                    min={1}
                    max={4}
                    step={1}
                    className="py-2"
                  />
                </div>
              </motion.div>
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Data Section (Component-specific) */}
          <Collapsible
            open={expandedSections.includes('data')}
            onOpenChange={() => toggleSection('data')}
          >
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between h-auto py-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-sm">
                    {t('admin.dashboardsPanel.config.data')}
                  </span>
                </div>
                {expandedSections.includes('data') ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 pt-2"
              >
                {/* KPI-specific options */}
                {meta.category === 'kpi' && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs">
                        {t('admin.dashboardsPanel.config.kpiMetric')}
                      </Label>
                      <Select
                        value={(component.config.metric as string) || 'overall_score'}
                        onValueChange={(value) => handleConfigChange('metric', value)}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="overall_score">{t('admin.dashboardsPanel.config.metrics.overallScore')}</SelectItem>
                          <SelectItem value="maturity_level">{t('admin.dashboardsPanel.config.metrics.maturityLevel')}</SelectItem>
                          <SelectItem value="coverage">{t('admin.dashboardsPanel.config.metrics.coverage')}</SelectItem>
                          <SelectItem value="critical_gaps">{t('admin.dashboardsPanel.config.metrics.criticalGaps')}</SelectItem>
                          <SelectItem value="evidence_readiness">{t('admin.dashboardsPanel.config.metrics.evidenceReadiness')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">
                        {t('admin.dashboardsPanel.config.showTrend')}
                      </Label>
                      <Switch
                        checked={(component.config.showTrend as boolean) ?? true}
                        onCheckedChange={(checked) => handleConfigChange('showTrend', checked)}
                      />
                    </div>
                  </>
                )}

                {/* Chart-specific options */}
                {meta.category === 'chart' && (
                  <>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">
                        {t('admin.dashboardsPanel.config.showLegend')}
                      </Label>
                      <Switch
                        checked={(component.config.showLegend as boolean) ?? true}
                        onCheckedChange={(checked) => handleConfigChange('showLegend', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">
                        {t('admin.dashboardsPanel.config.showGrid')}
                      </Label>
                      <Switch
                        checked={(component.config.showGrid as boolean) ?? true}
                        onCheckedChange={(checked) => handleConfigChange('showGrid', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">
                        {t('admin.dashboardsPanel.config.animate')}
                      </Label>
                      <Switch
                        checked={(component.config.animate as boolean) ?? true}
                        onCheckedChange={(checked) => handleConfigChange('animate', checked)}
                      />
                    </div>
                  </>
                )}

                {/* List-specific options */}
                {meta.category === 'list' && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs">
                        {t('admin.dashboardsPanel.config.itemsToShow')}
                      </Label>
                      <Select
                        value={String((component.config.maxItems as number) || 5)}
                        onValueChange={(value) => handleConfigChange('maxItems', parseInt(value))}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="3">{t('admin.dashboards.config.items', { count: 3 })}</SelectItem>
                          <SelectItem value="5">{t('admin.dashboards.config.items', { count: 5 })}</SelectItem>
                          <SelectItem value="10">{t('admin.dashboards.config.items', { count: 10 })}</SelectItem>
                          <SelectItem value="15">{t('admin.dashboards.config.items', { count: 15 })}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">
                        {t('admin.dashboardsPanel.config.showPriority')}
                      </Label>
                      <Switch
                        checked={(component.config.showPriority as boolean) ?? true}
                        onCheckedChange={(checked) => handleConfigChange('showPriority', checked)}
                      />
                    </div>
                  </>
                )}

                {/* Generic info */}
                <div className="p-2 rounded-lg bg-muted/50 border border-dashed">
                  <div className="flex items-start gap-2">
                    <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                    <p className="text-[10px] text-muted-foreground">
                      {t('admin.dashboardsPanel.config.dataHint')}
                    </p>
                  </div>
                </div>
              </motion.div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-3 border-t bg-muted/30 shrink-0">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <Sparkles className="h-3 w-3" />
          <span>{t('admin.dashboardsPanel.config.autoSave')}</span>
        </div>
      </div>
    </Card>
  );
}
