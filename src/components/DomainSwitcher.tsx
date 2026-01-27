/**
 * DomainSwitcher - A compact component for switching between security domains
 * Used in dashboard headers to provide domain context
 * Now supports both system security domains and custom user domains
 */

import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAnswersStore } from '@/lib/stores';
import { 
  SecurityDomain, 
  getEnabledSecurityDomains, 
  getDomainDisplayInfo,
  DEFAULT_SECURITY_DOMAINS
} from '@/lib/securityDomains';
import { getFrameworksBySecurityDomain } from '@/lib/frameworks';
import { useCustomDomains, CustomDomain } from '@/hooks/useCustomDomains';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu';
import { 
  Brain, 
  Cloud, 
  Code, 
  Shield, 
  ChevronDown, 
  Check,
  Folder,
  BarChart3,
  Target,
  Settings2,
  Database,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

interface DomainSwitcherProps {
  className?: string;
  showLabel?: boolean;
  variant?: 'default' | 'compact' | 'badge';
  showCustomDomains?: boolean;
  onCustomDomainSelect?: (domain: CustomDomain) => void;
}

// Map icon names to components for security domains
const securityIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  brain: Brain,
  cloud: Cloud,
  code: Code,
  shield: Shield
};

// Map icon names to components for custom domains
const customIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  folder: Folder,
  shield: Shield,
  'bar-chart-3': BarChart3,
  target: Target,
  'settings-2': Settings2,
  database: Database,
};

// Color map for custom domains - Using semantic theme tokens for theme compatibility
const customColorMap: Record<string, { bg: string; text: string; border: string }> = {
  // Theme-aware primary color (adapts to current theme)
  primary: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/30' },
  blue: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/30' },
  green: { bg: 'bg-success/20', text: 'text-success', border: 'border-success/30' },
  purple: { bg: 'bg-accent/50', text: 'text-accent-foreground', border: 'border-accent' },
  orange: { bg: 'bg-warning/20', text: 'text-warning', border: 'border-warning/30' },
  red: { bg: 'bg-destructive/20', text: 'text-destructive', border: 'border-destructive/30' },
  cyan: { bg: 'bg-secondary', text: 'text-secondary-foreground', border: 'border-secondary' },
  pink: { bg: 'bg-accent/50', text: 'text-accent-foreground', border: 'border-accent' },
  yellow: { bg: 'bg-warning/20', text: 'text-warning', border: 'border-warning/30' },
};

type UnifiedDomain = {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  color?: string;
  type: 'security' | 'custom';
  frameworkCount?: number;
  description?: string;
  originalDomain: SecurityDomain | CustomDomain;
};

