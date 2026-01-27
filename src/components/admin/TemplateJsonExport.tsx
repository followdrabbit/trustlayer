import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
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
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Download,
  Upload,
  FileJson,
  Copy,
  Check,
  AlertTriangle,
  Loader2,
  FileUp,
  Layers,
  Grid3X3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { DashboardComponent } from '@/lib/dashboardConfig';
import { toast } from 'sonner';

// Template JSON structure for export/import
export interface TemplateJsonFormat {
  version: string;
  exportedAt: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  category: string;
  layoutConfig: { columns: number; gap: number };
  filtersConfig: { showFrameworkSelector: boolean; showDomainSwitcher: boolean; showExport: boolean };
  components: Array<{
    componentType: string;
    width: number;
    height: number;
    positionRow: number;
    positionCol: number;
    isVisible: boolean;
    config: Record<string, any>;
    title: string | null;
    titleI18nKey: string | null;
  }>;
  metadata: {
    componentCount: number;
    componentTypes: string[];
  };
}

// Export a template to JSON format
export function exportTemplateToJson(
  components: DashboardComponent[],
  layoutConfig: { columns: number; gap: number },
  filtersConfig: { showFrameworkSelector: boolean; showDomainSwitcher: boolean; showExport: boolean },
  name: string = 'Template',
  description: string | null = null,
  icon: string = 'layout-template',
  color: string = 'primary',
  category: string = 'custom'
): TemplateJsonFormat {
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    name,
    description,
    icon,
    color,
    category,
    layoutConfig,
    filtersConfig,
    components: components.map((comp) => ({
      componentType: comp.componentType,
      width: comp.width,
      height: comp.height,
      positionRow: comp.positionRow,
      positionCol: comp.positionCol,
      isVisible: comp.isVisible,
      config: comp.config || {},
      title: comp.title || null,
      titleI18nKey: comp.titleI18nKey || null,
    })),
    metadata: {
      componentCount: components.length,
      componentTypes: [...new Set(components.map((c) => c.componentType))],
    },
  };
}

