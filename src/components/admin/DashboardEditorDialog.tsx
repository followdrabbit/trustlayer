import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Settings2,
  Puzzle,
  Users,
  Save,
  X,
  Plus,
  Loader2,
  Eye,
  Sparkles,
} from 'lucide-react';
import { DashboardComponentGrid } from './DashboardComponentGrid';
import { DashboardPreview } from './DashboardPreview';
import { DashboardTemplateSelector } from './DashboardTemplateSelector';
import { DashboardTemplate, getTemplateById } from '@/lib/dashboardTemplates';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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

interface DashboardEditorDialogProps {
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

export function DashboardEditorDialog({
  open,
  onOpenChange,
  dashboard,
  onSaved,
}: DashboardEditorDialogProps) {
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
  
  const [components, setComponents] = useState<DashboardComponent[]>([]);
  const [accessProfiles, setAccessProfiles] = useState<AccessProfile[]>([]);
  const [dashboardAccess, setDashboardAccess] = useState<DashboardAccessProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);
  const [showTemplates, setShowTemplates] = useState(false);

  // Load data when dialog opens
  useEffect(() => {
    if (open) {
      loadData();
      // Show templates for new dashboards
      if (!dashboard?.id) {
        setShowTemplates(true);
        setSelectedTemplateId('blank');
        setActiveTab('templates');
      } else {
        setShowTemplates(false);
        setSelectedTemplateId(undefined);
        setActiveTab('general');
      }
    }
  }, [open, dashboard]);

