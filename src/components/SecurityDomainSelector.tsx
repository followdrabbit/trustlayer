/**
 * SecurityDomainSelector - Allows users to select a security domain
 * before proceeding to framework selection and assessment.
 */

import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAnswersStore } from '@/lib/stores';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { 
  SecurityDomain, 
  getEnabledSecurityDomains, 
  getDomainDisplayInfo,
  DEFAULT_SECURITY_DOMAINS
} from '@/lib/securityDomains';
import { getFrameworksBySecurityDomain } from '@/lib/frameworks';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { Brain, Cloud, Code, Shield, ChevronRight, Ban, AlertCircle } from 'lucide-react';

interface SecurityDomainSelectorProps {
  onDomainSelected: () => void;
}

// Map icon names to components
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  brain: Brain,
  cloud: Cloud,
  code: Code,
  shield: Shield
};

export function SecurityDomainSelector({ onDomainSelected }: SecurityDomainSelectorProps) {
  const { t } = useTranslation();
  const { selectedSecurityDomain, setSelectedSecurityDomain } = useAnswersStore();
  const { settings, loading: settingsLoading } = useSystemSettings();
  const [domains, setDomains] = useState<SecurityDomain[]>(DEFAULT_SECURITY_DOMAINS);
  const [isLoading, setIsLoading] = useState(true);

  // Map domain IDs to their system setting keys
  const domainSettingsMap: Record<string, keyof typeof settings> = {
    'AI_SECURITY': 'domain_ai_security_enabled',
    'CLOUD_SECURITY': 'domain_cloud_security_enabled',
    'DEVSECOPS': 'domain_devsecops_enabled',
  };

  useEffect(() => {
    const loadDomains = async () => {
      setIsLoading(true);
      try {
        const enabledDomains = await getEnabledSecurityDomains();
        setDomains(enabledDomains.length > 0 ? enabledDomains : DEFAULT_SECURITY_DOMAINS);
      } catch (error) {
        console.error('Error loading security domains:', error);
        setDomains(DEFAULT_SECURITY_DOMAINS);
      } finally {
        setIsLoading(false);
      }
    };
    loadDomains();
  }, []);

  // Filter domains based on admin settings
  const availableDomains = useMemo(() => {
    return domains.filter(domain => {
      const settingKey = domainSettingsMap[domain.domainId];
      return settingKey ? (settings[settingKey] as boolean) : true;
    });
  }, [domains, settings]);

  // Count disabled domains
  const disabledDomainsCount = domains.length - availableDomains.length;

  const handleSelectDomain = async (domainId: string) => {
    await setSelectedSecurityDomain(domainId);
    onDomainSelected();
  };

  if (isLoading || settingsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">{t('loadingStates.loadingDomains')}</p>
        </div>
      </div>
    );
  }

  if (availableDomains.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Alert variant="destructive" className="max-w-md">
          <Ban className="h-4 w-4" />
          <AlertDescription>
            Todos os domínios de segurança estão desabilitados pelo administrador. 
            Entre em contato com o suporte para mais informações.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Selecione o Domínio de Segurança</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Escolha o domínio de segurança que deseja avaliar. Cada domínio possui seus próprios 
          frameworks e questionários específicos.
        </p>
      </div>

      {/* Disabled domains alert */}
      {disabledDomainsCount > 0 && (
        <Alert className="max-w-2xl mx-auto">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {disabledDomainsCount} domínio(s) de segurança está(ão) desabilitado(s) pelo administrador.
          </AlertDescription>
        </Alert>
      )}

      {/* Domain Cards */}
      <div className={cn(
        "grid gap-4",
        availableDomains.length === 1 ? "md:grid-cols-1 max-w-md mx-auto" :
        availableDomains.length === 2 ? "md:grid-cols-2 max-w-2xl mx-auto" :
        "md:grid-cols-3"
      )}>
        {availableDomains.map((domain) => {
          const displayInfo = getDomainDisplayInfo(domain);
          const IconComponent = iconMap[domain.icon] || Shield;
          const frameworksInDomain = getFrameworksBySecurityDomain(domain.domainId);
          const isSelected = selectedSecurityDomain === domain.domainId;

          return (
            <Card 
              key={domain.domainId}
              className={cn(
                "cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02]",
                isSelected && "ring-2 ring-primary shadow-lg",
                displayInfo.borderClass
              )}
              onClick={() => handleSelectDomain(domain.domainId)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className={cn(
                    "p-3 rounded-lg",
                    displayInfo.bgClass
                  )}>
                    <IconComponent className={cn("h-6 w-6", displayInfo.textClass)} />
                  </div>
                  {isSelected && (
                    <Badge variant="default" className="text-xs">
                      Selecionado
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg mt-3">{domain.domainName}</CardTitle>
                <CardDescription className="text-sm">
                  {domain.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {/* Frameworks available */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">
                      Frameworks disponíveis:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {frameworksInDomain.slice(0, 4).map(fw => (
                        <Badge 
                          key={fw.frameworkId} 
                          variant="outline" 
                          className="text-[10px] font-normal"
                        >
                          {fw.shortName}
                        </Badge>
                      ))}
                      {frameworksInDomain.length > 4 && (
                        <Badge variant="outline" className="text-[10px] font-normal">
                          +{frameworksInDomain.length - 4}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Select button */}
                  <Button 
                    variant={isSelected ? "default" : "outline"} 
                    className="w-full group"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectDomain(domain.domainId);
                    }}
                  >
                    {isSelected ? 'Continuar' : 'Selecionar'}
                    <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Info text */}
      <p className="text-center text-xs text-muted-foreground">
        Você pode alternar entre domínios a qualquer momento. Os dados de cada domínio são mantidos separadamente.
      </p>
    </div>
  );
}
