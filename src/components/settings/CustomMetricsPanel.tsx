import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Calculator, 
  Target,
  AlertTriangle,
  AlertCircle,
  ChevronLeft,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  TrendingDown,
  Hash,
  Percent,
  ArrowLeftRight,
  Sigma,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { useCustomMetrics, MetricAggregation, CreateMetricInput, CustomMetric } from '@/hooks/useCustomMetrics';
import { useCustomDomains } from '@/hooks/useCustomDomains';
import { useDataCollections } from '@/hooks/useDataCollections';

interface CustomMetricsPanelProps {
  domainId?: string;
  collectionId?: string;
  onBack?: () => void;
}

const AGGREGATION_OPTIONS: { value: MetricAggregation; icon: React.ReactNode; labelKey: string }[] = [
  { value: 'count', icon: <Hash className="h-4 w-4" />, labelKey: 'count' },
  { value: 'sum', icon: <Sigma className="h-4 w-4" />, labelKey: 'sum' },
  { value: 'average', icon: <Activity className="h-4 w-4" />, labelKey: 'average' },
  { value: 'min', icon: <TrendingDown className="h-4 w-4" />, labelKey: 'min' },
  { value: 'max', icon: <TrendingUp className="h-4 w-4" />, labelKey: 'max' },
  { value: 'percentage', icon: <Percent className="h-4 w-4" />, labelKey: 'percentage' },
  { value: 'ratio', icon: <ArrowLeftRight className="h-4 w-4" />, labelKey: 'ratio' },
  { value: 'custom_formula', icon: <Calculator className="h-4 w-4" />, labelKey: 'customFormula' },
];

const DISPLAY_FORMATS = [
  { value: 'number', labelKey: 'number' },
  { value: 'percentage', labelKey: 'percentage' },
  { value: 'currency', labelKey: 'currency' },
  { value: 'decimal', labelKey: 'decimal' },
];

