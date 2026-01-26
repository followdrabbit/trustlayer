import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { 
  Brain, 
  Webhook, 
  Shield, 
  Plus, 
  Settings2, 
  ExternalLink,
  Check,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
  status: 'connected' | 'disconnected' | 'error';
  category: 'ai' | 'security' | 'webhook' | 'notification';
}

const defaultIntegrations: Integration[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'Integração com GPT-4 e outros modelos OpenAI para o assistente de IA',
    icon: <Brain className="h-5 w-5" />,
    enabled: false,
    status: 'disconnected',
    category: 'ai',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    description: 'Integração com Claude para análises avançadas de segurança',
    icon: <Brain className="h-5 w-5" />,
    enabled: false,
    status: 'disconnected',
    category: 'ai',
  },
  {
    id: 'siem',
    name: 'SIEM Integration',
    description: 'Envio de logs de auditoria para sistemas SIEM externos',
    icon: <Shield className="h-5 w-5" />,
    enabled: true,
    status: 'connected',
    category: 'security',
  },
  {
    id: 'webhook',
    name: 'Webhooks',
    description: 'Notificações via webhook para eventos do sistema',
    icon: <Webhook className="h-5 w-5" />,
    enabled: false,
    status: 'disconnected',
    category: 'webhook',
  },
];

export function AdminIntegrationsPanel() {
  const [integrations, setIntegrations] = useState<Integration[]>(defaultIntegrations);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [saving, setSaving] = useState(false);

  const handleToggleIntegration = async (id: string, enabled: boolean) => {
    setIntegrations(prev => 
      prev.map(i => i.id === id ? { ...i, enabled } : i)
    );
    toast.success(`Integração ${enabled ? 'ativada' : 'desativada'}`);
  };

  const handleConfigure = (integration: Integration) => {
    setSelectedIntegration(integration);
    setConfigDialogOpen(true);
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    setConfigDialogOpen(false);
    toast.success('Configuração salva com sucesso');
  };

  const getStatusBadge = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <Badge variant="default"><Check className="h-3 w-3 mr-1" /> Conectado</Badge>;
      case 'error':
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" /> Erro</Badge>;
      default:
        return <Badge variant="secondary">Desconectado</Badge>;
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
            Provedores de IA
          </CardTitle>
          <CardDescription>
            Configure os provedores de IA para o assistente inteligente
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
                  <p className="text-sm text-muted-foreground">{integration.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Switch
                  checked={integration.enabled}
                  onCheckedChange={(checked) => handleToggleIntegration(integration.id, checked)}
                />
                <Button variant="outline" size="sm" onClick={() => handleConfigure(integration)}>
                  <Settings2 className="h-4 w-4 mr-2" />
                  Configurar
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
            Integrações de Segurança
          </CardTitle>
          <CardDescription>
            Conecte-se a sistemas SIEM e outras ferramentas de segurança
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
                  <p className="text-sm text-muted-foreground">{integration.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Switch
                  checked={integration.enabled}
                  onCheckedChange={(checked) => handleToggleIntegration(integration.id, checked)}
                />
                <Button variant="outline" size="sm" onClick={() => handleConfigure(integration)}>
                  <Settings2 className="h-4 w-4 mr-2" />
                  Configurar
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
            Webhooks
          </CardTitle>
          <CardDescription>
            Configure webhooks para receber notificações de eventos do sistema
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
                  <p className="text-sm text-muted-foreground">{integration.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Switch
                  checked={integration.enabled}
                  onCheckedChange={(checked) => handleToggleIntegration(integration.id, checked)}
                />
                <Button variant="outline" size="sm" onClick={() => handleConfigure(integration)}>
                  <Settings2 className="h-4 w-4 mr-2" />
                  Configurar
                </Button>
              </div>
            </div>
          ))}
          
          <Button variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Novo Webhook
          </Button>
        </CardContent>
      </Card>

      {/* Configuration Dialog */}
      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Configurar {selectedIntegration?.name}</DialogTitle>
            <DialogDescription>
              Configure as credenciais e opções para esta integração
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="api-key">API Key</Label>
              <Input id="api-key" type="password" placeholder="sk-..." />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="endpoint">Endpoint URL (opcional)</Label>
              <Input id="endpoint" placeholder="https://api.example.com/v1" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="model">Modelo</Label>
              <Select defaultValue="gpt-4">
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um modelo" />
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
              Cancelar
            </Button>
            <Button onClick={handleSaveConfig} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
