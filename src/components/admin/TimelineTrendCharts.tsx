import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { format, startOfMonth, startOfWeek, parseISO } from 'date-fns';
import { ptBR, es, enUS } from 'date-fns/locale';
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
  Legend,
} from 'recharts';
import { TrendingUp, PieChart as PieChartIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import i18n from '@/i18n';

interface TimelineEvent {
  id: string;
  action_type: string;
  details: Record<string, unknown>;
  performed_by: string;
  performed_at: string;
  performer_name?: string;
}

interface TimelineTrendChartsProps {
  events: TimelineEvent[];
}

const getDateLocale = () => {
  const lang = i18n.language;
  if (lang.startsWith('pt')) return ptBR;
  if (lang.startsWith('es')) return es;
  return enUS;
};

const ACTION_COLORS: Record<string, string> = {
  create_user: 'hsl(var(--success))',
  update_user: 'hsl(var(--primary))',
  role_change: 'hsl(var(--warning))',
  activate: 'hsl(142, 76%, 36%)',
  deactivate: 'hsl(var(--destructive))',
  password_reset: 'hsl(38, 92%, 50%)',
  access_profile_change: 'hsl(262, 83%, 58%)',
  import_users: 'hsl(199, 89%, 48%)',
  profile_update: 'hsl(var(--muted-foreground))',
};

const PIE_COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--success))',
  'hsl(var(--warning))',
  'hsl(var(--destructive))',
  'hsl(262, 83%, 58%)',
  'hsl(199, 89%, 48%)',
  'hsl(142, 76%, 36%)',
  'hsl(var(--muted-foreground))',
];

export function TimelineTrendCharts({ events }: TimelineTrendChartsProps) {
  const { t } = useTranslation();
  const dateLocale = getDateLocale();

  // Aggregate events by week
  const weeklyData = useMemo(() => {
    if (events.length === 0) return [];

    const weekMap = new Map<string, number>();

    events.forEach((event) => {
      const date = parseISO(event.performed_at);
      const weekStart = startOfWeek(date, { weekStartsOn: 1 });
      const weekKey = format(weekStart, 'yyyy-MM-dd');
      weekMap.set(weekKey, (weekMap.get(weekKey) || 0) + 1);
    });

    return Array.from(weekMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12) // Last 12 weeks
      .map(([weekKey, count]) => ({
        week: format(parseISO(weekKey), 'dd MMM', { locale: dateLocale }),
        count,
        fullDate: weekKey,
      }));
  }, [events, dateLocale]);

  // Aggregate events by month
  const monthlyData = useMemo(() => {
    if (events.length === 0) return [];

    const monthMap = new Map<string, number>();

    events.forEach((event) => {
      const date = parseISO(event.performed_at);
      const monthStart = startOfMonth(date);
      const monthKey = format(monthStart, 'yyyy-MM');
      monthMap.set(monthKey, (monthMap.get(monthKey) || 0) + 1);
    });

    return Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6) // Last 6 months
      .map(([monthKey, count]) => ({
        month: format(parseISO(`${monthKey}-01`), 'MMM yy', { locale: dateLocale }),
        count,
        fullDate: monthKey,
      }));
  }, [events, dateLocale]);

  // Aggregate events by action type
  const actionTypeData = useMemo(() => {
    if (events.length === 0) return [];

    const typeMap = new Map<string, number>();

    events.forEach((event) => {
      typeMap.set(event.action_type, (typeMap.get(event.action_type) || 0) + 1);
    });

    return Array.from(typeMap.entries())
      .map(([type, count]) => ({
        name: t(`admin.userManagement.timeline.filters.types.${type}`, { defaultValue: type }),
        type,
        value: count,
        percentage: Math.round((count / events.length) * 100),
      }))
      .sort((a, b) => b.value - a.value);
  }, [events, t]);

  // Custom tooltip for bar charts
  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border rounded-lg shadow-lg p-2">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-sm text-muted-foreground">
            {payload[0].value} {t('admin.userManagement.timeline.charts.events')}
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for pie chart
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border rounded-lg shadow-lg p-2">
          <p className="text-sm font-medium">{payload[0].name}</p>
          <p className="text-sm text-muted-foreground">
            {payload[0].value} ({payload[0].payload.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  if (events.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-4"
    >
      <Tabs defaultValue="weekly" className="w-full">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            {t('admin.userManagement.timeline.charts.title')}
          </h4>
          <TabsList className="h-8">
            <TabsTrigger value="weekly" className="text-xs h-7 px-2">
              {t('admin.userManagement.timeline.charts.weekly')}
            </TabsTrigger>
            <TabsTrigger value="monthly" className="text-xs h-7 px-2">
              {t('admin.userManagement.timeline.charts.monthly')}
            </TabsTrigger>
            <TabsTrigger value="byType" className="text-xs h-7 px-2">
              {t('admin.userManagement.timeline.charts.byType')}
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Weekly Trend */}
        <TabsContent value="weekly" className="mt-0">
          <Card className="border-dashed">
            <CardContent className="pt-4 pb-2">
              {weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={weeklyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="week"
                      tick={{ fontSize: 10 }}
                      className="text-muted-foreground"
                    />
                    <YAxis
                      tick={{ fontSize: 10 }}
                      allowDecimals={false}
                      className="text-muted-foreground"
                    />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Bar
                      dataKey="count"
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">
                  {t('admin.userManagement.timeline.charts.noData')}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly Trend */}
        <TabsContent value="monthly" className="mt-0">
          <Card className="border-dashed">
            <CardContent className="pt-4 pb-2">
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 10 }}
                      className="text-muted-foreground"
                    />
                    <YAxis
                      tick={{ fontSize: 10 }}
                      allowDecimals={false}
                      className="text-muted-foreground"
                    />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Bar
                      dataKey="count"
                      fill="hsl(var(--success))"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={50}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">
                  {t('admin.userManagement.timeline.charts.noData')}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* By Action Type */}
        <TabsContent value="byType" className="mt-0">
          <Card className="border-dashed">
            <CardContent className="pt-4 pb-2">
              {actionTypeData.length > 0 ? (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="50%" height={180}>
                    <PieChart>
                      <Pie
                        data={actionTypeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {actionTypeData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={ACTION_COLORS[entry.type] || PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-1.5">
                    {actionTypeData.slice(0, 5).map((item, index) => (
                      <div key={item.type} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                ACTION_COLORS[item.type] || PIE_COLORS[index % PIE_COLORS.length],
                            }}
                          />
                          <span className="text-muted-foreground truncate max-w-[120px]">
                            {item.name}
                          </span>
                        </div>
                        <span className="font-medium tabular-nums">
                          {item.value} ({item.percentage}%)
                        </span>
                      </div>
                    ))}
                    {actionTypeData.length > 5 && (
                      <div className="text-xs text-muted-foreground pt-1">
                        +{actionTypeData.length - 5} {t('admin.userManagement.timeline.charts.more')}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">
                  {t('admin.userManagement.timeline.charts.noData')}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
