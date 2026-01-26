import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { ptBR, es, enUS } from 'date-fns/locale';
import {
  History,
  User,
  UserPlus,
  UserCog,
  Shield,
  ShieldCheck,
  ShieldX,
  Building,
  Power,
  PowerOff,
  Upload,
  Clock,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import i18n from '@/i18n';

interface TimelineEvent {
  id: string;
  action_type: string;
  details: Record<string, unknown>;
  performed_by: string;
  performed_at: string;
  performer_name?: string;
}

interface UserActionTimelineProps {
  userId: string;
  userName?: string;
  maxHeight?: string;
}

const getDateLocale = () => {
  const lang = i18n.language;
  if (lang.startsWith('pt')) return ptBR;
  if (lang.startsWith('es')) return es;
  return enUS;
};

const getActionIcon = (actionType: string) => {
  switch (actionType) {
    case 'create_user':
      return <UserPlus className="h-4 w-4" />;
    case 'update_user':
      return <UserCog className="h-4 w-4" />;
    case 'role_change':
      return <Shield className="h-4 w-4" />;
    case 'activate':
      return <Power className="h-4 w-4" />;
    case 'deactivate':
      return <PowerOff className="h-4 w-4" />;
    case 'import_users':
      return <Upload className="h-4 w-4" />;
    case 'profile_update':
      return <User className="h-4 w-4" />;
    case 'access_profile_change':
      return <ShieldCheck className="h-4 w-4" />;
    default:
      return <History className="h-4 w-4" />;
  }
};

const getActionColor = (actionType: string): string => {
  switch (actionType) {
    case 'create_user':
      return 'bg-success/10 text-success border-success/20';
    case 'deactivate':
      return 'bg-destructive/10 text-destructive border-destructive/20';
    case 'activate':
      return 'bg-success/10 text-success border-success/20';
    case 'role_change':
      return 'bg-warning/10 text-warning-foreground border-warning/20';
    case 'update_user':
      return 'bg-primary/10 text-primary border-primary/20';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
};

export function UserActionTimeline({ 
  userId, 
  userName,
  maxHeight = '400px' 
}: UserActionTimelineProps) {
  const { t } = useTranslation();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchTimeline = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch all bulk action logs that affected this user
        const { data, error: fetchError } = await supabase
          .from('bulk_action_logs')
          .select('*')
          .contains('affected_users', [userId])
          .order('performed_at', { ascending: false })
          .limit(50);

        if (fetchError) throw fetchError;

        // Fetch performer names
        const performerIds = [...new Set((data || []).map(e => e.performed_by))];
        
        let performerMap: Record<string, string> = {};
        if (performerIds.length > 0) {
          const { data: profiles } = await supabase
            .from('profiles')
            .select('user_id, display_name, email')
            .in('user_id', performerIds);
          
          performerMap = (profiles || []).reduce((acc, p) => {
            acc[p.user_id] = p.display_name || p.email || 'Unknown';
            return acc;
          }, {} as Record<string, string>);
        }

        // Map to timeline events
        const timelineEvents: TimelineEvent[] = (data || []).map(log => ({
          id: log.id,
          action_type: log.action_type,
          details: log.details as Record<string, unknown>,
          performed_by: log.performed_by,
          performed_at: log.performed_at,
          performer_name: performerMap[log.performed_by] || t('admin.userManagement.timeline.unknownUser'),
        }));

        setEvents(timelineEvents);
      } catch (err) {
        console.error('Error fetching user timeline:', err);
        setError(t('admin.userManagement.timeline.errorLoading'));
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchTimeline();
    }
  }, [userId, t]);

  const toggleEventExpanded = (eventId: string) => {
    setExpandedEvents(prev => {
      const next = new Set(prev);
      if (next.has(eventId)) {
        next.delete(eventId);
      } else {
        next.add(eventId);
      }
      return next;
    });
  };

  const formatActionType = (actionType: string): string => {
    const key = `admin.userManagement.timeline.actions.${actionType}`;
    const translated = t(key);
    return translated !== key ? translated : actionType.replace(/_/g, ' ');
  };

  const formatChangeDetails = (details: Record<string, unknown>): React.ReactNode[] => {
    const changes: React.ReactNode[] = [];
    
    if (details.changes && typeof details.changes === 'object') {
      const changesObj = details.changes as Record<string, { from: unknown; to: unknown }>;
      
      Object.entries(changesObj).forEach(([field, change]) => {
        if (change && typeof change === 'object' && 'from' in change && 'to' in change) {
          const fieldLabel = t(`admin.userManagement.timeline.fields.${field}`, { defaultValue: field });
          changes.push(
            <div key={field} className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">{fieldLabel}:</span>
              <Badge variant="outline" className="text-destructive/80 bg-destructive/5">
                {String(change.from || '-')}
              </Badge>
              <span className="text-muted-foreground">→</span>
              <Badge variant="outline" className="text-success bg-success/5">
                {String(change.to || '-')}
              </Badge>
            </div>
          );
        }
      });
    }

    // Handle specific action details
    if (details.email) {
      changes.push(
        <div key="email" className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">{t('admin.userManagement.timeline.fields.email')}:</span>
          <span className="font-medium">{String(details.email)}</span>
        </div>
      );
    }

    if (details.role) {
      changes.push(
        <div key="role" className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">{t('admin.userManagement.timeline.fields.role')}:</span>
          <Badge variant="secondary">{String(details.role)}</Badge>
        </div>
      );
    }

    if (details.display_name) {
      changes.push(
        <div key="display_name" className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">{t('admin.userManagement.timeline.fields.display_name')}:</span>
          <span className="font-medium">{String(details.display_name)}</span>
        </div>
      );
    }

    if (details.organization) {
      changes.push(
        <div key="organization" className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">{t('admin.userManagement.timeline.fields.organization')}:</span>
          <span className="font-medium">{String(details.organization)}</span>
        </div>
      );
    }

    return changes;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <History className="h-4 w-4" />
            {t('admin.userManagement.timeline.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <History className="h-4 w-4" />
            {t('admin.userManagement.timeline.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm">{error}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <History className="h-4 w-4" />
          {t('admin.userManagement.timeline.title')}
          {userName && (
            <Badge variant="outline" className="ml-2 font-normal">
              {userName}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">{t('admin.userManagement.timeline.noEvents')}</p>
          </div>
        ) : (
          <ScrollArea style={{ maxHeight }}>
            <div className="relative pl-6">
              {/* Timeline line */}
              <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border" />

              <AnimatePresence mode="popLayout">
                {events.map((event, index) => {
                  const isExpanded = expandedEvents.has(event.id);
                  const changeDetails = formatChangeDetails(event.details);
                  const hasDetails = changeDetails.length > 0;

                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative pb-4 last:pb-0"
                    >
                      {/* Timeline dot */}
                      <div
                        className={`absolute -left-6 w-6 h-6 rounded-full flex items-center justify-center border-2 ${getActionColor(event.action_type)}`}
                      >
                        {getActionIcon(event.action_type)}
                      </div>

                      {/* Event content */}
                      <div className="ml-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">
                              {formatActionType(event.action_type)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t('admin.userManagement.timeline.performedBy', {
                                name: event.performer_name,
                              })}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(event.performed_at), 'PPp', {
                                locale: getDateLocale(),
                              })}
                            </p>
                          </div>
                        </div>

                        {/* Expandable details */}
                        {hasDetails && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 px-2 text-xs mt-1"
                              onClick={() => toggleEventExpanded(event.id)}
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="h-3 w-3 mr-1" />
                                  {t('admin.userManagement.timeline.hideDetails')}
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="h-3 w-3 mr-1" />
                                  {t('admin.userManagement.timeline.showDetails')}
                                </>
                              )}
                            </Button>

                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="mt-2 p-2 rounded-lg bg-muted/50 space-y-1">
                                    {changeDetails}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
