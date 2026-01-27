import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  FolderOpen,
  Loader2,
  LayoutTemplate,
  Search,
  Globe,
  Lock,
  Trash2,
  MoreVertical,
  Download,
  Calendar,
  Grid3X3,
  Layers,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { DashboardComponent } from '@/lib/dashboardConfig';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface UserTemplate {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  category: string;
  layout_config: { columns: number; gap: number };
  filters_config: { showFrameworkSelector: boolean; showDomainSwitcher: boolean; showExport: boolean };
  components: any[];
  thumbnail_preview: { componentCount: number; componentTypes: string[]; columns: number } | null;
  is_public: boolean;
  usage_count: number;
  created_at: string;
  updated_at: string;
  user_id: string;
}

interface LoadTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLoadTemplate: (
    components: DashboardComponent[],
    layoutConfig: { columns: number; gap: number },
    filtersConfig: { showFrameworkSelector: boolean; showDomainSwitcher: boolean; showExport: boolean },
    templateName: string,
    templateIcon: string,
    templateColor: string
  ) => void;
}

const CATEGORY_KEYS = ['executive', 'operational', 'technical', 'compliance', 'custom'];

const colorClasses: Record<string, string> = {
  primary: 'bg-primary',
  blue: 'bg-primary',
  green: 'bg-success',
  orange: 'bg-warning',
  purple: 'bg-accent',
  red: 'bg-destructive',
  cyan: 'bg-secondary',
  pink: 'bg-accent',
};

