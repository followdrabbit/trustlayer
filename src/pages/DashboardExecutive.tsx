import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { ExecutiveDashboard } from '@/components/ExecutiveDashboard';
import MaturityTrendChart from '@/components/MaturityTrendChart';
import { PeriodComparisonCard } from '@/components/dashboard';
import { DomainSwitcher } from '@/components/DomainSwitcher';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { cn } from '@/lib/utils';
import { Briefcase, Lock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function DashboardExecutive() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { settings, loading: settingsLoading } = useSystemSettings();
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

  // Redirect if dashboard is disabled
  useEffect(() => {
    if (!settingsLoading && !settings.dashboard_executive_enabled) {
      // Keep on page but show disabled message
    }
  }, [settings.dashboard_executive_enabled, settingsLoading, navigate]);

  if (isLoading || questionsLoading || settingsLoading) {
    return <div className="flex items-center justify-center h-64">{t('dashboard.loading')}</div>;
  }

  // Show disabled state
  if (!settings.dashboard_executive_enabled) {
    return (
      <div className="space-y-6">
        <PageBreadcrumb 
          items={[
            { label: t('dashboard.dashboards'), href: '/dashboard' },
            { label: t('navigation.executive'), icon: Briefcase }
          ]} 
        />
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Dashboard Desabilitado</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              O Dashboard Executivo foi desabilitado pelo administrador do sistema. Entre em contato com o administrador para mais informações.
            </p>
            <Button onClick={() => navigate('/dashboard/grc')} variant="outline">
              Ir para Dashboard GRC
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
          { label: t('navigation.executive'), icon: Briefcase }
        ]} 
      />

      <ExecutiveDashboard
        metrics={metrics}
        criticalGaps={criticalGaps}
        roadmap={roadmap}
        frameworkCoverage={frameworkCoverage}
        enabledFrameworks={enabledFrameworks}
        selectedFrameworkIds={selectedFrameworkIds}
        onFrameworkSelectionChange={handleFrameworkSelectionChange}
        activeQuestions={questionsForDashboard}
        domainSwitcher={<DomainSwitcher variant="badge" />}
        securityDomainId={currentDomainInfo?.domainId || 'AI_SECURITY'}
        answers={answers}
      />

      {/* Period Comparison */}
      <PeriodComparisonCard 
        securityDomainId={currentDomainInfo?.domainId}
        className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500" 
      />

      {/* Maturity Trend Chart */}
      <MaturityTrendChart className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-100" />
    </div>
  );
}
