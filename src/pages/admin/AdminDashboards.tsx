import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Plus, 
  Pencil, 
  Trash2, 
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Settings2,
  Users,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';
import { useDashboardConfig } from '@/hooks/useDashboardConfig';
import { DashboardEditorDialog } from '@/components/admin/DashboardEditorDialog';
import { CustomDashboard, DASHBOARD_COLORS, getDashboardWithComponents, createDashboard, addDashboardComponent } from '@/lib/dashboardConfig';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
};

export default function AdminDashboards() {
  const { t } = useTranslation();
  const { dashboards, loading, updateDashboard, deleteDashboard, reload } = useDashboardConfig();
  
  const [editorOpen, setEditorOpen] = useState(false);
  const [selectedDashboard, setSelectedDashboard] = useState<CustomDashboard | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [dashboardToDelete, setDashboardToDelete] = useState<CustomDashboard | null>(null);
  const [duplicating, setDuplicating] = useState<string | null>(null);

  const handleCreate = () => {
    setSelectedDashboard(null);
    setEditorOpen(true);
  };

  const handleEdit = (dashboard: CustomDashboard) => {
    setSelectedDashboard(dashboard);
    setEditorOpen(true);
  };

  const handleDuplicateQuick = async (dashboard: CustomDashboard) => {
    setDuplicating(dashboard.id);
    
    try {
      // Fetch full dashboard with components
      const fullDashboard = await getDashboardWithComponents(dashboard.dashboardKey);
      if (!fullDashboard) {
        throw new Error('Dashboard not found');
      }
      
      // Create new dashboard with copied data
      const newDashboard = await createDashboard({
        dashboardKey: `${dashboard.dashboardKey}_copy_${Date.now()}`,
        name: `${dashboard.name} (${t('common.copy', 'Cópia')})`,
        description: dashboard.description,
        icon: dashboard.icon,
        color: dashboard.color,
        isSystem: false,
        isEnabled: true,
        displayOrder: dashboard.displayOrder + 1,
        layoutConfig: dashboard.layoutConfig,
        filtersConfig: dashboard.filtersConfig,
      });
      
      if (!newDashboard) {
        throw new Error('Failed to create dashboard');
      }
      
      // Duplicate all components
      if (fullDashboard.components && fullDashboard.components.length > 0) {
        for (const comp of fullDashboard.components) {
          await addDashboardComponent({
            dashboardId: newDashboard.id,
            componentType: comp.componentType,
            title: comp.title,
            titleI18nKey: comp.titleI18nKey,
            config: comp.config,
            positionRow: comp.positionRow,
            positionCol: comp.positionCol,
            width: comp.width,
            height: comp.height,
            isVisible: comp.isVisible,
          });
        }
      }
      
      toast({
        title: t('admin.dashboards.duplicated', 'Dashboard duplicado'),
        description: newDashboard.name,
      });
      
      reload();
    } catch (error) {
      console.error('Error duplicating dashboard:', error);
      toast({
        title: t('common.error', 'Erro'),
        description: t('admin.dashboards.duplicateError', 'Falha ao duplicar dashboard'),
        variant: 'destructive',
      });
    } finally {
      setDuplicating(null);
    }
  };

  const handleDuplicateEdit = async (dashboard: CustomDashboard) => {
    setSelectedDashboard({
      ...dashboard,
      id: '',
      dashboardKey: `${dashboard.dashboardKey}_copy_${Date.now()}`,
      name: `${dashboard.name} (${t('common.copy', 'Cópia')})`,
      isSystem: false,
    });
    setEditorOpen(true);
  };

  const handleToggleEnabled = async (dashboard: CustomDashboard) => {
    const success = await updateDashboard(dashboard.id, { isEnabled: !dashboard.isEnabled });
    if (success) {
      toast({
        title: dashboard.isEnabled 
          ? t('admin.dashboards.disabled') 
          : t('admin.dashboards.enabled'),
        description: dashboard.name,
      });
    }
  };

  const handleDeleteClick = (dashboard: CustomDashboard) => {
    setDashboardToDelete(dashboard);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!dashboardToDelete) return;
    
    const success = await deleteDashboard(dashboardToDelete.id);
    if (success) {
      toast({
        title: t('admin.dashboards.deleted'),
        description: dashboardToDelete.name,
      });
    } else {
      toast({
        title: t('common.error'),
        description: t('admin.dashboards.deleteError'),
        variant: 'destructive',
      });
    }
    setDeleteDialogOpen(false);
    setDashboardToDelete(null);
  };

  const getColorClass = (color: string) => {
    const colorMap: Record<string, string> = {
      primary: 'bg-primary/10 text-primary border-primary/20',
      blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      green: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
      purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      orange: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
      red: 'bg-destructive/10 text-destructive border-destructive/20',
      yellow: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
      pink: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20',
      cyan: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
      indigo: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    };
    return colorMap[color] || colorMap.primary;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex items-center justify-between gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <LayoutDashboard className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold">{t('admin.dashboards.title', 'Gerenciamento de Dashboards')}</h2>
              <p className="text-sm text-muted-foreground">
                {t('admin.dashboards.description', 'Crie, edite e configure dashboards personalizados para diferentes personas')}
              </p>
            </div>
          </div>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            {t('admin.dashboards.create', 'Novo Dashboard')}
          </Button>
        </div>
      </StaggerItem>

      {/* Dashboard List */}
      <StaggerItem>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {dashboards.map((dashboard) => (
            <motion.div key={dashboard.id} variants={itemVariants}>
              <Card className={`relative overflow-hidden transition-all hover:shadow-md ${!dashboard.isEnabled ? 'opacity-60' : ''}`}>
                <div className={`absolute top-0 left-0 right-0 h-1 ${getColorClass(dashboard.color).split(' ')[0]}`} />
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center border ${getColorClass(dashboard.color)}`}>
                        <LayoutDashboard className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{dashboard.name}</CardTitle>
                        <CardDescription className="text-xs mt-0.5">
                          {dashboard.dashboardKey}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {dashboard.isSystem && (
                        <Badge variant="secondary" className="text-xs">
                          {t('admin.dashboards.system', 'Sistema')}
                        </Badge>
                      )}
                      <Switch
                        checked={dashboard.isEnabled}
                        onCheckedChange={() => handleToggleEnabled(dashboard)}
                        className="scale-75"
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {dashboard.description && (
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                      {dashboard.description}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-1 mb-3">
                    <Badge variant="outline" className="text-xs gap-1">
                      <Settings2 className="h-3 w-3" />
                      {dashboard.components?.length || 0} {t('admin.dashboards.components', 'componentes')}
                    </Badge>
                    <Badge variant="outline" className="text-xs gap-1">
                      <Users className="h-3 w-3" />
                      {t('admin.dashboards.access', 'Acesso')}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 text-xs h-8"
                          onClick={() => handleEdit(dashboard)}
                        >
                          <Pencil className="h-3 w-3 mr-1" />
                          {t('common.edit', 'Editar')}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {t('admin.dashboards.editTooltip', 'Editar configurações do dashboard')}
                      </TooltipContent>
                    </Tooltip>
                    
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleDuplicateQuick(dashboard)}
                          disabled={duplicating === dashboard.id}
                        >
                          {duplicating === dashboard.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {t('admin.dashboards.duplicateTooltip', 'Duplicar dashboard com todos os componentes')}
                      </TooltipContent>
                    </Tooltip>
                    
                    {!dashboard.isSystem && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteClick(dashboard)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {t('admin.dashboards.deleteTooltip', 'Excluir dashboard permanentemente')}
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </StaggerItem>

      {/* Editor Dialog */}
      <DashboardEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        dashboard={selectedDashboard}
        onSaved={() => {
          setEditorOpen(false);
          reload();
        }}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('admin.dashboards.deleteTitle', 'Excluir Dashboard')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.dashboards.deleteConfirm', 'Tem certeza que deseja excluir o dashboard')} "{dashboardToDelete?.name}"?
              {t('admin.dashboards.deleteWarning', ' Esta ação não pode ser desfeita.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel', 'Cancelar')}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('common.delete', 'Excluir')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </StaggerContainer>
  );
}
