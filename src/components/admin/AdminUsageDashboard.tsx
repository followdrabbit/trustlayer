import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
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
  Activity,
  Brain,
  Cloud,
  Code,
  Shield,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  Calendar,
  Clock,
} from 'lucide-react';
import { format, subDays, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface UsageStats {
  totalUsers: number;
  activeUsersLast7Days: number;
  activeUsersLast30Days: number;
  totalAssessments: number;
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

export function AdminUsageDashboard() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UsageStats>({
    totalUsers: 0,
    activeUsersLast7Days: 0,
    activeUsersLast30Days: 0,
    totalAssessments: 0,
    assessmentsByDomain: [],
    recentActivity: [],
    mostUsedFeatures: [],
    frameworkUsage: [],
  });

  useEffect(() => {
    loadUsageStats();
  }, []);

  const loadUsageStats = async () => {
    try {
      setLoading(true);

      // Get total users
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true });

      // Get active users (users with answers in last 7 days)
      const last7Days = subDays(new Date(), 7).toISOString();
      const last30Days = subDays(new Date(), 30).toISOString();

      const { data: activeUsers7 } = await supabase
        .from('answers')
        .select('user_id')
        .gte('updated_at', last7Days);

      const { data: activeUsers30 } = await supabase
        .from('answers')
        .select('user_id')
        .gte('updated_at', last30Days);

      const uniqueActive7 = new Set(activeUsers7?.map(a => a.user_id) || []).size;
      const uniqueActive30 = new Set(activeUsers30?.map(a => a.user_id) || []).size;

      // Get total assessments (unique user+domain combinations with answers)
      const { data: assessmentsData } = await supabase
        .from('answers')
        .select('user_id, security_domain_id');

      const uniqueAssessments = new Set(
        assessmentsData?.map(a => `${a.user_id}-${a.security_domain_id}`) || []
      );

      // Assessments by domain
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

      // Recent activity (last 14 days)
      const recentActivity: { date: string; count: number }[] = [];
      for (let i = 13; i >= 0; i--) {
        const date = startOfDay(subDays(new Date(), i));
        const nextDate = startOfDay(subDays(new Date(), i - 1));
        
        const { count } = await supabase
          .from('answers')
          .select('id', { count: 'exact', head: true })
          .gte('updated_at', date.toISOString())
          .lt('updated_at', nextDate.toISOString());

        recentActivity.push({
          date: format(date, 'dd/MM', { locale: ptBR }),
          count: count || 0,
        });
      }

      // Get change logs for feature usage
      const { data: changeLogs } = await supabase
        .from('change_logs')
        .select('entity_type, action')
        .gte('created_at', last30Days);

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

      // Framework usage from answers
      const { data: frameworkData } = await supabase
        .from('answers')
        .select('framework_id');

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
        activeUsersLast7Days: uniqueActive7,
        activeUsersLast30Days: uniqueActive30,
        totalAssessments: uniqueAssessments.size,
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

  if (loading) {
    return (
      <div className="space-y-6">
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
    ? Math.round((stats.activeUsersLast30Days / stats.totalUsers) * 100) 
    : 0;

  return (
    <div className="space-y-6">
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
              {stats.activeUsersLast30Days} ativos nos últimos 30 dias
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuários Ativos (7d)</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeUsersLast7Days}</div>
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
            <CardTitle className="text-sm font-medium">Total de Avaliações</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAssessments}</div>
            <p className="text-xs text-muted-foreground">
              Avaliações iniciadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Domínios Ativos</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {stats.assessmentsByDomain.length > 0 ? (
                stats.assessmentsByDomain.map((d, i) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    {d.domain.split(' ')[0]}
                  </Badge>
                ))
              ) : (
                <span className="text-muted-foreground text-sm">Nenhum</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Domínios com avaliações
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Atividade nos Últimos 14 Dias
            </CardTitle>
            <CardDescription>
              Respostas registradas por dia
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
              Avaliações por Domínio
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
            Frameworks Mais Utilizados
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
              Recursos Mais Utilizados (30 dias)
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
