import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useVirtualizer } from '@tanstack/react-virtual';
import { 
  Users, 
  UserCheck, 
  UserX, 
  UserPlus,
  UserCog,
  Shield, 
  Download,
  Upload,
  Trash2,
  Search,
  Filter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Check,
  X,
  RefreshCw,
  Building,
  Calendar,
  Eye,
  EyeOff,
  ShieldCheck,
  ShieldAlert,
  ClipboardCheck,
  BarChart2,
  AlertTriangle,
  CalendarDays,
  Clock,
  LineChart,
  TrendingUp,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Skeleton } from '@/components/ui/skeleton';
import { useBulkUserManagement, UserWithProfile, PAGE_SIZE_OPTIONS } from '@/hooks/useBulkUserManagement';
import { UserAnalyticsCharts } from './UserAnalyticsCharts';
import { UserImportDialog } from './UserImportDialog';
import { CreateUserDialog } from './CreateUserDialog';
import { EditUserDialog } from './EditUserDialog';
import { format, subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { ptBR, es, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import i18n from '@/i18n';
import { toast } from 'sonner';
import { fetchAllAuditLogs, exportAuditLogsToCSV, exportAuditLogsToExcel } from '@/lib/bulkAuditExport';

const profileIcons: Record<string, React.ReactNode> = {
  'eye': <Eye className="h-3 w-3" />,
  'search': <Search className="h-3 w-3" />,
  'shield-alert': <ShieldAlert className="h-3 w-3" />,
  'bar-chart-2': <BarChart2 className="h-3 w-3" />,
  'clipboard-check': <ClipboardCheck className="h-3 w-3" />,
  'user': <Users className="h-3 w-3" />,
};

const profileColors: Record<string, string> = {
  gray: 'bg-muted text-muted-foreground',
  blue: 'bg-primary/10 text-primary',
  red: 'bg-destructive/10 text-destructive',
  green: 'bg-success/10 text-success',
  purple: 'bg-primary/10 text-primary',
};

const roleColors: Record<string, string> = {
  admin: 'bg-destructive/10 text-destructive',
  moderator: 'bg-warning/10 text-warning-foreground',
  user: 'bg-muted text-muted-foreground',
};

// Get locale for date-fns based on current language
const getDateLocale = () => {
  const lang = i18n.language;
  if (lang.startsWith('pt')) return ptBR;
  if (lang.startsWith('es')) return es;
  return enUS;
};

export function BulkUserManagement() {
  const { t } = useTranslation();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<UserWithProfile | null>(null);
  const [bulkAuditExporting, setBulkAuditExporting] = useState<'csv' | 'excel' | null>(null);
  const [showAuditFilters, setShowAuditFilters] = useState(false);
  const [auditDateFrom, setAuditDateFrom] = useState<Date | undefined>();
  const [auditDateTo, setAuditDateTo] = useState<Date | undefined>();
  const [auditActionType, setAuditActionType] = useState<string>('all');
  const [auditPeriodPreset, setAuditPeriodPreset] = useState<string>('custom');
  const [auditPreview, setAuditPreview] = useState<{
    loading: boolean;
    totalRecords: number;
    totalAffected: number;
    actionSummary: { action: string; count: number }[];
  } | null>(null);
  
  const {
    users,
    filteredUsers,
    allUsers,
    accessProfiles,
    loading,
    selectedUserIds,
    filters,
    setFilters,
    actionInProgress,
    organizations,
    pagination,
    goToPage,
    setPageSize,
    selectAll,
    selectPage,
    clearSelection,
    toggleSelection,
    bulkToggleStatus,
    bulkChangeRole,
    bulkAssignProfile,
    bulkDeleteUsers,
    exportUsersToCSV,
    refetch,
  } = useBulkUserManagement();

  // Virtual list setup
  const parentRef = useRef<HTMLDivElement>(null);
  const ROW_HEIGHT = 72;
  
  const virtualizer = useVirtualizer({
    count: users.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  });

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.status && filters.status !== 'all') count++;
    if (filters.role) count++;
    if (filters.organization) count++;
    if (filters.search) count++;
    if (filters.createdFrom) count++;
    if (filters.createdTo) count++;
    if (filters.lastLoginFrom) count++;
    if (filters.lastLoginTo) count++;
    if (filters.loginStatus && filters.loginStatus !== 'all') count++;
    return count;
  }, [filters]);

  const clearAllFilters = () => {
    setFilters({ status: 'all' });
  };

  const dateLocale = getDateLocale();

  const hasSelection = selectedUserIds.length > 0;
  const allSelected = users.length > 0 && selectedUserIds.length === users.length;

  const handleSelectAll = () => {
    if (allSelected) {
      clearSelection();
    } else {
      selectAll();
    }
  };

  const getRoleBadge = (user: UserWithProfile) => {
    const role = user.user_roles[0]?.role || 'user';
    return (
      <Badge variant="secondary" className={roleColors[role] || roleColors.user}>
        {t(`admin.userManagement.roles.${role}`)}
      </Badge>
    );
  };

  // Bulk audit export handlers
  const handleBulkAuditExport = async (format: 'csv' | 'excel') => {
    setBulkAuditExporting(format);
    try {
      const filters = {
        dateFrom: auditDateFrom,
        dateTo: auditDateTo,
        actionTypes: auditActionType !== 'all' ? [auditActionType] : undefined,
      };
      
      const logs = await fetchAllAuditLogs(filters);
      
      if (logs.length === 0) {
        toast.warning(t('admin.bulkAudit.noData'));
        return;
      }

      if (format === 'csv') {
        await exportAuditLogsToCSV(logs, t);
      } else {
        await exportAuditLogsToExcel(logs, t);
      }

      toast.success(t('admin.bulkAudit.success', { count: logs.length }));
    } catch (error) {
      console.error('Error exporting bulk audit logs:', error);
      toast.error(t('admin.bulkAudit.error'));
    } finally {
      setBulkAuditExporting(null);
    }
  };

  const clearAuditFilters = () => {
    setAuditDateFrom(undefined);
    setAuditDateTo(undefined);
    setAuditActionType('all');
    setAuditPeriodPreset('custom');
    setAuditPreview(null);
  };

  const hasAuditFilters = auditDateFrom || auditDateTo || auditActionType !== 'all';

  // Load preview data for audit export
  const loadAuditPreview = useCallback(async () => {
    setAuditPreview({ loading: true, totalRecords: 0, totalAffected: 0, actionSummary: [] });
    try {
      const filters = {
        dateFrom: auditDateFrom,
        dateTo: auditDateTo,
        actionTypes: auditActionType !== 'all' ? [auditActionType] : undefined,
      };
      
      const logs = await fetchAllAuditLogs(filters);
      
      // Calculate summary
      const actionCounts = new Map<string, number>();
      let totalAffected = 0;
      
      logs.forEach(log => {
        const current = actionCounts.get(log.action_type) || 0;
        actionCounts.set(log.action_type, current + 1);
        totalAffected += log.affected_count;
      });
      
      const actionSummary = Array.from(actionCounts.entries())
        .map(([action, count]) => ({ action, count }))
        .sort((a, b) => b.count - a.count);
      
      setAuditPreview({
        loading: false,
        totalRecords: logs.length,
        totalAffected,
        actionSummary,
      });
    } catch (error) {
      console.error('Error loading audit preview:', error);
      setAuditPreview({ loading: false, totalRecords: 0, totalAffected: 0, actionSummary: [] });
    }
  }, [auditDateFrom, auditDateTo, auditActionType]);

  // Auto-load preview when filters change (with debounce)
  useEffect(() => {
    if (!showAuditFilters) return;
    
    const timeoutId = setTimeout(() => {
      loadAuditPreview();
    }, 500); // 500ms debounce
    
    return () => clearTimeout(timeoutId);
  }, [auditDateFrom, auditDateTo, auditActionType, showAuditFilters, loadAuditPreview]);

  const PERIOD_PRESETS = [
    { value: 'last7', labelKey: 'admin.bulkAudit.filters.last7Days' },
    { value: 'last30', labelKey: 'admin.bulkAudit.filters.last30Days' },
    { value: 'thisMonth', labelKey: 'admin.bulkAudit.filters.thisMonth' },
    { value: 'lastMonth', labelKey: 'admin.bulkAudit.filters.lastMonth' },
    { value: 'custom', labelKey: 'admin.bulkAudit.filters.customPeriod' },
  ];

  const applyPeriodPreset = (preset: string) => {
    setAuditPeriodPreset(preset);
    const today = new Date();
    
    switch (preset) {
      case 'last7':
        setAuditDateFrom(subDays(today, 7));
        setAuditDateTo(today);
        break;
      case 'last30':
        setAuditDateFrom(subDays(today, 30));
        setAuditDateTo(today);
        break;
      case 'thisMonth':
        setAuditDateFrom(startOfMonth(today));
        setAuditDateTo(today);
        break;
      case 'lastMonth':
        const lastMonth = subMonths(today, 1);
        setAuditDateFrom(startOfMonth(lastMonth));
        setAuditDateTo(endOfMonth(lastMonth));
        break;
      case 'custom':
        // Keep current dates, just mark as custom
        break;
    }
  };

  const ACTION_TYPES = [
    { value: 'activate_users', labelKey: 'admin.bulkAudit.filters.activateUsers' },
    { value: 'deactivate_users', labelKey: 'admin.bulkAudit.filters.deactivateUsers' },
    { value: 'change_role', labelKey: 'admin.bulkAudit.filters.changeRole' },
    { value: 'assign_profile', labelKey: 'admin.bulkAudit.filters.assignProfile' },
    { value: 'remove_profile', labelKey: 'admin.bulkAudit.filters.removeProfile' },
    { value: 'create_user', labelKey: 'admin.bulkAudit.filters.createUser' },
    { value: 'update_user', labelKey: 'admin.bulkAudit.filters.updateUser' },
    { value: 'password_reset', labelKey: 'admin.bulkAudit.filters.passwordReset' },
    { value: 'import_users', labelKey: 'admin.bulkAudit.filters.importUsers' },
  ];

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{allUsers.length}</p>
              <p className="text-sm text-muted-foreground">{t('admin.userManagement.stats.total')}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <UserCheck className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{allUsers.filter(u => u.is_active).length}</p>
              <p className="text-sm text-muted-foreground">{t('admin.userManagement.stats.active')}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <UserX className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{allUsers.filter(u => !u.is_active).length}</p>
              <p className="text-sm text-muted-foreground">{t('admin.userManagement.stats.inactive')}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {allUsers.filter(u => u.user_roles.some(r => r.role === 'admin')).length}
              </p>
              <p className="text-sm text-muted-foreground">{t('admin.userManagement.stats.admins')}</p>
            </div>
          </div>
        </Card>
        <Card 
          className="p-4 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setShowAnalytics(!showAnalytics)}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <LineChart className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{t('admin.userManagement.analytics.title')}</p>
              <p className="text-xs text-muted-foreground">
                {showAnalytics 
                  ? t('admin.userManagement.analytics.hideCharts') 
                  : t('admin.userManagement.analytics.showCharts')
                }
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </div>
        </Card>
      </div>

      {/* Analytics Charts */}
      <AnimatePresence>
        {showAnalytics && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <UserAnalyticsCharts users={allUsers} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main card */}
      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                {t('admin.userManagement.title')}
              </CardTitle>
              <CardDescription>
                {t('admin.userManagement.description', { count: users.length, selected: selectedUserIds.length })}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                size="sm" 
                onClick={() => setCreateDialogOpen(true)}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                {t('admin.userManagement.create.createUser')}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setImportDialogOpen(true)}
              >
                <Upload className="h-4 w-4 mr-2" />
                {t('common.import')}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={refetch}
                disabled={actionInProgress}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${actionInProgress ? 'animate-spin' : ''}`} />
                {t('common.refresh')}
              </Button>
              
              {/* Bulk Audit Export Section */}
              <Popover open={showAuditFilters} onOpenChange={setShowAuditFilters}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={bulkAuditExporting !== null}
                  >
                    {bulkAuditExporting ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4 mr-2" />
                    )}
                    {bulkAuditExporting 
                      ? t('admin.bulkAudit.exporting')
                      : t('admin.bulkAudit.title')
                    }
                    {hasAuditFilters && (
                      <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                        !
                      </Badge>
                    )}
                    <ChevronDown className={cn("h-4 w-4 ml-1 transition-transform", showAuditFilters && "rotate-180")} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4 bg-background" align="end">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">{t('admin.bulkAudit.showFilters')}</h4>
                      {hasAuditFilters && (
                        <Button variant="ghost" size="sm" onClick={clearAuditFilters}>
                          <X className="h-3 w-3 mr-1" />
                          {t('admin.bulkAudit.clearFilters')}
                        </Button>
                      )}
                    </div>

                    {/* Quick Period Presets */}
                    <div className="space-y-2">
                      <label className="text-sm text-muted-foreground">{t('admin.bulkAudit.filters.quickPeriods')}</label>
                      <div className="flex flex-wrap gap-1">
                        {PERIOD_PRESETS.map(preset => (
                          <Badge
                            key={preset.value}
                            variant={auditPeriodPreset === preset.value ? 'default' : 'outline'}
                            className="cursor-pointer transition-all hover:scale-105"
                            onClick={() => applyPeriodPreset(preset.value)}
                          >
                            {t(preset.labelKey)}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Date From */}
                    <div className="space-y-2">
                      <label className="text-sm text-muted-foreground">{t('admin.bulkAudit.filters.dateFrom')}</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !auditDateFrom && "text-muted-foreground"
                            )}
                          >
                            <Calendar className="mr-2 h-4 w-4" />
                            {auditDateFrom 
                              ? format(auditDateFrom, "PPP", { locale: dateLocale })
                              : t('admin.bulkAudit.filters.selectDate')
                            }
                            {auditDateFrom && (
                              <X 
                                className="ml-auto h-4 w-4 hover:text-destructive" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAuditDateFrom(undefined);
                                  setAuditPeriodPreset('custom');
                                }}
                              />
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 z-50" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={auditDateFrom}
                            onSelect={(date) => {
                              setAuditDateFrom(date);
                              setAuditPeriodPreset('custom');
                            }}
                            disabled={(date) => date > new Date()}
                            initialFocus
                            className="p-3 pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* Date To */}
                    <div className="space-y-2">
                      <label className="text-sm text-muted-foreground">{t('admin.bulkAudit.filters.dateTo')}</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !auditDateTo && "text-muted-foreground"
                            )}
                          >
                            <Calendar className="mr-2 h-4 w-4" />
                            {auditDateTo 
                              ? format(auditDateTo, "PPP", { locale: dateLocale })
                              : t('admin.bulkAudit.filters.selectDate')
                            }
                            {auditDateTo && (
                              <X 
                                className="ml-auto h-4 w-4 hover:text-destructive" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAuditDateTo(undefined);
                                  setAuditPeriodPreset('custom');
                                }}
                              />
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 z-50" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={auditDateTo}
                            onSelect={(date) => {
                              setAuditDateTo(date);
                              setAuditPeriodPreset('custom');
                            }}
                            disabled={(date) => date > new Date() || (auditDateFrom ? date < auditDateFrom : false)}
                            initialFocus
                            className="p-3 pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* Action Type */}
                    <div className="space-y-2">
                      <label className="text-sm text-muted-foreground">{t('admin.bulkAudit.filters.actionType')}</label>
                      <Select
                        value={auditActionType}
                        onValueChange={setAuditActionType}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t('admin.bulkAudit.filters.allActions')} />
                        </SelectTrigger>
                        <SelectContent className="bg-background z-50">
                          <SelectItem value="all">{t('admin.bulkAudit.filters.allActions')}</SelectItem>
                          {ACTION_TYPES.map(action => (
                            <SelectItem key={action.value} value={action.value}>
                              {t(action.labelKey)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Preview Section */}
                    <div className="space-y-2 pt-2 border-t">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">{t('admin.bulkAudit.preview.title')}</label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={loadAuditPreview}
                          disabled={auditPreview?.loading}
                        >
                          {auditPreview?.loading ? (
                            <RefreshCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                          <span className="ml-1 text-xs">{t('admin.bulkAudit.preview.loadPreview')}</span>
                        </Button>
                      </div>
                      
                      {auditPreview?.loading && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          {t('admin.bulkAudit.preview.loading')}
                        </div>
                      )}
                      
                      {auditPreview && !auditPreview.loading && (
                        <div className="space-y-2 text-sm">
                          {auditPreview.totalRecords === 0 ? (
                            <p className="text-muted-foreground">{t('admin.bulkAudit.preview.noRecords')}</p>
                          ) : (
                            <>
                              <div className="flex items-center gap-4">
                                <Badge variant="secondary" className="font-mono">
                                  {t('admin.bulkAudit.preview.records', { count: auditPreview.totalRecords })}
                                </Badge>
                                <Badge variant="outline" className="font-mono">
                                  {t('admin.bulkAudit.preview.usersAffected', { count: auditPreview.totalAffected })}
                                </Badge>
                              </div>
                              
                              {auditPreview.actionSummary.length > 0 && (
                                <div className="space-y-1">
                                  <p className="text-xs text-muted-foreground">{t('admin.bulkAudit.preview.actionsSummary')}:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {auditPreview.actionSummary.slice(0, 5).map(({ action, count }) => {
                                      const actionType = ACTION_TYPES.find(a => a.value === action);
                                      return (
                                        <Badge key={action} variant="outline" className="text-xs">
                                          {actionType ? t(actionType.labelKey) : action}: {count}
                                        </Badge>
                                      );
                                    })}
                                    {auditPreview.actionSummary.length > 5 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{auditPreview.actionSummary.length - 5}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Export Buttons */}
                    <div className="flex gap-2 pt-2 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          handleBulkAuditExport('csv');
                          setShowAuditFilters(false);
                        }}
                        disabled={bulkAuditExporting !== null}
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        CSV
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          handleBulkAuditExport('excel');
                          setShowAuditFilters(false);
                        }}
                        disabled={bulkAuditExporting !== null}
                      >
                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                        Excel
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4 mr-2" />
                {t('common.filters')}
                <ChevronDown className={`h-4 w-4 ml-1 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </Button>
            </div>
          </div>

          {/* Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="space-y-4 pt-4">
                  {/* Basic filters row */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder={t('admin.userManagement.searchPlaceholder')}
                        value={filters.search || ''}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        className="pl-9"
                      />
                    </div>
                    <Select
                      value={filters.status || 'all'}
                      onValueChange={(v) => setFilters({ ...filters, status: v as 'active' | 'inactive' | 'all' })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('admin.userManagement.filterStatus')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t('admin.userManagement.statusAll')}</SelectItem>
                        <SelectItem value="active">{t('admin.userManagement.statusActive')}</SelectItem>
                        <SelectItem value="inactive">{t('admin.userManagement.statusInactive')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={filters.role || 'all'}
                      onValueChange={(v) => setFilters({ ...filters, role: v === 'all' ? undefined : v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('admin.userManagement.filterRole')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t('admin.userManagement.roleAll')}</SelectItem>
                        <SelectItem value="admin">{t('admin.userManagement.roles.admin')}</SelectItem>
                        <SelectItem value="moderator">{t('admin.userManagement.roles.moderator')}</SelectItem>
                        <SelectItem value="user">{t('admin.userManagement.roles.user')}</SelectItem>
                      </SelectContent>
                    </Select>
                    {organizations.length > 0 ? (
                      <Select
                        value={filters.organization || 'all'}
                        onValueChange={(v) => setFilters({ ...filters, organization: v === 'all' ? undefined : v })}
                      >
                        <SelectTrigger>
                          <Building className="h-4 w-4 mr-2" />
                          <SelectValue placeholder={t('admin.userManagement.filterOrg')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t('admin.userManagement.orgAll')}</SelectItem>
                          {organizations.map(org => (
                            <SelectItem key={org} value={org}>{org}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Select
                        value={filters.loginStatus || 'all'}
                        onValueChange={(v) => setFilters({ ...filters, loginStatus: v === 'all' ? undefined : v as 'logged' | 'never' | 'all' })}
                      >
                        <SelectTrigger>
                          <Clock className="h-4 w-4 mr-2" />
                          <SelectValue placeholder={t('admin.userManagement.filterLoginStatus')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t('admin.userManagement.loginStatusAll')}</SelectItem>
                          <SelectItem value="logged">{t('admin.userManagement.loginStatusLogged')}</SelectItem>
                          <SelectItem value="never">{t('admin.userManagement.loginStatusNever')}</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  {/* Advanced filters section */}
                  <Collapsible open={showAdvancedFilters} onOpenChange={setShowAdvancedFilters}>
                    <div className="flex items-center justify-between">
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm" className="gap-2">
                          <CalendarDays className="h-4 w-4" />
                          {t('admin.userManagement.advancedFilters')}
                          <ChevronDown className={cn("h-4 w-4 transition-transform", showAdvancedFilters && "rotate-180")} />
                        </Button>
                      </CollapsibleTrigger>
                      {activeFilterCount > 0 && (
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">
                            {t('admin.userManagement.activeFilters', { count: activeFilterCount })}
                          </Badge>
                          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                            <X className="h-4 w-4 mr-1" />
                            {t('admin.userManagement.clearFilters')}
                          </Button>
                        </div>
                      )}
                    </div>
                    <CollapsibleContent className="pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Created Date From */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            {t('admin.userManagement.createdFrom')}
                          </label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !filters.createdFrom && "text-muted-foreground"
                                )}
                              >
                                <Calendar className="mr-2 h-4 w-4" />
                                {filters.createdFrom 
                                  ? format(filters.createdFrom, "PPP", { locale: dateLocale })
                                  : t('admin.userManagement.selectDate')}
                                {filters.createdFrom && (
                                  <X 
                                    className="ml-auto h-4 w-4 hover:text-destructive" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setFilters({ ...filters, createdFrom: undefined });
                                    }}
                                  />
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <CalendarComponent
                                mode="single"
                                selected={filters.createdFrom}
                                onSelect={(date) => setFilters({ ...filters, createdFrom: date })}
                                disabled={(date) => date > new Date()}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        {/* Created Date To */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            {t('admin.userManagement.createdTo')}
                          </label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !filters.createdTo && "text-muted-foreground"
                                )}
                              >
                                <Calendar className="mr-2 h-4 w-4" />
                                {filters.createdTo 
                                  ? format(filters.createdTo, "PPP", { locale: dateLocale })
                                  : t('admin.userManagement.selectDate')}
                                {filters.createdTo && (
                                  <X 
                                    className="ml-auto h-4 w-4 hover:text-destructive" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setFilters({ ...filters, createdTo: undefined });
                                    }}
                                  />
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <CalendarComponent
                                mode="single"
                                selected={filters.createdTo}
                                onSelect={(date) => setFilters({ ...filters, createdTo: date })}
                                disabled={(date) => date > new Date() || (filters.createdFrom ? date < filters.createdFrom : false)}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        {/* Last Login From */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {t('admin.userManagement.lastLoginFrom')}
                          </label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !filters.lastLoginFrom && "text-muted-foreground"
                                )}
                              >
                                <Calendar className="mr-2 h-4 w-4" />
                                {filters.lastLoginFrom 
                                  ? format(filters.lastLoginFrom, "PPP", { locale: dateLocale })
                                  : t('admin.userManagement.selectDate')}
                                {filters.lastLoginFrom && (
                                  <X 
                                    className="ml-auto h-4 w-4 hover:text-destructive" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setFilters({ ...filters, lastLoginFrom: undefined });
                                    }}
                                  />
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <CalendarComponent
                                mode="single"
                                selected={filters.lastLoginFrom}
                                onSelect={(date) => setFilters({ ...filters, lastLoginFrom: date })}
                                disabled={(date) => date > new Date()}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        {/* Last Login To */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {t('admin.userManagement.lastLoginTo')}
                          </label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !filters.lastLoginTo && "text-muted-foreground"
                                )}
                              >
                                <Calendar className="mr-2 h-4 w-4" />
                                {filters.lastLoginTo 
                                  ? format(filters.lastLoginTo, "PPP", { locale: dateLocale })
                                  : t('admin.userManagement.selectDate')}
                                {filters.lastLoginTo && (
                                  <X 
                                    className="ml-auto h-4 w-4 hover:text-destructive" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setFilters({ ...filters, lastLoginTo: undefined });
                                    }}
                                  />
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <CalendarComponent
                                mode="single"
                                selected={filters.lastLoginTo}
                                onSelect={(date) => setFilters({ ...filters, lastLoginTo: date })}
                                disabled={(date) => date > new Date() || (filters.lastLoginFrom ? date < filters.lastLoginFrom : false)}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>

                      {/* Login status filter (when organizations exist) */}
                      {organizations.length > 0 && (
                        <div className="mt-4">
                          <Select
                            value={filters.loginStatus || 'all'}
                            onValueChange={(v) => setFilters({ ...filters, loginStatus: v === 'all' ? undefined : v as 'logged' | 'never' | 'all' })}
                          >
                            <SelectTrigger className="w-[200px]">
                              <Clock className="h-4 w-4 mr-2" />
                              <SelectValue placeholder={t('admin.userManagement.filterLoginStatus')} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">{t('admin.userManagement.loginStatusAll')}</SelectItem>
                              <SelectItem value="logged">{t('admin.userManagement.loginStatusLogged')}</SelectItem>
                              <SelectItem value="never">{t('admin.userManagement.loginStatusNever')}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </CollapsibleContent>
                  </Collapsible>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardHeader>

        <CardContent className="p-0">
          {/* Bulk actions bar */}
          <AnimatePresence>
            {hasSelection && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-muted/50 border-b px-4 py-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">
                    {t('admin.userManagement.selected', { count: selectedUserIds.length })}
                  </span>
                  <div className="flex-1" />
                  
                  {/* Activate/Deactivate */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => bulkToggleStatus(selectedUserIds, true)}
                    disabled={actionInProgress}
                  >
                    <UserCheck className="h-4 w-4 mr-2" />
                    {t('admin.userManagement.bulk.activate')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => bulkToggleStatus(selectedUserIds, false)}
                    disabled={actionInProgress}
                  >
                    <UserX className="h-4 w-4 mr-2" />
                    {t('admin.userManagement.bulk.deactivate')}
                  </Button>

                  {/* Change Role */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" disabled={actionInProgress}>
                        <Shield className="h-4 w-4 mr-2" />
                        {t('admin.userManagement.bulk.changeRole')}
                        <ChevronDown className="h-4 w-4 ml-1" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-background">
                      <DropdownMenuItem onClick={() => bulkChangeRole(selectedUserIds, 'admin')}>
                        <ShieldCheck className="h-4 w-4 mr-2 text-destructive" />
                        {t('admin.userManagement.roles.admin')}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => bulkChangeRole(selectedUserIds, 'moderator')}>
                        <Shield className="h-4 w-4 mr-2 text-warning" />
                        {t('admin.userManagement.roles.moderator')}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => bulkChangeRole(selectedUserIds, 'user')}>
                        <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                        {t('admin.userManagement.roles.user')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Assign Profile */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" disabled={actionInProgress}>
                        <ShieldCheck className="h-4 w-4 mr-2" />
                        {t('admin.userManagement.bulk.assignProfile')}
                        <ChevronDown className="h-4 w-4 ml-1" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-background">
                      {accessProfiles.map(profile => (
                        <DropdownMenuItem 
                          key={profile.id}
                          onClick={() => bulkAssignProfile(selectedUserIds, profile.id)}
                        >
                          <span className={`mr-2 p-1 rounded ${profileColors[profile.color || 'gray']}`}>
                            {profileIcons[profile.icon || 'user']}
                          </span>
                          {profile.display_name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Export */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportUsersToCSV(selectedUserIds)}
                    disabled={actionInProgress}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {t('admin.userManagement.bulk.export')}
                  </Button>

                  {/* Delete */}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteDialogOpen(true)}
                    disabled={actionInProgress}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {t('admin.userManagement.bulk.delete')}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearSelection}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* User list with virtual scrolling */}
          <div 
            ref={parentRef}
            className="h-[500px] overflow-auto"
          >
            {/* Header row */}
            <div className="flex items-center gap-4 px-4 py-3 bg-muted/30 sticky top-0 z-10 border-b">
              <Checkbox
                checked={users.length > 0 && selectedUserIds.length === users.length}
                onCheckedChange={() => {
                  if (selectedUserIds.length === users.length) {
                    clearSelection();
                  } else {
                    selectPage();
                  }
                }}
              />
              <div className="flex-1 grid grid-cols-12 gap-4 text-sm font-medium text-muted-foreground">
                <div className="col-span-3">{t('admin.userManagement.columns.user')}</div>
                <div className="col-span-2">{t('admin.userManagement.columns.role')}</div>
                <div className="col-span-2">{t('admin.userManagement.columns.status')}</div>
                <div className="col-span-2">{t('admin.userManagement.columns.profiles')}</div>
                <div className="col-span-2">{t('admin.userManagement.columns.lastLogin')}</div>
                <div className="col-span-1 text-right">{t('common.actions')}</div>
              </div>
            </div>

            {users.length > 0 ? (
              <div
                style={{
                  height: `${virtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {virtualizer.getVirtualItems().map((virtualRow) => {
                  const user = users[virtualRow.index];
                  return (
                    <div
                      key={user.id}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      className={cn(
                        "flex items-center gap-4 px-4 py-3 border-b hover:bg-muted/50 transition-colors",
                        selectedUserIds.includes(user.id) && 'bg-primary/5'
                      )}
                    >
                      <Checkbox
                        checked={selectedUserIds.includes(user.id)}
                        onCheckedChange={() => toggleSelection(user.id)}
                      />
                      <div className="flex-1 grid grid-cols-12 gap-4 items-center">
                        {/* User info */}
                        <div className="col-span-3">
                          <div className="font-medium truncate">{user.display_name || user.email}</div>
                          <div className="text-sm text-muted-foreground truncate">{user.email}</div>
                          {user.organization && (
                            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Building className="h-3 w-3" />
                              {user.organization}
                            </div>
                          )}
                        </div>
                        
                        {/* Role */}
                        <div className="col-span-2">
                          {getRoleBadge(user)}
                        </div>
                        
                        {/* Status */}
                        <div className="col-span-2">
                          <Badge 
                            variant={user.is_active ? 'default' : 'secondary'}
                            className={user.is_active 
                              ? 'bg-success/20 text-success dark:bg-success/30' 
                              : 'bg-destructive/20 text-destructive dark:bg-destructive/30'
                            }
                          >
                            {user.is_active ? (
                              <><Check className="h-3 w-3 mr-1" />{t('admin.userManagement.statusActive')}</>
                            ) : (
                              <><X className="h-3 w-3 mr-1" />{t('admin.userManagement.statusInactive')}</>
                            )}
                          </Badge>
                        </div>
                        
                        {/* Access Profiles */}
                        <div className="col-span-2 flex flex-wrap gap-1">
                          {user.access_profiles.slice(0, 2).map(profile => (
                            <Badge 
                              key={profile.profile_id} 
                              variant="outline" 
                              className="text-xs"
                            >
                              {profile.profile_display_name}
                            </Badge>
                          ))}
                          {user.access_profiles.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{user.access_profiles.length - 2}
                            </Badge>
                          )}
                        </div>
                        
                        {/* Last login */}
                        <div className="col-span-2 text-sm text-muted-foreground">
                          {user.last_login_at ? (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(user.last_login_at), 'dd/MM/yy HH:mm', { locale: dateLocale })}
                            </div>
                          ) : (
                            <span className="text-muted-foreground/50">{t('admin.userManagement.neverLoggedIn')}</span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="col-span-1 flex justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setUserToEdit(user);
                              setEditDialogOpen(true);
                            }}
                            title={t('admin.userManagement.edit.editButton')}
                          >
                            <UserCog className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Users className="h-12 w-12 mb-4 opacity-50" />
                <p>{t('admin.userManagement.noResults')}</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.totalItems > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t bg-muted/20">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>
                  {t('admin.userManagement.pagination.showing', {
                    from: (pagination.page - 1) * pagination.pageSize + 1,
                    to: Math.min(pagination.page * pagination.pageSize, pagination.totalItems),
                    total: pagination.totalItems,
                  })}
                </span>
                <div className="flex items-center gap-2">
                  <Select
                    value={String(pagination.pageSize)}
                    onValueChange={(v) => setPageSize(Number(v))}
                  >
                    <SelectTrigger className="w-[80px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZE_OPTIONS.map(size => (
                        <SelectItem key={size} value={String(size)}>{size}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-xs">{t('admin.userManagement.pagination.perPage')}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(1)}
                  disabled={pagination.page === 1}
                >
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="flex items-center gap-1 px-2">
                  <span className="text-sm">
                    {t('admin.userManagement.pagination.page', {
                      page: pagination.page,
                      totalPages: pagination.totalPages,
                    })}
                  </span>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(pagination.totalPages)}
                  disabled={pagination.page === pagination.totalPages}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Select all in filtered results */}
              {filteredUsers.length > pagination.pageSize && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={selectAll}
                  className="text-primary"
                >
                  {t('admin.userManagement.pagination.selectAll', { count: filteredUsers.length })}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              {t('admin.userManagement.deleteConfirm.title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.userManagement.deleteConfirm.description', { count: selectedUserIds.length })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                bulkDeleteUsers(selectedUserIds);
                setDeleteDialogOpen(false);
              }}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {t('admin.userManagement.deleteConfirm.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Import dialog */}
      <UserImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        onImportComplete={refetch}
      />

      {/* Create user dialog */}
      <CreateUserDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        accessProfiles={accessProfiles}
        onUserCreated={refetch}
      />

      {/* Edit user dialog */}
      <EditUserDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        accessProfiles={accessProfiles}
        user={userToEdit}
        onUserUpdated={refetch}
      />
    </div>
  );
}
