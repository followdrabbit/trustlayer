import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface CustomDomain {
  id: string;
  user_id: string;
  domain_key: string;
  name: string;
  short_name: string;
  description: string | null;
  icon: string;
  color: string;
  category: string;
  is_enabled: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateCustomDomainInput {
  domain_key: string;
  name: string;
  short_name: string;
  description?: string;
  icon?: string;
  color?: string;
  category?: string;
}

export interface UpdateCustomDomainInput {
  name?: string;
  short_name?: string;
  description?: string;
  icon?: string;
  color?: string;
  category?: string;
  is_enabled?: boolean;
  display_order?: number;
}

export function useCustomDomains() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const domainsQuery = useQuery({
    queryKey: ['custom-domains', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('custom_user_domains')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      return data as CustomDomain[];
    },
    enabled: !!user?.id,
  });

  const createDomain = useMutation({
    mutationFn: async (input: CreateCustomDomainInput) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('custom_user_domains')
        .insert({
          user_id: user.id,
          ...input,
        })
        .select()
        .single();

      if (error) throw error;
      return data as CustomDomain;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-domains'] });
      toast.success('Domínio criado com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar domínio: ${error.message}`);
    },
  });

  const updateDomain = useMutation({
    mutationFn: async ({ id, ...input }: UpdateCustomDomainInput & { id: string }) => {
      const { data, error } = await supabase
        .from('custom_user_domains')
        .update(input)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as CustomDomain;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-domains'] });
      toast.success('Domínio atualizado com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar domínio: ${error.message}`);
    },
  });

  const deleteDomain = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('custom_user_domains')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-domains'] });
      toast.success('Domínio excluído com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir domínio: ${error.message}`);
    },
  });

  return {
    domains: domainsQuery.data ?? [],
    isLoading: domainsQuery.isLoading,
    error: domainsQuery.error,
    createDomain,
    updateDomain,
    deleteDomain,
  };
}
