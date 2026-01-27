import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export interface ImportLog {
  id: string;
  collection_id: string;
  import_type: 'manual' | 'api' | 's3_manual' | 's3_scheduled' | 's3_event';
  status: 'pending' | 'processing' | 'completed' | 'completed_with_errors' | 'failed';
  file_name: string | null;
  record_count: number;
  error_count: number;
  errors: { row?: number; errors?: string[]; message?: string }[];
  started_at: string;
  completed_at: string | null;
  triggered_by: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export function useImportLogs(collectionId?: string) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const logsQuery = useQuery({
    queryKey: ['import-logs', collectionId],
    queryFn: async () => {
      if (!collectionId) return [];
      
      const { data, error } = await supabase
        .from('import_logs')
        .select('*')
        .eq('collection_id', collectionId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data.map(item => ({
        ...item,
        errors: Array.isArray(item.errors) ? item.errors : [],
        metadata: typeof item.metadata === 'object' && item.metadata !== null ? item.metadata : {},
      })) as ImportLog[];
    },
    enabled: !!collectionId,
  });

  const deleteLog = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('import_logs')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['import-logs'] });
      toast.success(t('importLogs.deleteSuccess', 'Log excluído com sucesso'));
    },
    onError: (error: Error) => {
      toast.error(t('importLogs.deleteError', 'Erro ao excluir log: {{message}}', { message: error.message }));
    },
  });

  return {
    logs: logsQuery.data ?? [],
    isLoading: logsQuery.isLoading,
    error: logsQuery.error,
    deleteLog,
    refetch: logsQuery.refetch,
  };
}
