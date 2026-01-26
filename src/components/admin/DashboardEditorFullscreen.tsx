import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Settings2,
  Puzzle,
  Users,
  Save,
  Plus,
  Loader2,
  Eye,
  Sparkles,
  Palette,
  Grid3X3,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  Wand2,
  PanelLeftClose,
  PanelLeft,
  FolderOpen,
  LayoutTemplate,
  FileJson,
  Upload,
} from 'lucide-react';
import { FullscreenEditorShell } from './FullscreenEditorShell';
import { DashboardVisualGrid } from './DashboardVisualGrid';
import { ComponentPalette } from './ComponentPalette';
import { DashboardTemplateSelector } from './DashboardTemplateSelector';
import { DashboardBuilderWizard, BuilderQuickTips, BuilderNavigation } from './DashboardBuilderWizard';
import { TemplateGallery } from './TemplateGallery';
import { EditorModeSelector, EditorMode } from './EditorModeSelector';
import { CanvasEditor } from './CanvasEditor';
import { LivePreviewPanel } from './LivePreviewPanel';
import { SaveTemplateDialog } from './SaveTemplateDialog';
import { LoadTemplateDialog } from './LoadTemplateDialog';
import { ExportTemplateDialog, ImportTemplateDialog } from './TemplateJsonExport';
import { UnsavedChangesDialog, useUnsavedChanges } from './UnsavedChangesDialog';
import { DashboardTemplate, getTemplateById } from '@/lib/dashboardTemplates';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  CustomDashboard,
  DashboardComponent,
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
  DASHBOARD_ICONS,
  DASHBOARD_COLORS,
  createDashboard,
  updateDashboard,
  addDashboardComponent,
  updateDashboardComponent,
  deleteDashboardComponent,
  getDashboardWithComponents,
  getDashboardAccessProfiles,
  setDashboardAccess,
  DashboardAccessProfile,
} from '@/lib/dashboardConfig';
import { cn } from '@/lib/utils';

interface DashboardEditorFullscreenProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dashboard: CustomDashboard | null;
  onSaved: () => void;
}

interface AccessProfile {
  id: string;
  name: string;
  displayName: string;
  color: string;
}

const STEP_TABS = ['templates', 'general', 'components', 'preview', 'access'] as const;
type StepTab = typeof STEP_TABS[number];