export function CustomMetricsPanel({ domainId, collectionId, onBack }: CustomMetricsPanelProps) {
  const { t } = useTranslation();
  const { metrics, isLoading, createMetric, updateMetric, deleteMetric } = useCustomMetrics(domainId);
  const { domains } = useCustomDomains();
  const { collections } = useDataCollections(domainId);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMetric, setEditingMetric] = useState<CustomMetric | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'thresholds' | 'formula'>('basic');
  
  // Form state
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    metric_key: string;
    domain_id: string;
    collection_id: string;
    aggregation: MetricAggregation;
    target_value: string;
    warning_threshold: string;
    critical_threshold: string;
    unit: string;
    display_format: string;
    is_inverted: boolean;
    formula_field: string;
    formula_expression: string;
    formula_numerator: string;
    formula_denominator: string;
  }>({
    name: '',
    description: '',
    metric_key: '',
    domain_id: domainId || '',
    collection_id: collectionId || '',
    aggregation: 'count',
    target_value: '',
    warning_threshold: '',
    critical_threshold: '',
    unit: '',
    display_format: 'number',
    is_inverted: false,
    formula_field: '',
    formula_expression: '',
    formula_numerator: '',
    formula_denominator: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      metric_key: '',
      domain_id: domainId || '',
      collection_id: collectionId || '',
      aggregation: 'count',
      target_value: '',
      warning_threshold: '',
      critical_threshold: '',
      unit: '',
      display_format: 'number',
      is_inverted: false,
      formula_field: '',
      formula_expression: '',
      formula_numerator: '',
      formula_denominator: '',
    });
    setEditingMetric(null);
    setActiveTab('basic');
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (metric: CustomMetric) => {
    setEditingMetric(metric);
    setFormData({
      name: metric.name,
      description: metric.description || '',
      metric_key: metric.metric_key,
      domain_id: metric.domain_id || '',
      collection_id: metric.collection_id || '',
      aggregation: metric.aggregation,
      target_value: metric.target_value?.toString() || '',
      warning_threshold: metric.warning_threshold?.toString() || '',
      critical_threshold: metric.critical_threshold?.toString() || '',
      unit: metric.unit || '',
      display_format: metric.display_format,
      is_inverted: metric.is_inverted,
      formula_field: metric.formula?.field || '',
      formula_expression: metric.formula?.expression || '',
      formula_numerator: metric.formula?.numerator_field || '',
      formula_denominator: metric.formula?.denominator_field || '',
    });
    setIsDialogOpen(true);
  };

  const generateMetricKey = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      metric_key: prev.metric_key || generateMetricKey(name),
    }));
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.metric_key.trim()) {
      toast.error(t('customMetrics.validation.required'));
      return;
    }

    const formula = formData.aggregation === 'custom_formula' ? {
      expression: formData.formula_expression,
      field: formData.formula_field,
    } : formData.aggregation === 'ratio' ? {
      numerator_field: formData.formula_numerator,
      denominator_field: formData.formula_denominator,
    } : formData.aggregation !== 'count' ? {
      field: formData.formula_field,
    } : undefined;

    const metricData: CreateMetricInput = {
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      metric_key: formData.metric_key.trim(),
      domain_id: formData.domain_id || undefined,
      collection_id: formData.collection_id || undefined,
      aggregation: formData.aggregation,
      target_value: formData.target_value ? parseFloat(formData.target_value) : undefined,
      warning_threshold: formData.warning_threshold ? parseFloat(formData.warning_threshold) : undefined,
      critical_threshold: formData.critical_threshold ? parseFloat(formData.critical_threshold) : undefined,
      unit: formData.unit.trim() || undefined,
      display_format: formData.display_format,
      is_inverted: formData.is_inverted,
      formula,
    };

    try {
      if (editingMetric) {
        await updateMetric.mutateAsync({ id: editingMetric.id, ...metricData });
      } else {
        await createMetric.mutateAsync(metricData);
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleDelete = async (metric: CustomMetric) => {
    if (confirm(t('customMetrics.deleteConfirm', { name: metric.name }))) {
      await deleteMetric.mutateAsync(metric.id);
    }
  };

  const handleToggleEnabled = async (metric: CustomMetric) => {
    await updateMetric.mutateAsync({ id: metric.id, is_enabled: !metric.is_enabled });
  };

  const getThresholdStatus = (metric: CustomMetric) => {
    if (metric.critical_threshold !== null || metric.warning_threshold !== null) {
      return 'configured';
    }
    return 'none';
  };

  const getAggregationIcon = (aggregation: MetricAggregation) => {
    const option = AGGREGATION_OPTIONS.find(o => o.value === aggregation);
    return option?.icon || <Calculator className="h-4 w-4" />;
  };

  const selectedCollection = collections.find(c => c.id === formData.collection_id);
  const collectionFields = selectedCollection?.schema as Array<{ name: string; type: string }> || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t('customMetrics.title')}</h2>
            <p className="text-muted-foreground">{t('customMetrics.description')}</p>
          </div>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          {t('customMetrics.create')}
        </Button>
      </div>

      {/* Metrics List */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-2">
                <div className="h-5 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : metrics.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calculator className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">{t('customMetrics.empty.title')}</h3>
            <p className="text-muted-foreground text-center mb-4 max-w-md">
              {t('customMetrics.empty.description')}
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              {t('customMetrics.empty.action')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {metrics.map((metric) => (
              <motion.div
                key={metric.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card className={!metric.is_enabled ? 'opacity-60' : ''}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                          {getAggregationIcon(metric.aggregation)}
                        </div>
                        <div>
                          <CardTitle className="text-base">{metric.name}</CardTitle>
                          <code className="text-xs text-muted-foreground">{metric.metric_key}</code>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleEnabled(metric)}
                      >
                        {metric.is_enabled ? (
                          <ToggleRight className="h-5 w-5 text-success" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {metric.description && (
                      <CardDescription className="line-clamp-2 mt-2">
                        {metric.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Aggregation & Format */}
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="gap-1">
                        {getAggregationIcon(metric.aggregation)}
                        {t(`customMetrics.aggregations.${metric.aggregation}`)}
                      </Badge>
                      {metric.unit && (
                        <Badge variant="outline">{metric.unit}</Badge>
                      )}
                      {metric.is_inverted && (
                        <Badge variant="outline" className="gap-1">
                          <TrendingDown className="h-3 w-3" />
                          {t('customMetrics.inverted')}
                        </Badge>
                      )}
                    </div>

                    {/* Thresholds */}
                    {(metric.target_value !== null || metric.warning_threshold !== null || metric.critical_threshold !== null) && (
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        {metric.target_value !== null && (
                          <div className="flex items-center gap-1">
                            <Target className="h-3 w-3 text-primary" />
                            <span className="text-muted-foreground">{metric.target_value}</span>
                          </div>
                        )}
                        {metric.warning_threshold !== null && (
                          <div className="flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3 text-warning" />
                            <span className="text-muted-foreground">{metric.warning_threshold}</span>
                          </div>
                        )}
                        {metric.critical_threshold !== null && (
                          <div className="flex items-center gap-1">
                            <AlertCircle className="h-3 w-3 text-destructive" />
                            <span className="text-muted-foreground">{metric.critical_threshold}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => openEditDialog(metric)}
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        {t('common.edit')}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(metric)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingMetric ? t('customMetrics.edit') : t('customMetrics.create')}
            </DialogTitle>
            <DialogDescription>
              {t('customMetrics.dialog.description')}
            </DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">{t('customMetrics.tabs.basic')}</TabsTrigger>
              <TabsTrigger value="thresholds">{t('customMetrics.tabs.thresholds')}</TabsTrigger>
              <TabsTrigger value="formula">{t('customMetrics.tabs.formula')}</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">{t('customMetrics.fields.name')} *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder={t('customMetrics.placeholders.name')}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="metric_key">{t('customMetrics.fields.key')} *</Label>
                  <Input
                    id="metric_key"
                    value={formData.metric_key}
                    onChange={(e) => setFormData(prev => ({ ...prev, metric_key: e.target.value }))}
                    placeholder={t('customMetrics.placeholders.key')}
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground">{t('customMetrics.fields.keyHelp')}</p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="description">{t('customMetrics.fields.description')}</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder={t('customMetrics.placeholders.description')}
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>{t('customMetrics.fields.domain')}</Label>
                    <Select
                      value={formData.domain_id}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, domain_id: v, collection_id: '' }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('customMetrics.placeholders.domain')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">{t('common.none')}</SelectItem>
                        {domains.map((domain) => (
                          <SelectItem key={domain.id} value={domain.id}>
                            {domain.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label>{t('customMetrics.fields.collection')}</Label>
                    <Select
                      value={formData.collection_id}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, collection_id: v }))}
                      disabled={!formData.domain_id}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('customMetrics.placeholders.collection')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">{t('common.none')}</SelectItem>
                        {collections
                          .filter(c => !formData.domain_id || c.domain_id === formData.domain_id)
                          .map((collection) => (
                            <SelectItem key={collection.id} value={collection.id}>
                              {collection.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>{t('customMetrics.fields.unit')}</Label>
                    <Input
                      value={formData.unit}
                      onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                      placeholder={t('customMetrics.placeholders.unit')}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>{t('customMetrics.fields.displayFormat')}</Label>
                    <Select
                      value={formData.display_format}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, display_format: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DISPLAY_FORMATS.map((format) => (
                          <SelectItem key={format.value} value={format.value}>
                            {t(`customMetrics.displayFormats.${format.labelKey}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <Label>{t('customMetrics.fields.inverted')}</Label>
                    <p className="text-xs text-muted-foreground">
                      {t('customMetrics.fields.invertedHelp')}
                    </p>
                  </div>
                  <Switch
                    checked={formData.is_inverted}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_inverted: checked }))}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="thresholds" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    {t('customMetrics.fields.target')}
                  </Label>
                  <Input
                    type="number"
                    value={formData.target_value}
                    onChange={(e) => setFormData(prev => ({ ...prev, target_value: e.target.value }))}
                    placeholder={t('customMetrics.placeholders.target')}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('customMetrics.fields.targetHelp')}
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    {t('customMetrics.fields.warningThreshold')}
                  </Label>
                  <Input
                    type="number"
                    value={formData.warning_threshold}
                    onChange={(e) => setFormData(prev => ({ ...prev, warning_threshold: e.target.value }))}
                    placeholder={t('customMetrics.placeholders.warningThreshold')}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('customMetrics.fields.warningThresholdHelp')}
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    {t('customMetrics.fields.criticalThreshold')}
                  </Label>
                  <Input
                    type="number"
                    value={formData.critical_threshold}
                    onChange={(e) => setFormData(prev => ({ ...prev, critical_threshold: e.target.value }))}
                    placeholder={t('customMetrics.placeholders.criticalThreshold')}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('customMetrics.fields.criticalThresholdHelp')}
                  </p>
                </div>

                {/* Threshold Preview */}
                <Card className="bg-muted/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">{t('customMetrics.thresholdPreview.title')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-4 rounded-full bg-gradient-to-r from-destructive via-warning to-success relative">
                        {formData.critical_threshold && (
                          <div 
                            className="absolute top-0 bottom-0 w-0.5 bg-background"
                            style={{ left: `${Math.min(100, parseFloat(formData.critical_threshold))}%` }}
                          />
                        )}
                        {formData.warning_threshold && (
                          <div 
                            className="absolute top-0 bottom-0 w-0.5 bg-background"
                            style={{ left: `${Math.min(100, parseFloat(formData.warning_threshold))}%` }}
                          />
                        )}
                        {formData.target_value && (
                          <div 
                            className="absolute -top-1 -bottom-1 w-1 bg-primary rounded"
                            style={{ left: `${Math.min(100, parseFloat(formData.target_value))}%` }}
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground mt-2">
                      <span>{t('customMetrics.thresholdPreview.critical')}</span>
                      <span>{t('customMetrics.thresholdPreview.warning')}</span>
                      <span>{t('customMetrics.thresholdPreview.healthy')}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="formula" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label>{t('customMetrics.fields.aggregation')} *</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {AGGREGATION_OPTIONS.map((option) => (
                      <Button
                        key={option.value}
                        type="button"
                        variant={formData.aggregation === option.value ? 'default' : 'outline'}
                        size="sm"
                        className="justify-start gap-2"
                        onClick={() => setFormData(prev => ({ ...prev, aggregation: option.value }))}
                      >
                        {option.icon}
                        <span className="text-xs">{t(`customMetrics.aggregations.${option.labelKey}`)}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Field Selection for sum/average/min/max */}
                {['sum', 'average', 'min', 'max', 'percentage'].includes(formData.aggregation) && (
                  <div className="grid gap-2">
                    <Label>{t('customMetrics.fields.sourceField')}</Label>
                    <Select
                      value={formData.formula_field}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, formula_field: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('customMetrics.placeholders.sourceField')} />
                      </SelectTrigger>
                      <SelectContent>
                        {collectionFields
                          .filter(f => f.type === 'number')
                          .map((field) => (
                            <SelectItem key={field.name} value={field.name}>
                              {field.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {collectionFields.filter(f => f.type === 'number').length === 0 && (
                      <p className="text-xs text-muted-foreground">
                        {t('customMetrics.noNumericFields')}
                      </p>
                    )}
                  </div>
                )}

                {/* Ratio Fields */}
                {formData.aggregation === 'ratio' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>{t('customMetrics.fields.numerator')}</Label>
                      <Select
                        value={formData.formula_numerator}
                        onValueChange={(v) => setFormData(prev => ({ ...prev, formula_numerator: v }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t('customMetrics.placeholders.numerator')} />
                        </SelectTrigger>
                        <SelectContent>
                          {collectionFields
                            .filter(f => f.type === 'number')
                            .map((field) => (
                              <SelectItem key={field.name} value={field.name}>
                                {field.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>{t('customMetrics.fields.denominator')}</Label>
                      <Select
                        value={formData.formula_denominator}
                        onValueChange={(v) => setFormData(prev => ({ ...prev, formula_denominator: v }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t('customMetrics.placeholders.denominator')} />
                        </SelectTrigger>
                        <SelectContent>
                          {collectionFields
                            .filter(f => f.type === 'number')
                            .map((field) => (
                              <SelectItem key={field.name} value={field.name}>
                                {field.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Custom Formula */}
                {formData.aggregation === 'custom_formula' && (
                  <div className="grid gap-2">
                    <Label>{t('customMetrics.fields.expression')}</Label>
                    <Textarea
                      value={formData.formula_expression}
                      onChange={(e) => setFormData(prev => ({ ...prev, formula_expression: e.target.value }))}
                      placeholder={t('customMetrics.placeholders.expression')}
                      className="font-mono text-sm"
                      rows={3}
                    />
                    <p className="text-xs text-muted-foreground">
                      {t('customMetrics.fields.expressionHelp')}
                    </p>
                  </div>
                )}

                {/* Aggregation Description */}
                <Card className="bg-muted/50">
                  <CardContent className="pt-4">
                    <p className="text-sm text-muted-foreground">
                      {t(`customMetrics.aggregationDescriptions.${formData.aggregation}`)}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleSave}
              disabled={createMetric.isPending || updateMetric.isPending}
            >
              {(createMetric.isPending || updateMetric.isPending) ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  {t('common.saving')}
                </span>
              ) : (
                t('common.save')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
