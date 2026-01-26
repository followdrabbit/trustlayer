import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lock, Loader2, Briefcase, Shield, Wrench, LayoutDashboard } from 'lucide-react';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { getDashboardWithComponents, CustomDashboard } from '@/lib/dashboardConfig';
import { DynamicComponentRenderer } from '@/components/dashboard/DynamicComponentRenderer';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { DomainSwitcher } from '@/components/DomainSwitcher';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { downloadHtmlReport } from '@/lib/htmlReportExport';

// Icon map for dynamic icons
const ICON_MAP: Record<string, typeof LayoutDashboard> = {
  'layout-dashboard': LayoutDashboard,
  'briefcase': Briefcase,
  'shield': Shield,
  'wrench': Wrench,
};

export default function DashboardDynamic() {
  const { dashboardKey } = useParams<{ dashboardKey: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { settings, loading: settingsLoading } = useSystemSettings();
  
  const [dashboard, setDashboard] = useState<CustomDashboard | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    isLoading,
    questionsLoading,
    isTransitioning,
    currentDomainInfo,
    metrics,
    criticalGaps,
    roadmap,
    frameworkCoverage,
    enabledFrameworks,
    selectedFrameworkIds,
    handleFrameworkSelectionChange,
    questionsForDashboard,
    answers,
  } = useDashboardMetrics();

  // Load dashboard configuration
  useEffect(() => {
    async function loadDashboard() {
      if (!dashboardKey) {
        setError('Dashboard key not provided');
        setDashboardLoading(false);
        return;
      }

      setDashboardLoading(true);
      setError(null);

      try {
        const data = await getDashboardWithComponents(dashboardKey);
        if (!data) {
          setError('Dashboard not found');
        } else if (!data.isEnabled) {
          setError('Dashboard is disabled');
        } else {
          setDashboard(data);
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
        setError('Failed to load dashboard');
      } finally {
        setDashboardLoading(false);
      }
    }

    loadDashboard();
  }, [dashboardKey]);

  // Check if dashboard is disabled by system settings
  const isDashboardDisabledByAdmin = () => {
    if (!dashboard) return false;
    
    switch (dashboard.dashboardKey) {
      case 'executive':
        return !settings.dashboard_executive_enabled;
      case 'grc':
        return !settings.dashboard_grc_enabled;
      case 'specialist':
        return !settings.dashboard_specialist_enabled;
      default:
        return false;
    }
  };

  // Get icon component
  const IconComponent = dashboard?.icon ? ICON_MAP[dashboard.icon] || LayoutDashboard : LayoutDashboard;

  // Handle export
  const handleExport = () => {
    if (!dashboard) return;
    
    const selectedFws = selectedFrameworkIds.length > 0 
      ? enabledFrameworks.filter(f => selectedFrameworkIds.includes(f.frameworkId))
      : enabledFrameworks;
    
    downloadHtmlReport({
      dashboardType: dashboard.dashboardKey as 'executive' | 'grc' | 'specialist',
      metrics,
      criticalGaps,
      frameworkCoverage,
      selectedFrameworks: selectedFws,
      roadmap,
      frameworkCategoryData: [],
      nistFunctionData: [],
      riskDistribution: [],
      coverageStats: {
        total: metrics.totalQuestions,
        answered: metrics.answeredQuestions,
        pending: metrics.totalQuestions - metrics.answeredQuestions,
        coverage: metrics.coverage,
      },
      generatedAt: new Date()
    });
  };

  // Loading state
  if (isLoading || questionsLoading || settingsLoading || dashboardLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Error state
  if (error || !dashboard) {
    return (
      <div className="space-y-6">
        <PageBreadcrumb 
          items={[
            { label: t('dashboard.dashboards'), href: '/dashboard' },
            { label: t('common.error'), icon: LayoutDashboard }
          ]} 
        />
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {error === 'Dashboard not found' 
                ? t('admin.dashboards.notFound', 'Dashboard não encontrado')
                : t('admin.dashboards.loadError', 'Erro ao carregar dashboard')}
            </h3>
            <p className="text-muted-foreground max-w-md mb-6">
              {error}
            </p>
            <Button onClick={() => navigate('/dashboard/executive')} variant="outline">
              {t('admin.dashboards.goToExecutive', 'Ir para Dashboard Executivo')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Disabled by admin state
  if (isDashboardDisabledByAdmin()) {
    return (
      <div className="space-y-6">
        <PageBreadcrumb 
          items={[
            { label: t('dashboard.dashboards'), href: '/dashboard' },
            { label: dashboard.name, icon: IconComponent }
          ]} 
        />
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {t('admin.dashboards.disabledTitle', 'Dashboard Desabilitado')}
            </h3>
            <p className="text-muted-foreground max-w-md mb-6">
              {t('admin.dashboards.disabledMessage', 'Este dashboard foi desabilitado pelo administrador do sistema.')}
            </p>
            <Button onClick={() => navigate('/dashboard/executive')} variant="outline">
              {t('admin.dashboards.goToExecutive', 'Ir para Dashboard Executivo')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Sort components by position
  const sortedComponents = [...(dashboard.components || [])].sort((a, b) => {
    if (a.positionRow !== b.positionRow) return a.positionRow - b.positionRow;
    return a.positionCol - b.positionCol;
  });

  // Grid columns class
  const gridColumnsClass = dashboard.layoutConfig.columns === 1 
    ? 'grid-cols-1' 
    : dashboard.layoutConfig.columns === 3 
      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      : dashboard.layoutConfig.columns === 4
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 md:grid-cols-2';

  return (
    <div 
      className={cn(
        "space-y-6 transition-all duration-300 ease-out",
        isTransitioning && "opacity-50 scale-[0.99] blur-[1px]"
      )}
    >
      {/* Breadcrumb */}
      <PageBreadcrumb 
        items={[
          { label: t('dashboard.dashboards'), href: '/dashboard' },
          { label: dashboard.name, icon: IconComponent }
        ]} 
      />

      {/* Header */}
      <DashboardHeader
        title={dashboard.name}
        subtitle={dashboard.description || ''}
        icon={IconComponent}
        domainSwitcher={dashboard.filtersConfig.showDomainSwitcher ? <DomainSwitcher variant="badge" /> : undefined}
        onExport={dashboard.filtersConfig.showExport ? handleExport : undefined}
        exportLabel={t('dashboard.exportReport', 'Exportar Relatório')}
        exportFormat={dashboard.filtersConfig.exportFormat}
      />

      {/* Dynamic Components Grid */}
      <div className={cn("grid gap-4 md:gap-6", gridColumnsClass)}>
        {sortedComponents.map((component) => (
          <DynamicComponentRenderer
            key={component.id}
            component={component}
            metrics={metrics}
            criticalGaps={criticalGaps}
            roadmap={roadmap}
            frameworkCoverage={frameworkCoverage}
            enabledFrameworks={enabledFrameworks}
            selectedFrameworkIds={selectedFrameworkIds}
            onFrameworkSelectionChange={handleFrameworkSelectionChange}
            securityDomainId={currentDomainInfo?.domainId || 'AI_SECURITY'}
            answers={answers}
          />
        ))}
      </div>
    </div>
  );
}
