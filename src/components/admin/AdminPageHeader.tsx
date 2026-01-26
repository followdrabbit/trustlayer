import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ChevronLeft, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface AdminPageHeaderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  iconClassName?: string;
  actions?: React.ReactNode;
  showBackButton?: boolean;
}

export function AdminPageHeader({
  icon: Icon,
  title,
  description,
  iconClassName = 'text-primary bg-primary/10',
  actions,
  showBackButton = true,
}: AdminPageHeaderProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center justify-between gap-4 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10"
    >
      <div className="flex items-center gap-3">
        {showBackButton && (
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 shrink-0"
            onClick={() => navigate('/admin')}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        )}
        <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0", iconClassName)}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold">{title}</h1>
            <Badge variant="secondary" className="text-xs border border-border hidden sm:inline-flex">
              {t('admin.restrictedAccess', 'Acesso Restrito')}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </motion.div>
  );
}
