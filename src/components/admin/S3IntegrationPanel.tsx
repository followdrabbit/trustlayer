import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Cloud,
  Plus,
  Trash2,
  Edit,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Server,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useS3Integrations, CreateS3IntegrationInput, S3Integration } from '@/hooks/useS3Integrations';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const PROVIDERS = [
  { value: 'aws', label: 'Amazon S3' },
  { value: 'gcs', label: 'Google Cloud Storage' },
  { value: 'minio', label: 'MinIO' },
  { value: 'supabase', label: 'Supabase Storage' },
] as const;

export function S3IntegrationPanel() {
  const { t } = useTranslation();
  const { 
    integrations, 
    isLoading, 
    createIntegration, 
    updateIntegration, 
    deleteIntegration,
    testConnection,
  } = useS3Integrations();
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<S3Integration | null>(null);
  
  const [formData, setFormData] = useState<CreateS3IntegrationInput>({
    name: '',
    provider: 'aws',
    bucket_name: '',
    region: '',
    endpoint_url: '',
    access_key: '',
    secret_key: '',
    prefix_path: '',
  });

  const handleCreate = async () => {
    await createIntegration.mutateAsync(formData);
    setIsCreateOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (selectedIntegration) {
      deleteIntegration.mutate(selectedIntegration.id);
      setIsDeleteOpen(false);
      setSelectedIntegration(null);
    }
  };

  const handleToggle = (integration: S3Integration) => {
    updateIntegration.mutate({
      id: integration.id,
      is_enabled: !integration.is_enabled,
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      provider: 'aws',
      bucket_name: '',
      region: '',
      endpoint_url: '',
      access_key: '',
      secret_key: '',
      prefix_path: '',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Cloud className="h-4 w-4" />
            {t('s3Integrations.title', 'Integrações S3/Cloud Storage')}
          </h4>
          <p className="text-xs text-muted-foreground">
            {t('s3Integrations.description', 'Configure buckets para importação automática de dados')}
          </p>
        </div>
        <Button size="sm" onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          {t('s3Integrations.add', 'Adicionar Bucket')}
        </Button>
      </div>

      {integrations.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <Server className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              {t('s3Integrations.empty', 'Nenhuma integração configurada')}
            </p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[400px]">
          <div className="space-y-3">
            {integrations.map((integration) => (
              <motion.div
                key={integration.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className={!integration.is_enabled ? 'opacity-60' : ''}>
                  <CardContent className="py-4 px-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Cloud className="h-5 w-5 text-primary" />
                        <div>
                          <div className="font-medium text-sm flex items-center gap-2">
                            {integration.name}
                            <Badge variant="outline" className="text-xs">
                              {PROVIDERS.find(p => p.value === integration.provider)?.label}
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {integration.bucket_name}
                            {integration.prefix_path && ` / ${integration.prefix_path}`}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {integration.last_sync_at && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(integration.last_sync_at), 'dd/MM HH:mm', { locale: ptBR })}
                          </span>
                        )}
                        {integration.last_sync_status === 'success' && (
                          <CheckCircle2 className="h-4 w-4 text-success" />
                        )}
                        {integration.last_sync_status === 'failed' && (
                          <XCircle className="h-4 w-4 text-destructive" />
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => testConnection.mutate(integration.id)}
                          disabled={testConnection.isPending}
                        >
                          <RefreshCw className={`h-4 w-4 ${testConnection.isPending ? 'animate-spin' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleToggle(integration)}
                        >
                          {integration.is_enabled ? (
                            <ToggleRight className="h-4 w-4 text-success" />
                          ) : (
                            <ToggleLeft className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => {
                            setSelectedIntegration(integration);
                            setIsDeleteOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('s3Integrations.createTitle', 'Nova Integração S3')}</DialogTitle>
            <DialogDescription>
              {t('s3Integrations.createDescription', 'Configure um bucket para importação de dados')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('s3Integrations.name', 'Nome')}</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder={t('s3Integrations.namePlaceholder', 'Ex: Dados de Produção')}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('s3Integrations.provider', 'Provedor')}</Label>
                <Select
                  value={formData.provider}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, provider: v as typeof formData.provider }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROVIDERS.map(p => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('s3Integrations.bucket', 'Nome do Bucket')}</Label>
                <Input
                  value={formData.bucket_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, bucket_name: e.target.value }))}
                  placeholder="my-bucket"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('s3Integrations.region', 'Região')}</Label>
                <Input
                  value={formData.region}
                  onChange={(e) => setFormData(prev => ({ ...prev, region: e.target.value }))}
                  placeholder="us-east-1"
                />
              </div>
            </div>
            {(formData.provider === 'minio' || formData.provider === 'supabase') && (
              <div className="space-y-2">
                <Label>{t('s3Integrations.endpoint', 'Endpoint URL')}</Label>
                <Input
                  value={formData.endpoint_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, endpoint_url: e.target.value }))}
                  placeholder="https://minio.example.com"
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('s3Integrations.accessKey', 'Access Key')}</Label>
                <Input
                  type="password"
                  value={formData.access_key}
                  onChange={(e) => setFormData(prev => ({ ...prev, access_key: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('s3Integrations.secretKey', 'Secret Key')}</Label>
                <Input
                  type="password"
                  value={formData.secret_key}
                  onChange={(e) => setFormData(prev => ({ ...prev, secret_key: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t('s3Integrations.prefix', 'Prefixo/Path (opcional)')}</Label>
              <Input
                value={formData.prefix_path}
                onChange={(e) => setFormData(prev => ({ ...prev, prefix_path: e.target.value }))}
                placeholder="data/imports/"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsCreateOpen(false); resetForm(); }}>
              {t('common.cancel', 'Cancelar')}
            </Button>
            <Button 
              onClick={handleCreate} 
              disabled={!formData.name || !formData.bucket_name || createIntegration.isPending}
            >
              {t('common.create', 'Criar')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('s3Integrations.deleteTitle', 'Excluir Integração?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('s3Integrations.deleteDescription', 'Esta ação não pode ser desfeita. Agendamentos associados serão removidos.')}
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
