import React, { useState } from 'react';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Save,
  Loader2,
  LayoutTemplate,
  Globe,
  Lock,
  Palette,
  Tag,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { DashboardComponent } from '@/lib/dashboardConfig';
import { supabase } from '@/integrations/supabase/client';
import { Json } from '@/integrations/supabase/types';
import { toast } from 'sonner';

interface SaveTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  components: DashboardComponent[];
  layoutConfig: { columns: number; gap: number };
  filtersConfig: { showFrameworkSelector: boolean; showDomainSwitcher: boolean; showExport: boolean };
  dashboardName?: string;
  dashboardIcon?: string;
  dashboardColor?: string;
  onSaved?: () => void;
}

const TEMPLATE_ICONS = [
  'layout-template', 'layout-dashboard', 'grid-3x3', 'bar-chart-2',
  'pie-chart', 'trending-up', 'activity', 'layers', 'target', 'shield',
];

const TEMPLATE_COLORS = [
  'primary', 'blue', 'green', 'orange', 'purple', 'red', 'cyan', 'pink',
];

const TEMPLATE_CATEGORY_KEYS = ['executive', 'operational', 'technical', 'compliance', 'custom'];

export function SaveTemplateDialog({
  open,
  onOpenChange,
  components,
  layoutConfig,
  filtersConfig,
  dashboardName = '',
  dashboardIcon = 'layout-template',
  dashboardColor = 'primary',
  onSaved,
}: SaveTemplateDialogProps) {
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: dashboardName ? `${dashboardName} Template` : '',
    description: '',
    icon: dashboardIcon,
    color: dashboardColor,
    category: 'custom',
    isPublic: false,
  });

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error(t('templateDialog.templateNameRequired'), { description: t('templateDialog.templateNameRequiredDesc') });
      return;
    }

    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error(t('templateDialog.authError'), { description: t('templateDialog.authErrorDesc') });
        return;
      }

      // Prepare components for storage (remove runtime-only properties)
      const templateComponents = components.map((comp) => ({
        componentType: comp.componentType as string,
        width: comp.width,
        height: comp.height,
        positionRow: comp.positionRow,
        positionCol: comp.positionCol,
        isVisible: comp.isVisible,
        config: comp.config as Json,
        title: comp.title || null,
        titleI18nKey: comp.titleI18nKey || null,
      })) as Json;

      // Generate thumbnail preview data
      const thumbnailPreview = {
        componentCount: components.length,
        componentTypes: [...new Set(components.map((c) => c.componentType))],
        columns: layoutConfig.columns,
      };

      const { error } = await supabase.from('user_dashboard_templates').insert([{
        user_id: user.id,
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        icon: formData.icon,
        color: formData.color,
        category: formData.category,
        layout_config: layoutConfig,
        filters_config: filtersConfig,
        components: templateComponents,
        thumbnail_preview: thumbnailPreview,
        is_public: formData.isPublic,
      }]);

      if (error) throw error;

      toast.success(t('templateDialog.templateSaved'), {
        description: t('templateDialog.templateSavedDesc', { name: formData.name }),
      });
      
      onOpenChange(false);
      onSaved?.();
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        icon: 'layout-template',
        color: 'primary',
        category: 'custom',
        isPublic: false,
      });
    } catch (error: any) {
      console.error('Error saving template:', error);
      toast.error(t('templateDialog.saveError'), { description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LayoutTemplate className="h-5 w-5 text-primary" />
            {t('templateDialog.saveTitle')}
          </DialogTitle>
          <DialogDescription>
            {t('templateDialog.saveDescription')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="template-name">{t('templateDialog.templateName')} *</Label>
            <Input
              id="template-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={t('templateDialog.templateNamePlaceholder')}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="template-description">{t('templateDialog.templateDescription')}</Label>
            <Textarea
              id="template-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={t('templateDialog.templateDescriptionPlaceholder')}
              rows={2}
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              {t('templateDialog.category')}
            </Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('templateDialog.selectCategory')} />
              </SelectTrigger>
              <SelectContent>
                {TEMPLATE_CATEGORY_KEYS.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {t(`templateDialog.categories.${cat}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Icon & Color */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                {t('templateDialog.icon')}
              </Label>
              <div className="flex flex-wrap gap-1.5">
                {TEMPLATE_ICONS.slice(0, 5).map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={cn(
                      'h-8 w-8 rounded-md border flex items-center justify-center transition-all',
                      formData.icon === icon
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <LayoutTemplate className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('templateDialog.color')}</Label>
              <div className="flex flex-wrap gap-1.5">
                {TEMPLATE_COLORS.slice(0, 5).map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={cn(
                      'h-8 w-8 rounded-md border transition-all',
                      formData.color === color
                        ? 'ring-2 ring-primary ring-offset-2'
                        : 'hover:scale-105',
                      color === 'primary' && 'bg-primary',
                      color === 'blue' && 'bg-[hsl(var(--chart-1))]',
                      color === 'green' && 'bg-success',
                      color === 'orange' && 'bg-warning',
                      color === 'purple' && 'bg-[hsl(var(--chart-5))]'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Public toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-3">
              {formData.isPublic ? (
                <Globe className="h-5 w-5 text-success" />
              ) : (
                <Lock className="h-5 w-5 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium">
                  {formData.isPublic ? t('templateDialog.publicTemplate') : t('templateDialog.privateTemplate')}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formData.isPublic
                    ? t('templateDialog.publicDescription')
                    : t('templateDialog.privateDescription')}
                </p>
              </div>
            </div>
            <Switch
              checked={formData.isPublic}
              onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })}
            />
          </div>

          {/* Preview info */}
          <div className="p-3 rounded-lg border bg-card">
            <p className="text-xs text-muted-foreground mb-2">{t('templateDialog.templateContent')}</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{components.length} {t('templateDialog.components')}</Badge>
              <Badge variant="outline">{layoutConfig.columns} {t('templateDialog.columns')}</Badge>
              <Badge variant="secondary">{t('templateDialog.gap')}: {layoutConfig.gap}</Badge>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('templateDialog.saving')}
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {t('templateDialog.saveTemplate')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
