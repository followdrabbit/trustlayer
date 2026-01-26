import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import type { Json } from '@/integrations/supabase/types';

export interface FieldDefinition {
  name: string;
  type: 'text' | 'number' | 'boolean' | 'date' | 'select' | 'url';
  label: string;
  required: boolean;
  options?: string[]; // For select type
  default_value?: string | number | boolean;
}

export interface DataCollection {
  id: string;
  user_id: string;
  domain_id: string | null;
  name: string;
  description: string | null;
  collection_type: string;
  schema: FieldDefinition[];
  settings: Record<string, unknown>;
  record_count: number;
  last_sync_at: string | null;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateCollectionInput {
  domain_id?: string;
  name: string;
  description?: string;
  collection_type?: string;
  schema?: FieldDefinition[];
  settings?: Record<string, unknown>;
}

export interface UpdateCollectionInput {
  name?: string;
  description?: string;
  collection_type?: string;
  schema?: FieldDefinition[];
  settings?: Record<string, unknown>;
  is_enabled?: boolean;
}

export function useDataCollections(domainId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const collectionsQuery = useQuery({
    queryKey: ['data-collections', user?.id, domainId],
    queryFn: async () => {
      if (!user?.id) return [];
      
      let query = supabase
        .from('data_collections')
        .select('*')
        .order('created_at', { ascending: false });

      if (domainId) {
        query = query.eq('domain_id', domainId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data.map(item => ({
        ...item,
        schema: Array.isArray(item.schema) ? item.schema as unknown as FieldDefinition[] : [],
        settings: typeof item.settings === 'object' && item.settings !== null && !Array.isArray(item.settings) 
          ? item.settings as Record<string, unknown> 
          : {},
      })) as DataCollection[];
    },
    enabled: !!user?.id,
  });

  const createCollection = useMutation({
    mutationFn: async (input: CreateCollectionInput) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('data_collections')
        .insert([{
          user_id: user.id,
          domain_id: input.domain_id,
          name: input.name,
          description: input.description,
          collection_type: input.collection_type,
          schema: JSON.parse(JSON.stringify(input.schema ?? [])),
          settings: JSON.parse(JSON.stringify(input.settings ?? {})),
        }])
        .select()
        .single();

      if (error) throw error;
      return {
        ...data,
        schema: Array.isArray(data.schema) ? data.schema as unknown as FieldDefinition[] : [],
        settings: typeof data.settings === 'object' && data.settings !== null && !Array.isArray(data.settings) 
          ? data.settings as Record<string, unknown> 
          : {},
      } as DataCollection;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-collections'] });
      toast.success('Coleção criada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar coleção: ${error.message}`);
    },
  });

  const updateCollection = useMutation({
    mutationFn: async ({ id, ...input }: UpdateCollectionInput & { id: string }) => {
      const updateData: Record<string, unknown> = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.collection_type !== undefined) updateData.collection_type = input.collection_type;
      if (input.schema !== undefined) updateData.schema = input.schema as unknown as Record<string, unknown>;
      if (input.settings !== undefined) updateData.settings = input.settings as unknown as Record<string, unknown>;
      if (input.is_enabled !== undefined) updateData.is_enabled = input.is_enabled;

      const { data, error } = await supabase
        .from('data_collections')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return {
        ...data,
        schema: Array.isArray(data.schema) ? data.schema as unknown as FieldDefinition[] : [],
        settings: typeof data.settings === 'object' && data.settings !== null && !Array.isArray(data.settings) 
          ? data.settings as Record<string, unknown> 
          : {},
      } as DataCollection;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-collections'] });
      toast.success('Coleção atualizada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar coleção: ${error.message}`);
    },
  });

  const deleteCollection = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('data_collections')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-collections'] });
      toast.success('Coleção excluída com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir coleção: ${error.message}`);
    },
  });

  return {
    collections: collectionsQuery.data ?? [],
    isLoading: collectionsQuery.isLoading,
    error: collectionsQuery.error,
    createCollection,
    updateCollection,
    deleteCollection,
  };
}