export function DashboardEditorFullscreen({
  open,
  onOpenChange,
  dashboard,
  onSaved,
}: DashboardEditorFullscreenProps) {
  const { t } = useTranslation();
  const isNew = !dashboard?.id;
  
  // Form state
  const [formData, setFormData] = useState<{
    dashboardKey: string;
    name: string;
    description: string;
    icon: string;
    color: string;
    isEnabled: boolean;
    displayOrder: number;
    layoutConfig: { columns: number; gap: number };
    filtersConfig: {
      showDomainSwitcher: boolean;
      showFrameworkSelector: boolean;
      showExport: boolean;
      exportFormat?: 'html' | 'xlsx' | 'pdf';
    };
  }>({
    dashboardKey: '',
    name: '',
    description: '',
    icon: 'layout-dashboard',
    color: 'primary',
    isEnabled: true,
    displayOrder: 0,
    layoutConfig: { columns: 2, gap: 6 },
    filtersConfig: {
      showDomainSwitcher: true,
      showFrameworkSelector: true,
      showExport: true,
      exportFormat: 'html',
    },
  });
  
  const [initialFormData, setInitialFormData] = useState(formData);
  const [components, setComponents] = useState<DashboardComponent[]>([]);
  const [initialComponents, setInitialComponents] = useState<DashboardComponent[]>([]);
  const [accessProfiles, setAccessProfiles] = useState<AccessProfile[]>([]);
  const [dashboardAccess, setDashboardAccessState] = useState<DashboardAccessProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<StepTab>('general');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);
  const [showPalette, setShowPalette] = useState(true);
  const [editorMode, setEditorMode] = useState<EditorMode>('wizard');
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [showSaveTemplateDialog, setShowSaveTemplateDialog] = useState(false);
  const [showLoadTemplateDialog, setShowLoadTemplateDialog] = useState(false);
  const [showExportJsonDialog, setShowExportJsonDialog] = useState(false);
  const [showImportJsonDialog, setShowImportJsonDialog] = useState(false);
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);

  // Track unsaved changes - use the hook correctly
  const unsavedChangesState = useUnsavedChanges(
    { formData: initialFormData, components: initialComponents },
    { formData, components }
  );
  const hasUnsavedChanges = unsavedChangesState.hasUnsavedChanges;

  // Calculate current step index for wizard
  const currentStepIndex = useMemo(() => {
    const availableTabs: readonly StepTab[] = isNew ? STEP_TABS : STEP_TABS.filter(t => t !== 'templates');
    return availableTabs.indexOf(activeTab);
  }, [activeTab, isNew]);

  const totalSteps = isNew ? 5 : 4;

  // Validation state
  const canProceed = useMemo(() => {
    switch (activeTab) {
      case 'templates':
        return true;
      case 'general':
        return formData.dashboardKey.length >= 3 && formData.name.length >= 3;
      case 'components':
        return components.length > 0;
      default:
        return true;
    }
  }, [activeTab, formData.dashboardKey, formData.name, components.length]);

  // Load data when dialog opens
  useEffect(() => {
    if (open) {
      loadData();
      if (!dashboard?.id) {
        setSelectedTemplateId('blank');
        setActiveTab('templates');
      } else {
        setSelectedTemplateId(undefined);
        setActiveTab('general');
      }
    }
  }, [open, dashboard]);

  const handleTemplateSelect = (template: DashboardTemplate) => {
    setSelectedTemplateId(template.id);
    
    // Apply template settings
    const newFormData = {
      ...formData,
      icon: template.icon,
      color: template.color,
      layoutConfig: template.layoutConfig,
      filtersConfig: template.filtersConfig,
    };
    setFormData(newFormData);
    
    // Apply template components
    const templateComponents: DashboardComponent[] = template.components.map((comp) => ({
      id: '',
      dashboardId: '',
      componentType: comp.componentType,
      title: comp.title,
      titleI18nKey: comp.titleI18nKey,
      config: {},
      positionRow: comp.positionRow,
      positionCol: comp.positionCol,
      width: comp.width,
      height: comp.height,
      isVisible: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    
    setComponents(templateComponents);
  };

  const loadData = async () => {
    setLoading(true);
    
    // Load access profiles
    const { data: profiles } = await supabase
      .from('access_profiles')
      .select('id, name, display_name, color')
      .eq('is_active', true);
    
    if (profiles) {
      setAccessProfiles(profiles.map(p => ({
        id: p.id,
        name: p.name,
        displayName: p.display_name,
        color: p.color || 'gray',
      })));
    }
    
    if (dashboard) {
      // Existing dashboard - load full data
      if (dashboard.id) {
        const fullDashboard = await getDashboardWithComponents(dashboard.dashboardKey);
        if (fullDashboard) {
          const loadedFormData = {
            dashboardKey: fullDashboard.dashboardKey,
            name: fullDashboard.name,
            description: fullDashboard.description || '',
            icon: fullDashboard.icon,
            color: fullDashboard.color,
            isEnabled: fullDashboard.isEnabled,
            displayOrder: fullDashboard.displayOrder,
            layoutConfig: fullDashboard.layoutConfig,
            filtersConfig: fullDashboard.filtersConfig,
          };
          setFormData(loadedFormData);
          setInitialFormData(loadedFormData);
          setComponents(fullDashboard.components || []);
          setInitialComponents(fullDashboard.components || []);
          
          const access = await getDashboardAccessProfiles(fullDashboard.id);
          setDashboardAccessState(access);
        }
      } else {
        // Duplicating - use provided data
        const loadedFormData = {
          dashboardKey: dashboard.dashboardKey,
          name: dashboard.name,
          description: dashboard.description || '',
          icon: dashboard.icon,
          color: dashboard.color,
          isEnabled: dashboard.isEnabled,
          displayOrder: dashboard.displayOrder,
          layoutConfig: dashboard.layoutConfig,
          filtersConfig: dashboard.filtersConfig,
        };
        setFormData(loadedFormData);
        setInitialFormData(loadedFormData);
        setComponents([]);
        setInitialComponents([]);
        setDashboardAccessState([]);
      }
    } else {
      // New dashboard
      const defaultFormData = {
        dashboardKey: '',
        name: '',
        description: '',
        icon: 'layout-dashboard',
        color: 'primary',
        isEnabled: true,
        displayOrder: 0,
        layoutConfig: { columns: 2, gap: 6 },
        filtersConfig: {
          showDomainSwitcher: true,
          showFrameworkSelector: true,
          showExport: true,
          exportFormat: 'html' as const,
        },
      };
      setFormData(defaultFormData);
      setInitialFormData(defaultFormData);
      setComponents([]);
      setInitialComponents([]);
      setDashboardAccessState([]);
    }
    
    setLoading(false);
  };

  const handleSave = async () => {
    if (!formData.dashboardKey || !formData.name) {
      toast({
        title: t('common.error'),
        description: t('admin.dashboards.requiredFields', 'Preencha todos os campos obrigatórios'),
        variant: 'destructive',
      });
      return;
    }
    
    setSaving(true);
    
    try {
      let dashboardId = dashboard?.id;
      
      if (isNew || !dashboardId) {
        // Create new dashboard
        const { data: { user } } = await supabase.auth.getUser();
        const result = await createDashboard({
          ...formData,
          isSystem: false,
          createdBy: user?.id,
        });
        
        if (!result) {
          throw new Error('Failed to create dashboard');
        }
        
        dashboardId = result.id;
        
        // Add components
        for (const comp of components) {
          await addDashboardComponent({
            ...comp,
            dashboardId,
          });
        }
      } else {
        // Update existing
        await updateDashboard(dashboardId, formData);
        
        // Update components
        for (const comp of components) {
          if (comp.id) {
            await updateDashboardComponent(comp.id, comp);
          } else {
            await addDashboardComponent({
              ...comp,
              dashboardId,
            });
          }
        }
      }
      
      // Update access profiles
      for (const profile of accessProfiles) {
        const access = dashboardAccess.find(a => a.profileId === profile.id);
        if (access && dashboardId) {
          await setDashboardAccess(dashboardId, profile.id, access.canView, access.canExport);
        }
      }
      
      // Update initial state to match saved state
      setInitialFormData(formData);
      setInitialComponents(components);
      
      toast({
        title: t('common.success'),
        description: isNew 
          ? t('admin.dashboards.created', 'Dashboard criado com sucesso')
          : t('admin.dashboards.updated', 'Dashboard atualizado com sucesso'),
      });
      
      onSaved();
    } catch (error) {
      console.error('Error saving dashboard:', error);
      toast({
        title: t('common.error'),
        description: t('admin.dashboards.saveError', 'Erro ao salvar dashboard'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddComponent = (type: DashboardComponentType) => {
    const metadata = COMPONENT_TYPE_METADATA[type];
    const maxRow = components.length > 0 
      ? Math.max(...components.map(c => c.positionRow)) + 1 
      : 0;
    
    setComponents([
      ...components,
      {
        id: '',
        dashboardId: dashboard?.id || '',
        componentType: type,
        titleI18nKey: metadata.labelKey,
        config: {},
        positionRow: maxRow,
        positionCol: 0,
        width: metadata.defaultWidth,
        height: metadata.defaultHeight,
        isVisible: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
  };

  const handleRemoveComponent = async (index: number) => {
    const comp = components[index];
    if (comp.id) {
      await deleteDashboardComponent(comp.id);
    }
    setComponents(components.filter((_, i) => i !== index));
  };

  const handleToggleComponentVisibility = (index: number) => {
    setComponents(components.map((c, i) => 
      i === index ? { ...c, isVisible: !c.isVisible } : c
    ));
  };

  const handleComponentsChange = (newComponents: DashboardComponent[]) => {
    setComponents(newComponents);
  };

  const handleToggleProfileAccess = (profileId: string, field: 'canView' | 'canExport') => {
    const existing = dashboardAccess.find(a => a.profileId === profileId);
    
    if (existing) {
      setDashboardAccessState(dashboardAccess.map(a => 
        a.profileId === profileId 
          ? { ...a, [field]: !a[field] }
          : a
      ));
    } else {
      setDashboardAccessState([
        ...dashboardAccess,
        {
          id: '',
          dashboardId: dashboard?.id || '',
          profileId,
          canView: field === 'canView',
          canExport: field === 'canExport',
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  };

  const handleStepChange = (step: number) => {
    const availableTabs = isNew ? STEP_TABS : STEP_TABS.filter(t => t !== 'templates');
    if (step >= 0 && step < availableTabs.length) {
      setActiveTab(availableTabs[step]);
    }
  };

  const handleNext = () => {
    handleStepChange(currentStepIndex + 1);
  };

  const handlePrevious = () => {
    handleStepChange(currentStepIndex - 1);
  };

  const handleClose = useCallback(() => {
    if (hasUnsavedChanges) {
      setShowUnsavedDialog(true);
    } else {
      onOpenChange(false);
    }
  }, [hasUnsavedChanges, onOpenChange]);

  const handleConfirmClose = useCallback(() => {
    setShowUnsavedDialog(false);
    onOpenChange(false);
  }, [onOpenChange]);

  const handleSaveAndClose = useCallback(async () => {
    await handleSave();
    setShowUnsavedDialog(false);
  }, [handleSave]);

  if (loading) {
    return (
      <FullscreenEditorShell
        open={open}
        onOpenChange={onOpenChange}
        title={t('common.loading', 'Carregando...')}
        icon={<Loader2 className="h-4 w-4 animate-spin" />}
      >
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">{t('common.loading', 'Carregando...')}</p>
          </div>
        </div>
      </FullscreenEditorShell>
    );
  }

  return (
    <>
      <FullscreenEditorShell
        open={open}
        onOpenChange={onOpenChange}
        title={isNew 
          ? t('admin.dashboards.createTitle', 'Criar Novo Dashboard')
          : t('admin.dashboards.editTitle', 'Editar Dashboard')
        }
        subtitle={formData.name || undefined}
        icon={<LayoutDashboard className="h-4 w-4 text-primary" />}
        badge={isNew ? (
          <Badge variant="secondary" className="gap-1 ml-2">
            <Wand2 className="h-3 w-3" />
            {t('admin.dashboards.wizardMode', 'Modo Assistido')}
          </Badge>
        ) : undefined}
        unsavedChanges={hasUnsavedChanges}
        onClose={handleClose}
        footer={
          <div className="px-6 py-4">
            {isNew ? (
              <BuilderNavigation
                currentStep={currentStepIndex}
                totalSteps={totalSteps}
                onPrevious={handlePrevious}
                onNext={handleNext}
                onFinish={handleSave}
                canProceed={canProceed}
                isLoading={saving}
              />
            ) : (
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {hasUnsavedChanges && (
                    <span className="text-amber-600 dark:text-amber-400">
                      • {t('admin.dashboards.unsavedChanges', 'Alterações não salvas')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={handleClose}>
                    {t('common.cancel', 'Cancelar')}
                  </Button>
                  <Button onClick={handleSave} disabled={saving}>
                    {saving ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    {t('common.save', 'Salvar')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        }
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Wizard Progress (for new dashboards) */}
          {isNew && (
            <div className="px-6 py-3 border-b bg-muted/30 flex-shrink-0">
              <DashboardBuilderWizard
                currentStep={currentStepIndex}
                totalSteps={totalSteps}
                onStepChange={handleStepChange}
                stepLabels={[
                  t('admin.dashboards.tabs.templates', 'Template'),
                  t('admin.dashboards.tabs.general', 'Configuração'),
                  t('admin.dashboards.tabs.components', 'Componentes'),
                  t('admin.dashboards.tabs.preview', 'Preview'),
                  t('admin.dashboards.tabs.access', 'Acesso'),
                ]}
              />
            </div>
          )}
          
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as StepTab)} className="flex-1 flex flex-col overflow-hidden">
            {/* Tab Navigation (hidden in wizard mode for new, visible for edit) */}
            {!isNew && (
              <TabsList className="mx-6 mt-3 justify-start flex-wrap flex-shrink-0">
                <TabsTrigger value="general" className="gap-2">
                  <Settings2 className="h-4 w-4" />
                  {t('admin.dashboards.tabs.general', 'Geral')}
                </TabsTrigger>
                <TabsTrigger value="components" className="gap-2">
                  <Puzzle className="h-4 w-4" />
                  {t('admin.dashboards.tabs.components', 'Componentes')}
                  <Badge variant="secondary" className="ml-1">{components.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="preview" className="gap-2">
                  <Eye className="h-4 w-4" />
                  {t('admin.dashboards.tabs.preview', 'Preview')}
                </TabsTrigger>
                <TabsTrigger value="access" className="gap-2">
                  <Users className="h-4 w-4" />
                  {t('admin.dashboards.tabs.access', 'Acesso')}
                </TabsTrigger>
              </TabsList>
            )}
            
            <ScrollArea className="flex-1 px-6 py-4">
              {/* Templates Tab (only for new dashboards) */}
              {isNew && (
                <TabsContent value="templates" className="mt-0 space-y-6">
                  <BuilderQuickTips step={0} />
                  
                  {/* Editor Mode Selector */}
                  <EditorModeSelector 
                    selectedMode={editorMode} 
                    onSelectMode={setEditorMode} 
                  />
                  
                  {/* Template Gallery */}
                  <TemplateGallery
                    selectedId={selectedTemplateId}
                    onSelect={(template) => {
                      handleTemplateSelect(template);
                      toast({
                        title: t('admin.dashboards.templates.selected', 'Template selecionado'),
                        description: String(t(template.nameKey, template.id)),
                      });
                    }}
                  />
                </TabsContent>
              )}
              
              {/* General Tab */}
              <TabsContent value="general" className="mt-0 space-y-6">
                {isNew && <BuilderQuickTips step={1} />}
                
                {isNew && selectedTemplateId && selectedTemplateId !== 'blank' && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20"
                  >
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span className="text-sm">
                      {t('admin.dashboards.templates.applied', 'Template aplicado:')} <strong>{selectedTemplateId}</strong>
                    </span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-auto text-xs"
                      onClick={() => setActiveTab('templates')}
                    >
                      {t('admin.dashboards.templates.change', 'Trocar')}
                    </Button>
                  </motion.div>
                )}
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="dashboardKey">
                      {t('admin.dashboards.fields.key', 'Identificador')} *
                    </Label>
                    <Input
                      id="dashboardKey"
                      value={formData.dashboardKey}
                      onChange={(e) => setFormData({ ...formData, dashboardKey: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') })}
                      placeholder="meu-dashboard"
                      disabled={!isNew && dashboard?.isSystem}
                    />
                    <p className="text-xs text-muted-foreground">
                      {t('admin.dashboards.fields.keyHint', 'Usado na URL. Apenas letras minúsculas, números, - e _')}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      {t('admin.dashboards.fields.name', 'Nome')} *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Dashboard Executivo"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">
                    {t('admin.dashboards.fields.description', 'Descrição')}
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Visão estratégica de alto nível..."
                    rows={2}
                  />
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t('admin.dashboards.fields.icon', 'Ícone')}</Label>
                    <Select
                      value={formData.icon}
                      onValueChange={(v) => setFormData({ ...formData, icon: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DASHBOARD_ICONS.map(icon => (
                          <SelectItem key={icon} value={icon}>
                            {icon}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('admin.dashboards.fields.color', 'Cor')}</Label>
                    <Select
                      value={formData.color}
                      onValueChange={(v) => setFormData({ ...formData, color: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DASHBOARD_COLORS.map(color => (
                          <SelectItem key={color} value={color}>
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full bg-${color === 'primary' ? 'primary' : color + '-500'}`} />
                              {color}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Filters Config */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <SlidersHorizontal className="h-4 w-4" />
                        {t('admin.dashboards.filters.title', 'Filtros')}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="showDomainSwitcher" className="text-sm">
                          {t('admin.dashboards.filters.domainSwitcher', 'Seletor de Domínio')}
                        </Label>
                        <Switch
                          id="showDomainSwitcher"
                          checked={formData.filtersConfig.showDomainSwitcher}
                          onCheckedChange={(v) => setFormData({
                            ...formData,
                            filtersConfig: { ...formData.filtersConfig, showDomainSwitcher: v }
                          })}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label htmlFor="showFrameworkSelector" className="text-sm">
                          {t('admin.dashboards.filters.frameworkSelector', 'Filtro de Frameworks')}
                        </Label>
                        <Switch
                          id="showFrameworkSelector"
                          checked={formData.filtersConfig.showFrameworkSelector}
                          onCheckedChange={(v) => setFormData({
                            ...formData,
                            filtersConfig: { ...formData.filtersConfig, showFrameworkSelector: v }
                          })}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label htmlFor="showExport" className="text-sm">
                          {t('admin.dashboards.filters.export', 'Botão de Exportação')}
                        </Label>
                        <Switch
                          id="showExport"
                          checked={formData.filtersConfig.showExport}
                          onCheckedChange={(v) => setFormData({
                            ...formData,
                            filtersConfig: { ...formData.filtersConfig, showExport: v }
                          })}
                        />
                      </div>
                      
                      {formData.filtersConfig.showExport && (
                        <div className="pt-2">
                          <Label className="text-xs">{t('admin.dashboards.filters.exportFormat', 'Formato')}</Label>
                          <Select
                            value={formData.filtersConfig.exportFormat}
                            onValueChange={(v: 'html' | 'xlsx' | 'pdf') => setFormData({
                              ...formData,
                              filtersConfig: { ...formData.filtersConfig, exportFormat: v }
                            })}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="html">HTML</SelectItem>
                              <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                              <SelectItem value="pdf">PDF</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Layout Config */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Grid3X3 className="h-4 w-4" />
                        {t('admin.dashboards.layout.title', 'Layout')}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <Label className="text-sm">{t('admin.dashboards.layout.columns', 'Colunas')}</Label>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4].map((cols) => (
                            <Button
                              key={cols}
                              variant={formData.layoutConfig.columns === cols ? 'default' : 'outline'}
                              size="sm"
                              className="flex-1"
                              onClick={() => setFormData({
                                ...formData,
                                layoutConfig: { ...formData.layoutConfig, columns: cols }
                              })}
                            >
                              {cols}
                            </Button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="displayOrder" className="text-sm">
                          {t('admin.dashboards.fields.displayOrder', 'Ordem de Exibição')}
                        </Label>
                        <Input
                          id="displayOrder"
                          type="number"
                          value={formData.displayOrder}
                          onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                          min={0}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              {/* Components Tab */}
              <TabsContent value="components" className="mt-0 space-y-4">
                {isNew && <BuilderQuickTips step={2} />}
                
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <h4 className="font-medium flex items-center gap-2">
                    <Puzzle className="h-4 w-4" />
                    {t('admin.dashboards.componentsTitle', 'Componentes do Dashboard')}
                  </h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button
                      variant={showLivePreview ? 'secondary' : 'outline'}
                      size="sm"
                      onClick={() => setShowLivePreview(!showLivePreview)}
                      className="gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      {showLivePreview ? 'Ocultar Preview' : 'Live Preview'}
                    </Button>
                    {editorMode !== 'canvas' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowPalette(!showPalette)}
                        className="gap-2"
                      >
                        {showPalette ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
                        {showPalette ? 'Ocultar' : 'Mostrar'} Paleta
                      </Button>
                    )}
                    
                    <div className="h-4 w-px bg-border" />
                    
                    {/* Template actions */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowLoadTemplateDialog(true)}
                          className="gap-2"
                        >
                          <FolderOpen className="h-4 w-4" />
                          Carregar
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Carregar layout de um template salvo</TooltipContent>
                    </Tooltip>
                    
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowSaveTemplateDialog(true)}
                          disabled={components.length === 0}
                          className="gap-2"
                        >
                          <LayoutTemplate className="h-4 w-4" />
                          Salvar Template
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Salvar layout no banco de dados</TooltipContent>
                    </Tooltip>
                    
                    <div className="h-4 w-px bg-border" />
                    
                    {/* JSON Export/Import */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowExportJsonDialog(true)}
                          disabled={components.length === 0}
                          className="gap-2"
                        >
                          <FileJson className="h-4 w-4" />
                          Exportar JSON
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Exportar layout como arquivo JSON para compartilhamento</TooltipContent>
                    </Tooltip>
                    
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowImportJsonDialog(true)}
                          className="gap-2"
                        >
                          <Upload className="h-4 w-4" />
                          Importar JSON
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Importar layout de um arquivo JSON</TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                
                {/* Split View with Live Preview */}
                <div className={cn("grid gap-4", showLivePreview ? "lg:grid-cols-2" : "")}>
                  <div className={cn("space-y-4", showLivePreview ? "" : showPalette && editorMode !== 'canvas' ? "lg:grid lg:grid-cols-[1fr_280px] lg:gap-4" : "")}>
                    {/* Canvas Editor for Canvas Mode */}
                    {editorMode === 'canvas' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="border rounded-xl overflow-hidden min-h-[500px] bg-card"
                      >
                        <CanvasEditor
                          components={components}
                          layoutColumns={formData.layoutConfig.columns}
                          onComponentsChange={handleComponentsChange}
                          onRemoveComponent={handleRemoveComponent}
                          onToggleVisibility={handleToggleComponentVisibility}
                          onAddComponent={handleAddComponent}
                        />
                      </motion.div>
                    )}
                    
                    {/* Visual Grid for Wizard and Split Modes */}
                    {(editorMode === 'wizard' || editorMode === 'split') && (
                      <DashboardVisualGrid
                        components={components}
                        layoutColumns={formData.layoutConfig.columns}
                        onComponentsChange={handleComponentsChange}
                        onRemoveComponent={handleRemoveComponent}
                        onToggleVisibility={handleToggleComponentVisibility}
                      />
                    )}
                    
                    {/* Component Palette (for Wizard and Split modes) */}
                    {editorMode !== 'canvas' && (
                      <AnimatePresence>
                        {showPalette && (
                          <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="border rounded-lg p-3 bg-card h-fit sticky top-0"
                          >
                            <ComponentPalette onAddComponent={handleAddComponent} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </div>
                  
                  {/* Live Preview Panel */}
                  <AnimatePresence>
                    {showLivePreview && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="border rounded-xl overflow-hidden"
                      >
                        <LivePreviewPanel
                          name={formData.name || 'Novo Dashboard'}
                          color={formData.color}
                          layoutConfig={formData.layoutConfig}
                          filtersConfig={formData.filtersConfig}
                          components={components}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </TabsContent>
              
              {/* Preview Tab */}
              <TabsContent value="preview" className="mt-0 space-y-4">
                {isNew && <BuilderQuickTips step={3} />}
                
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    {t('admin.dashboards.previewDescription', 'Visualização em tempo real do dashboard com a configuração atual.')}
                  </p>
                </div>
                
                {/* Full Live Preview */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border rounded-xl overflow-hidden min-h-[400px]"
                >
                  <LivePreviewPanel
                    name={formData.name || 'Novo Dashboard'}
                    color={formData.color}
                    layoutConfig={formData.layoutConfig}
                    filtersConfig={formData.filtersConfig}
                    components={components}
                  />
                </motion.div>
                
                <Card className="bg-muted/50">
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {t('admin.dashboards.previewHint', 'Este é um preview visual simplificado. O dashboard real renderizará os componentes com dados reais.')}
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Access Tab */}
              <TabsContent value="access" className="mt-0 space-y-4">
                {isNew && <BuilderQuickTips step={4} />}
                
                <p className="text-sm text-muted-foreground">
                  {t('admin.dashboards.accessDescription', 'Defina quais perfis de acesso podem visualizar e exportar este dashboard.')}
                </p>
                
                <div className="space-y-2">
                  {accessProfiles.map(profile => {
                    const access = dashboardAccess.find(a => a.profileId === profile.id);
                    return (
                      <motion.div
                        key={profile.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Badge 
                            variant="outline"
                            className={`bg-${profile.color}-500/10 text-${profile.color}-600 border-${profile.color}-500/20`}
                          >
                            {profile.displayName}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {profile.name}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <Checkbox
                              checked={access?.canView || false}
                              onCheckedChange={() => handleToggleProfileAccess(profile.id, 'canView')}
                            />
                            {t('admin.dashboards.canView', 'Visualizar')}
                          </label>
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <Checkbox
                              checked={access?.canExport || false}
                              onCheckedChange={() => handleToggleProfileAccess(profile.id, 'canExport')}
                            />
                            {t('admin.dashboards.canExport', 'Exportar')}
                          </label>
                        </div>
                      </motion.div>
                    );
                  })}
                  
                  {accessProfiles.length === 0 && (
                    <Card className="border-dashed">
                      <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                        <Users className="h-8 w-8 text-muted-foreground/50 mb-2" />
                        <p className="text-sm text-muted-foreground">
                          {t('admin.dashboards.noProfiles', 'Nenhum perfil de acesso configurado')}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>
      </FullscreenEditorShell>
      
      {/* Save Template Dialog */}
      <SaveTemplateDialog
        open={showSaveTemplateDialog}
        onOpenChange={setShowSaveTemplateDialog}
        components={components}
        layoutConfig={formData.layoutConfig}
        filtersConfig={formData.filtersConfig}
        dashboardName={formData.name}
        dashboardIcon={formData.icon}
        dashboardColor={formData.color}
      />
      
      {/* Load Template Dialog */}
      <LoadTemplateDialog
        open={showLoadTemplateDialog}
        onOpenChange={setShowLoadTemplateDialog}
        onLoadTemplate={(loadedComponents, layoutConfig, filtersConfig, templateName, templateIcon, templateColor) => {
          setComponents(loadedComponents);
          setFormData(prev => ({
            ...prev,
            layoutConfig,
            filtersConfig,
            icon: templateIcon,
            color: templateColor,
          }));
        }}
      />
      
      {/* Export JSON Dialog */}
      <ExportTemplateDialog
        open={showExportJsonDialog}
        onOpenChange={setShowExportJsonDialog}
        components={components}
        layoutConfig={formData.layoutConfig}
        filtersConfig={formData.filtersConfig}
        dashboardName={formData.name}
        dashboardIcon={formData.icon}
        dashboardColor={formData.color}
      />
      
      {/* Import JSON Dialog */}
      <ImportTemplateDialog
        open={showImportJsonDialog}
        onOpenChange={setShowImportJsonDialog}
        onImportTemplate={(loadedComponents, layoutConfig, filtersConfig, templateName, templateIcon, templateColor) => {
          setComponents(loadedComponents);
          setFormData(prev => ({
            ...prev,
            layoutConfig,
            filtersConfig,
            icon: templateIcon,
            color: templateColor,
          }));
        }}
      />
      
      {/* Unsaved Changes Dialog */}
      <UnsavedChangesDialog
        open={showUnsavedDialog}
        onOpenChange={setShowUnsavedDialog}
        onSave={handleSaveAndClose}
        onDiscard={handleConfirmClose}
        isSaving={saving}
      />
    </>
  );
}
