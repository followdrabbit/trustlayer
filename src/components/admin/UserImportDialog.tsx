import { useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileSpreadsheet,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  X,
  Download,
  Loader2,
  Users,
  Mail,
  Building,
  Shield,
  FileText,
  Eye,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { 
  previewUserImport, 
  downloadTemplate,
  UserImportPreview,
  ParsedUserRow,
} from '@/lib/userBulkImport';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface UserImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportComplete: () => void;
}

type ImportStep = 'upload' | 'preview' | 'importing' | 'complete';

const roleColors: Record<string, string> = {
  admin: 'bg-destructive/10 text-destructive',
  moderator: 'bg-warning/10 text-warning-foreground',
  user: 'bg-muted text-muted-foreground',
};

export function UserImportDialog({ open, onOpenChange, onImportComplete }: UserImportDialogProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<ImportStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<UserImportPreview | null>(null);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<{
    imported: number;
    failed: number;
    errors: string[];
  } | null>(null);
  const [showInvalid, setShowInvalid] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const resetState = () => {
    setStep('upload');
    setFile(null);
    setPreview(null);
    setImporting(false);
    setImportProgress(0);
    setImportResult(null);
    setShowInvalid(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetState();
    onOpenChange(false);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      await processFile(files[0]);
    }
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      await processFile(files[0]);
    }
  };

  const processFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setStep('preview');
    
    const result = await previewUserImport(selectedFile);
    setPreview(result);
  };

  const handleImport = async () => {
    if (!preview || !user) return;

    const validRows = preview.rows.filter(r => r.isValid);
    if (validRows.length === 0) {
      toast.error(t('admin.userManagement.import.noValidRows'));
      return;
    }

    setStep('importing');
    setImporting(true);
    setImportProgress(0);

    const imported: string[] = [];
    const failed: { email: string; error: string }[] = [];

    for (let i = 0; i < validRows.length; i++) {
      const row = validRows[i];
      const { email, display_name, organization, role } = row.data as any;

      try {
        // Create profile entry (simulating user creation)
        // In a real scenario, you'd use an admin API or edge function
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            user_id: crypto.randomUUID(), // Placeholder - in real scenario this comes from auth
            email,
            display_name: display_name || email.split('@')[0],
            organization: organization || null,
            is_active: true,
          }, {
            onConflict: 'email',
          });

        if (profileError) {
          // Check if it's a duplicate email
          if (profileError.code === '23505') {
            failed.push({ email, error: t('admin.userManagement.import.duplicateEmail') });
          } else {
            failed.push({ email, error: profileError.message });
          }
        } else {
          imported.push(email);
        }
      } catch (error) {
        failed.push({ email, error: (error as Error).message });
      }

      setImportProgress(Math.round(((i + 1) / validRows.length) * 100));
    }

    // Log the bulk action
    await supabase.from('bulk_action_logs').insert({
      action_type: 'import_users',
      affected_users: imported,
      affected_count: imported.length,
      details: {
        file_name: file?.name,
        total_rows: preview.totalRows,
        imported: imported.length,
        failed: failed.length,
        failed_details: failed,
      },
      performed_by: user.id,
    });

    setImportResult({
      imported: imported.length,
      failed: failed.length,
      errors: failed.map(f => `${f.email}: ${f.error}`),
    });
    setImporting(false);
    setStep('complete');
  };

  const handleComplete = () => {
    onImportComplete();
    handleClose();
  };

  const renderUploadStep = () => (
    <div className="space-y-6">
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
          dragActive 
            ? "border-primary bg-primary/5" 
            : "border-muted-foreground/25 hover:border-muted-foreground/50"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 rounded-full bg-primary/10">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <div>
            <p className="text-lg font-medium">
              {t('admin.userManagement.import.dragDrop')}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {t('admin.userManagement.import.supportedFormats')}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            {t('admin.userManagement.import.selectFile')}
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-border" />
        <span className="text-sm text-muted-foreground">{t('common.or')}</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <Button
        variant="outline"
        className="w-full"
        onClick={downloadTemplate}
      >
        <Download className="h-4 w-4 mr-2" />
        {t('admin.userManagement.import.downloadTemplate')}
      </Button>

      <div className="bg-muted/50 rounded-lg p-4">
        <h4 className="font-medium flex items-center gap-2 mb-2">
          <FileText className="h-4 w-4" />
          {t('admin.userManagement.import.templateInfo')}
        </h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li className="flex items-center gap-2">
            <Mail className="h-3 w-3" />
            <strong>email</strong> - {t('admin.userManagement.import.columnEmail')}
          </li>
          <li className="flex items-center gap-2">
            <Users className="h-3 w-3" />
            <strong>name</strong> - {t('admin.userManagement.import.columnName')}
          </li>
          <li className="flex items-center gap-2">
            <Building className="h-3 w-3" />
            <strong>organization</strong> - {t('admin.userManagement.import.columnOrg')}
          </li>
          <li className="flex items-center gap-2">
            <Shield className="h-3 w-3" />
            <strong>role</strong> - {t('admin.userManagement.import.columnRole')}
          </li>
        </ul>
      </div>
    </div>
  );

  const renderPreviewStep = () => (
    <div className="space-y-4">
      {/* File info */}
      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="h-5 w-5 text-primary" />
          <div>
            <p className="font-medium">{file?.name}</p>
            <p className="text-sm text-muted-foreground">
              {preview?.totalRows} {t('admin.userManagement.import.rowsFound')}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={resetState}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Errors */}
      {preview?.errors && preview.errors.length > 0 && (
        <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
          <div className="flex items-center gap-2 text-destructive font-medium mb-2">
            <AlertCircle className="h-4 w-4" />
            {t('admin.userManagement.import.errors')}
          </div>
          <ul className="text-sm space-y-1">
            {preview.errors.map((error, i) => (
              <li key={i}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {preview?.warnings && preview.warnings.length > 0 && (
        <div className="p-3 bg-warning/10 rounded-lg border border-warning/20">
          <div className="flex items-center gap-2 text-warning-foreground font-medium mb-2">
            <AlertTriangle className="h-4 w-4" />
            {t('admin.userManagement.import.warnings')}
          </div>
          <ul className="text-sm space-y-1">
            {preview.warnings.map((warning, i) => (
              <li key={i}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Summary */}
      {preview && preview.success && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 bg-muted/50 rounded-lg text-center">
              <p className="text-2xl font-bold">{preview.totalRows}</p>
              <p className="text-sm text-muted-foreground">{t('admin.userManagement.import.total')}</p>
            </div>
            <div className="p-3 bg-success/10 rounded-lg text-center">
              <p className="text-2xl font-bold text-success">{preview.validRows}</p>
              <p className="text-sm text-muted-foreground">{t('admin.userManagement.import.valid')}</p>
            </div>
            <div className="p-3 bg-destructive/10 rounded-lg text-center">
              <p className="text-2xl font-bold text-destructive">{preview.invalidRows}</p>
              <p className="text-sm text-muted-foreground">{t('admin.userManagement.import.invalid')}</p>
            </div>
          </div>

          {/* Preview table */}
          <div className="border rounded-lg">
            <div className="p-3 border-b bg-muted/30 flex items-center justify-between">
              <span className="font-medium flex items-center gap-2">
                <Eye className="h-4 w-4" />
                {t('admin.userManagement.import.preview')}
              </span>
              {preview.invalidRows > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowInvalid(!showInvalid)}
                >
                  {showInvalid 
                    ? t('admin.userManagement.import.showAll') 
                    : t('admin.userManagement.import.showInvalid')
                  }
                </Button>
              )}
            </div>
            <ScrollArea className="h-[250px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>{t('admin.userManagement.import.columnEmail')}</TableHead>
                    <TableHead>{t('admin.userManagement.import.columnName')}</TableHead>
                    <TableHead>{t('admin.userManagement.import.columnOrg')}</TableHead>
                    <TableHead>{t('admin.userManagement.import.columnRole')}</TableHead>
                    <TableHead className="w-24">{t('common.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.rows
                    .filter(row => showInvalid ? !row.isValid : true)
                    .slice(0, 50)
                    .map((row) => (
                      <TableRow key={row.rowNumber} className={cn(!row.isValid && "bg-destructive/5")}>
                        <TableCell className="text-muted-foreground">{row.rowNumber}</TableCell>
                        <TableCell className="font-mono text-sm">{row.data.email || '-'}</TableCell>
                        <TableCell>{row.data.display_name || '-'}</TableCell>
                        <TableCell>{row.data.organization || '-'}</TableCell>
                        <TableCell>
                          {row.data.role && (
                            <Badge variant="secondary" className={roleColors[row.data.role] || ''}>
                              {row.data.role}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {row.isValid ? (
                            <Badge variant="secondary" className="bg-success/10 text-success">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              OK
                            </Badge>
                          ) : (
                            <Collapsible>
                              <CollapsibleTrigger asChild>
                                <Badge 
                                  variant="secondary" 
                                  className="bg-destructive/10 text-destructive cursor-pointer"
                                >
                                  <AlertCircle className="h-3 w-3 mr-1" />
                                  {t('common.error')}
                                </Badge>
                              </CollapsibleTrigger>
                              <CollapsibleContent className="absolute z-10 mt-1 p-2 bg-background border rounded-md shadow-lg max-w-xs">
                                <ul className="text-xs space-y-1">
                                  {row.errors.map((err, i) => (
                                    <li key={i} className="text-destructive">{err}</li>
                                  ))}
                                </ul>
                              </CollapsibleContent>
                            </Collapsible>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </ScrollArea>
            {preview.rows.length > 50 && (
              <div className="p-2 text-center text-sm text-muted-foreground border-t">
                {t('admin.userManagement.import.showingFirst', { count: 50 })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );

  const renderImportingStep = () => (
    <div className="py-8 space-y-6 text-center">
      <div className="flex justify-center">
        <div className="p-4 rounded-full bg-primary/10">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
      </div>
      <div>
        <p className="text-lg font-medium">{t('admin.userManagement.import.importing')}</p>
        <p className="text-sm text-muted-foreground mt-1">
          {t('admin.userManagement.import.pleaseWait')}
        </p>
      </div>
      <Progress value={importProgress} className="w-full" />
      <p className="text-sm text-muted-foreground">{importProgress}%</p>
    </div>
  );

  const renderCompleteStep = () => (
    <div className="py-8 space-y-6">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <div className={cn(
            "p-4 rounded-full",
            importResult?.failed === 0 ? "bg-success/10" : "bg-warning/10"
          )}>
            {importResult?.failed === 0 ? (
              <CheckCircle2 className="h-8 w-8 text-success" />
            ) : (
              <AlertTriangle className="h-8 w-8 text-warning" />
            )}
          </div>
        </div>
        <p className="text-lg font-medium">{t('admin.userManagement.import.complete')}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-success/10 rounded-lg text-center">
          <p className="text-3xl font-bold text-success">{importResult?.imported}</p>
          <p className="text-sm text-muted-foreground">{t('admin.userManagement.import.importedSuccess')}</p>
        </div>
        <div className="p-4 bg-destructive/10 rounded-lg text-center">
          <p className="text-3xl font-bold text-destructive">{importResult?.failed}</p>
          <p className="text-sm text-muted-foreground">{t('admin.userManagement.import.importedFailed')}</p>
        </div>
      </div>

      {importResult?.errors && importResult.errors.length > 0 && (
        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full">
              <AlertCircle className="h-4 w-4 mr-2" />
              {t('admin.userManagement.import.viewErrors')}
              <ChevronDown className="h-4 w-4 ml-auto" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ScrollArea className="h-[150px] mt-2 p-3 bg-muted/50 rounded-lg">
              <ul className="text-sm space-y-1">
                {importResult.errors.map((error, i) => (
                  <li key={i} className="text-destructive">{error}</li>
                ))}
              </ul>
            </ScrollArea>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            {t('admin.userManagement.import.title')}
          </DialogTitle>
          <DialogDescription>
            {t('admin.userManagement.import.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto py-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {step === 'upload' && renderUploadStep()}
              {step === 'preview' && renderPreviewStep()}
              {step === 'importing' && renderImportingStep()}
              {step === 'complete' && renderCompleteStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        <DialogFooter>
          {step === 'upload' && (
            <Button variant="outline" onClick={handleClose}>
              {t('common.cancel')}
            </Button>
          )}
          
          {step === 'preview' && (
            <>
              <Button variant="outline" onClick={resetState}>
                {t('common.back')}
              </Button>
              <Button
                onClick={handleImport}
                disabled={!preview?.success || preview.validRows === 0}
              >
                <Upload className="h-4 w-4 mr-2" />
                {t('admin.userManagement.import.importUsers', { count: preview?.validRows || 0 })}
              </Button>
            </>
          )}

          {step === 'complete' && (
            <Button onClick={handleComplete}>
              {t('common.close')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
