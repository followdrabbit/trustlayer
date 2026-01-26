import { useEffect, useState, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { AdminPageSkeleton, type AdminSkeletonVariant } from '@/components/admin/AdminPageSkeleton';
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

// Helper to determine skeleton variant based on path
function getSkeletonVariant(pathname: string): AdminSkeletonVariant {
  if (pathname.includes('/admin/usage')) return 'usage';
  if (pathname.includes('/admin/content')) return 'content';
  if (pathname.includes('/admin/ai')) return 'ai';
  if (pathname.includes('/admin/siem')) return 'siem';
  if (pathname.includes('/admin/users')) return 'users';
  if (pathname.includes('/admin/audit')) return 'audit';
  if (pathname.includes('/admin/system')) return 'system';
  if (pathname.includes('/admin/dashboards')) return 'content';
  return 'usage';
}

interface AdminSection {
  path: string;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

export default function Admin() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [loadingSection, setLoadingSection] = useState<string | null>(null);
  const [stats, setStats] = useState({
    usersCount: 0,
    domainsCount: 0,
    frameworksCount: 0,
    questionsCount: 0,
  });

  // Clear loading state when route changes
  useEffect(() => {
    setLoadingSection(null);
  }, [location.pathname]);

  // Admin sections with icons and descriptions - Corporate color palette
  const adminSections: AdminSection[] = [
    {
      path: '/admin/usage',
      label: t('admin.usage', 'Uso'),
      description: t('admin.usageDesc', 'Estatísticas de uso, métricas de engajamento e análise de tendências'),
      icon: BarChart3,
      color: 'text-primary bg-primary/10',
    },
    {
      path: '/admin/dashboards',
      label: t('admin.dashboards', 'Dashboards'),
      description: t('admin.dashboardsDesc', 'Crie e configure dashboards personalizados para diferentes personas'),
      icon: LayoutDashboard,
      color: 'text-primary bg-primary/10',
    },
    {
      path: '/admin/content',
      label: t('admin.content', 'Conteúdo'),
      description: t('admin.contentDesc', 'Gerencie domínios, frameworks e questões de avaliação'),
      icon: BookMarked,
      color: 'text-primary bg-primary/10',
    },
    {
      path: '/admin/ai',
      label: t('admin.ai', 'Assistente IA'),
      description: t('admin.aiDesc', 'Configure provedores de IA, modelos e parâmetros do assistente'),
      icon: Bot,
      color: 'text-primary bg-primary/10',
    },
    {
      path: '/admin/siem',
      label: t('admin.siem', 'SIEM'),
      description: t('admin.siemDesc', 'Integrações com sistemas SIEM e monitoramento de eventos'),
      icon: Server,
      color: 'text-primary bg-primary/10',
    },
    {
      path: '/admin/users',
      label: t('admin.users', 'Usuários'),
      description: t('admin.usersDesc', 'Gerencie usuários, papéis e permissões de acesso'),
      icon: Users,
      color: 'text-primary bg-primary/10',
    },
    {
      path: '/admin/audit',
      label: t('admin.audit', 'Auditoria'),
      description: t('admin.auditDesc', 'Logs de auditoria, histórico de ações e rastreabilidade'),
      icon: Activity,
      color: 'text-primary bg-primary/10',
    },
    {
      path: '/admin/system',
      label: t('admin.system', 'Sistema'),
      description: t('admin.systemDesc', 'Configurações gerais, segurança, webhooks e feature flags'),
      icon: Settings2,
      color: 'text-primary bg-primary/10',
    },
  ];

  const currentSection = adminSections.find(s => location.pathname.startsWith(s.path));
  const isRootAdmin = location.pathname === '/admin';

  // Redirect to usage if on /admin root
  useEffect(() => {
    if (isRootAdmin) {
      navigate('/admin/usage', { replace: true });
    }
  }, [isRootAdmin, navigate]);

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
        <div className="flex items-center justify-center rounded-lg bg-primary/10 p-3">
          <Shield className="h-8 w-8 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{t('admin.title', 'Administração do Sistema')}</h1>
            {currentSection && (
              <>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                <span className="text-2xl font-bold text-muted-foreground">{currentSection.label}</span>
              </>
            )}
          </div>
          <p className="text-muted-foreground">
            {currentSection?.description || t('admin.subtitle', 'Configurações globais que afetam todos os usuários')}
          </p>
        </div>
        <Badge variant="secondary" className="ml-auto shrink-0 border border-border">
          {t('admin.restrictedAccess', 'Acesso Restrito')}
        </Badge>
      </div>

      {/* Quick Navigation Cards */}
      <TooltipProvider delayDuration={300}>
        <motion.div 
          className="grid gap-3 grid-cols-2 md:grid-cols-4 lg:grid-cols-7"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {adminSections.map((section) => {
            const Icon = section.icon;
            const isActive = location.pathname.startsWith(section.path);
            const isLoading = loadingSection === section.path;
            
            const handleClick = () => {
              if (!isActive && !isLoading) {
                setLoadingSection(section.path);
                navigate(section.path);
              }
            };
            
            return (
              <Tooltip key={section.path}>
                <TooltipTrigger asChild>
                  <motion.div
                    variants={cardVariants}
                    whileHover="hover"
                    whileTap="tap"
                    initial="rest"
                    animate="rest"
                  >
                    <Card
                      className={cn(
                        "cursor-pointer transition-all duration-200 hover:shadow-lg",
                        isActive && "ring-2 ring-primary shadow-md bg-primary/5",
                        isLoading && "opacity-80 pointer-events-none"
                      )}
                      onClick={handleClick}
                    >
                      <CardContent className="p-3 flex flex-col items-center text-center gap-2">
                        <motion.div 
                          className={cn("p-2 rounded-lg relative", section.color)}
                          variants={iconVariants}
                        >
                          {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            <Icon className="h-5 w-5" />
                          )}
                        </motion.div>
                        <span className={cn(
                          "text-xs font-medium transition-colors",
                          isActive ? "text-primary" : "text-muted-foreground",
                          isLoading && "animate-pulse"
                        )}>
                          {section.label}
                        </span>
                      </CardContent>
                    </Card>
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent 
                  side="bottom" 
                  className="max-w-[200px] text-center"
                >
                  <p className="text-sm">{section.description}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </motion.div>
      </TooltipProvider>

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

      {/* Content from nested routes with page transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        >
          <Suspense fallback={<AdminPageSkeleton variant={getSkeletonVariant(location.pathname)} />}>
            <Outlet />
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
