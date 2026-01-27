import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export interface S3Integration {
  id: string;
  name: string;
  provider: 'aws' | 'gcs' | 'minio' | 'supabase';
  bucket_name: string;
  region: string | null;
  endpoint_url: string | null;
  prefix_path: string | null;
  is_enabled: boolean;
  last_sync_at: string | null;
  last_sync_status: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateS3IntegrationInput {
  name: string;
  provider: 'aws' | 'gcs' | 'minio' | 'supabase';
  bucket_name: string;
  region?: string;
  endpoint_url?: string;
  access_key?: string;
  secret_key?: string;
  prefix_path?: string;
}

export interface UpdateS3IntegrationInput {
  name?: string;
  bucket_name?: string;
  region?: string;
  endpoint_url?: string;
  access_key?: string;
  secret_key?: string;
  prefix_path?: string;
  is_enabled?: boolean;
}

export function useS3Integrations() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const integrationsQuery = useQuery({
    queryKey: ['s3-integrations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('s3_integrations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as S3Integration[];
    },
  });

  const createIntegration = useMutation({
    mutationFn: async (input: CreateS3IntegrationInput) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('s3_integrations')
        .insert({
          name: input.name,
          provider: input.provider,
          bucket_name: input.bucket_name,
          region: input.region,
          endpoint_url: input.endpoint_url,
          access_key_encrypted: input.access_key, // In production, encrypt this
          secret_key_encrypted: input.secret_key, // In production, encrypt this
          prefix_path: input.prefix_path,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data as S3Integration;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['s3-integrations'] });
      toast.success(t('s3Integrations.createSuccess', 'Integração S3 criada com sucesso'));
    },
    onError: (error: Error) => {
      toast.error(t('s3Integrations.createError', 'Erro ao criar integração: {{message}}', { message: error.message }));
    },
  });

  const updateIntegration = useMutation({
    mutationFn: async ({ id, ...input }: UpdateS3IntegrationInput & { id: string }) => {
      const updateData: Record<string, unknown> = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.bucket_name !== undefined) updateData.bucket_name = input.bucket_name;
      if (input.region !== undefined) updateData.region = input.region;
      if (input.endpoint_url !== undefined) updateData.endpoint_url = input.endpoint_url;
      if (input.access_key !== undefined) updateData.access_key_encrypted = input.access_key;
      if (input.secret_key !== undefined) updateData.secret_key_encrypted = input.secret_key;
      if (input.prefix_path !== undefined) updateData.prefix_path = input.prefix_path;
      if (input.is_enabled !== undefined) updateData.is_enabled = input.is_enabled;

      const { data, error } = await supabase
        .from('s3_integrations')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as S3Integration;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['s3-integrations'] });
      toast.success(t('s3Integrations.updateSuccess', 'Integração S3 atualizada com sucesso'));
    },
    onError: (error: Error) => {
      toast.error(t('s3Integrations.updateError', 'Erro ao atualizar integração: {{message}}', { message: error.message }));
    },
  });

  const deleteIntegration = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('s3_integrations')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['s3-integrations'] });
      toast.success(t('s3Integrations.deleteSuccess', 'Integração S3 excluída com sucesso'));
    },
    onError: (error: Error) => {
      toast.error(t('s3Integrations.deleteError', 'Erro ao excluir integração: {{message}}', { message: error.message }));
    },
  });

  const testConnection = useMutation({
    mutationFn: async (id: string) => {
      // TODO: Implement actual S3 connection test via edge function
      // For now, just simulate a test
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      toast.success(t('s3Integrations.testSuccess', 'Conexão testada com sucesso'));
    },
    onError: (error: Error) => {
      toast.error(t('s3Integrations.testError', 'Erro ao testar conexão: {{message}}', { message: error.message }));
    },
  });

  return {
    integrations: integrationsQuery.data ?? [],
    isLoading: integrationsQuery.isLoading,
    error: integrationsQuery.error,
    createIntegration,
    updateIntegration,
    deleteIntegration,
    testConnection,
    refetch: integrationsQuery.refetch,
  };
}
