import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  History,
  FileSpreadsheet,
  Webhook,
  Cloud,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Trash2,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useImportLogs, ImportLog } from '@/hooks/useImportLogs';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ImportHistoryProps {
  collectionId: string;
}

const IMPORT_TYPE_ICONS = {
  manual: FileSpreadsheet,
  api: Webhook,
  s3_manual: Cloud,
  s3_scheduled: Clock,
  s3_event: Cloud,
} as const;

const STATUS_STYLES = {
  pending: { icon: Clock, color: 'text-muted-foreground', bg: 'bg-muted' },
  processing: { icon: Clock, color: 'text-warning', bg: 'bg-warning/20' },
  completed: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/20' },
  completed_with_errors: { icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/20' },
  failed: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/20' },
} as const;

export function ImportHistory({ collectionId }: ImportHistoryProps) {
  const { t } = useTranslation();
  const { logs, isLoading, deleteLog } = useImportLogs(collectionId);
  
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<ImportLog | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const handleViewDetails = (log: ImportLog) => {
    setSelectedLog(log);
    setIsDetailsOpen(true);
  };

  const handleDelete = () => {
    if (selectedLog) {
      deleteLog.mutate(selectedLog.id);
      setIsDeleteOpen(false);
      setSelectedLog(null);
    }
  };

  const getImportTypeLabel = (type: ImportLog['import_type']) => {
    const labels: Record<string, string> = {
      manual: t('importHistory.types.manual', 'Upload Manual'),
      api: t('importHistory.types.api', 'API'),
      s3_manual: t('importHistory.types.s3Manual', 'S3 Manual'),
      s3_scheduled: t('importHistory.types.s3Scheduled', 'S3 Agendado'),
      s3_event: t('importHistory.types.s3Event', 'S3 Evento'),
    };
    return labels[type] || type;
  };

  const getStatusLabel = (status: ImportLog['status']) => {
    const labels: Record<string, string> = {
      pending: t('importHistory.status.pending', 'Pendente'),
      processing: t('importHistory.status.processing', 'Processando'),
      completed: t('importHistory.status.completed', 'Concluído'),
      completed_with_errors: t('importHistory.status.partialSuccess', 'Parcial'),
      failed: t('importHistory.status.failed', 'Falhou'),
    };
    return labels[status] || status;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4" />
        <h4 className="text-sm font-medium">{t('importHistory.title', 'Histórico de Importações')}</h4>
      </div>

      {logs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <History className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              {t('importHistory.empty', 'Nenhuma importação realizada')}
            </p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[400px]">
          <div className="space-y-2">
            {logs.map((log) => {
              const TypeIcon = IMPORT_TYPE_ICONS[log.import_type] || FileSpreadsheet;
              const statusConfig = STATUS_STYLES[log.status] || STATUS_STYLES.pending;
              const StatusIcon = statusConfig.icon;
              const isExpanded = expandedLogId === log.id;

              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card>
                    <CardContent className="py-3 px-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                          <TypeIcon className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm font-medium flex items-center gap-2">
                              {getImportTypeLabel(log.import_type)}
                              <Badge variant="outline" className={`${statusConfig.bg} ${statusConfig.color} text-xs`}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {getStatusLabel(log.status)}
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground flex items-center gap-2">
                              <Clock className="h-3 w-3" />
                              {format(new Date(log.started_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                              {log.file_name && (
                                <>
                                  <span className="mx-1">•</span>
                                  <span className="font-mono">{log.file_name}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right text-xs">
                            <span className="text-success font-medium">{log.record_count}</span>
                            {log.error_count > 0 && (
                              <>
                                <span className="mx-1 text-muted-foreground">/</span>
                                <span className="text-destructive">{log.error_count} erros</span>
                              </>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleViewDetails(log)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => {
                              setSelectedLog(log);
                              setIsDeleteOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {isExpanded && log.errors.length > 0 && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="mt-3 pt-3 border-t"
                        >
                          <p className="text-xs font-medium text-muted-foreground mb-2">
                            {t('importHistory.errorsTitle', 'Erros encontrados:')}
                          </p>
                          <div className="space-y-1 max-h-32 overflow-y-auto">
                            {log.errors.slice(0, 5).map((error, idx) => (
                              <div key={idx} className="text-xs bg-destructive/10 text-destructive p-2 rounded">
                                {error.row && (
                                  <span className="font-medium">Linha {error.row}: </span>
                                )}
                                {error.errors?.join(', ') || error.message}
                              </div>
                            ))}
                            {log.errors.length > 5 && (
                              <p className="text-xs text-muted-foreground">
                                + {log.errors.length - 5} {t('importHistory.moreErrors', 'mais erros')}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </ScrollArea>
      )}

      {/* Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('importHistory.detailsTitle', 'Detalhes da Importação')}</DialogTitle>
            <DialogDescription>
              {selectedLog && format(new Date(selectedLog.started_at), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
            </DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">{t('importHistory.type', 'Tipo')}</p>
                  <p className="font-medium">{getImportTypeLabel(selectedLog.import_type)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('importHistory.status', 'Status')}</p>
                  <p className="font-medium">{getStatusLabel(selectedLog.status)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('importHistory.recordsImported', 'Registros Importados')}</p>
                  <p className="font-medium text-success">{selectedLog.record_count}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('importHistory.errors', 'Erros')}</p>
                  <p className="font-medium text-destructive">{selectedLog.error_count}</p>
                </div>
              </div>
              
              {selectedLog.errors.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">{t('importHistory.errorsTitle', 'Erros encontrados:')}</p>
                  <ScrollArea className="h-48 rounded border p-2">
                    <div className="space-y-1">
                      {selectedLog.errors.map((error, idx) => (
                        <div key={idx} className="text-xs bg-destructive/10 text-destructive p-2 rounded">
                          {error.row && <span className="font-medium">Linha {error.row}: </span>}
                          {error.errors?.join(', ') || error.message}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('importHistory.deleteTitle', 'Excluir Log?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('importHistory.deleteDescription', 'O histórico será removido permanentemente.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel', 'Cancelar')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              {t('common.delete', 'Excluir')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