// Validate imported JSON template
export function validateTemplateJson(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    errors.push('JSON inválido');
    return { valid: false, errors };
  }

  if (!data.version) {
    errors.push('Versão não especificada');
  }

  if (!data.name || typeof data.name !== 'string') {
    errors.push('Nome do template não encontrado');
  }

  if (!data.layoutConfig || typeof data.layoutConfig !== 'object') {
    errors.push('Configuração de layout inválida');
  } else {
    if (typeof data.layoutConfig.columns !== 'number' || data.layoutConfig.columns < 1) {
      errors.push('Número de colunas inválido');
    }
  }

  if (!Array.isArray(data.components)) {
    errors.push('Lista de componentes não encontrada');
  } else {
    data.components.forEach((comp: any, index: number) => {
      if (!comp.componentType) {
        errors.push(`Componente ${index + 1}: tipo não especificado`);
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

// Download JSON file
export function downloadTemplateJson(template: TemplateJsonFormat, filename?: string): void {
  const jsonString = JSON.stringify(template, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `${template.name.toLowerCase().replace(/\s+/g, '-')}-template.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Export Dialog Component
interface ExportTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  components: DashboardComponent[];
  layoutConfig: { columns: number; gap: number };
  filtersConfig: { showFrameworkSelector: boolean; showDomainSwitcher: boolean; showExport: boolean };
  dashboardName?: string;
  dashboardIcon?: string;
  dashboardColor?: string;
}

export function ExportTemplateDialog({
  open,
  onOpenChange,
  components,
  layoutConfig,
  filtersConfig,
  dashboardName = 'Template',
  dashboardIcon = 'layout-template',
  dashboardColor = 'primary',
}: ExportTemplateDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = React.useState(dashboardName);
  const [description, setDescription] = React.useState('');
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    setName(dashboardName || 'Template');
  }, [dashboardName]);

  const template = exportTemplateToJson(
    components,
    layoutConfig,
    filtersConfig,
    name,
    description || null,
    dashboardIcon,
    dashboardColor
  );

  const jsonPreview = JSON.stringify(template, null, 2);

  const handleDownload = () => {
    downloadTemplateJson(template);
    toast.success('Template exportado!', {
      description: `Arquivo ${name.toLowerCase().replace(/\s+/g, '-')}-template.json baixado`,
    });
    onOpenChange(false);
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(jsonPreview);
      setCopied(true);
      toast.success('JSON copiado!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Erro ao copiar');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5 text-primary" />
            Exportar Template JSON
          </DialogTitle>
          <DialogDescription>
            Exporte o layout atual como arquivo JSON para compartilhamento ou backup offline.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Name & Description */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="export-name">Nome do Template</Label>
              <Input
                id="export-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome do template"
              />
            </div>
            <div className="space-y-2">
              <Label>Conteúdo</Label>
              <div className="flex items-center gap-2 h-9">
                <Badge variant="outline" className="gap-1">
                  <Layers className="h-3 w-3" />
                  {components.length} componentes
                </Badge>
                <Badge variant="secondary" className="gap-1">
                  <Grid3X3 className="h-3 w-3" />
                  {layoutConfig.columns} cols
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="export-description">Descrição (opcional)</Label>
            <Input
              id="export-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrição do template..."
            />
          </div>

          {/* JSON Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Prévia do JSON</Label>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1"
                onClick={handleCopyToClipboard}
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-success" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    {t('templateJson.export.copy')}
                  </>
                )}
              </Button>
            </div>
            <Textarea
              value={jsonPreview}
              readOnly
              className="font-mono text-xs h-[200px] resize-none bg-muted"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('templateJson.export.cancel')}
          </Button>
          <Button onClick={handleDownload} className="gap-2">
            <Download className="h-4 w-4" />
            {t('templateJson.export.download')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Import Dialog Component
interface ImportTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportTemplate: (
    components: DashboardComponent[],
    layoutConfig: { columns: number; gap: number },
    filtersConfig: { showFrameworkSelector: boolean; showDomainSwitcher: boolean; showExport: boolean },
    templateName: string,
    templateIcon: string,
    templateColor: string
  ) => void;
}

export function ImportTemplateDialog({
  open,
  onOpenChange,
  onImportTemplate,
}: ImportTemplateDialogProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [jsonInput, setJsonInput] = React.useState('');
  const [parsedTemplate, setParsedTemplate] = React.useState<TemplateJsonFormat | null>(null);
  const [validationErrors, setValidationErrors] = React.useState<string[]>([]);
  const [importMode, setImportMode] = React.useState<'file' | 'paste'>('file');

  const resetState = () => {
    setJsonInput('');
    setParsedTemplate(null);
    setValidationErrors([]);
  };

  React.useEffect(() => {
    if (!open) {
      resetState();
    }
  }, [open]);

  const processJsonInput = (jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      const { valid, errors } = validateTemplateJson(data);

      if (valid) {
        setParsedTemplate(data as TemplateJsonFormat);
        setValidationErrors([]);
      } else {
        setParsedTemplate(null);
        setValidationErrors(errors);
      }
    } catch (error: any) {
      setParsedTemplate(null);
      setValidationErrors(['JSON inválido: ' + (error.message || 'Erro de sintaxe')]);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setValidationErrors(['Por favor, selecione um arquivo .json']);
      return;
    }

    setIsLoading(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setJsonInput(content);
      processJsonInput(content);
      setIsLoading(false);
    };

    reader.onerror = () => {
      setValidationErrors(['Erro ao ler o arquivo']);
      setIsLoading(false);
    };

    reader.readAsText(file);
  };

  const handlePasteChange = (value: string) => {
    setJsonInput(value);
    if (value.trim()) {
      processJsonInput(value);
    } else {
      setParsedTemplate(null);
      setValidationErrors([]);
    }
  };

  const handleImport = () => {
    if (!parsedTemplate) return;

    const now = new Date().toISOString();
    
    // Convert template components to DashboardComponent format
    const loadedComponents: DashboardComponent[] = parsedTemplate.components.map((comp, index) => ({
      id: `${comp.componentType}-${Date.now()}-${index}`,
      dashboardId: '',
      componentType: comp.componentType as any,
      width: comp.width || 1,
      height: comp.height || 1,
      positionRow: comp.positionRow || 0,
      positionCol: comp.positionCol || 0,
      isVisible: comp.isVisible !== false,
      config: comp.config || {},
      title: comp.title || undefined,
      titleI18nKey: comp.titleI18nKey || undefined,
      createdAt: now,
      updatedAt: now,
    }));

    const defaultFilters = {
      showFrameworkSelector: true,
      showDomainSwitcher: true,
      showExport: true,
    };

    onImportTemplate(
      loadedComponents,
      parsedTemplate.layoutConfig || { columns: 2, gap: 6 },
      parsedTemplate.filtersConfig || defaultFilters,
      parsedTemplate.name,
      parsedTemplate.icon || 'layout-template',
      parsedTemplate.color || 'primary'
    );

    toast.success('Template importado!', {
      description: `"${parsedTemplate.name}" com ${loadedComponents.length} componentes`,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Importar Template JSON
          </DialogTitle>
          <DialogDescription>
            Importe um template de arquivo JSON ou cole o conteúdo diretamente.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Mode selector */}
          <div className="flex gap-2">
            <Button
              variant={importMode === 'file' ? 'secondary' : 'outline'}
              size="sm"
              className="flex-1 gap-2"
              onClick={() => { setImportMode('file'); resetState(); }}
            >
              <FileUp className="h-4 w-4" />
              Selecionar Arquivo
            </Button>
            <Button
              variant={importMode === 'paste' ? 'secondary' : 'outline'}
              size="sm"
              className="flex-1 gap-2"
              onClick={() => { setImportMode('paste'); resetState(); }}
            >
              <Copy className="h-4 w-4" />
              Colar JSON
            </Button>
          </div>

          {/* File input mode */}
          {importMode === 'file' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all',
                  'hover:border-primary/50 hover:bg-primary/5',
                  parsedTemplate && 'border-success bg-success/5'
                )}
              >
                {isLoading ? (
                  <Loader2 className="h-10 w-10 mx-auto text-muted-foreground animate-spin" />
                ) : parsedTemplate ? (
                  <div className="space-y-2">
                    <FileJson className="h-10 w-10 mx-auto text-success" />
                    <p className="font-medium text-success">{parsedTemplate.name}</p>
                    <div className="flex items-center justify-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {parsedTemplate.metadata.componentCount} componentes
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {parsedTemplate.layoutConfig.columns} colunas
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <>
                    <FileUp className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-sm text-muted-foreground">
                      Clique para selecionar ou arraste um arquivo .json
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Paste mode */}
          {importMode === 'paste' && (
            <div className="space-y-2">
              <Label>Cole o conteúdo JSON</Label>
              <Textarea
                value={jsonInput}
                onChange={(e) => handlePasteChange(e.target.value)}
                placeholder='{\n  "version": "1.0",\n  "name": "Meu Template",\n  ...\n}'
                className="font-mono text-xs h-[200px] resize-none"
              />
            </div>
          )}

          {/* Validation errors */}
          {validationErrors.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-lg bg-destructive/10 border border-destructive/20"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-destructive">Erros de validação</p>
                  <ul className="text-xs text-destructive/80 mt-1 space-y-0.5">
                    {validationErrors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* Valid template preview */}
          {parsedTemplate && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-lg bg-success/10 border border-success/20"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-success/20 flex items-center justify-center">
                  <Check className="h-5 w-5 text-success" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-success">
                    {t('templateJson.import.validTemplate', { name: parsedTemplate.name })}
                  </p>
                  <p className="text-xs text-success/80">
                    {parsedTemplate.description || t('templateJson.import.componentsAndColumns', { 
                      count: parsedTemplate.metadata.componentCount, 
                      columns: parsedTemplate.layoutConfig.columns 
                    })}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('templateJson.import.cancel')}
          </Button>
          <Button onClick={handleImport} disabled={!parsedTemplate} className="gap-2">
            <Download className="h-4 w-4" />
            {t('templateJson.import.importButton')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
