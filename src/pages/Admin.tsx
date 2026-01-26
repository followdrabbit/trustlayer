import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { 
  Settings2, 
  Users, 
  Plug, 
  Database, 
  Shield,
  Server,
  BookMarked,
  Activity,
  Bot,
  Layers,
  BarChart3,
} from 'lucide-react';
import { AdminIntegrationsPanel } from '@/components/admin/AdminIntegrationsPanel';
import { AdminUsersPanel } from '@/components/admin/AdminUsersPanel';
import { AdminSystemPanel } from '@/components/admin/AdminSystemPanel';
import { AdminContentPanel } from '@/components/admin/AdminContentPanel';
import { AdminUsageDashboard } from '@/components/admin/AdminUsageDashboard';
import { AuditLogsPanel } from '@/components/settings/AuditLogsPanel';
import { SIEMIntegrationsPanel } from '@/components/settings/SIEMIntegrationsPanel';
import { SIEMHealthPanel } from '@/components/settings/SIEMHealthPanel';
import { AIProvidersPanel } from '@/components/settings/AIProvidersPanel';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function Admin() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('usage');
  const [stats, setStats] = useState({
    usersCount: 0,
    domainsCount: 0,
    frameworksCount: 0,
    questionsCount: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [profilesRes, domainsRes, frameworksRes, questionsRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('security_domains').select('domain_id', { count: 'exact', head: true }),
        supabase.from('default_frameworks').select('framework_id', { count: 'exact', head: true }),
        supabase.from('default_questions').select('question_id', { count: 'exact', head: true }),
      ]);

      setStats({
        usersCount: profilesRes.count || 0,
        domainsCount: domainsRes.count || 0,
        frameworksCount: frameworksRes.count || 0,
        questionsCount: questionsRes.count || 0,
      });
    } catch (error) {
      console.error('Error loading admin stats:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center rounded-lg bg-destructive/10 p-3">
          <Shield className="h-8 w-8 text-destructive" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{t('admin.title', 'Administração do Sistema')}</h1>
          <p className="text-muted-foreground">
            {t('admin.subtitle', 'Configurações globais que afetam todos os usuários')}
          </p>
        </div>
        <Badge variant="destructive" className="ml-auto">
          {t('admin.restrictedAccess', 'Acesso Restrito')}
        </Badge>
      </div>

      {/* Admin Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('admin.activeUsers', 'Usuários Ativos')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.usersCount}</div>
            <p className="text-xs text-muted-foreground">{t('admin.totalUsers', 'Total de usuários')}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('admin.securityDomains', 'Domínios de Segurança')}</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.domainsCount}</div>
            <p className="text-xs text-muted-foreground">{t('admin.domainsConfigured', 'Domínios configurados')}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('admin.frameworks', 'Frameworks')}</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.frameworksCount}</div>
            <p className="text-xs text-muted-foreground">{t('admin.availableFrameworks', 'Frameworks disponíveis')}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('admin.questions', 'Questões')}</CardTitle>
            <BookMarked className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.questionsCount}</div>
            <p className="text-xs text-muted-foreground">{t('admin.totalQuestions', 'Total de questões')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-8 h-auto p-1 bg-muted/50">
          <TabsTrigger value="usage" className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background">
            <BarChart3 className="h-4 w-4" />
            <span className="text-xs font-medium">{t('admin.usage', 'Uso')}</span>
          </TabsTrigger>
          <TabsTrigger value="content" className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background">
            <BookMarked className="h-4 w-4" />
            <span className="text-xs font-medium">{t('admin.content', 'Conteúdo')}</span>
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background">
            <Plug className="h-4 w-4" />
            <span className="text-xs font-medium">{t('admin.integrations', 'Integrações')}</span>
          </TabsTrigger>
          <TabsTrigger value="ai" className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background">
            <Bot className="h-4 w-4" />
            <span className="text-xs font-medium">{t('admin.ai', 'IA')}</span>
          </TabsTrigger>
          <TabsTrigger value="siem" className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background">
            <Server className="h-4 w-4" />
            <span className="text-xs font-medium">{t('admin.siem', 'SIEM')}</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background">
            <Users className="h-4 w-4" />
            <span className="text-xs font-medium">{t('admin.users', 'Usuários')}</span>
          </TabsTrigger>
          <TabsTrigger value="audit" className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background">
            <Activity className="h-4 w-4" />
            <span className="text-xs font-medium">{t('admin.audit', 'Auditoria')}</span>
          </TabsTrigger>
          <TabsTrigger value="system" className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background">
            <Settings2 className="h-4 w-4" />
            <span className="text-xs font-medium">{t('admin.system', 'Sistema')}</span>
          </TabsTrigger>
        </TabsList>

        {/* Usage Dashboard Tab */}
        <TabsContent value="usage" className="space-y-4">
          <StaggerContainer className="space-y-6">
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('admin.usageTitle', 'Dashboard de Uso')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('admin.usageDesc', 'Estatísticas de uso da plataforma e métricas de engajamento')}
                  </p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <AdminUsageDashboard />
            </StaggerItem>
          </StaggerContainer>
        </TabsContent>

        {/* Content Tab */}
        <TabsContent value="content" className="space-y-4">
          <StaggerContainer className="space-y-6">
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookMarked className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('settings.manageContent')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('settings.manageContentDesc')}
                  </p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <AdminContentPanel />
            </StaggerItem>
          </StaggerContainer>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-4">
          <AdminIntegrationsPanel />
        </TabsContent>

        {/* AI Tab */}
        <TabsContent value="ai" className="space-y-4">
          <StaggerContainer className="space-y-6">
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('aiProviders.title', 'Provedores de IA')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('aiProviders.description', 'Configure provedores de IA para o assistente')}
                  </p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <AIProvidersPanel />
            </StaggerItem>
          </StaggerContainer>
        </TabsContent>

        {/* SIEM Tab */}
        <TabsContent value="siem" className="space-y-4">
          <StaggerContainer className="space-y-6">
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Server className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('siem.title')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('siem.description')}
                  </p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <SIEMIntegrationsPanel />
            </StaggerItem>
            <StaggerItem>
              <SIEMHealthPanel />
            </StaggerItem>
          </StaggerContainer>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <AdminUsersPanel />
        </TabsContent>

        {/* Audit Tab */}
        <TabsContent value="audit" className="space-y-4">
          <StaggerContainer className="space-y-6">
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('auditLogs.title')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('auditLogs.description')}
                  </p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <AuditLogsPanel />
            </StaggerItem>
          </StaggerContainer>
        </TabsContent>

        {/* System Tab */}
        <TabsContent value="system" className="space-y-4">
          <AdminSystemPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
