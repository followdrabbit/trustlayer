import { useMemo, useRef, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TrendingUp, TrendingDown, Users, Activity, Calendar, Clock, FileDown, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format, subDays, startOfMonth, eachDayOfInterval, eachMonthOfInterval, subMonths, isWithinInterval } from 'date-fns';
import { ptBR, es, enUS } from 'date-fns/locale';
import i18n from '@/i18n';
import { generateUserAnalyticsPDF, UserAnalyticsReportData } from '@/lib/userAnalyticsPdfExport';
import { toast } from 'sonner';

interface UserData {
  id: string;
  created_at: string;
  last_login_at: string | null;
  is_active: boolean;
  user_roles: Array<{ role: string }>;
}

interface UserAnalyticsChartsProps {
  users: UserData[];
  className?: string;
}

const getDateLocale = () => {
  const lang = i18n.language;
  if (lang.startsWith('pt')) return ptBR;
  if (lang.startsWith('es')) return es;
  return enUS;
};

// Theme-aware colors using CSS variables
const CHART_COLORS = {
  primary: 'hsl(var(--primary))',
  success: 'hsl(var(--success))',
  destructive: 'hsl(var(--destructive))',
  warning: 'hsl(142, 76%, 36%)',
  muted: 'hsl(var(--muted-foreground))',
  accent: 'hsl(var(--accent))',
};

const ROLE_COLORS: Record<string, string> = {
  admin: 'hsl(var(--destructive))',
  moderator: 'hsl(35, 92%, 50%)',
  user: 'hsl(var(--primary))',
};

const STATUS_COLORS = {
  active: 'hsl(var(--success))',
  inactive: 'hsl(var(--muted-foreground))',
};

