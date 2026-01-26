import { useTranslation } from 'react-i18next';
import { DashboardComponent, DashboardComponentType } from '@/lib/dashboardConfig';
import { DashboardKPICard } from './DashboardKPICard';
import { DashboardGapsList } from './DashboardGapsList';
import { DashboardRoadmapGrid } from './DashboardRoadmapGrid';
import { DashboardFrameworkSelector } from './DashboardFrameworkSelector';
import { PeriodComparisonCard } from './PeriodComparisonCard';
import { DashboardSection } from './DashboardSection';
import MaturityTrendChart from '@/components/MaturityTrendChart';
import { DomainSwitcher } from '@/components/DomainSwitcher';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area, LineChart, Line } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { OverallMetrics, CriticalGap, RoadmapItem, FrameworkCoverage } from '@/lib/scoring';
import { Framework } from '@/lib/frameworks';
import { Answer } from '@/lib/database';
import { cn } from '@/lib/utils';

interface DynamicComponentRendererProps {
  component: DashboardComponent;
  metrics: OverallMetrics;
  criticalGaps: CriticalGap[];
  roadmap: RoadmapItem[];
  frameworkCoverage: FrameworkCoverage[];
  enabledFrameworks: Framework[];
  selectedFrameworkIds: string[];
  onFrameworkSelectionChange: (ids: string[]) => void;
  securityDomainId: string;
  answers: Map<string, Answer>;
  className?: string;
}

// Map variant names
const mapVariant = (variant?: string): 'default' | 'success' | 'warning' | 'danger' | 'info' => {
  switch (variant) {
    case 'primary':
    case 'info':
      return 'info';
    case 'success':
      return 'success';
    case 'warning':
      return 'warning';
    case 'destructive':
    case 'danger':
      return 'danger';
    default:
      return 'default';
  }
};

// KPI metric configurations
const KPI_METRICS: Record<string, {
  getValue: (metrics: OverallMetrics) => number;
  getLabel: (t: (key: string) => string) => string;
  format: (value: number) => string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}> = {
  overallScore: {
    getValue: (m) => Math.round(m.overallScore * 100),
    getLabel: (t) => t('dashboard.overallScore'),
    format: (v) => `${v}%`,
    variant: 'info',
  },
  coverage: {
    getValue: (m) => Math.round(m.coverage * 100),
    getLabel: (t) => t('dashboard.coverage'),
    format: (v) => `${v}%`,
  },
  evidenceReadiness: {
    getValue: (m) => Math.round(m.evidenceReadiness * 100),
    getLabel: (t) => t('dashboard.evidenceReadiness'),
    format: (v) => `${v}%`,
  },
  maturityLevel: {
    getValue: (m) => m.maturityLevel.level,
    getLabel: (t) => t('dashboard.maturityLevel'),
    format: (v) => `L${v}`,
  },
  answeredQuestions: {
    getValue: (m) => m.answeredQuestions,
    getLabel: (t) => t('dashboard.answeredQuestions'),
    format: (v) => `${v}`,
  },
  totalQuestions: {
    getValue: (m) => m.totalQuestions,
    getLabel: (t) => t('dashboard.totalQuestions'),
    format: (v) => `${v}`,
  },
  criticalGaps: {
    getValue: (m) => m.criticalGaps,
    getLabel: (t) => t('dashboard.criticalGaps'),
    format: (v) => `${v}`,
    variant: 'danger',
  },
};

