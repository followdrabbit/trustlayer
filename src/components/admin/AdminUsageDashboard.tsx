import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  Users,
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Shield,
  FileSpreadsheet,
  Download,
  FileText,
} from 'lucide-react';
import { format, subDays, subMonths, subYears, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DashboardFilterBar } from '@/components/dashboard/DashboardFilterBar';
import { toast } from 'sonner';
import ExcelJS from 'exceljs';

type PeriodFilter = '7d' | '30d' | '90d' | '1y';

interface UsageStats {
  totalUsers: number;
  activeUsersInPeriod: number;
  activeUsersPreviousPeriod: number;
  totalAssessments: number;
  assessmentsPreviousPeriod: number;
  totalAnswers: number;
  answersPreviousPeriod: number;
  assessmentsByDomain: { domain: string; count: number; color: string }[];
  recentActivity: { date: string; count: number }[];
  mostUsedFeatures: { feature: string; count: number; icon: string }[];
  frameworkUsage: { framework: string; count: number }[];
}

const DOMAIN_COLORS: Record<string, string> = {
  'AI_SECURITY': 'hsl(var(--chart-1))',
  'CLOUD_SECURITY': 'hsl(var(--chart-2))',
  'DEVSECOPS': 'hsl(var(--chart-3))',
};

const DOMAIN_LABELS: Record<string, string> = {
  'AI_SECURITY': 'AI Security',
  'CLOUD_SECURITY': 'Cloud Security',
  'DEVSECOPS': 'DevSecOps',
};

const PERIOD_FILTERS = [
  { value: '7d', label: '7 dias' },
  { value: '30d', label: '30 dias' },
  { value: '90d', label: '90 dias' },
  { value: '1y', label: '1 ano' },
];

type DomainFilter = 'all' | 'AI_SECURITY' | 'CLOUD_SECURITY' | 'DEVSECOPS';

const DOMAIN_FILTERS: { value: DomainFilter; label: string }[] = [
  { value: 'all', label: 'Todos os Domínios' },
  { value: 'AI_SECURITY', label: 'AI Security' },
  { value: 'CLOUD_SECURITY', label: 'Cloud Security' },
  { value: 'DEVSECOPS', label: 'DevSecOps' },
];

const getPeriodStartDate = (period: PeriodFilter): Date => {
  switch (period) {
    case '7d': return subDays(new Date(), 7);
    case '30d': return subDays(new Date(), 30);
    case '90d': return subDays(new Date(), 90);
    case '1y': return subYears(new Date(), 1);
  }
};

const getPreviousPeriodDates = (period: PeriodFilter): { start: Date; end: Date } => {
  const currentStart = getPeriodStartDate(period);
  switch (period) {
    case '7d': 
      return { start: subDays(currentStart, 7), end: currentStart };
    case '30d': 
      return { start: subDays(currentStart, 30), end: currentStart };
    case '90d': 
      return { start: subDays(currentStart, 90), end: currentStart };
    case '1y': 
      return { start: subYears(currentStart, 1), end: currentStart };
  }
};

const getActivityDays = (period: PeriodFilter): number => {
  switch (period) {
    case '7d': return 7;
    case '30d': return 14;
    case '90d': return 30;
    case '1y': return 12;
  }
};