export function LoadTemplateDialog({
  open,
  onOpenChange,
  onLoadTemplate,
}: LoadTemplateDialogProps) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [templates, setTemplates] = useState<UserTemplate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('my-templates');
  const [selectedTemplate, setSelectedTemplate] = useState<UserTemplate | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      fetchTemplates();
      getCurrentUser();
    }
  }, [open]);

  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUserId(user?.id || null);
  };

  const fetchTemplates = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_dashboard_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTemplates((data as UserTemplate[]) || []);
    } catch (error: any) {
      console.error('Error fetching templates:', error);
      toast.error(t('templateDialog.loadError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      const { error } = await supabase
        .from('user_dashboard_templates')
        .delete()
        .eq('id', templateId);

      if (error) throw error;

      setTemplates((prev) => prev.filter((t) => t.id !== templateId));
      if (selectedTemplate?.id === templateId) {
        setSelectedTemplate(null);
      }
      toast.success(t('templateDialog.templateDeleted'));
    } catch (error: any) {
      console.error('Error deleting template:', error);
      toast.error(t('templateDialog.deleteError'));
    }
  };

  const handleLoadTemplate = () => {
    if (!selectedTemplate) return;

    const now = new Date().toISOString();
    
    // Convert stored components to DashboardComponent format
    const loadedComponents: DashboardComponent[] = selectedTemplate.components.map((comp: any, index: number) => ({
      id: `${comp.componentType}-${Date.now()}-${index}`,
      dashboardId: '', // Will be set when saving
      componentType: comp.componentType,
      width: comp.width || 1,
      height: comp.height || 1,
      positionRow: comp.positionRow || 0,
      positionCol: comp.positionCol || 0,
      isVisible: comp.isVisible !== false,
      config: comp.config || {},
      title: comp.title,
      titleI18nKey: comp.titleI18nKey,
      createdAt: now,
      updatedAt: now,
    }));

    // Update usage count
    supabase
      .from('user_dashboard_templates')
      .update({ usage_count: (selectedTemplate.usage_count || 0) + 1 })
      .eq('id', selectedTemplate.id)
      .then(() => {});

    onLoadTemplate(
      loadedComponents,
      selectedTemplate.layout_config,
      selectedTemplate.filters_config,
      selectedTemplate.name,
      selectedTemplate.icon,
      selectedTemplate.color
    );

    toast.success(t('templateDialog.templateLoaded'), {
      description: t('templateDialog.templateLoadedDesc', { name: selectedTemplate.name }),
    });

    onOpenChange(false);
  };

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description?.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === 'my-templates') {
      return matchesSearch && template.user_id === currentUserId;
    } else {
      return matchesSearch && template.is_public && template.user_id !== currentUserId;
    }
  });

  const myTemplates = templates.filter((t) => t.user_id === currentUserId);
  const publicTemplates = templates.filter((t) => t.is_public && t.user_id !== currentUserId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            {t('templateDialog.loadTitle')}
          </DialogTitle>
          <DialogDescription>
            {t('templateDialog.loadDescription')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('templateDialog.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
            <Input
              placeholder="Buscar templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="my-templates" className="gap-2">
                <Lock className="h-4 w-4" />
                {t('templateDialog.myTemplates')} ({myTemplates.length})
              </TabsTrigger>
              <TabsTrigger value="public-templates" className="gap-2">
                <Globe className="h-4 w-4" />
                {t('templateDialog.publicTemplates')} ({publicTemplates.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="my-templates" className="mt-4">
              <TemplateList
                templates={filteredTemplates}
                isLoading={isLoading}
                selectedTemplate={selectedTemplate}
                onSelectTemplate={setSelectedTemplate}
                onDeleteTemplate={handleDeleteTemplate}
                currentUserId={currentUserId}
                emptyMessage={t('templateDialog.noTemplatesYet')}
                t={t}
              />
            </TabsContent>

            <TabsContent value="public-templates" className="mt-4">
              <TemplateList
                templates={filteredTemplates}
                isLoading={isLoading}
                selectedTemplate={selectedTemplate}
                onSelectTemplate={setSelectedTemplate}
                onDeleteTemplate={handleDeleteTemplate}
                currentUserId={currentUserId}
                emptyMessage={t('templateDialog.noPublicTemplates')}
                t={t}
              />
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleLoadTemplate} disabled={!selectedTemplate}>
            <Download className="h-4 w-4 mr-2" />
            {t('templateDialog.loadTemplate')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TemplateList({
  templates,
  isLoading,
  selectedTemplate,
  onSelectTemplate,
  onDeleteTemplate,
  currentUserId,
  emptyMessage,
  t,
}: {
  templates: UserTemplate[];
  isLoading: boolean;
  selectedTemplate: UserTemplate | null;
  onSelectTemplate: (template: UserTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  currentUserId: string | null;
  emptyMessage: string;
  t: (key: string, options?: any) => string;
}) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <LayoutTemplate className="h-12 w-12 text-muted-foreground/30 mb-3" />
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[300px]">
      <div className="space-y-2 pr-4">
        <AnimatePresence mode="popLayout">
          {templates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onSelectTemplate(template)}
              className={cn(
                'p-3 rounded-lg border cursor-pointer transition-all',
                selectedTemplate?.id === template.id
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-border hover:border-primary/50 hover:bg-muted/50'
              )}
            >
              <div className="flex items-start gap-3">
                {/* Color indicator */}
                <div
                  className={cn(
                    'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0',
                    colorClasses[template.color] || 'bg-primary'
                  )}
                >
                  <LayoutTemplate className="h-5 w-5 text-white" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-sm truncate">{template.name}</h4>
                    {template.is_public ? (
                      <Globe className="h-3 w-3 text-success flex-shrink-0" />
                    ) : (
                      <Lock className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                    )}
                  </div>
                  {template.description && (
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                      {template.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <Badge variant="outline" className="text-[10px]">
                      {t(`templateDialog.categories.${template.category}`, template.category)}
                    </Badge>
                    <Badge variant="secondary" className="text-[10px] gap-1">
                      <Layers className="h-2.5 w-2.5" />
                      {template.thumbnail_preview?.componentCount || template.components.length}
                    </Badge>
                    <Badge variant="secondary" className="text-[10px] gap-1">
                      <Grid3X3 className="h-2.5 w-2.5" />
                      {template.layout_config.columns} cols
                    </Badge>
                    {template.usage_count > 0 && (
                      <Badge variant="secondary" className="text-[10px]">
                        {t('templateDialog.usedCount', { count: template.usage_count })}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="text-[10px] text-muted-foreground">
                        {format(new Date(template.created_at), 'dd/MM/yy', { locale: ptBR })}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {t('templateDialog.createdAt', { date: format(new Date(template.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) })}
                    </TooltipContent>
                  </Tooltip>
                  
                  {template.user_id === currentUserId && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteTemplate(template.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {t('common.delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ScrollArea>
  );
}
