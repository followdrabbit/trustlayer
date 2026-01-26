import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { 
  Shield,
  Users,
  Layers,
  Database,
  BookMarked,
  BarChart3,
  Bot,
  Server,
  Activity,
  Settings2,
  ChevronRight,
  Loader2,
  LayoutDashboard,
  type LucideIcon,
  ArrowRight,
} from 'lucide-react';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 24,
    },
  },
};

const iconVariants = {
  rest: { scale: 1, rotate: 0 },
  hover: { 
    scale: 1.15, 
    rotate: 5,
    transition: { type: 'spring' as const, stiffness: 400, damping: 10 },
  },
  tap: { scale: 0.95 },
};

interface AdminSection {
  path: string;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

export default function AdminOverview() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loadingSection, setLoadingSection] = useState<string | null>(null);
  const [stats, setStats] = useState({
    usersCount: 0,
    domainsCount: 0,
    frameworksCount: 0,
    questionsCount: 0,
  });

  const adminSections: AdminSection[] = [
    {
      path: '/admin/usage',
      label: t('admin.usage', 'Uso'),
      description: t('admin.usageDescFull', 'Estatísticas de uso, métricas de engajamento e análise de tendências'),
      icon: BarChart3,
      color: 'text-blue-600 bg-blue-500/10 dark:text-blue-400',
    },
    {
      path: '/admin/dashboards',
      label: t('admin.dashboards', 'Dashboards'),
      description: t('admin.dashboardsDescFull', 'Crie e configure dashboards personalizados para diferentes personas'),
      icon: LayoutDashboard,
      color: 'text-indigo-600 bg-indigo-500/10 dark:text-indigo-400',
    },
    {
      path: '/admin/content',
      label: t('admin.content', 'Conteúdo'),
      description: t('admin.contentDescFull', 'Gerencie domínios, frameworks e questões de avaliação'),
      icon: BookMarked,
      color: 'text-green-600 bg-green-500/10 dark:text-green-400',
    },
    {
      path: '/admin/ai',
      label: t('admin.ai', 'Assistente IA'),
      description: t('admin.aiDescFull', 'Configure provedores de IA, modelos e parâmetros do assistente'),
      icon: Bot,
      color: 'text-purple-600 bg-purple-500/10 dark:text-purple-400',
    },
    {
      path: '/admin/siem',
      label: t('admin.siem', 'SIEM'),
      description: t('admin.siemDescFull', 'Integrações com sistemas SIEM e monitoramento de eventos'),
      icon: Server,
      color: 'text-orange-600 bg-orange-500/10 dark:text-orange-400',
    },
    {
      path: '/admin/users',
      label: t('admin.users', 'Usuários'),
      description: t('admin.usersDescFull', 'Gerencie usuários, papéis e permissões de acesso'),
      icon: Users,
      color: 'text-cyan-600 bg-cyan-500/10 dark:text-cyan-400',
    },
    {
      path: '/admin/audit',
      label: t('admin.audit', 'Auditoria'),
      description: t('admin.auditDescFull', 'Logs de auditoria, histórico de ações e rastreabilidade'),
      icon: Activity,
      color: 'text-amber-600 bg-amber-500/10 dark:text-amber-400',
    },
    {
      path: '/admin/system',
      label: t('admin.system', 'Sistema'),
      description: t('admin.systemDescFull', 'Configurações gerais, segurança, webhooks e feature flags'),
      icon: Settings2,
      color: 'text-slate-600 bg-slate-500/10 dark:text-slate-400',
    },
  ];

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

  const handleNavigate = (path: string) => {
    setLoadingSection(path);
    navigate(path);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center rounded-lg bg-primary/10 p-3">
          <Shield className="h-8 w-8 text-primary" />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{t('admin.title', 'Administração do Sistema')}</h1>
          <p className="text-muted-foreground">
            {t('admin.subtitle', 'Configurações globais que afetam todos os usuários')}
          </p>
        </div>
        <Badge variant="secondary" className="ml-auto shrink-0 border border-border">
          {t('admin.restrictedAccess', 'Acesso Restrito')}
        </Badge>
      </div>

      {/* Admin Stats */}
      <motion.div 
        className="grid gap-4 md:grid-cols-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={cardVariants}>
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
        </motion.div>
        
        <motion.div variants={cardVariants}>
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
        </motion.div>
        
        <motion.div variants={cardVariants}>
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
        </motion.div>
        
        <motion.div variants={cardVariants}>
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
        </motion.div>
      </motion.div>

      {/* Section Cards */}
      <div>
        <h2 className="text-lg font-semibold mb-4">{t('admin.sections', 'Seções Administrativas')}</h2>
        <motion.div 
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {adminSections.map((section) => {
            const Icon = section.icon;
            const isLoading = loadingSection === section.path;
            
            return (
              <motion.div
                key={section.path}
                variants={cardVariants}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className={cn(
                    "cursor-pointer transition-all duration-200 hover:shadow-lg group h-full",
                    isLoading && "opacity-80 pointer-events-none"
                  )}
                  onClick={() => handleNavigate(section.path)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={cn("p-2.5 rounded-lg shrink-0", section.color)}>
                        {isLoading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Icon className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className={cn(
                            "font-medium transition-colors",
                            isLoading && "animate-pulse"
                          )}>
                            {section.label}
                          </h3>
                          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {section.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
