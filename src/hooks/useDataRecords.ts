import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import type { Json } from '@/integrations/supabase/types';

export interface DataRecord {
  id: string;
  user_id: string;
  collection_id: string;
  data: Record<string, unknown>;
  status: string;
  compliance_status: string | null;
  score: number | null;
  tags: string[];
  external_id: string | null;
  external_source: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateRecordInput {
  collection_id: string;
  data: Record<string, unknown>;
  status?: string;
  compliance_status?: string;
  score?: number;
  tags?: string[];
  external_id?: string;
  external_source?: string;
}

export interface UpdateRecordInput {
  data?: Record<string, unknown>;
  status?: string;
  compliance_status?: string;
  score?: number;
  tags?: string[];
}

export function useDataRecords(collectionId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const recordsQuery = useQuery({
    queryKey: ['data-records', user?.id, collectionId],
    queryFn: async () => {
      if (!user?.id || !collectionId) return [];
      
      const { data, error } = await supabase
        .from('data_records')
        .select('*')
        .eq('collection_id', collectionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data.map(item => ({
        ...item,
        data: typeof item.data === 'object' && item.data !== null && !Array.isArray(item.data) 
          ? item.data as Record<string, unknown> 
          : {},
        tags: Array.isArray(item.tags) ? item.tags : [],
      })) as DataRecord[];
    },
    enabled: !!user?.id && !!collectionId,
  });

  const createRecord = useMutation({
    mutationFn: async (input: CreateRecordInput) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('data_records')
        .insert([{
          user_id: user.id,
          collection_id: input.collection_id,
          data: input.data as unknown as Json,
          status: input.status ?? 'active',
          compliance_status: input.compliance_status,
          score: input.score,
          tags: input.tags ?? [],
          external_id: input.external_id,
          external_source: input.external_source,
        }])
        .select()
        .single();

      if (error) throw error;
      return {
        ...data,
        data: typeof data.data === 'object' && data.data !== null && !Array.isArray(data.data) 
          ? data.data as Record<string, unknown> 
          : {},
        tags: Array.isArray(data.tags) ? data.tags : [],
      } as DataRecord;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-records'] });
      queryClient.invalidateQueries({ queryKey: ['data-collections'] });
      toast.success('Registro criado com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar registro: ${error.message}`);
    },
  });

  const createRecords = useMutation({
    mutationFn: async (inputs: CreateRecordInput[]) => {
      if (!user?.id) throw new Error('User not authenticated');

      const records = inputs.map(input => ({
        user_id: user.id,
        collection_id: input.collection_id,
        data: input.data as unknown as Json,
        status: input.status ?? 'active',
        compliance_status: input.compliance_status,
        score: input.score,
        tags: input.tags ?? [],
        external_id: input.external_id,
        external_source: input.external_source,
      }));

      const { data, error } = await supabase
        .from('data_records')
        .insert(records)
        .select();

      if (error) throw error;
      return data.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ['data-records'] });
      queryClient.invalidateQueries({ queryKey: ['data-collections'] });
      toast.success(`${count} registros importados com sucesso`);
    },
    onError: (error: Error) => {
      toast.error(`Erro ao importar registros: ${error.message}`);
    },
  });

  const updateRecord = useMutation({
    mutationFn: async ({ id, ...input }: UpdateRecordInput & { id: string }) => {
      const updateData: Record<string, unknown> = {};
      if (input.data !== undefined) updateData.data = input.data as unknown as Json;
      if (input.status !== undefined) updateData.status = input.status;
      if (input.compliance_status !== undefined) updateData.compliance_status = input.compliance_status;
      if (input.score !== undefined) updateData.score = input.score;
      if (input.tags !== undefined) updateData.tags = input.tags;

      const { data, error } = await supabase
        .from('data_records')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return {
        ...data,
        data: typeof data.data === 'object' && data.data !== null && !Array.isArray(data.data) 
          ? data.data as Record<string, unknown> 
          : {},
        tags: Array.isArray(data.tags) ? data.tags : [],
      } as DataRecord;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-records'] });
      toast.success('Registro atualizado com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar registro: ${error.message}`);
    },
  });

  const deleteRecord = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('data_records')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-records'] });
      queryClient.invalidateQueries({ queryKey: ['data-collections'] });
      toast.success('Registro excluído com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir registro: ${error.message}`);
    },
  });

  const deleteRecords = useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase
        .from('data_records')
        .delete()
        .in('id', ids);

      if (error) throw error;
      return ids.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ['data-records'] });
      queryClient.invalidateQueries({ queryKey: ['data-collections'] });
      toast.success(`${count} registros excluídos com sucesso`);
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir registros: ${error.message}`);
    },
  });

  return {
    records: recordsQuery.data ?? [],
    isLoading: recordsQuery.isLoading,
    error: recordsQuery.error,
    createRecord,
    createRecords,
    updateRecord,
    deleteRecord,
    deleteRecords,
  };
}