export function AdminUsageDashboard() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<PeriodFilter>('30d');
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('all');
  const [stats, setStats] = useState<UsageStats>({
    totalUsers: 0,
    activeUsersInPeriod: 0,
    activeUsersPreviousPeriod: 0,
    totalAssessments: 0,
    assessmentsPreviousPeriod: 0,
    totalAnswers: 0,
    answersPreviousPeriod: 0,
    assessmentsByDomain: [],
    recentActivity: [],
    mostUsedFeatures: [],
    frameworkUsage: [],
  });

  useEffect(() => {
    loadUsageStats();
  }, [period, domainFilter]);

  const loadUsageStats = async () => {
    try {
      setLoading(true);
      const periodStart = getPeriodStartDate(period).toISOString();
      const previousPeriod = getPreviousPeriodDates(period);
      const previousStart = previousPeriod.start.toISOString();
      const previousEnd = previousPeriod.end.toISOString();

      // Get total users
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true });

      // Get active users in selected period (with domain filter)
      let activeUsersQuery = supabase
        .from('answers')
        .select('user_id')
        .gte('updated_at', periodStart);
      if (domainFilter !== 'all') {
        activeUsersQuery = activeUsersQuery.eq('security_domain_id', domainFilter);
      }
      const { data: activeUsersData } = await activeUsersQuery;

      const uniqueActiveInPeriod = new Set(activeUsersData?.map(a => a.user_id) || []).size;

      // Get active users in previous period (with domain filter)
      let previousActiveUsersQuery = supabase
        .from('answers')
        .select('user_id')
        .gte('updated_at', previousStart)
        .lt('updated_at', previousEnd);
      if (domainFilter !== 'all') {
        previousActiveUsersQuery = previousActiveUsersQuery.eq('security_domain_id', domainFilter);
      }
      const { data: previousActiveUsersData } = await previousActiveUsersQuery;

      const uniqueActivePreviousPeriod = new Set(previousActiveUsersData?.map(a => a.user_id) || []).size;

      // Get total assessments in period (with domain filter)
      let assessmentsQuery = supabase
        .from('answers')
        .select('user_id, security_domain_id')
        .gte('updated_at', periodStart);
      if (domainFilter !== 'all') {
        assessmentsQuery = assessmentsQuery.eq('security_domain_id', domainFilter);
      }
      const { data: assessmentsData } = await assessmentsQuery;

      const uniqueAssessments = new Set(
        assessmentsData?.map(a => `${a.user_id}-${a.security_domain_id}`) || []
      );
      const totalAnswers = assessmentsData?.length || 0;

      // Get assessments in previous period (with domain filter)
      let previousAssessmentsQuery = supabase
        .from('answers')
        .select('user_id, security_domain_id')
        .gte('updated_at', previousStart)
        .lt('updated_at', previousEnd);
      if (domainFilter !== 'all') {
        previousAssessmentsQuery = previousAssessmentsQuery.eq('security_domain_id', domainFilter);
      }
      const { data: previousAssessmentsData } = await previousAssessmentsQuery;

      const uniquePreviousAssessments = new Set(
        previousAssessmentsData?.map(a => `${a.user_id}-${a.security_domain_id}`) || []
      );
      const previousAnswers = previousAssessmentsData?.length || 0;

      // Assessments by domain in period
      const domainCounts: Record<string, number> = {};
      assessmentsData?.forEach(a => {
        const domain = a.security_domain_id || 'AI_SECURITY';
        domainCounts[domain] = (domainCounts[domain] || 0) + 1;
      });

      const assessmentsByDomain = Object.entries(domainCounts).map(([domain, count]) => ({
        domain: DOMAIN_LABELS[domain] || domain,
        count,
        color: DOMAIN_COLORS[domain] || 'hsl(var(--chart-4))',
      }));

      // Recent activity based on period (with domain filter)
      const recentActivity: { date: string; count: number }[] = [];
      const activityPoints = getActivityDays(period);
      
      if (period === '1y') {
        // Monthly aggregation for 1 year
        for (let i = 11; i >= 0; i--) {
          const monthStart = subMonths(startOfDay(new Date()), i);
          const monthEnd = subMonths(startOfDay(new Date()), i - 1);
          
          let monthQuery = supabase
            .from('answers')
            .select('id', { count: 'exact', head: true })
            .gte('updated_at', monthStart.toISOString())
            .lt('updated_at', monthEnd.toISOString());
          if (domainFilter !== 'all') {
            monthQuery = monthQuery.eq('security_domain_id', domainFilter);
          }
          const { count } = await monthQuery;

          recentActivity.push({
            date: format(monthStart, 'MMM', { locale: ptBR }),
            count: count || 0,
          });
        }
      } else {
        // Daily aggregation for other periods
        for (let i = activityPoints - 1; i >= 0; i--) {
          const date = startOfDay(subDays(new Date(), i));
          const nextDate = startOfDay(subDays(new Date(), i - 1));
          
          let dayQuery = supabase
            .from('answers')
            .select('id', { count: 'exact', head: true })
            .gte('updated_at', date.toISOString())
            .lt('updated_at', nextDate.toISOString());
          if (domainFilter !== 'all') {
            dayQuery = dayQuery.eq('security_domain_id', domainFilter);
          }
          const { count } = await dayQuery;

          recentActivity.push({
            date: format(date, 'dd/MM', { locale: ptBR }),
            count: count || 0,
          });
        }
      }

      // Get change logs for feature usage in period
      const { data: changeLogs } = await supabase
        .from('change_logs')
        .select('entity_type, action')
        .gte('created_at', periodStart);

      const featureUsage: Record<string, number> = {};
      changeLogs?.forEach(log => {
        const key = `${log.entity_type}:${log.action}`;
        featureUsage[key] = (featureUsage[key] || 0) + 1;
      });

      const mostUsedFeatures = Object.entries(featureUsage)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([feature, count]) => ({
          feature: formatFeatureName(feature),
          count,
          icon: getFeatureIcon(feature),
        }));

      // Framework usage from answers in period (with domain filter)
      let frameworkQuery = supabase
        .from('answers')
        .select('framework_id')
        .gte('updated_at', periodStart);
      if (domainFilter !== 'all') {
        frameworkQuery = frameworkQuery.eq('security_domain_id', domainFilter);
      }
      const { data: frameworkData } = await frameworkQuery;

      const frameworkCounts: Record<string, number> = {};
      frameworkData?.forEach(a => {
        if (a.framework_id) {
          frameworkCounts[a.framework_id] = (frameworkCounts[a.framework_id] || 0) + 1;
        }
      });

      const frameworkUsage = Object.entries(frameworkCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([framework, count]) => ({
          framework: framework.replace(/_/g, ' '),
          count,
        }));

      setStats({
        totalUsers: totalUsers || 0,
        activeUsersInPeriod: uniqueActiveInPeriod,
        activeUsersPreviousPeriod: uniqueActivePreviousPeriod,
        totalAssessments: uniqueAssessments.size,
        assessmentsPreviousPeriod: uniquePreviousAssessments.size,
        totalAnswers,
        answersPreviousPeriod: previousAnswers,
        assessmentsByDomain,
        recentActivity,
        mostUsedFeatures,
        frameworkUsage,
      });
    } catch (error) {
      console.error('Error loading usage stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTrend = (current: number, previous: number): { percentage: number; direction: 'up' | 'down' | 'neutral' } => {
    if (previous === 0) {
      return { percentage: current > 0 ? 100 : 0, direction: current > 0 ? 'up' : 'neutral' };
    }
    const change = ((current - previous) / previous) * 100;
    return {
      percentage: Math.abs(Math.round(change)),
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
    };
  };

  const TrendIndicator = ({ current, previous, positiveIsGood = true }: { current: number; previous: number; positiveIsGood?: boolean }) => {
    const trend = calculateTrend(current, previous);
    
    if (trend.direction === 'neutral') {
      return (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Minus className="h-3 w-3" />
          Sem alteração
        </span>
      );
    }
    
    const isPositive = trend.direction === 'up';
    const isGood = positiveIsGood ? isPositive : !isPositive;
    
    return (
      <span className={`flex items-center gap-1 text-xs ${isGood ? 'text-success' : 'text-destructive'}`}>
        {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
        {trend.percentage}% vs período anterior
      </span>
    );
  };

  const getPeriodLabel = () => {
    const filter = PERIOD_FILTERS.find(f => f.value === period);
    return filter?.label || '30 dias';
  };

  const formatFeatureName = (feature: string): string => {
    const [entity, action] = feature.split(':');
    const entityLabels: Record<string, string> = {
      'answer': 'Respostas',
      'assessment': 'Avaliações',
      'framework': 'Frameworks',
      'question': 'Questões',
      'export': 'Exportações',
      'domain': 'Domínios',
    };
    const actionLabels: Record<string, string> = {
      'create': 'Criação',
      'update': 'Atualização',
      'delete': 'Exclusão',
      'export': 'Exportação',
    };
    return `${entityLabels[entity] || entity} - ${actionLabels[action] || action}`;
  };

  const getFeatureIcon = (feature: string): string => {
    const [entity] = feature.split(':');
    const icons: Record<string, string> = {
      'answer': 'clipboard',
      'assessment': 'file',
      'framework': 'shield',
      'question': 'help',
      'export': 'download',
    };
    return icons[entity] || 'activity';
  };

  const exportToCSV = () => {
    try {
      const periodLabel = getPeriodLabel();
      const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm');
      
      // Build CSV content
      let csv = `Dashboard de Uso - ${periodLabel}\n`;
      csv += `Exportado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}\n\n`;
      
      // KPIs
      csv += `MÉTRICAS GERAIS\n`;
      csv += `Métrica,Valor\n`;
      csv += `Usuários Totais,${stats.totalUsers}\n`;
      csv += `Usuários Ativos (${periodLabel}),${stats.activeUsersInPeriod}\n`;
      csv += `Avaliações (${periodLabel}),${stats.totalAssessments}\n`;
      csv += `Taxa de Engajamento,${stats.totalUsers > 0 ? Math.round((stats.activeUsersInPeriod / stats.totalUsers) * 100) : 0}%\n\n`;
      
      // Assessments by domain
      csv += `AVALIAÇÕES POR DOMÍNIO\n`;
      csv += `Domínio,Quantidade\n`;
      stats.assessmentsByDomain.forEach(d => {
        csv += `${d.domain},${d.count}\n`;
      });
      csv += `\n`;
      
      // Activity timeline
      csv += `ATIVIDADE NO PERÍODO\n`;
      csv += `Data,Respostas\n`;
      stats.recentActivity.forEach(a => {
        csv += `${a.date},${a.count}\n`;
      });
      csv += `\n`;
      
      // Framework usage
      csv += `FRAMEWORKS MAIS UTILIZADOS\n`;
      csv += `Framework,Quantidade\n`;
      stats.frameworkUsage.forEach(f => {
        csv += `${f.framework},${f.count}\n`;
      });
      csv += `\n`;
      
      // Features
      csv += `RECURSOS MAIS UTILIZADOS\n`;
      csv += `Recurso,Quantidade\n`;
      stats.mostUsedFeatures.forEach(f => {
        csv += `${f.feature},${f.count}\n`;
      });
      
      // Download
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dashboard-uso_${periodLabel.replace(' ', '-')}_${timestamp}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      toast.success('CSV exportado com sucesso!');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast.error('Erro ao exportar CSV');
    }
  };

  const exportToExcel = async () => {
    try {
      const periodLabel = getPeriodLabel();
      const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm');
      
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Shield Assess';
      workbook.created = new Date();
      
      // Summary sheet
      const summarySheet = workbook.addWorksheet('Resumo');
      summarySheet.columns = [
        { header: 'Métrica', key: 'metric', width: 35 },
        { header: 'Valor', key: 'value', width: 20 },
      ];
      
      summarySheet.addRow({ metric: 'Período', value: periodLabel });
      summarySheet.addRow({ metric: 'Data de Exportação', value: format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) });
      summarySheet.addRow({ metric: '', value: '' });
      summarySheet.addRow({ metric: 'Usuários Totais', value: stats.totalUsers });
      summarySheet.addRow({ metric: `Usuários Ativos (${periodLabel})`, value: stats.activeUsersInPeriod });
      summarySheet.addRow({ metric: `Avaliações (${periodLabel})`, value: stats.totalAssessments });
      summarySheet.addRow({ metric: 'Taxa de Engajamento', value: `${stats.totalUsers > 0 ? Math.round((stats.activeUsersInPeriod / stats.totalUsers) * 100) : 0}%` });
      
      // Style header
      summarySheet.getRow(1).font = { bold: true };
      summarySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
      summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      
      // Domains sheet
      const domainsSheet = workbook.addWorksheet('Domínios');
      domainsSheet.columns = [
        { header: 'Domínio', key: 'domain', width: 25 },
        { header: 'Quantidade', key: 'count', width: 15 },
      ];
      stats.assessmentsByDomain.forEach(d => {
        domainsSheet.addRow({ domain: d.domain, count: d.count });
      });
      domainsSheet.getRow(1).font = { bold: true };
      domainsSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
      domainsSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      
      // Activity sheet
      const activitySheet = workbook.addWorksheet('Atividade');
      activitySheet.columns = [
        { header: 'Data', key: 'date', width: 15 },
        { header: 'Respostas', key: 'count', width: 15 },
      ];
      stats.recentActivity.forEach(a => {
        activitySheet.addRow({ date: a.date, count: a.count });
      });
      activitySheet.getRow(1).font = { bold: true };
      activitySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
      activitySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      
      // Frameworks sheet
      const frameworksSheet = workbook.addWorksheet('Frameworks');
      frameworksSheet.columns = [
        { header: 'Framework', key: 'framework', width: 30 },
        { header: 'Quantidade', key: 'count', width: 15 },
      ];
      stats.frameworkUsage.forEach(f => {
        frameworksSheet.addRow({ framework: f.framework, count: f.count });
      });
      frameworksSheet.getRow(1).font = { bold: true };
      frameworksSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
      frameworksSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      
      // Features sheet
      const featuresSheet = workbook.addWorksheet('Recursos');
      featuresSheet.columns = [
        { header: 'Recurso', key: 'feature', width: 35 },
        { header: 'Quantidade', key: 'count', width: 15 },
      ];
      stats.mostUsedFeatures.forEach(f => {
        featuresSheet.addRow({ feature: f.feature, count: f.count });
      });
      featuresSheet.getRow(1).font = { bold: true };
      featuresSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
      featuresSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      
      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dashboard-uso_${periodLabel.replace(' ', '-')}_${timestamp}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
      
      toast.success('Excel exportado com sucesso!');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      toast.error('Erro ao exportar Excel');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex gap-2">
          {PERIOD_FILTERS.map((_, i) => (
            <Skeleton key={i} className="h-6 w-16" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[200px] w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[200px] w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const activeUserPercentage = stats.totalUsers > 0 
    ? Math.round((stats.activeUsersInPeriod / stats.totalUsers) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      {/* Period Filter, Domain Filter and Export Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <DashboardFilterBar
            filters={PERIOD_FILTERS.map(f => ({
              value: f.value,
              label: f.label,
            }))}
            activeFilter={period}
            onFilterChange={(value) => setPeriod(value as PeriodFilter)}
          />
          
          {/* Domain Filter */}
          <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-lg">
            {DOMAIN_FILTERS.map((filter) => (
              <Button
                key={filter.value}
                variant={domainFilter === filter.value ? "default" : "ghost"}
                size="sm"
                onClick={() => setDomainFilter(filter.value)}
                className="h-8 text-xs gap-1.5"
              >
                {filter.value !== 'all' && (
                  <div 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: DOMAIN_COLORS[filter.value] || 'hsl(var(--primary))' }}
                  />
                )}
                {filter.value === 'all' && <Shield className="h-3 w-3" />}
                <span className="hidden sm:inline">{filter.label}</span>
                <span className="sm:hidden">
                  {filter.value === 'all' ? 'Todos' : filter.label.split(' ')[0]}
                </span>
              </Button>
            ))}
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={exportToCSV}
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={exportToExcel}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            Excel
          </Button>
        </div>
      </div>
      
      {/* Active Domain Filter Badge */}
      {domainFilter !== 'all' && (
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1.5 py-1">
            <div 
              className="w-2 h-2 rounded-full" 
              style={{ backgroundColor: DOMAIN_COLORS[domainFilter] }}
            />
            Filtrando por: {DOMAIN_LABELS[domainFilter]}
            <Button
              variant="ghost"
              size="sm"
              className="h-4 w-4 p-0 ml-1 hover:bg-transparent"
              onClick={() => setDomainFilter('all')}
            >
              ×
            </Button>
          </Badge>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuários Totais</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeUsersInPeriod} ativos em {getPeriodLabel()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuários Ativos ({getPeriodLabel()})</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeUsersInPeriod}</div>
            <div className="mt-1">
              <TrendIndicator 
                current={stats.activeUsersInPeriod} 
                previous={stats.activeUsersPreviousPeriod} 
              />
            </div>
            <div className="mt-2">
              <Progress value={activeUserPercentage} className="h-1" />
              <p className="text-xs text-muted-foreground mt-1">
                {activeUserPercentage}% de engajamento
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avaliações ({getPeriodLabel()})</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAssessments}</div>
            <TrendIndicator 
              current={stats.totalAssessments} 
              previous={stats.assessmentsPreviousPeriod} 
            />
            <p className="text-xs text-muted-foreground mt-1">
              {stats.totalAnswers} respostas registradas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Respostas ({getPeriodLabel()})</CardTitle>
            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAnswers}</div>
            <TrendIndicator 
              current={stats.totalAnswers} 
              previous={stats.answersPreviousPeriod} 
            />
            <p className="text-xs text-muted-foreground mt-1">
              {stats.assessmentsByDomain.length} domínios ativos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Period Comparison Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Comparativo de Períodos
          </CardTitle>
          <CardDescription>
            {getPeriodLabel()} atual vs {getPeriodLabel()} anterior
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Active Users Comparison */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Usuários Ativos</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-primary/10 p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Atual</p>
                  <p className="text-xl font-bold text-primary">{stats.activeUsersInPeriod}</p>
                </div>
                <div className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Anterior</p>
                  <p className="text-xl font-bold text-muted-foreground">{stats.activeUsersPreviousPeriod}</p>
                </div>
              </div>
              <div className="flex justify-center">
                <TrendIndicator 
                  current={stats.activeUsersInPeriod} 
                  previous={stats.activeUsersPreviousPeriod} 
                />
              </div>
            </div>

            {/* Assessments Comparison */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Avaliações</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-primary/10 p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Atual</p>
                  <p className="text-xl font-bold text-primary">{stats.totalAssessments}</p>
                </div>
                <div className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Anterior</p>
                  <p className="text-xl font-bold text-muted-foreground">{stats.assessmentsPreviousPeriod}</p>
                </div>
              </div>
              <div className="flex justify-center">
                <TrendIndicator 
                  current={stats.totalAssessments} 
                  previous={stats.assessmentsPreviousPeriod} 
                />
              </div>
            </div>

            {/* Answers Comparison */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Respostas</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-primary/10 p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Atual</p>
                  <p className="text-xl font-bold text-primary">{stats.totalAnswers}</p>
                </div>
                <div className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Anterior</p>
                  <p className="text-xl font-bold text-muted-foreground">{stats.answersPreviousPeriod}</p>
                </div>
              </div>
              <div className="flex justify-center">
                <TrendIndicator 
                  current={stats.totalAnswers} 
                  previous={stats.answersPreviousPeriod} 
                />
              </div>
            </div>

            {/* Engagement Rate Comparison */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Taxa de Engajamento</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-primary/10 p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Atual</p>
                  <p className="text-xl font-bold text-primary">{activeUserPercentage}%</p>
                </div>
                <div className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Anterior</p>
                  <p className="text-xl font-bold text-muted-foreground">
                    {stats.totalUsers > 0 ? Math.round((stats.activeUsersPreviousPeriod / stats.totalUsers) * 100) : 0}%
                  </p>
                </div>
              </div>
              <div className="flex justify-center">
                <TrendIndicator 
                  current={activeUserPercentage} 
                  previous={stats.totalUsers > 0 ? Math.round((stats.activeUsersPreviousPeriod / stats.totalUsers) * 100) : 0} 
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comparative Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Gráfico Comparativo
          </CardTitle>
          <CardDescription>
            Métricas do período atual vs período anterior
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  {
                    metric: 'Usuários Ativos',
                    atual: stats.activeUsersInPeriod,
                    anterior: stats.activeUsersPreviousPeriod,
                  },
                  {
                    metric: 'Avaliações',
                    atual: stats.totalAssessments,
                    anterior: stats.assessmentsPreviousPeriod,
                  },
                  {
                    metric: 'Respostas',
                    atual: stats.totalAnswers,
                    anterior: stats.answersPreviousPeriod,
                  },
                ]}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                barCategoryGap="20%"
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="metric" 
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                  labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                  formatter={(value: number, name: string) => [
                    value.toLocaleString('pt-BR'),
                    name === 'atual' ? `Período Atual (${getPeriodLabel()})` : `Período Anterior`,
                  ]}
                />
                <Bar 
                  dataKey="atual" 
                  name="atual"
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]}
                  maxBarSize={60}
                />
                <Bar 
                  dataKey="anterior" 
                  name="anterior"
                  fill="hsl(var(--muted-foreground))" 
                  radius={[4, 4, 0, 0]}
                  opacity={0.5}
                  maxBarSize={60}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-primary" />
              <span className="text-sm text-muted-foreground">Período Atual</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-muted-foreground opacity-50" />
              <span className="text-sm text-muted-foreground">Período Anterior</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Atividade ({getPeriodLabel()})
            </CardTitle>
            <CardDescription>
              {period === '1y' ? 'Respostas registradas por mês' : 'Respostas registradas por dia'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.recentActivity}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 10 }}
                    className="text-muted-foreground"
                  />
                  <YAxis 
                    tick={{ fontSize: 10 }}
                    className="text-muted-foreground"
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Assessments by Domain */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Avaliações por Domínio ({getPeriodLabel()})
            </CardTitle>
            <CardDescription>
              Distribuição das avaliações entre domínios
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              {stats.assessmentsByDomain.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.assessmentsByDomain}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="count"
                      nameKey="domain"
                      label={({ domain }) => domain}
                    >
                      {stats.assessmentsByDomain.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  Nenhuma avaliação registrada
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Framework Usage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            Frameworks Mais Utilizados ({getPeriodLabel()})
          </CardTitle>
          <CardDescription>
            Top 6 frameworks por número de respostas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            {stats.frameworkUsage.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.frameworkUsage} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis 
                    dataKey="framework" 
                    type="category" 
                    width={120}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="hsl(var(--primary))" 
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                Nenhum uso de framework registrado
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Most Used Features */}
      {stats.mostUsedFeatures.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Recursos Mais Utilizados ({getPeriodLabel()})
            </CardTitle>
            <CardDescription>
              Ações mais frequentes registradas no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.mostUsedFeatures.map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-muted">
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{feature.feature}</p>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={(feature.count / stats.mostUsedFeatures[0].count) * 100} 
                        className="h-1.5 flex-1"
                      />
                      <span className="text-xs text-muted-foreground w-12 text-right">
                        {feature.count}x
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
