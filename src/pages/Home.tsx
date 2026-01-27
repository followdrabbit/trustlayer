import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AppBranding, useBranding } from '@/components/AppBranding';
import { Separator } from '@/components/ui/separator';
import {
  ClipboardCheck,
  BarChart3,
  FileText,
  Lock,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Shield,
  Target,
  Layers,
  Eye,
} from 'lucide-react';
import { motion } from 'framer-motion';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Home() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { appName } = useBranding();

  const features = [
    {
      icon: ClipboardCheck,
      titleKey: 'home.featureAssessment',
      descKey: 'home.featureAssessmentDesc',
    },
    {
      icon: BarChart3,
      titleKey: 'home.featureDashboards',
      descKey: 'home.featureDashboardsDesc',
    },
    {
      icon: FileText,
      titleKey: 'home.featureReports',
      descKey: 'home.featureReportsDesc',
    },
    {
      icon: Lock,
      titleKey: 'home.featureSecure',
      descKey: 'home.featureSecureDesc',
    },
  ];

  const benefitKeys = [
    'home.benefit1',
    'home.benefit2',
    'home.benefit3',
    'home.benefit4',
    'home.benefit5',
  ];

  const stats = [
    { value: '11', labelKey: 'home.domainsLabel', icon: Layers },
    { value: '82', labelKey: 'home.questionsLabel', icon: Target },
    { value: '6+', labelKey: 'home.frameworksLabel', icon: Shield },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <motion.section 
        className="relative py-16 sm:py-24 px-4"
        initial="initial"
        animate="animate"
        variants={staggerContainer}
      >
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-sm font-medium text-muted-foreground"
            variants={fadeInUp}
          >
            <AppBranding showName={false} size="sm" />
            <span>{appName}</span>
          </motion.div>
          
          <motion.h1 
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground"
            variants={fadeInUp}
          >
            {t('home.heroTitle')}{' '}
            <span className="text-primary">{t('home.heroHighlight')}</span>
          </motion.h1>
          
          <motion.p 
            className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            variants={fadeInUp}
          >
            {t('home.heroDescription')}
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
            variants={fadeInUp}
          >
            <Button 
              size="lg" 
              onClick={() => navigate('/assessment')} 
              className="gap-2 font-medium"
            >
              {t('home.startAssessment')}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => navigate('/dashboard')}
              className="font-medium"
            >
              {t('home.viewDashboard')}
            </Button>
          </motion.div>
        </div>
      </motion.section>

      <Separator className="max-w-6xl mx-auto w-full" />

      {/* Stats Section */}
      <motion.section 
        className="py-12 sm:py-16 px-4"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-6 sm:gap-12">
            {stats.map((stat, index) => (
              <motion.div 
                key={stat.labelKey}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="inline-flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-primary/10 text-primary mb-3">
                  <stat.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {t(stat.labelKey)}
                </div>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground mt-8 max-w-lg mx-auto">
            {t('home.basedOn')}
          </p>
        </div>
      </motion.section>

      <Separator className="max-w-6xl mx-auto w-full" />

      {/* Features Section */}
      <motion.section 
        className="py-12 sm:py-16 px-4"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        variants={staggerContainer}
      >
        <div className="max-w-6xl mx-auto">
          <motion.div className="text-center mb-10 sm:mb-12" variants={fadeInUp}>
            <h2 className="text-2xl sm:text-3xl font-semibold text-foreground mb-3">
              {t('home.mainFeatures')}
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              {t('home.mainFeaturesDesc')}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.titleKey}
                variants={fadeInUp}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full border-border hover:border-primary/30 transition-colors bg-card">
                  <CardHeader className="pb-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                      <feature.icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-base font-semibold">
                      {t(feature.titleKey)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <CardDescription className="text-sm leading-relaxed">
                      {t(feature.descKey)}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Benefits Section */}
      <motion.section 
        className="py-12 sm:py-16 px-4 bg-muted/30"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-primary text-sm font-medium mb-3">
                  <Eye className="h-4 w-4" />
                  {t('home.fullCoverage')}
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-foreground mb-4">
                  {t('home.whyUse')}
                </h2>
              </div>
              <ul className="space-y-3">
                {benefitKeys.map((key) => (
                  <li key={key} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">{t(key)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{t('home.readyToStart')}</CardTitle>
                  </div>
                </div>
                <CardDescription className="text-sm">
                  {t('home.readyToStartDesc')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <div className="text-2xl font-bold text-foreground">4</div>
                    <div className="text-xs text-muted-foreground">{t('home.step1Title')}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <div className="text-2xl font-bold text-foreground">∞</div>
                    <div className="text-xs text-muted-foreground">{t('home.step4Title')}</div>
                  </div>
                </div>
                <Button 
                  className="w-full gap-2" 
                  onClick={() => navigate('/assessment')}
                >
                  {t('home.getStarted')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 px-4 mt-auto">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            💡 <strong className="text-foreground">{t('home.tipLabel')}</strong>{' '}
            {t('home.tipText')}
          </p>
        </div>
      </section>
    </div>
  );
}
