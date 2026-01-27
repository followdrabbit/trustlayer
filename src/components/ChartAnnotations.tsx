import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { format, parseISO } from 'date-fns';
import { ptBR, enUS, es } from 'date-fns/locale';
import { Plus, Trash2, Edit2, X, Check, Flag, Calendar, AlertTriangle, Rocket, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { 
  ChartAnnotation, 
  getChartAnnotations, 
  createChartAnnotation, 
  updateChartAnnotation, 
  deleteChartAnnotation 
} from '@/lib/database';
import { toast } from 'sonner';

interface ChartAnnotationsProps {
  securityDomainId?: string;
  onAnnotationsChange?: (annotations: ChartAnnotation[]) => void;
}

// Annotation type keys for i18n
const ANNOTATION_TYPE_KEYS = ['milestone', 'audit', 'event', 'release', 'incident'] as const;

const ANNOTATION_ICONS = {
  milestone: Flag,
  audit: FileText,
  event: Calendar,
  release: Rocket,
  incident: AlertTriangle,
};

const ANNOTATION_COLORS = {
  milestone: 'hsl(var(--primary))',
  audit: 'hsl(var(--accent))',
  event: 'hsl(var(--success))',
  release: 'hsl(var(--warning))',
  incident: 'hsl(var(--destructive))',
};

export default function ChartAnnotations({ securityDomainId, onAnnotationsChange }: ChartAnnotationsProps) {
  const { t, i18n } = useTranslation();
  const [annotations, setAnnotations] = useState<ChartAnnotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form state
  const [formDate, setFormDate] = useState<Date | undefined>(new Date());
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formType, setFormType] = useState<string>('milestone');

  // Get locale for date-fns
  const getDateLocale = () => {
    switch (i18n.language) {
      case 'es-ES': return es;
      case 'en-US': return enUS;
      default: return ptBR;
    }
  };

  // Build annotation types with i18n labels
  const annotationTypes = useMemo(() => 
    ANNOTATION_TYPE_KEYS.map(key => ({
      value: key,
      label: t(`chartAnnotations.types.${key}`),
      icon: ANNOTATION_ICONS[key],
      color: ANNOTATION_COLORS[key],
    })), [t]);

  useEffect(() => {
    loadAnnotations();
  }, [securityDomainId]);

  const loadAnnotations = async () => {
    setLoading(true);
    try {
      const data = await getChartAnnotations(securityDomainId);
      setAnnotations(data);
      onAnnotationsChange?.(data);
    } catch (error) {
      console.error('Error loading annotations:', error);
      toast.error(t('chartAnnotations.toast.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormDate(new Date());
    setFormTitle('');
    setFormDescription('');
    setFormType('milestone');
    setEditingId(null);
  };

  const handleOpenDialog = (annotation?: ChartAnnotation) => {
    if (annotation) {
      setEditingId(annotation.id);
      setFormDate(parseISO(annotation.annotationDate));
      setFormTitle(annotation.title);
      setFormDescription(annotation.description || '');
      setFormType(annotation.annotationType);
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formDate || !formTitle.trim()) {
      toast.error(t('common.error'));
      return;
    }

    const typeConfig = annotationTypes.find(t => t.value === formType);
    const annotationData = {
      annotationDate: format(formDate, 'yyyy-MM-dd'),
      title: formTitle.trim(),
      description: formDescription.trim() || undefined,
      annotationType: formType,
      color: typeConfig?.color || '#3b82f6',
      securityDomainId,
    };

    try {
      if (editingId) {
        await updateChartAnnotation(editingId, annotationData);
        toast.success(t('chartAnnotations.toast.updated'));
      } else {
        await createChartAnnotation(annotationData);
        toast.success(t('chartAnnotations.toast.created'));
      }
      
      setDialogOpen(false);
      resetForm();
      await loadAnnotations();
    } catch (error) {
      console.error('Error saving annotation:', error);
      toast.error(t('chartAnnotations.toast.saveError'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteChartAnnotation(id);
      toast.success(t('chartAnnotations.toast.deleted'));
      await loadAnnotations();
    } catch (error) {
      console.error('Error deleting annotation:', error);
      toast.error(t('chartAnnotations.toast.deleteError'));
    }
  };

  const getTypeConfig = (type: string) => {
    return annotationTypes.find(t => t.value === type) || annotationTypes[0];
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-muted-foreground">{t('chartAnnotations.title')}</h4>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-1" />
              {t('chartAnnotations.add')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingId ? t('common.edit') : t('common.add')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('chartAnnotations.form.date')}</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formDate && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {formDate ? format(formDate, 'PPP', { locale: getDateLocale() }) : t('chartAnnotations.form.selectDate')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-popover" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={formDate}
                      onSelect={setFormDate}
                      initialFocus
                      locale={getDateLocale()}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('chartAnnotations.form.type')}</label>
                <Select value={formType} onValueChange={setFormType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    {annotationTypes.map(type => {
                      const Icon = type.icon;
                      return (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" style={{ color: type.color }} />
                            {type.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('chartAnnotations.form.title')}</label>
                <Input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={t('chartAnnotations.form.titlePlaceholder')}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('chartAnnotations.form.description')}</label>
                <Textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder={t('chartAnnotations.form.descriptionPlaceholder')}
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleSave}>
                  <Check className="h-4 w-4 mr-1" />
                  {t('common.save')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">{t('chartAnnotations.loading')}</p>
      ) : annotations.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t('chartAnnotations.empty')}
        </p>
      ) : (
        <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
          {annotations.map(annotation => {
            const typeConfig = getTypeConfig(annotation.annotationType);
            const Icon = typeConfig.icon;
            return (
              <div
                key={annotation.id}
                className="flex items-start gap-2 p-2 rounded-md border bg-card hover:bg-accent/50 transition-colors"
              >
                <Icon 
                  className="h-4 w-4 mt-0.5 flex-shrink-0" 
                  style={{ color: annotation.color || typeConfig.color }} 
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{annotation.title}</span>
                    <Badge variant="secondary" className="text-xs">
                      {format(parseISO(annotation.annotationDate), 'dd/MM/yy', { locale: ptBR })}
                    </Badge>
                  </div>
                  {annotation.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {annotation.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7"
                    onClick={() => handleOpenDialog(annotation)}
                  >
                    <Edit2 className="h-3 w-3" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(annotation.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
