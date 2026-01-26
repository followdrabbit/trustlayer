import { Shield } from 'lucide-react';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { cn } from '@/lib/utils';

interface AppBrandingProps {
  showLogo?: boolean;
  showName?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeConfig = {
  sm: {
    logo: 'h-6 w-6',
    icon: 'h-4 w-4',
    text: 'text-base font-semibold',
  },
  md: {
    logo: 'h-8 w-8',
    icon: 'h-5 w-5',
    text: 'text-lg font-semibold',
  },
  lg: {
    logo: 'h-12 w-12',
    icon: 'h-8 w-8',
    text: 'text-2xl font-bold',
  },
};

export function AppBranding({ 
  showLogo = true, 
  showName = true, 
  size = 'md',
  className 
}: AppBrandingProps) {
  const { settings, loading } = useSystemSettings();
  const config = sizeConfig[size];

  if (loading) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {showLogo && (
          <div className={cn("bg-muted rounded animate-pulse", config.logo)} />
        )}
        {showName && (
          <div className="h-5 w-24 bg-muted rounded animate-pulse" />
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {showLogo && (
        settings.app_logo_url ? (
          <img 
            src={settings.app_logo_url} 
            alt={settings.app_name}
            className={cn("object-contain", config.logo)}
          />
        ) : (
          <Shield className={cn("text-primary", config.icon)} />
        )
      )}
      {showName && (
        <span className={cn("tracking-tight", config.text)}>
          {settings.app_name || 'TrustLayer'}
        </span>
      )}
    </div>
  );
}

// Export a simple hook for accessing branding values
export function useBranding() {
  const { settings, loading } = useSystemSettings();
  
  return {
    appName: settings.app_name || 'TrustLayer',
    appLogoUrl: settings.app_logo_url || '',
    loading,
  };
}
