import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Folder,
  Shield,
  BarChart3,
  Target,
  Settings2,
  Trash2,
  Edit,
  Database,
  ChevronRight,
  ToggleLeft,
  ToggleRight,
  ArrowRight,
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
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useCustomDomains, CustomDomain, CreateCustomDomainInput } from '@/hooks/useCustomDomains';
import { useDataCollections } from '@/hooks/useDataCollections';
import { DataCollectionsPanel } from '@/components/settings/DataCollectionsPanel';
import { cn } from '@/lib/utils';

const getDomainIcons = (t: (key: string) => string) => [
  { value: 'folder', icon: Folder, label: t('customDomainsPanel.icons.folder') },
  { value: 'shield', icon: Shield, label: t('customDomainsPanel.icons.shield') },
  { value: 'bar-chart-3', icon: BarChart3, label: t('customDomainsPanel.icons.barChart3') },
  { value: 'target', icon: Target, label: t('customDomainsPanel.icons.target') },
  { value: 'settings-2', icon: Settings2, label: t('customDomainsPanel.icons.settings2') },
  { value: 'database', icon: Database, label: t('customDomainsPanel.icons.database') },
];

const getDomainColors = (t: (key: string) => string) => [
  { value: 'blue', label: t('customDomainsPanel.colors.blue'), class: 'bg-primary' },
  { value: 'green', label: t('customDomainsPanel.colors.green'), class: 'bg-success' },
  { value: 'purple', label: t('customDomainsPanel.colors.purple'), class: 'bg-accent' },
  { value: 'orange', label: t('customDomainsPanel.colors.orange'), class: 'bg-warning' },
  { value: 'red', label: t('customDomainsPanel.colors.red'), class: 'bg-destructive' },
  { value: 'cyan', label: t('customDomainsPanel.colors.cyan'), class: 'bg-secondary' },
  { value: 'pink', label: t('customDomainsPanel.colors.pink'), class: 'bg-accent' },
  { value: 'yellow', label: t('customDomainsPanel.colors.yellow'), class: 'bg-warning' },
];

const getDomainCategories = (t: (key: string) => string) => [
  { value: 'compliance', label: t('customDomainsPanel.categories.compliance') },
  { value: 'productivity', label: t('customDomainsPanel.categories.productivity') },
  { value: 'governance', label: t('customDomainsPanel.categories.governance') },
  { value: 'security', label: t('customDomainsPanel.categories.security') },
  { value: 'custom', label: t('customDomainsPanel.categories.custom') },
];

// Static icon mappings for components outside hook context
const STATIC_DOMAIN_ICONS = [
  { value: 'folder', icon: Folder },
  { value: 'shield', icon: Shield },
  { value: 'bar-chart-3', icon: BarChart3 },
  { value: 'target', icon: Target },
  { value: 'settings-2', icon: Settings2 },
  { value: 'database', icon: Database },
];

const STATIC_DOMAIN_COLORS = [
  { value: 'blue', class: 'bg-primary' },
  { value: 'green', class: 'bg-success' },
  { value: 'purple', class: 'bg-accent' },
  { value: 'orange', class: 'bg-warning' },
  { value: 'red', class: 'bg-destructive' },
  { value: 'cyan', class: 'bg-secondary' },
  { value: 'pink', class: 'bg-accent' },
  { value: 'yellow', class: 'bg-warning' },
];

function DomainIcon({ iconName, className }: { iconName: string; className?: string }) {
  const iconConfig = STATIC_DOMAIN_ICONS.find(i => i.value === iconName);
  const Icon = iconConfig?.icon ?? Folder;
  return <Icon className={className} />;
}

function DomainColorBadge({ color }: { color: string }) {
  const colorConfig = STATIC_DOMAIN_COLORS.find(c => c.value === color);
  return (
    <div className={cn('w-3 h-3 rounded-full', colorConfig?.class ?? 'bg-primary')} />
  );
}

interface DomainFormData {
  domain_key: string;
  name: string;
  short_name: string;
  description: string;
  icon: string;
  color: string;
  category: string;
}

const initialFormData: DomainFormData = {
  domain_key: '',
  name: '',
  short_name: '',
  description: '',
  icon: 'folder',
  color: 'blue',
  category: 'custom',
};