export function DomainSwitcher({ 
  className, 
  showLabel = true, 
  variant = 'default', 
  showCustomDomains = true,
  onCustomDomainSelect 
}: DomainSwitcherProps) {
  const { t } = useTranslation();
  const { 
    selectedSecurityDomain, 
    setSelectedSecurityDomain,
    selectedCustomDomainId,
    setSelectedCustomDomainId 
  } = useAnswersStore();
  const { domains: customDomains, isLoading: customDomainsLoading } = useCustomDomains();
  const [securityDomains, setSecurityDomains] = useState<SecurityDomain[]>(DEFAULT_SECURITY_DOMAINS);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isChanging, setIsChanging] = useState(false);

  useEffect(() => {
    const loadDomains = async () => {
      try {
        const enabledDomains = await getEnabledSecurityDomains();
        setSecurityDomains(enabledDomains.length > 0 ? enabledDomains : DEFAULT_SECURITY_DOMAINS);
      } catch (error) {
        console.error('Error loading security domains:', error);
        setSecurityDomains(DEFAULT_SECURITY_DOMAINS);
      } finally {
        setIsInitialLoading(false);
      }
    };
    loadDomains();
  }, []);

  // Build unified domain list
  const unifiedDomains = useMemo((): UnifiedDomain[] => {
    const securityItems: UnifiedDomain[] = securityDomains.map(d => ({
      id: d.domainId,
      name: d.domainName,
      shortName: d.shortName,
      icon: d.icon,
      type: 'security' as const,
      frameworkCount: getFrameworksBySecurityDomain(d.domainId).length,
      description: d.description,
      originalDomain: d,
    }));

    if (!showCustomDomains) return securityItems;

    const customItems: UnifiedDomain[] = (customDomains || [])
      .filter(d => d.is_enabled)
      .map(d => ({
        id: `custom_${d.id}`,
        name: d.name,
        shortName: d.short_name,
        icon: d.icon || 'folder',
        color: d.color || 'blue',
        type: 'custom' as const,
        description: d.description || undefined,
        originalDomain: d,
      }));

    return [...securityItems, ...customItems];
  }, [securityDomains, customDomains, showCustomDomains]);

  // Find current domain
  const currentDomain = useMemo(() => {
    if (selectedCustomDomainId) {
      return unifiedDomains.find(d => d.id === selectedCustomDomainId);
    }
    return unifiedDomains.find(d => d.id === selectedSecurityDomain) || unifiedDomains[0];
  }, [unifiedDomains, selectedSecurityDomain, selectedCustomDomainId]);

  // Get icon component for current domain
  const getIconComponent = (domain: UnifiedDomain | undefined) => {
    if (!domain) return Shield;
    if (domain.type === 'security') {
      return securityIconMap[domain.icon] || Shield;
    }
    return customIconMap[domain.icon] || Folder;
  };

  // Get display info for current domain
  const getDisplayInfo = (domain: UnifiedDomain | undefined) => {
    if (!domain) return { bgClass: '', textClass: '', borderClass: '' };
    
    if (domain.type === 'security') {
      return getDomainDisplayInfo(domain.originalDomain as SecurityDomain);
    }
    
    const colorInfo = customColorMap[domain.color || 'blue'] || customColorMap.blue;
    return {
      bgClass: colorInfo.bg,
      textClass: colorInfo.text,
      borderClass: colorInfo.border,
    };
  };

  const IconComponent = getIconComponent(currentDomain);
  const displayInfo = getDisplayInfo(currentDomain);

  const handleSelectDomain = async (domain: UnifiedDomain) => {
    const isNewSelection = domain.type === 'custom' 
      ? domain.id !== selectedCustomDomainId
      : domain.id !== selectedSecurityDomain || selectedCustomDomainId !== null;

    if (isNewSelection) {
      setIsChanging(true);
      try {
        if (domain.type === 'security') {
          setSelectedCustomDomainId(null);
          await setSelectedSecurityDomain(domain.id);
          toast.success(t('domainSwitcher.changed', { name: domain.name }), {
            description: t('domainSwitcher.changedDescription'),
            duration: 3000,
          });
        } else {
          setSelectedCustomDomainId(domain.id);
          if (onCustomDomainSelect) {
            onCustomDomainSelect(domain.originalDomain as CustomDomain);
          }
          toast.success(t('domainSwitcher.changedCustom', { name: domain.name }), {
            description: t('domainSwitcher.changedCustomDescription'),
            duration: 3000,
          });
        }
      } finally {
        setTimeout(() => setIsChanging(false), 500);
      }
    }
  };

  // Only show loading skeleton on initial load
  if (isInitialLoading || customDomainsLoading) {
    return (
      <div className={cn("h-9 w-32 bg-muted animate-pulse rounded-md", className)} />
    );
  }

  const enabledCustomDomains = unifiedDomains.filter(d => d.type === 'custom');
  const hasCustomDomains = enabledCustomDomains.length > 0;

  // Render domain menu item
  const renderDomainItem = (domain: UnifiedDomain, isSelected: boolean) => {
    const DomainIcon = getIconComponent(domain);
    const domainDisplayInfo = getDisplayInfo(domain);

    return (
      <DropdownMenuItem 
        key={domain.id}
        onClick={() => handleSelectDomain(domain)}
        className="cursor-pointer py-2"
      >
        <div className={cn(
          "flex items-start gap-3 w-full",
          isSelected && "font-medium"
        )}>
          <div className={cn(
            "p-1.5 rounded mt-0.5",
            domainDisplayInfo.bgClass
          )}>
            <DomainIcon className={cn("h-4 w-4", domainDisplayInfo.textClass)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium">{domain.name}</span>
              {domain.type === 'custom' && (
                <Badge variant="secondary" className="text-[10px] px-1 py-0">
                  <Sparkles className="h-2.5 w-2.5 mr-0.5" />
                  {t('domainSwitcher.custom')}
                </Badge>
              )}
              {isSelected && <Check className="h-4 w-4 text-primary shrink-0" />}
            </div>
            {domain.type === 'security' && domain.frameworkCount !== undefined && (
              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                {domain.frameworkCount} framework{domain.frameworkCount !== 1 ? 's' : ''} {t('domainSwitcher.available')}
              </p>
            )}
            {domain.description && (
              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                {domain.description}
              </p>
            )}
          </div>
        </div>
      </DropdownMenuItem>
    );
  };

  if (variant === 'badge') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(
              "h-6 sm:h-7 gap-1 sm:gap-1.5 px-1.5 sm:px-2 rounded-full",
              "transition-colors hover:bg-accent",
              displayInfo?.bgClass,
              displayInfo?.textClass,
              displayInfo?.borderClass,
              isChanging && "opacity-70",
              className
            )}
          >
            <IconComponent className={cn("h-3 w-3 sm:h-3.5 sm:w-3.5", isChanging && "animate-pulse")} />
            <span className="text-[10px] sm:text-xs font-medium">{currentDomain?.shortName}</span>
            <ChevronDown className="h-2.5 w-2.5 sm:h-3 sm:w-3 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 z-50">
          <DropdownMenuLabel>{t('domainSwitcher.securityDomains')}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {unifiedDomains.filter(d => d.type === 'security').map(domain => {
              const isSelected = !selectedCustomDomainId && domain.id === selectedSecurityDomain;
              return renderDomainItem(domain, isSelected);
            })}
          </DropdownMenuGroup>
          
          {hasCustomDomains && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                {t('domainSwitcher.customDomains')}
              </DropdownMenuLabel>
              <DropdownMenuGroup>
                {enabledCustomDomains.map(domain => {
                  const isSelected = domain.id === selectedCustomDomainId;
                  return renderDomainItem(domain, isSelected);
                })}
              </DropdownMenuGroup>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  if (variant === 'compact') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm"
            className={cn("gap-1.5", className)}
          >
            <IconComponent className={cn("h-4 w-4", displayInfo?.textClass)} />
            {currentDomain?.shortName}
            <ChevronDown className="h-3 w-3 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>{t('domainSwitcher.securityDomains')}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {unifiedDomains.filter(d => d.type === 'security').map(domain => {
              const isSelected = !selectedCustomDomainId && domain.id === selectedSecurityDomain;
              return renderDomainItem(domain, isSelected);
            })}
          </DropdownMenuGroup>
          
          {hasCustomDomains && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                {t('domainSwitcher.customDomains')}
              </DropdownMenuLabel>
              <DropdownMenuGroup>
                {enabledCustomDomains.map(domain => {
                  const isSelected = domain.id === selectedCustomDomainId;
                  return renderDomainItem(domain, isSelected);
                })}
              </DropdownMenuGroup>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Default variant
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className={cn(
            "gap-2 border-2",
            displayInfo?.borderClass,
            className
          )}
        >
          <div className={cn(
            "p-1 rounded",
            displayInfo?.bgClass
          )}>
            <IconComponent className={cn("h-4 w-4", displayInfo?.textClass)} />
          </div>
          {showLabel && (
            <span className="font-medium">{currentDomain?.name}</span>
          )}
          <ChevronDown className="h-4 w-4 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-80">
        <DropdownMenuLabel>{t('domainSwitcher.selectDomain')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {unifiedDomains.filter(d => d.type === 'security').map(domain => {
            const isSelected = !selectedCustomDomainId && domain.id === selectedSecurityDomain;
            return renderDomainItem(domain, isSelected);
          })}
        </DropdownMenuGroup>
        
        {hasCustomDomains && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" />
              {t('domainSwitcher.customDomains')}
            </DropdownMenuLabel>
            <DropdownMenuGroup>
              {enabledCustomDomains.map(domain => {
                const isSelected = domain.id === selectedCustomDomainId;
                return renderDomainItem(domain, isSelected);
              })}
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * DomainBadge - A simple badge showing the current domain
 */
export function DomainBadge({ className }: { className?: string }) {
  const { selectedSecurityDomain } = useAnswersStore();
  const [currentDomain, setCurrentDomain] = useState<SecurityDomain | null>(null);

  useEffect(() => {
    const loadDomain = async () => {
      const domains = await getEnabledSecurityDomains();
      const domain = domains.find(d => d.domainId === selectedSecurityDomain);
      setCurrentDomain(domain || DEFAULT_SECURITY_DOMAINS.find(d => d.domainId === selectedSecurityDomain) || null);
    };
    loadDomain();
  }, [selectedSecurityDomain]);

  if (!currentDomain) return null;

  const displayInfo = getDomainDisplayInfo(currentDomain);
  const IconComponent = securityIconMap[currentDomain.icon] || Shield;

  return (
    <Badge 
      variant="outline" 
      className={cn(
        "gap-1.5",
        displayInfo.bgClass,
        displayInfo.textClass,
        displayInfo.borderClass,
        className
      )}
    >
      <IconComponent className="h-3 w-3" />
      {currentDomain.shortName}
    </Badge>
  );
}
