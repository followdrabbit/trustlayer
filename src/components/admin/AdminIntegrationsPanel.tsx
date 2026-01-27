import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Brain, 
  Webhook, 
  Shield, 
  Plus, 
  Settings2,
  Check,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

interface Integration {
  id: string;
  name: string;
  descriptionKey: string;
  icon: React.ReactNode;
  enabled: boolean;
  status: 'connected' | 'disconnected' | 'error';
  category: 'ai' | 'security' | 'webhook' | 'notification';
}

export function AdminIntegrationsPanel() {
  const { t } = useTranslation();
  
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'openai',
      name: 'OpenAI',
      descriptionKey: 'integrations.descriptions.openai',
      icon: <Brain className="h-5 w-5" />,
      enabled: false,
      status: 'disconnected',
      category: 'ai',
    },
    {
      id: 'anthropic',
      name: 'Anthropic Claude',
      descriptionKey: 'integrations.descriptions.anthropic',
      icon: <Brain className="h-5 w-5" />,
      enabled: false,
      status: 'disconnected',
      category: 'ai',
    },
    {
      id: 'siem',
      name: 'SIEM Integration',
      descriptionKey: 'integrations.descriptions.siem',
      icon: <Shield className="h-5 w-5" />,
      enabled: true,
      status: 'connected',
      category: 'security',
    },
    {
      id: 'webhook',
      name: 'Webhooks',
      descriptionKey: 'integrations.descriptions.webhook',
      icon: <Webhook className="h-5 w-5" />,
      enabled: false,
      status: 'disconnected',
      category: 'webhook',
    },
  ]);
  
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [saving, setSaving] = useState(false);

  const handleToggleIntegration = async (id: string, enabled: boolean) => {
    setIntegrations(prev => 
      prev.map(i => i.id === id ? { ...i, enabled } : i)
    );
    const statusText = enabled 
      ? t('integrations.actions.enabled')
      : t('integrations.actions.disabled');
    toast.success(t('integrations.actions.toggleEnabled', { status: statusText }));
  };

  const handleConfigure = (integration: Integration) => {
    setSelectedIntegration(integration);
    setConfigDialogOpen(true);
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    setConfigDialogOpen(false);
    toast.success(t('integrations.dialog.saveSuccess'));
  };

  const getStatusBadge = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return (
          <Badge variant="default">
            <Check className="h-3 w-3 mr-1" />
            {t('integrations.status.connected')}
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            {t('integrations.status.error')}
          </Badge>
        );
      default:
        return <Badge variant="secondary">{t('integrations.status.disconnected')}</Badge>;
    }
  };

  const groupedIntegrations = {
    ai: integrations.filter(i => i.category === 'ai'),
    security: integrations.filter(i => i.category === 'security'),
    webhook: integrations.filter(i => i.category === 'webhook'),
  };

  return (
    <div className="space-y-6">
      {/* AI Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            {t('integrations.aiProviders.title')}
          </CardTitle>
          <CardDescription>
            {t('integrations.aiProviders.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {groupedIntegrations.ai.map(integration => (
            <div key={integration.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  {integration.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{integration.name}</h4>
                    {getStatusBadge(integration.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t(integration.descriptionKey)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Switch
                  checked={integration.enabled}
                  onCheckedChange={(checked) => handleToggleIntegration(integration.id, checked)}
                />
                <Button variant="outline" size="sm" onClick={() => handleConfigure(integration)}>
                  <Settings2 className="h-4 w-4 mr-2" />
                  {t('integrations.actions.configure')}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Security Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {t('integrations.securityIntegrations.title')}
          </CardTitle>
          <CardDescription>
            {t('integrations.securityIntegrations.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {groupedIntegrations.security.map(integration => (
            <div key={integration.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  {integration.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{integration.name}</h4>
                    {getStatusBadge(integration.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t(integration.descriptionKey)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Switch
                  checked={integration.enabled}
                  onCheckedChange={(checked) => handleToggleIntegration(integration.id, checked)}
                />
                <Button variant="outline" size="sm" onClick={() => handleConfigure(integration)}>
                  <Settings2 className="h-4 w-4 mr-2" />
                  {t('integrations.actions.configure')}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Webhooks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="h-5 w-5" />
            {t('integrations.webhooks.title')}
          </CardTitle>
          <CardDescription>
            {t('integrations.webhooks.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {groupedIntegrations.webhook.map(integration => (
            <div key={integration.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  {integration.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{integration.name}</h4>
                    {getStatusBadge(integration.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t(integration.descriptionKey)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Switch
                  checked={integration.enabled}
                  onCheckedChange={(checked) => handleToggleIntegration(integration.id, checked)}
                />
                <Button variant="outline" size="sm" onClick={() => handleConfigure(integration)}>
                  <Settings2 className="h-4 w-4 mr-2" />
                  {t('integrations.actions.configure')}
                </Button>
              </div>
            </div>
          ))}
          
          <Button variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            {t('integrations.webhooks.addNew')}
          </Button>
        </CardContent>
      </Card>

      {/* Configuration Dialog */}
      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {t('integrations.dialog.title', { name: selectedIntegration?.name })}
            </DialogTitle>
            <DialogDescription>
              {t('integrations.dialog.description')}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="api-key">{t('integrations.dialog.apiKey')}</Label>
              <Input id="api-key" type="password" placeholder="sk-..." />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="endpoint">{t('integrations.dialog.endpoint')}</Label>
              <Input id="endpoint" placeholder="https://api.example.com/v1" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="model">{t('integrations.dialog.model')}</Label>
              <Select defaultValue="gpt-4">
                <SelectTrigger>
                  <SelectValue placeholder={t('integrations.dialog.selectModel')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4">GPT-4</SelectItem>
                  <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                  <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>
              {t('integrations.dialog.cancel')}
            </Button>
            <Button onClick={handleSaveConfig} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {t('integrations.dialog.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