  const handleTemplateSelect = (template: DashboardTemplate) => {
    setSelectedTemplateId(template.id);
    
    // Apply template settings
    setFormData(prev => ({
      ...prev,
      icon: template.icon,
      color: template.color,
      layoutConfig: template.layoutConfig,
      filtersConfig: template.filtersConfig,
    }));
    
    // Apply template components
    const templateComponents: DashboardComponent[] = template.components.map((comp, index) => ({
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
          setFormData({
            dashboardKey: fullDashboard.dashboardKey,
            name: fullDashboard.name,
            description: fullDashboard.description || '',
            icon: fullDashboard.icon,
            color: fullDashboard.color,
            isEnabled: fullDashboard.isEnabled,
            displayOrder: fullDashboard.displayOrder,
            layoutConfig: fullDashboard.layoutConfig,
            filtersConfig: fullDashboard.filtersConfig,
          });
          setComponents(fullDashboard.components || []);
          
          const access = await getDashboardAccessProfiles(fullDashboard.id);
          setDashboardAccess(access);
        }
      } else {
        // Duplicating - use provided data
        setFormData({
          dashboardKey: dashboard.dashboardKey,
          name: dashboard.name,
          description: dashboard.description || '',
          icon: dashboard.icon,
          color: dashboard.color,
          isEnabled: dashboard.isEnabled,
          displayOrder: dashboard.displayOrder,
          layoutConfig: dashboard.layoutConfig,
          filtersConfig: dashboard.filtersConfig,
        });
        setComponents([]);
        setDashboardAccess([]);
      }
    } else {
      // New dashboard
      setFormData({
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
      setComponents([]);
      setDashboardAccess([]);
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
        
        // Update components (simplified - in production would need proper diffing)
        // For now, we update existing and add new ones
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
          const { setDashboardAccess: setAccess } = await import('@/lib/dashboardConfig');
          await setAccess(dashboardId, profile.id, access.canView, access.canExport);
        }
      }
      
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
      setDashboardAccess(dashboardAccess.map(a => 
        a.profileId === profileId 
          ? { ...a, [field]: !a[field] }
          : a
      ));
    } else {
      setDashboardAccess([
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

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5" />
            {isNew 
              ? t('admin.dashboards.createTitle', 'Criar Novo Dashboard')
              : t('admin.dashboards.editTitle', 'Editar Dashboard')
            }
          </DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="mx-6 mt-2 justify-start flex-wrap">
            {isNew && showTemplates && (
              <TabsTrigger value="templates" className="gap-2">
                <Sparkles className="h-4 w-4" />
                {t('admin.dashboards.tabs.templates', 'Templates')}
              </TabsTrigger>
            )}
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
          
          <ScrollArea className="flex-1 px-6 py-4">
            {/* Templates Tab (only for new dashboards) */}
            {isNew && showTemplates && (
              <TabsContent value="templates" className="mt-0 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{t('admin.dashboards.templates.title', 'Escolha um Template')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('admin.dashboards.templates.description', 'Comece com um template pré-configurado ou crie do zero')}
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setActiveTab('general');
                    }}
                  >
                    {t('admin.dashboards.templates.skip', 'Pular')}
                  </Button>
                </div>
                
                <DashboardTemplateSelector
                  selectedId={selectedTemplateId}
                  onSelect={(template) => {
                    handleTemplateSelect(template);
                    // Auto-advance to general tab after selection
                    setTimeout(() => setActiveTab('general'), 300);
                  }}
                />
              </TabsContent>
            )}
            
            {/* General Tab */}
            <TabsContent value="general" className="mt-0 space-y-6">
              {isNew && selectedTemplateId && selectedTemplateId !== 'blank' && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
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
                </div>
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
              
              <div className="space-y-4">
                <h4 className="font-medium">{t('admin.dashboards.filters.title', 'Configurações de Filtros')}</h4>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="showDomainSwitcher">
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
                    <Label htmlFor="showFrameworkSelector">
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
                    <Label htmlFor="showExport">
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
                    <div className="space-y-2">
                      <Label>{t('admin.dashboards.filters.exportFormat', 'Formato de Exportação')}</Label>
                      <Select
                        value={formData.filtersConfig.exportFormat}
                        onValueChange={(v: 'html' | 'xlsx' | 'pdf') => setFormData({
                          ...formData,
                          filtersConfig: { ...formData.filtersConfig, exportFormat: v }
                        })}
                      >
                        <SelectTrigger>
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
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h4 className="font-medium">{t('admin.dashboards.layout.title', 'Layout')}</h4>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t('admin.dashboards.layout.columns', 'Colunas')}</Label>
                    <Select
                      value={String(formData.layoutConfig.columns)}
                      onValueChange={(v) => setFormData({
                        ...formData,
                        layoutConfig: { ...formData.layoutConfig, columns: Number(v) }
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 coluna</SelectItem>
                        <SelectItem value="2">2 colunas</SelectItem>
                        <SelectItem value="3">3 colunas</SelectItem>
                        <SelectItem value="4">4 colunas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="displayOrder">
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
                </div>
              </div>
            </TabsContent>
            
            {/* Components Tab */}
            <TabsContent value="components" className="mt-0 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">
                  {t('admin.dashboards.componentsTitle', 'Componentes do Dashboard')}
                </h4>
                <Select onValueChange={(v) => handleAddComponent(v as DashboardComponentType)}>
                  <SelectTrigger className="w-[200px]">
                    <Plus className="h-4 w-4 mr-2" />
                    <SelectValue placeholder={t('admin.dashboards.addComponent', 'Adicionar Componente')} />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(COMPONENT_TYPE_METADATA).map(([type, meta]) => (
                      <SelectItem key={type} value={type}>
                        {t(meta.labelKey, type)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {components.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                    <Puzzle className="h-12 w-12 text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">
                      {t('admin.dashboards.noComponents', 'Nenhum componente adicionado')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('admin.dashboards.addComponentHint', 'Use o botão acima para adicionar componentes')}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <DashboardComponentGrid
                  components={components}
                  layoutColumns={formData.layoutConfig.columns}
                  onComponentsChange={handleComponentsChange}
                  onRemoveComponent={handleRemoveComponent}
                  onToggleVisibility={handleToggleComponentVisibility}
                />
              )}
              
              <p className="text-xs text-muted-foreground mt-4">
                {t('admin.dashboards.dragHint', '💡 Arraste os componentes para reordenar. Use os controles de tamanho para ajustar largura e altura.')}
              </p>
            </TabsContent>
            
            {/* Preview Tab */}
            <TabsContent value="preview" className="mt-0 space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('admin.dashboards.previewDescription', 'Visualização em tempo real do dashboard com a configuração atual.')}
              </p>
              
              <DashboardPreview
                name={formData.name}
                color={formData.color}
                layoutConfig={formData.layoutConfig}
                filtersConfig={formData.filtersConfig}
                components={components}
              />
              
              <div className="p-3 rounded-lg bg-muted/50 border">
                <p className="text-xs text-muted-foreground">
                  {t('admin.dashboards.previewHint', '💡 Este é um preview visual simplificado. O dashboard real renderizará os componentes com dados reais.')}
                </p>
              </div>
            </TabsContent>
            
            {/* Access Tab */}
            <TabsContent value="access" className="mt-0 space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('admin.dashboards.accessDescription', 'Defina quais perfis de acesso podem visualizar e exportar este dashboard.')}
              </p>
              
              <div className="space-y-2">
                {accessProfiles.map(profile => {
                  const access = dashboardAccess.find(a => a.profileId === profile.id);
                  return (
                    <div
                      key={profile.id}
                      className="flex items-center justify-between p-3 rounded-lg border bg-card"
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
                        <label className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={access?.canView || false}
                            onCheckedChange={() => handleToggleProfileAccess(profile.id, 'canView')}
                          />
                          {t('admin.dashboards.canView', 'Visualizar')}
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={access?.canExport || false}
                            onCheckedChange={() => handleToggleProfileAccess(profile.id, 'canExport')}
                          />
                          {t('admin.dashboards.canExport', 'Exportar')}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>
        
        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4 mr-2" />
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
      </DialogContent>
    </Dialog>
  );
}