export function UserAnalyticsCharts({ users, className }: UserAnalyticsChartsProps) {
  const { t } = useTranslation();
  const dateLocale = getDateLocale();
  const chartsRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Calculate growth data (last 30 days)
  const growthData = useMemo(() => {
    const today = new Date();
    const thirtyDaysAgo = subDays(today, 30);
    
    const days = eachDayOfInterval({ start: thirtyDaysAgo, end: today });
    
    return days.map(day => {
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);
      
      const newUsers = users.filter(u => {
        const created = new Date(u.created_at);
        return isWithinInterval(created, { start: dayStart, end: dayEnd });
      }).length;
      
      const activeLogins = users.filter(u => {
        if (!u.last_login_at) return false;
        const login = new Date(u.last_login_at);
        return isWithinInterval(login, { start: dayStart, end: dayEnd });
      }).length;
      
      return {
        date: format(day, 'dd/MM', { locale: dateLocale }),
        fullDate: format(day, 'PPP', { locale: dateLocale }),
        newUsers,
        activeLogins,
      };
    });
  }, [users, dateLocale]);

  // Calculate monthly growth (last 6 months)
  const monthlyGrowthData = useMemo(() => {
    const today = new Date();
    const sixMonthsAgo = subMonths(startOfMonth(today), 5);
    
    const months = eachMonthOfInterval({ start: sixMonthsAgo, end: today });
    
    let cumulativeTotal = 0;
    
    // Count users before the period
    cumulativeTotal = users.filter(u => {
      const created = new Date(u.created_at);
      return created < sixMonthsAgo;
    }).length;
    
    return months.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0, 23, 59, 59, 999);
      
      const newUsers = users.filter(u => {
        const created = new Date(u.created_at);
        return isWithinInterval(created, { start: monthStart, end: monthEnd });
      }).length;
      
      cumulativeTotal += newUsers;
      
      return {
        month: format(month, 'MMM', { locale: dateLocale }),
        fullMonth: format(month, 'MMMM yyyy', { locale: dateLocale }),
        newUsers,
        totalUsers: cumulativeTotal,
      };
    });
  }, [users, dateLocale]);

  // Role distribution
  const roleDistribution = useMemo(() => {
    const distribution: Record<string, number> = { admin: 0, moderator: 0, user: 0 };
    
    users.forEach(u => {
      const role = u.user_roles[0]?.role || 'user';
      distribution[role] = (distribution[role] || 0) + 1;
    });
    
    return Object.entries(distribution).map(([role, count]) => ({
      name: t(`admin.userManagement.roles.${role}`),
      role,
      value: count,
      percentage: users.length > 0 ? Math.round((count / users.length) * 100) : 0,
    }));
  }, [users, t]);

  // Status distribution
  const statusDistribution = useMemo(() => {
    const active = users.filter(u => u.is_active).length;
    const inactive = users.length - active;
    
    return [
      { 
        name: t('admin.userManagement.statusActive'), 
        value: active, 
        status: 'active',
        percentage: users.length > 0 ? Math.round((active / users.length) * 100) : 0 
      },
      { 
        name: t('admin.userManagement.statusInactive'), 
        value: inactive, 
        status: 'inactive',
        percentage: users.length > 0 ? Math.round((inactive / users.length) * 100) : 0 
      },
    ];
  }, [users, t]);

  // Activity metrics
  const activityMetrics = useMemo(() => {
    const today = new Date();
    const sevenDaysAgo = subDays(today, 7);
    const thirtyDaysAgo = subDays(today, 30);
    
    const activeLastWeek = users.filter(u => {
      if (!u.last_login_at) return false;
      const login = new Date(u.last_login_at);
      return login >= sevenDaysAgo;
    }).length;
    
    const activeLastMonth = users.filter(u => {
      if (!u.last_login_at) return false;
      const login = new Date(u.last_login_at);
      return login >= thirtyDaysAgo;
    }).length;
    
    const neverLoggedIn = users.filter(u => !u.last_login_at).length;
    
    const newThisMonth = users.filter(u => {
      const created = new Date(u.created_at);
      return created >= startOfMonth(today);
    }).length;
    
    // Growth rate compared to previous month
    const lastMonth = subMonths(startOfMonth(today), 1);
    const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
    const newLastMonth = users.filter(u => {
      const created = new Date(u.created_at);
      return created >= lastMonth && created <= lastMonthEnd;
    }).length;
    
    const growthRate = newLastMonth > 0 
      ? Math.round(((newThisMonth - newLastMonth) / newLastMonth) * 100)
      : newThisMonth > 0 ? 100 : 0;
    
    return {
      activeLastWeek,
      activeLastMonth,
      neverLoggedIn,
      newThisMonth,
      growthRate,
    };
  }, [users]);

  // Export PDF handler
  const handleExportPdf = useCallback(async () => {
    setIsExporting(true);
    try {
      const activeUsers = users.filter(u => u.is_active).length;
      const inactiveUsers = users.length - activeUsers;
      
      const reportData: UserAnalyticsReportData = {
        totalUsers: users.length,
        activeUsers,
        inactiveUsers,
        activeLastWeek: activityMetrics.activeLastWeek,
        activeLastMonth: activityMetrics.activeLastMonth,
        neverLoggedIn: activityMetrics.neverLoggedIn,
        newThisMonth: activityMetrics.newThisMonth,
        growthRate: activityMetrics.growthRate,
        roleDistribution: roleDistribution.map(r => ({
          ...r,
          percentage: r.percentage,
        })),
        statusDistribution: statusDistribution.map(s => ({
          name: s.name,
          value: s.value,
          percentage: s.percentage,
        })),
        monthlyGrowth: monthlyGrowthData.map(m => ({
          month: m.fullMonth || m.month,
          newUsers: m.newUsers,
          totalUsers: m.totalUsers,
        })),
        generatedAt: new Date(),
      };

      await generateUserAnalyticsPDF(reportData, chartsRef.current);
      toast.success(t('admin.userManagement.analytics.exportSuccess'));
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error(t('admin.userManagement.analytics.exportError'));
    } finally {
      setIsExporting(false);
    }
  }, [users, activityMetrics, roleDistribution, statusDistribution, monthlyGrowthData, t]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="text-sm font-medium mb-1">{payload[0]?.payload?.fullDate || payload[0]?.payload?.fullMonth || label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: <span className="font-semibold">{entry.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with export button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{t('admin.userManagement.analytics.title')}</h3>
          <p className="text-sm text-muted-foreground">{t('admin.userManagement.analytics.description')}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportPdf}
          disabled={isExporting}
        >
          {isExporting ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <FileDown className="h-4 w-4 mr-2" />
          )}
          {t('admin.userManagement.analytics.exportPdf')}
        </Button>
      </div>

      {/* Charts container for PDF capture */}
      <div ref={chartsRef}>
        {/* Activity KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.userManagement.analytics.activeWeek')}</p>
                <p className="text-2xl font-bold">{activityMetrics.activeLastWeek}</p>
              </div>
              <div className="p-2 rounded-lg bg-success/10">
                <Activity className="h-5 w-5 text-success" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.userManagement.analytics.activeMonth')}</p>
                <p className="text-2xl font-bold">{activityMetrics.activeLastMonth}</p>
              </div>
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.userManagement.analytics.newThisMonth')}</p>
                <p className="text-2xl font-bold">{activityMetrics.newThisMonth}</p>
              </div>
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
            </div>
            {activityMetrics.growthRate !== 0 && (
              <div className={cn(
                "flex items-center gap-1 mt-2 text-sm",
                activityMetrics.growthRate > 0 ? "text-success" : "text-destructive"
              )}>
                {activityMetrics.growthRate > 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                <span>{activityMetrics.growthRate > 0 ? '+' : ''}{activityMetrics.growthRate}%</span>
                <span className="text-muted-foreground">{t('admin.userManagement.analytics.vsLastMonth')}</span>
              </div>
            )}
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.userManagement.analytics.neverLogged')}</p>
                <p className="text-2xl font-bold">{activityMetrics.neverLoggedIn}</p>
              </div>
              <div className="p-2 rounded-lg bg-muted">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Over Time */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                {t('admin.userManagement.analytics.dailyActivity')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={growthData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="newUsers" 
                      name={t('admin.userManagement.analytics.newUsers')}
                      stroke={CHART_COLORS.primary}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="activeLogins" 
                      name={t('admin.userManagement.analytics.logins')}
                      stroke={CHART_COLORS.success}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Monthly Growth */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                {t('admin.userManagement.analytics.monthlyGrowth')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyGrowthData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar 
                      dataKey="newUsers" 
                      name={t('admin.userManagement.analytics.newUsers')}
                      fill={CHART_COLORS.primary}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="totalUsers" 
                      name={t('admin.userManagement.analytics.totalUsers')}
                      fill={CHART_COLORS.success}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Role Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                {t('admin.userManagement.analytics.roleDistribution')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px] flex items-center">
                <div className="w-1/2">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={roleDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {roleDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={ROLE_COLORS[entry.role] || CHART_COLORS.muted} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-1/2 space-y-3">
                  {roleDistribution.map((item) => (
                    <div key={item.role} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: ROLE_COLORS[item.role] || CHART_COLORS.muted }}
                        />
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{item.value}</span>
                        <Badge variant="secondary" className="text-xs">
                          {item.percentage}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Status Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                {t('admin.userManagement.analytics.statusDistribution')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px] flex items-center">
                <div className="w-1/2">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={statusDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {statusDistribution.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={STATUS_COLORS[entry.status as keyof typeof STATUS_COLORS] || CHART_COLORS.muted} 
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-1/2 space-y-4">
                  {statusDistribution.map((item) => (
                    <div key={item.status} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: STATUS_COLORS[item.status as keyof typeof STATUS_COLORS] }}
                          />
                          <span className="text-sm">{item.name}</span>
                        </div>
                        <span className="text-sm font-medium">{item.value}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-500"
                          style={{ 
                            width: `${item.percentage}%`,
                            backgroundColor: STATUS_COLORS[item.status as keyof typeof STATUS_COLORS]
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      </div> {/* End chartsRef */}
    </div>
  );
}
