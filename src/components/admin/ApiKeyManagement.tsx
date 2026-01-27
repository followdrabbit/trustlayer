import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Key,
  Plus,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  ToggleLeft,
  ToggleRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Shield,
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
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollectionApiKeys, CreateApiKeyInput } from '@/hooks/useCollectionApiKeys';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ApiKeyManagementProps {
  collectionId: string;
  collectionName: string;
}

export function ApiKeyManagement({ collectionId, collectionName }: ApiKeyManagementProps) {
  const { t } = useTranslation();
  const { keys, isLoading, createApiKey, toggleApiKey, deleteApiKey } = useCollectionApiKeys(collectionId);
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [showNewKey, setShowNewKey] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    writePermission: true,
    readPermission: false,
    expiresAt: '',
  });

  const handleCreate = async () => {
    const input: CreateApiKeyInput = {
      collection_id: collectionId,
      name: formData.name,
      permissions: {
        write: formData.writePermission,
        read: formData.readPermission,
      },
      expires_at: formData.expiresAt || undefined,
    };

    const result = await createApiKey.mutateAsync(input);
    setShowNewKey(result.rawKey);
    setIsCreateOpen(false);
    setFormData({ name: '', writePermission: true, readPermission: false, expiresAt: '' });
  };

  const handleCopyKey = () => {
    if (showNewKey) {
      navigator.clipboard.writeText(showNewKey);
      toast.success(t('apiKeys.copied', 'API Key copiada para a área de transferência'));
    }
  };

  const handleDelete = () => {
    if (selectedKeyId) {
      deleteApiKey.mutate(selectedKeyId);
      setIsDeleteOpen(false);
      setSelectedKeyId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Key className="h-4 w-4" />
            {t('apiKeys.title', 'API Keys')}
          </h4>
          <p className="text-xs text-muted-foreground">
            {t('apiKeys.description', 'Gerencie as chaves de API para importação programática')}
          </p>
        </div>
        <Button size="sm" onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          {t('apiKeys.create', 'Nova API Key')}
        </Button>
      </div>

      {keys.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <Key className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              {t('apiKeys.empty', 'Nenhuma API Key configurada')}
            </p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[300px]">
          <div className="space-y-2">
            {keys.map((key) => (
              <motion.div
                key={key.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className={!key.is_active ? 'opacity-60' : ''}>
                  <CardContent className="py-3 px-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{key.name}</span>
                        </div>
                        <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                          {key.key_prefix}...
                        </code>
                        <div className="flex gap-1">
                          {key.permissions.write && (
                            <Badge variant="outline" className="text-xs">Write</Badge>
                          )}
                          {key.permissions.read && (
                            <Badge variant="outline" className="text-xs">Read</Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {key.last_used_at && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(key.last_used_at), 'dd/MM HH:mm', { locale: ptBR })}
                          </span>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => toggleApiKey.mutate({ id: key.id, is_active: !key.is_active })}
                        >
                          {key.is_active ? (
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
                            setSelectedKeyId(key.id);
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('apiKeys.createTitle', 'Nova API Key')}</DialogTitle>
            <DialogDescription>
              {t('apiKeys.createDescription', 'Crie uma nova chave para importação via API')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t('apiKeys.name', 'Nome')}</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder={t('apiKeys.namePlaceholder', 'Ex: Pipeline CI/CD')}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('apiKeys.permissions', 'Permissões')}</Label>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="write"
                    checked={formData.writePermission}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, writePermission: !!checked }))}
                  />
                  <Label htmlFor="write" className="text-sm">Write</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="read"
                    checked={formData.readPermission}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, readPermission: !!checked }))}
                  />
                  <Label htmlFor="read" className="text-sm">Read</Label>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t('apiKeys.expiresAt', 'Expira em (opcional)')}</Label>
              <Input
                type="date"
                value={formData.expiresAt}
                onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              {t('common.cancel', 'Cancelar')}
            </Button>
            <Button 
              onClick={handleCreate} 
              disabled={!formData.name || createApiKey.isPending}
            >
              {t('common.create', 'Criar')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Show New Key Dialog */}
      <Dialog open={!!showNewKey} onOpenChange={() => setShowNewKey(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              {t('apiKeys.createdTitle', 'API Key Criada')}
            </DialogTitle>
            <DialogDescription>
              {t('apiKeys.createdDescription', 'Copie a chave agora. Ela não será exibida novamente.')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <code className="flex-1 p-3 bg-muted rounded font-mono text-sm break-all">
                {showNewKey}
              </code>
              <Button variant="outline" size="icon" onClick={handleCopyKey}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-3 bg-warning/10 border border-warning/30 rounded text-sm">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-warning mt-0.5" />
                <span>{t('apiKeys.securityWarning', 'Armazene esta chave em um local seguro. Ela não pode ser recuperada.')}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowNewKey(null)}>
              {t('common.done', 'Concluído')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('apiKeys.deleteTitle', 'Excluir API Key?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('apiKeys.deleteDescription', 'Esta ação não pode ser desfeita. Integrações usando esta chave deixarão de funcionar.')}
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
