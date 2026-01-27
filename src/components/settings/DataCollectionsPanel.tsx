import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Database,
  Trash2,
  Edit,
  ChevronRight,
  ToggleLeft,
  ToggleRight,
  FileSpreadsheet,
  Upload,
  Table2,
  Settings2,
  ArrowLeft,
  FileText,
  Hash,
  Calendar,
  ToggleLeftIcon,
  Link,
  List,
  GripVertical,
  X,
  Download,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useDataCollections, DataCollection, FieldDefinition, CreateCollectionInput } from '@/hooks/useDataCollections';
import { useDataRecords, CreateRecordInput } from '@/hooks/useDataRecords';
import { useCustomDomains, CustomDomain } from '@/hooks/useCustomDomains';
import { cn } from '@/lib/utils';

const getFieldTypes = (t: (key: string) => string) => [
  { value: 'text', label: t('dataCollectionsPanel.fieldTypes.text'), icon: FileText },
  { value: 'number', label: t('dataCollectionsPanel.fieldTypes.number'), icon: Hash },
  { value: 'date', label: t('dataCollectionsPanel.fieldTypes.date'), icon: Calendar },
  { value: 'boolean', label: t('dataCollectionsPanel.fieldTypes.boolean'), icon: ToggleLeftIcon },
  { value: 'url', label: t('dataCollectionsPanel.fieldTypes.url'), icon: Link },
  { value: 'select', label: t('dataCollectionsPanel.fieldTypes.select'), icon: List },
];

const STATIC_FIELD_TYPES = [
  { value: 'text', icon: FileText },
  { value: 'number', icon: Hash },
  { value: 'date', icon: Calendar },
  { value: 'boolean', icon: ToggleLeftIcon },
  { value: 'url', icon: Link },
  { value: 'select', icon: List },
];

function FieldTypeIcon({ type, className }: { type: string; className?: string }) {
  const config = STATIC_FIELD_TYPES.find(f => f.value === type);
  const Icon = config?.icon ?? FileText;
  return <Icon className={className} />;
}

interface SchemaFieldFormProps {
  field: FieldDefinition;
  index: number;
  onChange: (index: number, field: FieldDefinition) => void;
  onRemove: (index: number) => void;
}