export function CustomDomainsPanel() {
  const { t } = useTranslation();
  const { domains, isLoading, createDomain, updateDomain, deleteDomain } = useCustomDomains();
  
  const DOMAIN_ICONS = getDomainIcons(t);
  const DOMAIN_COLORS = getDomainColors(t);
  const DOMAIN_CATEGORIES = getDomainCategories(t);
  
  const [viewMode, setViewMode] = useState<'domains' | 'collections'>('domains');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<CustomDomain | null>(null);
  const [formData, setFormData] = useState<DomainFormData>(initialFormData);

  const { collections } = useDataCollections(selectedDomain?.id);

  const handleViewCollections = (domain: CustomDomain) => {
    setSelectedDomain(domain);
    setViewMode('collections');
  };

  const handleBackToDomains = () => {
    setSelectedDomain(null);
    setViewMode('domains');
  };

  const handleCreate = () => {
    setFormData(initialFormData);
    setIsCreateOpen(true);
  };

  const handleEdit = (domain: CustomDomain) => {
    setSelectedDomain(domain);
    setFormData({
      domain_key: domain.domain_key,
      name: domain.name,
      short_name: domain.short_name,
      description: domain.description ?? '',
      icon: domain.icon,
      color: domain.color,
      category: domain.category,
    });
    setIsEditOpen(true);
  };

  const handleDelete = (domain: CustomDomain) => {
    setSelectedDomain(domain);
    setIsDeleteOpen(true);
  };

  const handleToggleEnabled = (domain: CustomDomain) => {
    updateDomain.mutate({ id: domain.id, is_enabled: !domain.is_enabled });
  };

  const handleSubmitCreate = () => {
    const input: CreateCustomDomainInput = {
      domain_key: formData.domain_key.toUpperCase().replace(/\s+/g, '_'),
      name: formData.name,
      short_name: formData.short_name,
      description: formData.description || undefined,
      icon: formData.icon,
      color: formData.color,
      category: formData.category,
    };
    createDomain.mutate(input, {
      onSuccess: () => setIsCreateOpen(false),
    });
  };

  const handleSubmitEdit = () => {
    if (!selectedDomain) return;
    updateDomain.mutate({
      id: selectedDomain.id,
      name: formData.name,
      short_name: formData.short_name,
      description: formData.description || undefined,
      icon: formData.icon,
      color: formData.color,
      category: formData.category,
    }, {
      onSuccess: () => setIsEditOpen(false),
    });
  };

  const handleConfirmDelete = () => {
    if (!selectedDomain) return;
    deleteDomain.mutate(selectedDomain.id, {
      onSuccess: () => setIsDeleteOpen(false),
    });
  };

  const generateDomainKey = (name: string) => {
    return name.toUpperCase().replace(/[^A-Z0-9]/g, '_').replace(/_+/g, '_');
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  // Collections View
  if (viewMode === 'collections' && selectedDomain) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBackToDomains} className="gap-2">
            <ChevronRight className="h-4 w-4 rotate-180" />
            {t('common.back', 'Voltar')}
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <div className="flex items-center gap-3">
            <div className={cn(
              'h-10 w-10 rounded-lg flex items-center justify-center',
              `bg-${selectedDomain.color}-500/10`
            )}>
              <DomainIcon iconName={selectedDomain.icon} className={cn('h-5 w-5', `text-${selectedDomain.color}-500`)} />
            </div>
            <div>
              <h3 className="font-medium">{selectedDomain.name}</h3>
              <p className="text-sm text-muted-foreground">
                {t('settings.customDomains.collectionsFor', 'Coleções de dados para este domínio')}
              </p>
            </div>
          </div>
        </div>
        <DataCollectionsPanel selectedDomainId={selectedDomain.id} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">
            {t('settings.customDomains.title', 'Domínios Customizados')}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t('settings.customDomains.description', 'Crie domínios personalizados para organizar métricas, dados e dashboards')}
          </p>
        </div>
        <Button onClick={handleCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          {t('settings.customDomains.create', 'Novo Domínio')}
        </Button>
      </div>

      {domains.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Folder className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h4 className="text-lg font-medium mb-2">
              {t('settings.customDomains.empty.title', 'Nenhum domínio customizado')}
            </h4>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              {t('settings.customDomains.empty.description', 'Crie domínios para organizar suas métricas de maturidade, OKRs, controles de segurança e muito mais.')}
            </p>
            <Button onClick={handleCreate} variant="outline" className="gap-2">
              <Plus className="h-4 w-4" />
              {t('settings.customDomains.empty.action', 'Criar primeiro domínio')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {domains.map((domain, index) => (
              <motion.div
                key={domain.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={cn(
                  'group relative overflow-hidden transition-all hover:shadow-md',
                  !domain.is_enabled && 'opacity-60'
                )}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'h-10 w-10 rounded-lg flex items-center justify-center',
                          `bg-${domain.color}-500/10`
                        )}>
                          <DomainIcon iconName={domain.icon} className={cn('h-5 w-5', `text-${domain.color}-500`)} />
                        </div>
                        <div>
                          <CardTitle className="text-base flex items-center gap-2">
                            {domain.name}
                            <DomainColorBadge color={domain.color} />
                          </CardTitle>
                          <CardDescription className="text-xs">
                            {domain.short_name}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge variant={domain.is_enabled ? 'default' : 'secondary'} className="text-xs">
                        {domain.is_enabled 
                          ? t('customDomainsPanel.status.active') 
                          : t('customDomainsPanel.status.inactive')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {domain.description || t('settings.customDomains.noDescription', 'Sem descrição')}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {DOMAIN_CATEGORIES.find(c => c.value === domain.category)?.label ?? domain.category}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 gap-1.5 text-xs"
                          onClick={() => handleViewCollections(domain)}
                        >
                          <Database className="h-3.5 w-3.5" />
                          {t('settings.customDomains.collections', 'Coleções')}
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleToggleEnabled(domain)}
                        >
                          {domain.is_enabled ? (
                            <ToggleRight className="h-4 w-4 text-primary" />
                          ) : (
                            <ToggleLeft className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(domain)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(domain)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                  <div 
                    className="absolute bottom-0 left-0 right-0 h-1"
                    style={{ backgroundColor: `var(--${domain.color}-500, hsl(var(--primary)))` }}
                  />
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t('settings.customDomains.createDialog.title', 'Criar Novo Domínio')}</DialogTitle>
            <DialogDescription>
              {t('settings.customDomains.createDialog.description', 'Defina um novo domínio para organizar suas métricas e dados.')}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t('settings.customDomains.form.name', 'Nome')}</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => {
                  setFormData(prev => ({
                    ...prev,
                    name: e.target.value,
                    domain_key: generateDomainKey(e.target.value),
                    short_name: prev.short_name || e.target.value.slice(0, 20),
                  }));
                }}
                placeholder="Ex: Hardening de Servidores"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="short_name">{t('settings.customDomains.form.shortName', 'Nome Curto')}</Label>
                <Input
                  id="short_name"
                  value={formData.short_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, short_name: e.target.value }))}
                  placeholder="Ex: Hardening"
                  maxLength={20}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="domain_key">{t('settings.customDomains.form.key', 'Chave')}</Label>
                <Input
                  id="domain_key"
                  value={formData.domain_key}
                  onChange={(e) => setFormData(prev => ({ ...prev, domain_key: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '') }))}
                  placeholder="HARDENING"
                  className="font-mono"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">{t('settings.customDomains.form.description', 'Descrição')}</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descreva o propósito deste domínio..."
                rows={3}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label>{t('settings.customDomains.form.category', 'Categoria')}</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData(prev => ({ ...prev, category: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOMAIN_CATEGORIES.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>{t('settings.customDomains.form.icon', 'Ícone')}</Label>
                <Select value={formData.icon} onValueChange={(v) => setFormData(prev => ({ ...prev, icon: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOMAIN_ICONS.map(icon => (
                      <SelectItem key={icon.value} value={icon.value}>
                        <div className="flex items-center gap-2">
                          <icon.icon className="h-4 w-4" />
                          {icon.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>{t('settings.customDomains.form.color', 'Cor')}</Label>
                <Select value={formData.color} onValueChange={(v) => setFormData(prev => ({ ...prev, color: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOMAIN_COLORS.map(color => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center gap-2">
                          <div className={cn('w-3 h-3 rounded-full', color.class)} />
                          {color.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              {t('common.cancel', 'Cancelar')}
            </Button>
            <Button 
              onClick={handleSubmitCreate} 
              disabled={!formData.name || !formData.domain_key || createDomain.isPending}
            >
              {createDomain.isPending ? t('common.creating', 'Criando...') : t('common.create', 'Criar')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t('settings.customDomains.editDialog.title', 'Editar Domínio')}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">{t('settings.customDomains.form.name', 'Nome')}</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-short_name">{t('settings.customDomains.form.shortName', 'Nome Curto')}</Label>
              <Input
                id="edit-short_name"
                value={formData.short_name}
                onChange={(e) => setFormData(prev => ({ ...prev, short_name: e.target.value }))}
                maxLength={20}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">{t('settings.customDomains.form.description', 'Descrição')}</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label>{t('settings.customDomains.form.category', 'Categoria')}</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData(prev => ({ ...prev, category: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOMAIN_CATEGORIES.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>{t('settings.customDomains.form.icon', 'Ícone')}</Label>
                <Select value={formData.icon} onValueChange={(v) => setFormData(prev => ({ ...prev, icon: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOMAIN_ICONS.map(icon => (
                      <SelectItem key={icon.value} value={icon.value}>
                        <div className="flex items-center gap-2">
                          <icon.icon className="h-4 w-4" />
                          {icon.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>{t('settings.customDomains.form.color', 'Cor')}</Label>
                <Select value={formData.color} onValueChange={(v) => setFormData(prev => ({ ...prev, color: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOMAIN_COLORS.map(color => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center gap-2">
                          <div className={cn('w-3 h-3 rounded-full', color.class)} />
                          {color.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              {t('common.cancel', 'Cancelar')}
            </Button>
            <Button 
              onClick={handleSubmitEdit} 
              disabled={!formData.name || updateDomain.isPending}
            >
              {updateDomain.isPending ? t('common.saving', 'Salvando...') : t('common.save', 'Salvar')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('settings.customDomains.deleteDialog.title', 'Excluir Domínio')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('settings.customDomains.deleteDialog.description', 'Esta ação não pode ser desfeita. Todos os dados, métricas e coleções associados a este domínio serão excluídos permanentemente.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel', 'Cancelar')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteDomain.isPending ? t('common.deleting', 'Excluindo...') : t('common.delete', 'Excluir')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
