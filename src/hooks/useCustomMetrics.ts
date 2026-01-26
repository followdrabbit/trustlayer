import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export type MetricAggregation = 
  | 'count' 
  | 'sum' 
  | 'average' 
  | 'min' 
  | 'max' 
  | 'percentage' 
  | 'ratio' 
  | 'custom_formula';

export interface MetricFormula {
  field?: string;
  filter?: Record<string, unknown>;
  numerator_field?: string;
  denominator_field?: string;
  expression?: string;
}

export interface CustomMetric {
  id: string;
  user_id: string;
  domain_id: string | null;
  collection_id: string | null;
  name: string;
  description: string | null;
  metric_key: string;
  aggregation: MetricAggregation;
  formula: MetricFormula | null;
  target_value: number | null;
  warning_threshold: number | null;
  critical_threshold: number | null;
  unit: string | null;
  display_format: string;
  is_inverted: boolean;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateMetricInput {
  domain_id?: string;
  collection_id?: string;
  name: string;
  description?: string;
  metric_key: string;
  aggregation?: MetricAggregation;
  formula?: MetricFormula;
  target_value?: number;
  warning_threshold?: number;
  critical_threshold?: number;
  unit?: string;
  display_format?: string;
  is_inverted?: boolean;
}

export interface UpdateMetricInput {
  name?: string;
  description?: string;
  aggregation?: MetricAggregation;
  formula?: MetricFormula;
  target_value?: number;
  warning_threshold?: number;
  critical_threshold?: number;
  unit?: string;
  display_format?: string;
  is_inverted?: boolean;
  is_enabled?: boolean;
}

export function useCustomMetrics(domainId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const metricsQuery = useQuery({
    queryKey: ['custom-metrics', user?.id, domainId],
    queryFn: async () => {
      if (!user?.id) return [];
      
      let query = supabase
        .from('custom_metrics')
        .select('*')
        .order('created_at', { ascending: false });

      if (domainId) {
        query = query.eq('domain_id', domainId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data.map(item => ({
        ...item,
        formula: typeof item.formula === 'object' ? item.formula : null,
      })) as CustomMetric[];
    },
    enabled: !!user?.id,
  });

  const createMetric = useMutation({
    mutationFn: async (input: CreateMetricInput) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('custom_metrics')
        .insert([{
          user_id: user.id,
          domain_id: input.domain_id,
          collection_id: input.collection_id,
          name: input.name,
          description: input.description,
          metric_key: input.metric_key,
          aggregation: input.aggregation,
          formula: input.formula ? JSON.parse(JSON.stringify(input.formula)) : null,
          target_value: input.target_value,
          warning_threshold: input.warning_threshold,
          critical_threshold: input.critical_threshold,
          unit: input.unit,
          display_format: input.display_format,
          is_inverted: input.is_inverted,
        }])
        .select()
        .single();

      if (error) throw error;
      return {
        ...data,
        formula: typeof data.formula === 'object' ? data.formula as MetricFormula : null,
      } as CustomMetric;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-metrics'] });
      toast.success('Métrica criada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar métrica: ${error.message}`);
    },
  });

  const updateMetric = useMutation({
    mutationFn: async ({ id, ...input }: UpdateMetricInput & { id: string }) => {
      const updateData: Record<string, unknown> = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.aggregation !== undefined) updateData.aggregation = input.aggregation;
      if (input.formula !== undefined) updateData.formula = input.formula as unknown as Record<string, unknown>;
      if (input.target_value !== undefined) updateData.target_value = input.target_value;
      if (input.warning_threshold !== undefined) updateData.warning_threshold = input.warning_threshold;
      if (input.critical_threshold !== undefined) updateData.critical_threshold = input.critical_threshold;
      if (input.unit !== undefined) updateData.unit = input.unit;
      if (input.display_format !== undefined) updateData.display_format = input.display_format;
      if (input.is_inverted !== undefined) updateData.is_inverted = input.is_inverted;
      if (input.is_enabled !== undefined) updateData.is_enabled = input.is_enabled;

      const { data, error } = await supabase
        .from('custom_metrics')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return {
        ...data,
        formula: typeof data.formula === 'object' ? data.formula as MetricFormula : null,
      } as CustomMetric;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-metrics'] });
      toast.success('Métrica atualizada com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar métrica: ${error.message}`);
    },
  });

  const deleteMetric = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('custom_metrics')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-metrics'] });
      toast.success('Métrica excluída com sucesso');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir métrica: ${error.message}`);
    },
  });

  return {
    metrics: metricsQuery.data ?? [],
    isLoading: metricsQuery.isLoading,
    error: metricsQuery.error,
    createMetric,
    updateMetric,
    deleteMetric,
  };
}