function SchemaFieldForm({ field, index, onChange, onRemove }: SchemaFieldFormProps) {
  const { t } = useTranslation();
  const FIELD_TYPES = getFieldTypes(t);

  return (
    <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg group">
      <div className="mt-2">
        <GripVertical className="h-4 w-4 text-muted-foreground/50" />
      </div>
      <div className="flex-1 grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">{t('dataCollections.schema.fieldName', 'Nome do Campo')}</Label>
            <Input
              value={field.name}
              onChange={(e) => onChange(index, { ...field, name: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
              placeholder="nome_do_campo"
              className="h-8 text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">{t('dataCollections.schema.label', 'Rótulo')}</Label>
            <Input
              value={field.label}
              onChange={(e) => onChange(index, { ...field, label: e.target.value })}
              placeholder="Nome de Exibição"
              className="h-8 text-sm"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">{t('dataCollections.schema.type', 'Tipo')}</Label>
            <Select 
              value={field.type || 'text'} 
              onValueChange={(v) => onChange(index, { ...field, type: v as FieldDefinition['type'] })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FIELD_TYPES.map(ft => (
                  <SelectItem key={ft.value} value={ft.value}>
                    <div className="flex items-center gap-2">
                      <ft.icon className="h-3.5 w-3.5" />
                      {ft.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end gap-3">
            <div className="flex items-center gap-2">
              <Checkbox
                id={`required-${index}`}
                checked={field.required}
                onCheckedChange={(checked) => onChange(index, { ...field, required: !!checked })}
              />
              <Label htmlFor={`required-${index}`} className="text-xs">
                {t('dataCollections.schema.required', 'Obrigatório')}
              </Label>
            </div>
          </div>
        </div>
        {field.type === 'select' && (
          <div className="space-y-1">
            <Label className="text-xs">{t('dataCollections.schema.options', 'Opções (separadas por vírgula)')}</Label>
            <Input
              value={field.options?.join(', ') ?? ''}
              onChange={(e) => onChange(index, { 
                ...field, 
                options: e.target.value.split(',').map(s => s.trim()).filter(Boolean) 
              })}
              placeholder="opção1, opção2, opção3"
              className="h-8 text-sm"
            />
          </div>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
        onClick={() => onRemove(index)}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}

interface CollectionFormData {
  name: string;
  description: string;
  collection_type: string;
  domain_id: string;
  schema: FieldDefinition[];
}

const initialFormData: CollectionFormData = {
  name: '',
  description: '',
  collection_type: 'manual',
  domain_id: '',
  schema: [],
};

const emptyField: FieldDefinition = {
  name: '',
  type: 'text',
  label: '',
  required: false,
};

interface DataCollectionsPanelProps {
  selectedDomainId?: string;
}

export function DataCollectionsPanel({ selectedDomainId }: DataCollectionsPanelProps) {
  const { t } = useTranslation();
  const { domains } = useCustomDomains();
  const { collections, isLoading, createCollection, updateCollection, deleteCollection } = useDataCollections(selectedDomainId);
  
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [selectedCollection, setSelectedCollection] = useState<DataCollection | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [formData, setFormData] = useState<CollectionFormData>(initialFormData);
  
  // Import state
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<Record<string, unknown>[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);

  const { records, isLoading: recordsLoading, createRecords, deleteRecords } = useDataRecords(selectedCollection?.id);

  const handleCreate = () => {
    setFormData({
      ...initialFormData,
      domain_id: selectedDomainId || '',
    });
    setIsCreateOpen(true);
  };

  const handleEdit = (collection: DataCollection) => {
    setSelectedCollection(collection);
    setFormData({
      name: collection.name,
      description: collection.description ?? '',
      collection_type: collection.collection_type || 'manual',
      domain_id: collection.domain_id || '',
      schema: collection.schema,
    });
    setIsEditOpen(true);
  };

  const handleDelete = (collection: DataCollection) => {
    setSelectedCollection(collection);
    setIsDeleteOpen(true);
  };

  const handleViewDetails = (collection: DataCollection) => {
    setSelectedCollection(collection);
    setViewMode('detail');
  };

  const handleBackToList = () => {
    setSelectedCollection(null);
    setViewMode('list');
  };

  const handleToggleEnabled = (collection: DataCollection) => {
    updateCollection.mutate({ id: collection.id, is_enabled: !collection.is_enabled });
  };

  const handleAddField = () => {
    setFormData(prev => ({
      ...prev,
      schema: [...prev.schema, { ...emptyField }],
    }));
  };

  const handleFieldChange = (index: number, field: FieldDefinition) => {
    setFormData(prev => ({
      ...prev,
      schema: prev.schema.map((f, i) => i === index ? field : f),
    }));
  };

  const handleFieldRemove = (index: number) => {
    setFormData(prev => ({
      ...prev,
      schema: prev.schema.filter((_, i) => i !== index),
    }));
  };

  const handleSubmitCreate = () => {
    const input: CreateCollectionInput = {
      domain_id: formData.domain_id || undefined,
      name: formData.name,
      description: formData.description || undefined,
      collection_type: formData.collection_type,
      schema: formData.schema.filter(f => f.name && f.label),
    };
    createCollection.mutate(input, {
      onSuccess: () => setIsCreateOpen(false),
    });
  };

  const handleSubmitEdit = () => {
    if (!selectedCollection) return;
    updateCollection.mutate({
      id: selectedCollection.id,
      name: formData.name,
      description: formData.description || undefined,
      collection_type: formData.collection_type,
      schema: formData.schema.filter(f => f.name && f.label),
    }, {
      onSuccess: () => setIsEditOpen(false),
    });
  };

  const handleConfirmDelete = () => {
    if (!selectedCollection) return;
    deleteCollection.mutate(selectedCollection.id, {
      onSuccess: () => {
        setIsDeleteOpen(false);
        if (viewMode === 'detail') {
          handleBackToList();
        }
      },
    });
  };

  // Import handlers
  const handleImportClick = (collection: DataCollection) => {
    setSelectedCollection(collection);
    setImportFile(null);
    setImportPreview([]);
    setImportErrors([]);
    setIsImportOpen(true);
  };

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFile(file);
    setImportErrors([]);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          setImportErrors([t('dataCollectionsPanel.importErrors.emptyFile')]);
          return;
        }

        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const preview: Record<string, unknown>[] = [];
        const errors: string[] = [];

        for (let i = 1; i < Math.min(lines.length, 6); i++) {
          const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
          const record: Record<string, unknown> = {};
          
          headers.forEach((header, idx) => {
            record[header] = values[idx] || '';
          });
          
          preview.push(record);
        }

        // Validate against schema
        if (selectedCollection) {
          const schemaFields = selectedCollection.schema.map(f => f.name);
          const missingFields = schemaFields.filter(f => !headers.includes(f));
          if (missingFields.length > 0) {
            errors.push(t('dataCollectionsPanel.importErrors.missingFields', { fields: missingFields.join(', ') }));
          }
        }

        setImportPreview(preview);
        setImportErrors(errors);
      } catch (err) {
        setImportErrors([t('dataCollectionsPanel.importErrors.processingError')]);
      }
    };
    reader.readAsText(file);
  }, [selectedCollection]);

  const handleImportSubmit = async () => {
    if (!importFile || !selectedCollection) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        
        const records: CreateRecordInput[] = [];
        
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
          const data: Record<string, unknown> = {};
          
          headers.forEach((header, idx) => {
            const field = selectedCollection.schema.find(f => f.name === header);
            let value: unknown = values[idx] || '';
            
            if (field) {
              switch (field.type) {
                case 'number':
                  value = parseFloat(value as string) || 0;
                  break;
                case 'boolean':
                  value = ['true', 'yes', 'sim', '1'].includes((value as string).toLowerCase());
                  break;
              }
            }
            
            data[header] = value;
          });
          
          records.push({
            collection_id: selectedCollection.id,
            data,
          });
        }

        await createRecords.mutateAsync(records);
        setIsImportOpen(false);
      } catch (err) {
        console.error('Import error:', err);
      }
    };
    reader.readAsText(importFile);
  };

  const handleExportTemplate = () => {
    if (!selectedCollection) return;
    
    const headers = selectedCollection.schema.map(f => f.name).join(',');
    const blob = new Blob([headers + '\n'], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedCollection.name.toLowerCase().replace(/\s+/g, '_')}_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  // Detail View
  if (viewMode === 'detail' && selectedCollection) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBackToList} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t('common.back', 'Voltar')}
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <div className="flex-1">
            <h3 className="font-medium flex items-center gap-2">
              <Database className="h-4 w-4" />
              {selectedCollection.name}
            </h3>
            <p className="text-sm text-muted-foreground">{selectedCollection.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => handleImportClick(selectedCollection)}>
              <Upload className="h-4 w-4 mr-2" />
              {t('dataCollections.import', 'Importar')}
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleEdit(selectedCollection)}>
              <Settings2 className="h-4 w-4 mr-2" />
              {t('dataCollections.editSchema', 'Editar Schema')}
            </Button>
          </div>
        </div>

        {/* Schema Info */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Table2 className="h-4 w-4" />
              {t('dataCollections.schemaTitle', 'Estrutura de Campos')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {selectedCollection.schema.map((field, i) => (
                <Badge key={i} variant="secondary" className="gap-1.5">
                  <FieldTypeIcon type={field.type} className="h-3 w-3" />
                  {field.label}
                  {field.required && <span className="text-destructive">*</span>}
                </Badge>
              ))}
              {selectedCollection.schema.length === 0 && (
                <span className="text-sm text-muted-foreground italic">
                  {t('dataCollections.noSchema', 'Nenhum campo definido')}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Records Table */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">
                {t('dataCollections.records', 'Registros')} ({records.length})
              </CardTitle>
              {records.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => deleteRecords.mutate(records.map(r => r.id))}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t('dataCollections.deleteAll', 'Excluir Todos')}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {recordsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileSpreadsheet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>{t('dataCollections.noRecords', 'Nenhum registro encontrado')}</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3"
                  onClick={() => handleImportClick(selectedCollection)}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {t('dataCollections.importFirst', 'Importar Registros')}
                </Button>
              </div>
            ) : (
              <ScrollArea className="max-h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {selectedCollection.schema.map((field, i) => (
                        <TableHead key={i} className="text-xs">
                          {field.label}
                        </TableHead>
                      ))}
                      <TableHead className="w-[100px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {records.map((record) => (
                      <TableRow key={record.id}>
                        {selectedCollection.schema.map((field, i) => (
                          <TableCell key={i} className="text-sm">
                            {field.type === 'boolean' 
                              ? (record.data[field.name] ? '✓' : '✗')
                              : String(record.data[field.name] ?? '-')}
                          </TableCell>
                        ))}
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => deleteRecords.mutate([record.id])}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // List View
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">
            {t('dataCollections.title', 'Coleções de Dados')}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t('dataCollections.description', 'Gerencie estruturas de dados e importe registros')}
          </p>
        </div>
        <Button onClick={handleCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          {t('dataCollections.create', 'Nova Coleção')}
        </Button>
      </div>

      {collections.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Database className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h4 className="text-lg font-medium mb-2">
              {t('dataCollections.empty.title', 'Nenhuma coleção de dados')}
            </h4>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              {t('dataCollections.empty.description', 'Crie coleções para estruturar seus dados, como inventário de recursos, controles de baseline ou indicadores de OKRs.')}
            </p>
            <Button onClick={handleCreate} variant="outline" className="gap-2">
              <Plus className="h-4 w-4" />
              {t('dataCollections.empty.action', 'Criar primeira coleção')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {collections.map((collection, index) => (
              <motion.div
                key={collection.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={cn(
                  'group relative overflow-hidden transition-all hover:shadow-md cursor-pointer',
                  !collection.is_enabled && 'opacity-60'
                )}
                onClick={() => handleViewDetails(collection)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Database className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-base flex items-center gap-2">
                            {collection.name}
                            <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </CardTitle>
                          <CardDescription className="text-xs">
                            {collection.schema.length} {t('dataCollections.fields', 'campos')} • {collection.record_count} {t('dataCollections.recordsCount', 'registros')}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge variant={collection.is_enabled ? 'default' : 'secondary'} className="text-xs">
                        {collection.is_enabled 
                          ? t('customDomainsPanel.status.active') 
                          : t('customDomainsPanel.status.inactive')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {collection.description || t('dataCollections.noDescription', 'Sem descrição')}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {collection.schema.slice(0, 3).map((field, i) => (
                          <Badge key={i} variant="outline" className="text-xs gap-1">
                            <FieldTypeIcon type={field.type} className="h-3 w-3" />
                            {field.label}
                          </Badge>
                        ))}
                        {collection.schema.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{collection.schema.length - 3}
                          </Badge>
                        )}
                      </div>
                      <div 
                        className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={e => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleImportClick(collection)}
                        >
                          <Upload className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleToggleEnabled(collection)}
                        >
                          {collection.is_enabled ? (
                            <ToggleRight className="h-4 w-4 text-primary" />
                          ) : (
                            <ToggleLeft className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(collection)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(collection)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
        }
      }}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {isCreateOpen 
                ? t('dataCollections.createDialog.title', 'Criar Nova Coleção')
                : t('dataCollections.editDialog.title', 'Editar Coleção')}
            </DialogTitle>
            <DialogDescription>
              {t('dataCollections.createDialog.description', 'Defina a estrutura de dados para sua coleção.')}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1 pr-4 -mr-4">
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">{t('dataCollections.form.name', 'Nome')}</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Inventário de Recursos AWS"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">{t('dataCollections.form.description', 'Descrição')}</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descreva o propósito desta coleção..."
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>{t('dataCollections.form.domain', 'Domínio')}</Label>
                  <Select 
                    value={formData.domain_id || 'none'} 
                    onValueChange={(v) => setFormData(prev => ({ ...prev, domain_id: v === 'none' ? '' : v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('dataCollectionsPanel.form.domainPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('dataCollectionsPanel.form.noDomain')}</SelectItem>
                      {domains.map(d => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>{t('dataCollections.form.type', 'Tipo')}</Label>
                  <Select 
                    value={formData.collection_type || 'manual'} 
                    onValueChange={(v) => setFormData(prev => ({ ...prev, collection_type: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">{t('dataCollectionsPanel.collectionTypes.manual')}</SelectItem>
                      <SelectItem value="api">{t('dataCollectionsPanel.collectionTypes.api')}</SelectItem>
                      <SelectItem value="import">{t('dataCollectionsPanel.collectionTypes.import')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator className="my-2" />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">
                    {t('dataCollections.schema.title', 'Estrutura de Campos')}
                  </Label>
                  <Button variant="outline" size="sm" onClick={handleAddField} className="gap-2">
                    <Plus className="h-4 w-4" />
                    {t('dataCollections.schema.addField', 'Adicionar Campo')}
                  </Button>
                </div>
                
                {formData.schema.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground border-2 border-dashed rounded-lg">
                    <Table2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">{t('dataCollections.schema.empty', 'Nenhum campo definido')}</p>
                    <Button variant="ghost" size="sm" onClick={handleAddField} className="mt-2">
                      <Plus className="h-4 w-4 mr-2" />
                      {t('dataCollections.schema.addFirst', 'Adicionar primeiro campo')}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {formData.schema.map((field, index) => (
                      <SchemaFieldForm
                        key={index}
                        field={field}
                        index={index}
                        onChange={handleFieldChange}
                        onRemove={handleFieldRemove}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateOpen(false);
              setIsEditOpen(false);
            }}>
              {t('common.cancel', 'Cancelar')}
            </Button>
            <Button 
              onClick={isCreateOpen ? handleSubmitCreate : handleSubmitEdit} 
              disabled={!formData.name || (isCreateOpen ? createCollection.isPending : updateCollection.isPending)}
            >
              {isCreateOpen
                ? (createCollection.isPending ? t('common.creating', 'Criando...') : t('common.create', 'Criar'))
                : (updateCollection.isPending ? t('common.saving', 'Salvando...') : t('common.save', 'Salvar'))}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('dataCollections.deleteDialog.title', 'Excluir Coleção')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('dataCollections.deleteDialog.description', 'Esta ação não pode ser desfeita. Todos os registros desta coleção serão excluídos permanentemente.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel', 'Cancelar')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteCollection.isPending ? t('common.deleting', 'Excluindo...') : t('common.delete', 'Excluir')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Import Dialog */}
      <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{t('dataCollections.importDialog.title', 'Importar Registros')}</DialogTitle>
            <DialogDescription>
              {t('dataCollections.importDialog.description', 'Faça upload de um arquivo CSV com os registros para importar.')}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleExportTemplate}>
                <Download className="h-4 w-4 mr-2" />
                {t('dataCollections.importDialog.downloadTemplate', 'Baixar Template')}
              </Button>
              <span className="text-xs text-muted-foreground">
                {t('dataCollections.importDialog.templateHint', 'Use o template para garantir o formato correto')}
              </span>
            </div>
            
            <div className="border-2 border-dashed rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
                id="csv-upload"
              />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium">
                  {importFile 
                    ? importFile.name 
                    : t('dataCollections.importDialog.dropzone', 'Clique para selecionar arquivo CSV')}
                </p>
              </label>
            </div>

            {importErrors.length > 0 && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                <div className="flex items-center gap-2 text-destructive mb-1">
                  <AlertCircle className="h-4 w-4" />
                  <span className="font-medium text-sm">{t('dataCollections.importDialog.errors', 'Erros encontrados')}</span>
                </div>
                <ul className="text-sm text-destructive/80 list-disc list-inside">
                  {importErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {importPreview.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm">
                  {t('dataCollections.importDialog.preview', 'Prévia dos dados')} ({importPreview.length} registros)
                </Label>
                <ScrollArea className="max-h-[200px] border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {Object.keys(importPreview[0]).map((key, i) => (
                          <TableHead key={i} className="text-xs">{key}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importPreview.map((row, i) => (
                        <TableRow key={i}>
                          {Object.values(row).map((val, j) => (
                            <TableCell key={j} className="text-xs">{String(val)}</TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsImportOpen(false)}>
              {t('common.cancel', 'Cancelar')}
            </Button>
            <Button 
              onClick={handleImportSubmit} 
              disabled={!importFile || importErrors.length > 0 || createRecords.isPending}
            >
              {createRecords.isPending 
                ? t('dataCollections.importDialog.importing', 'Importando...') 
                : t('dataCollections.importDialog.import', 'Importar')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