export function DynamicComponentRenderer({
  component,
  metrics,
  criticalGaps,
  roadmap,
  frameworkCoverage,
  enabledFrameworks,
  selectedFrameworkIds,
  onFrameworkSelectionChange,
  securityDomainId,
  answers,
  className,
}: DynamicComponentRendererProps) {
  const { t } = useTranslation();
  const config = component.config as Record<string, unknown>;
  const title = component.title || (component.titleI18nKey ? t(component.titleI18nKey) : '');

  // Width class based on component width
  const widthClass = component.width === 2 ? 'col-span-2' : 'col-span-1';

  // Animation delay based on position
  const animationDelay = (component.positionRow * 2 + component.positionCol) * 50;

  // Render component based on type
  const renderComponent = () => {
    switch (component.componentType) {
      case 'kpi_card': {
        const metricKey = config.metric as string || 'overallScore';
        const kpiConfig = KPI_METRICS[metricKey];
        if (!kpiConfig) return null;
        
        const value = kpiConfig.getValue(metrics);
        const configVariant = config.variant as string | undefined;
        const variant = mapVariant(configVariant || (kpiConfig.variant as string));
        
        return (
          <DashboardKPICard
            label={kpiConfig.getLabel(t)}
            value={kpiConfig.format(value)}
            variant={variant}
            animationDelay={animationDelay}
          />
        );
      }

      case 'chart_bar': {
        const data = metrics.domainMetrics.map(dm => ({
          name: dm.domainName.length > 15 ? dm.domainName.slice(0, 13) + '...' : dm.domainName,
          fullName: dm.domainName,
          score: Math.round(dm.score * 100),
          color: dm.maturityLevel.color,
        }));

        return (
          <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${animationDelay}ms` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data} margin={{ top: 10, right: 10, bottom: 20, left: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload?.[0]) {
                        const d = payload[0].payload;
                        return (
                          <div className="rounded-lg border bg-background p-2 shadow-sm text-xs">
                            <p className="font-medium">{d.fullName}</p>
                            <p>{t('dashboard.score')}: {d.score}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {data.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );
      }

      case 'chart_pie': {
        const pieData = frameworkCoverage.map(fc => ({
          name: fc.framework,
          value: Math.round(fc.coverage * 100),
        }));
        const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

        return (
          <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${animationDelay}ms` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    label={({ name, value }) => `${value}%`}
                    labelLine={false}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );
      }

      case 'chart_radar': {
        const radarData = metrics.domainMetrics.slice(0, 6).map(dm => ({
          subject: dm.domainName.split(' ')[0],
          fullName: dm.domainName,
          score: Math.round(dm.score * 100),
          fullMark: 100,
        }));

        return (
          <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${animationDelay}ms` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                  <Radar name="Score" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.5} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );
      }

      case 'chart_area':
      case 'chart_line': {
        const lineData = metrics.domainMetrics.map(dm => ({
          name: dm.domainName.split(' ')[0],
          score: Math.round(dm.score * 100),
          coverage: Math.round(dm.coverage * 100),
        }));

        const ChartComponent = component.componentType === 'chart_area' ? AreaChart : LineChart;
        const DataComponent = component.componentType === 'chart_area' ? Area : Line;

        return (
          <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${animationDelay}ms` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <ChartComponent data={lineData} margin={{ top: 10, right: 10, bottom: 20, left: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip />
                  {component.componentType === 'chart_area' ? (
                    <Area type="monotone" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                  ) : (
                    <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} />
                  )}
                </ChartComponent>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );
      }

      case 'gaps_list': {
        const limit = (config.limit as number) || 5;
        const displayGaps = criticalGaps.slice(0, limit);
        return (
          <DashboardSection title={title} animationDelay={animationDelay}>
            <DashboardGapsList
              gaps={displayGaps}
              maxVisible={limit}
            />
          </DashboardSection>
        );
      }

      case 'roadmap_grid': {
        const limit = (config.limit as number) || 6;
        const displayItems = roadmap.slice(0, limit);
        return (
          <DashboardRoadmapGrid
            items={displayItems}
            title={title}
            animationDelay={animationDelay}
          />
        );
      }

      case 'framework_selector': {
        const toggleFramework = (id: string) => {
          if (selectedFrameworkIds.includes(id)) {
            onFrameworkSelectionChange(selectedFrameworkIds.filter(fid => fid !== id));
          } else {
            onFrameworkSelectionChange([...selectedFrameworkIds, id]);
          }
        };
        return (
          <DashboardFrameworkSelector
            frameworks={enabledFrameworks}
            selectedIds={selectedFrameworkIds}
            onToggle={toggleFramework}
          />
        );
      }

      case 'domain_switcher': {
        return (
          <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${animationDelay}ms` }}>
            <DomainSwitcher variant="badge" />
          </div>
        );
      }

      case 'period_comparison': {
        return (
          <PeriodComparisonCard
            securityDomainId={securityDomainId}
            className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
          />
        );
      }

      case 'maturity_trend': {
        return (
          <MaturityTrendChart
            className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
          />
        );
      }

      case 'domain_indicators': {
        // Domain indicators requires questions - render placeholder if not available
        return (
          <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${animationDelay}ms` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{title || t('dashboard.domainIndicators')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t('dashboard.domainIndicatorsNote', 'Indicadores específicos do domínio são exibidos na visualização completa.')}
              </p>
            </CardContent>
          </Card>
        );
      }

      default:
        return (
          <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${animationDelay}ms` }}>
            <CardContent className="py-8 text-center text-muted-foreground">
              {t('admin.dashboards.unknownComponent', 'Componente não suportado')}: {component.componentType}
            </CardContent>
          </Card>
        );
    }
  };

  if (!component.isVisible) return null;

  return (
    <div className={cn(widthClass, className)}>
      {renderComponent()}
    </div>
  );
}
