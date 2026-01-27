import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export interface CollectionApiKey {
  id: string;
  collection_id: string;
  name: string;
  key_prefix: string;
  permissions: {
    write: boolean;
    read: boolean;
  };
  is_active: boolean;
  last_used_at: string | null;
  expires_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateApiKeyInput {
  collection_id: string;
  name: string;
  permissions?: {
    write?: boolean;
    read?: boolean;
  };
  expires_at?: string;
}

// Generate a secure random API key
function generateApiKey(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return 'sk_' + Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
}

// Hash API key using SHA-256
async function hashApiKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function useCollectionApiKeys(collectionId?: string) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const keysQuery = useQuery({
    queryKey: ['collection-api-keys', collectionId],
    queryFn: async () => {
      if (!collectionId) return [];
      
      const { data, error } = await supabase
        .from('collection_api_keys')
        .select('*')
        .eq('collection_id', collectionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data.map(item => ({
        ...item,
        permissions: typeof item.permissions === 'object' && item.permissions !== null
          ? item.permissions as { write: boolean; read: boolean }
          : { write: true, read: false },
      })) as CollectionApiKey[];
    },
    enabled: !!collectionId,
  });

  const createApiKey = useMutation({
    mutationFn: async (input: CreateApiKeyInput): Promise<{ key: CollectionApiKey; rawKey: string }> => {
      if (!user?.id) throw new Error('User not authenticated');

      const rawKey = generateApiKey();
      const keyHash = await hashApiKey(rawKey);
      const keyPrefix = rawKey.substring(0, 10);

      const { data, error } = await supabase
        .from('collection_api_keys')
        .insert({
          collection_id: input.collection_id,
          name: input.name,
          key_prefix: keyPrefix,
          key_hash: keyHash,
          permissions: {
            write: input.permissions?.write ?? true,
            read: input.permissions?.read ?? false,
          },
          expires_at: input.expires_at,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      return {
        key: {
          ...data,
          permissions: data.permissions as { write: boolean; read: boolean },
        } as CollectionApiKey,
        rawKey,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collection-api-keys'] });
      toast.success(t('apiKeys.createSuccess', 'API Key criada com sucesso'));
    },
    onError: (error: Error) => {
      toast.error(t('apiKeys.createError', 'Erro ao criar API Key: {{message}}', { message: error.message }));
    },
  });

  const toggleApiKey = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from('collection_api_keys')
        .update({ is_active })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collection-api-keys'] });
      toast.success(t('apiKeys.updateSuccess', 'API Key atualizada com sucesso'));
    },
    onError: (error: Error) => {
      toast.error(t('apiKeys.updateError', 'Erro ao atualizar API Key: {{message}}', { message: error.message }));
    },
  });

  const deleteApiKey = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('collection_api_keys')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collection-api-keys'] });
      toast.success(t('apiKeys.deleteSuccess', 'API Key excluída com sucesso'));
    },
    onError: (error: Error) => {
      toast.error(t('apiKeys.deleteError', 'Erro ao excluir API Key: {{message}}', { message: error.message }));
    },
  });

  return {
    keys: keysQuery.data ?? [],
    isLoading: keysQuery.isLoading,
    error: keysQuery.error,
    createApiKey,
    toggleApiKey,
    deleteApiKey,
    refetch: keysQuery.refetch,
  };
}
