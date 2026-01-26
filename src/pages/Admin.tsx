import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { 
  Shield,
  Users,
  Layers,
  Database,
  BookMarked,
} from 'lucide-react';

export default function Admin() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    usersCount: 0,
    domainsCount: 0,
    frameworksCount: 0,
    questionsCount: 0,
  });

  // Redirect to usage if on /admin root
  useEffect(() => {
    if (location.pathname === '/admin') {
      navigate('/admin/usage', { replace: true });
    }
  }, [location.pathname, navigate]);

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

      {/* Content from nested routes */}
      <Outlet />
    </div>
  );
}
