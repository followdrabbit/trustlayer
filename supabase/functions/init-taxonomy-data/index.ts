import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// AI Security Subcategories
const AI_SUBCATEGORIES = [
  { subcat_id: 'GOVERN-01', domain_id: 'GOVERN', subcat_name: 'Políticas e Procedimentos de IA', criticality: 'Critical', weight: 1.5, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'GOVERN-02', domain_id: 'GOVERN', subcat_name: 'Estrutura de Governança e Accountability', criticality: 'High', weight: 1.3, ownership_type: 'Executive', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'GOVERN-03', domain_id: 'GOVERN', subcat_name: 'Conformidade Regulatória e Setorial', criticality: 'Critical', weight: 1.5, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'GOVERN-04', domain_id: 'GOVERN', subcat_name: 'Tolerância e Priorização de Riscos', criticality: 'High', weight: 1.3, ownership_type: 'Executive', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'GOVERN-05', domain_id: 'GOVERN', subcat_name: 'Decommissioning e Ciclo de Vida', criticality: 'Medium', weight: 1.0, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MAP-01', domain_id: 'MAP', subcat_name: 'Inventário e Classificação de Sistemas de IA', criticality: 'Critical', weight: 1.4, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MAP-02', domain_id: 'MAP', subcat_name: 'Avaliação de Riscos de IA', criticality: 'Critical', weight: 1.5, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MAP-03', domain_id: 'MAP', subcat_name: 'Avaliação de Impacto Algorítmico', criticality: 'High', weight: 1.3, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MAP-04', domain_id: 'MAP', subcat_name: 'Requisitos e Contexto de Sistema', criticality: 'High', weight: 1.2, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MAP-05', domain_id: 'MAP', subcat_name: 'Dimensões de Modelo e Limitações', criticality: 'High', weight: 1.2, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MAP-06', domain_id: 'MAP', subcat_name: 'Outputs e Contexto Pós-Deploy', criticality: 'Medium', weight: 1.1, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MAP-07', domain_id: 'MAP', subcat_name: 'Avaliação de Trustworthiness', criticality: 'High', weight: 1.3, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DATA-01', domain_id: 'DATA', subcat_name: 'Classificação e Inventário de Dados', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DATA-02', domain_id: 'DATA', subcat_name: 'Privacidade e Direitos de Titulares', criticality: 'Critical', weight: 1.5, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DATA-03', domain_id: 'DATA', subcat_name: 'Qualidade e Integridade de Dados', criticality: 'High', weight: 1.2, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DATA-04', domain_id: 'DATA', subcat_name: 'Ciclo de Vida e Descarte Seguro', criticality: 'Medium', weight: 1.0, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DEVELOP-01', domain_id: 'DEVELOP', subcat_name: 'Segurança do Pipeline de ML', criticality: 'Critical', weight: 1.5, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DEVELOP-02', domain_id: 'DEVELOP', subcat_name: 'Segurança de Código e Dependências', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DEVELOP-03', domain_id: 'DEVELOP', subcat_name: 'Versionamento e Reprodutibilidade', criticality: 'Medium', weight: 1.0, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MEASURE-01', domain_id: 'MEASURE', subcat_name: 'Robustez e Testes Adversariais', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MEASURE-02', domain_id: 'MEASURE', subcat_name: 'Fairness e Testes de Viés', criticality: 'High', weight: 1.3, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MEASURE-03', domain_id: 'MEASURE', subcat_name: 'Explicabilidade e Transparência', criticality: 'High', weight: 1.2, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MEASURE-04', domain_id: 'MEASURE', subcat_name: 'Métricas de Trustworthiness', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MEASURE-05', domain_id: 'MEASURE', subcat_name: 'Auditorias e Revisão Independente', criticality: 'High', weight: 1.3, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'MEASURE-06', domain_id: 'MEASURE', subcat_name: 'Monitoramento Contínuo e Feedback', criticality: 'High', weight: 1.2, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'PROTECT-01', domain_id: 'PROTECT', subcat_name: 'Segurança de Infraestrutura', criticality: 'Critical', weight: 1.4, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'PROTECT-02', domain_id: 'PROTECT', subcat_name: 'Controle de Acesso e Autenticação', criticality: 'Critical', weight: 1.5, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'PROTECT-03', domain_id: 'PROTECT', subcat_name: 'Segurança de APIs e Guardrails de LLM', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DETECT-01', domain_id: 'DETECT', subcat_name: 'Logging e Auditoria', criticality: 'High', weight: 1.2, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'DETECT-02', domain_id: 'DETECT', subcat_name: 'Detecção de Drift e Anomalias', criticality: 'Medium', weight: 1.1, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'RESPOND-01', domain_id: 'RESPOND', subcat_name: 'Resposta a Incidentes de IA', criticality: 'High', weight: 1.3, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'RESPOND-02', domain_id: 'RESPOND', subcat_name: 'Continuidade e Recuperação', criticality: 'Medium', weight: 1.0, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'SUPPLY-01', domain_id: 'SUPPLY', subcat_name: 'Due Diligence de Fornecedores de IA', criticality: 'High', weight: 1.2, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'SUPPLY-02', domain_id: 'SUPPLY', subcat_name: 'Modelos e Componentes Externos', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'PEOPLE-01', domain_id: 'PEOPLE', subcat_name: 'Capacitação e Conscientização', criticality: 'Medium', weight: 1.1, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'PEOPLE-02', domain_id: 'PEOPLE', subcat_name: 'Ética e Uso Responsável', criticality: 'Medium', weight: 1.0, ownership_type: 'Executive', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'PEOPLE-03', domain_id: 'PEOPLE', subcat_name: 'Supervisão e Controle Humano', criticality: 'Critical', weight: 1.4, ownership_type: 'Executive', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'LLM-01', domain_id: 'LLM', subcat_name: 'Prompt Injection e Manipulação', criticality: 'Critical', weight: 1.5, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'LLM-02', domain_id: 'LLM', subcat_name: 'Vazamento de Informações Sensíveis', criticality: 'Critical', weight: 1.5, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'LLM-03', domain_id: 'LLM', subcat_name: 'Supply Chain e Modelos de Terceiros', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'LLM-04', domain_id: 'LLM', subcat_name: 'Output Handling e Alucinações', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'LLM-05', domain_id: 'LLM', subcat_name: 'Agência e Autonomia', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'API-01', domain_id: 'API', subcat_name: 'Autorização de Objetos e Funções', criticality: 'Critical', weight: 1.5, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'API-02', domain_id: 'API', subcat_name: 'Autenticação e Gestão de Sessões', criticality: 'Critical', weight: 1.5, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'API-03', domain_id: 'API', subcat_name: 'Consumo de Recursos e Rate Limiting', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'API-04', domain_id: 'API', subcat_name: 'Inventário e Configuração de APIs', criticality: 'High', weight: 1.2, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'CCM-01', domain_id: 'CCM', subcat_name: 'Auditoria e Conformidade Cloud', criticality: 'High', weight: 1.3, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'CCM-02', domain_id: 'CCM', subcat_name: 'Identidade e Acesso Cloud', criticality: 'Critical', weight: 1.5, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'CCM-03', domain_id: 'CCM', subcat_name: 'Proteção de Dados Cloud', criticality: 'Critical', weight: 1.5, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'CCM-04', domain_id: 'CCM', subcat_name: 'Continuidade e Recuperação Cloud', criticality: 'High', weight: 1.3, ownership_type: 'GRC', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'CCM-05', domain_id: 'CCM', subcat_name: 'Logging e Monitoramento Cloud', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
  { subcat_id: 'CCM-06', domain_id: 'CCM', subcat_name: 'Vulnerabilidades e Mudanças Cloud', criticality: 'High', weight: 1.3, ownership_type: 'Engineering', security_domain_id: 'AI_SECURITY' },
];

// Sample AI Security Questions (first batch)
const AI_QUESTIONS = [
  { question_id: 'GOVERN-01-Q01', subcat_id: 'GOVERN-01', domain_id: 'GOVERN', question_text: 'Existe uma política formal documentada para uso e desenvolvimento de IA na organização?', frameworks: ['NIST AI RMF GOVERN 1.1', 'ISO/IEC 42001 5.1'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-01-Q02', subcat_id: 'GOVERN-01', domain_id: 'GOVERN', question_text: 'A política de IA inclui requisitos específicos de segurança da informação?', frameworks: ['ISO 27001 A.5.1', 'NIST AI RMF GOVERN 1.2'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-01-Q03', subcat_id: 'GOVERN-01', domain_id: 'GOVERN', question_text: 'Existem procedimentos operacionais documentados para projetos de IA (SOPs)?', frameworks: ['NIST AI RMF GOVERN 2.1', 'ISO/IEC 42001 7.5'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-01-Q04', subcat_id: 'GOVERN-01', domain_id: 'GOVERN', question_text: 'As políticas de IA são revisadas periodicamente (ao menos anualmente)?', frameworks: ['ISO 27001 5.3', 'NIST AI RMF GOVERN 1.5'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-02-Q01', subcat_id: 'GOVERN-02', domain_id: 'GOVERN', question_text: 'Existe um comitê ou função responsável pela governança de IA na organização?', frameworks: ['NIST AI RMF GOVERN 2.2', 'ISO/IEC 42001 5.3'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-02-Q02', subcat_id: 'GOVERN-02', domain_id: 'GOVERN', question_text: 'Os papéis e responsabilidades de segurança em projetos de IA estão claramente definidos?', frameworks: ['ISO 27001 5.3', 'NIST AI RMF GOVERN 2.3'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-02-Q03', subcat_id: 'GOVERN-02', domain_id: 'GOVERN', question_text: 'Existe processo de escalação definido para decisões críticas de IA?', frameworks: ['NIST AI RMF GOVERN 3.1', 'ISO 27001 A.16.1'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-03-Q01', subcat_id: 'GOVERN-03', domain_id: 'GOVERN', question_text: 'Foi realizado mapeamento das regulamentações aplicáveis a IA na organização?', frameworks: ['EU AI Act', 'LGPD', 'NIST AI RMF GOVERN 1.3'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-03-Q02', subcat_id: 'GOVERN-03', domain_id: 'GOVERN', question_text: 'Existe processo para monitorar mudanças regulatórias relevantes para IA?', frameworks: ['ISO 27001 4.2', 'NIST AI RMF GOVERN 1.4'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-04-Q01', subcat_id: 'GOVERN-04', domain_id: 'GOVERN', question_text: 'Existe definição formal de apetite e tolerância a riscos de IA aprovada pela alta gestão?', frameworks: ['NIST AI RMF GOVERN 1.3', 'ISO 31000', 'ISO/IEC 23894'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'GOVERN-05-Q01', subcat_id: 'GOVERN-05', domain_id: 'GOVERN', question_text: 'Existe processo formal para descomissionamento de sistemas de IA?', frameworks: ['NIST AI RMF GOVERN 1.7', 'ISO 27001 A.8.3'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'MAP-01-Q01', subcat_id: 'MAP-01', domain_id: 'MAP', question_text: 'Existe inventário completo de todos os sistemas de IA em uso ou desenvolvimento?', frameworks: ['NIST AI RMF MAP 1.1', 'ISO/IEC 42001 6.1'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'MAP-01-Q02', subcat_id: 'MAP-01', domain_id: 'MAP', question_text: 'Os sistemas de IA são classificados por nível de criticidade e impacto?', frameworks: ['NIST AI RMF MAP 1.2', 'ISO 27001 A.8.1'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'MAP-02-Q01', subcat_id: 'MAP-02', domain_id: 'MAP', question_text: 'Existe processo formal de avaliação de riscos específico para projetos de IA?', frameworks: ['NIST AI RMF MAP 1.1', 'ISO 31000', 'ISO/IEC 23894'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'MAP-03-Q01', subcat_id: 'MAP-03', domain_id: 'MAP', question_text: 'São realizadas Avaliações de Impacto Algorítmico (AIA) para sistemas de alto risco?', frameworks: ['EU AI Act Art. 9', 'NIST AI RMF MAP 1.5'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'DATA-01-Q01', subcat_id: 'DATA-01', domain_id: 'DATA', question_text: 'Existe inventário e classificação de dados utilizados em sistemas de IA?', frameworks: ['NIST AI RMF MAP 2.1', 'ISO 27001 A.8.2'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'DATA-02-Q01', subcat_id: 'DATA-02', domain_id: 'DATA', question_text: 'As bases legais para tratamento de dados pessoais em IA estão identificadas e documentadas?', frameworks: ['LGPD Art. 7', 'NIST Privacy Framework'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'DEVELOP-01-Q01', subcat_id: 'DEVELOP-01', domain_id: 'DEVELOP', question_text: 'O pipeline de ML está protegido contra acesso não autorizado e adulteração?', frameworks: ['NIST SSDF', 'SLSA'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'MEASURE-01-Q01', subcat_id: 'MEASURE-01', domain_id: 'MEASURE', question_text: 'São realizados testes de robustez adversarial nos modelos antes do deploy?', frameworks: ['NIST AI RMF MEASURE 2.5', 'MITRE ATLAS'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'PROTECT-01-Q01', subcat_id: 'PROTECT-01', domain_id: 'PROTECT', question_text: 'A infraestrutura de IA segue práticas de hardening e isolamento?', frameworks: ['NIST CSF PR', 'CIS Controls'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'DETECT-01-Q01', subcat_id: 'DETECT-01', domain_id: 'DETECT', question_text: 'Logs de inferência e operação de IA são coletados e retidos adequadamente?', frameworks: ['ISO 27001 A.12.4', 'NIST CSF DE.CM'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'RESPOND-01-Q01', subcat_id: 'RESPOND-01', domain_id: 'RESPOND', question_text: 'Existem playbooks de resposta a incidentes específicos para IA?', frameworks: ['NIST CSF RS', 'ISO 27001 A.16'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'SUPPLY-01-Q01', subcat_id: 'SUPPLY-01', domain_id: 'SUPPLY', question_text: 'Existe processo de due diligence de segurança para fornecedores de IA?', frameworks: ['NIST AI RMF GOVERN 6.1', 'ISO 27001 A.15'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'PEOPLE-01-Q01', subcat_id: 'PEOPLE-01', domain_id: 'PEOPLE', question_text: 'Existe programa de treinamento em segurança e uso responsável de IA?', frameworks: ['NIST AI RMF GOVERN 5.1', 'ISO 27001 A.7.2'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'LLM-01-Q01', subcat_id: 'LLM-01', domain_id: 'LLM', question_text: 'Existem controles contra prompt injection direto e indireto?', frameworks: ['OWASP LLM Top 10 LLM01'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'API-01-Q01', subcat_id: 'API-01', domain_id: 'API', question_text: 'As APIs de IA implementam autorização a nível de objeto (BOLA)?', frameworks: ['OWASP API Top 10 API1'], security_domain_id: 'AI_SECURITY' },
  { question_id: 'CCM-01-Q01', subcat_id: 'CCM-01', domain_id: 'CCM', question_text: 'Existe programa de auditoria de conformidade para ambientes cloud de IA?', frameworks: ['CSA CCM A&A', 'ISO 27001 9.2'], security_domain_id: 'AI_SECURITY' },
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Missing Supabase environment variables');
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const results: Record<string, { inserted: number; error?: string }> = {};

    // 1. Insert Subcategories
    const { data: existingSubcats } = await supabaseAdmin
      .from('subcategories')
      .select('subcat_id');
    
    if (!existingSubcats || existingSubcats.length === 0) {
      const { error: subcatsError } = await supabaseAdmin
        .from('subcategories')
        .insert(AI_SUBCATEGORIES);
      
      results.subcategories = subcatsError 
        ? { inserted: 0, error: subcatsError.message }
        : { inserted: AI_SUBCATEGORIES.length };
    } else {
      results.subcategories = { inserted: 0, error: 'Already exists' };
    }

    // 2. Insert Default Questions
    const { data: existingQuestions } = await supabaseAdmin
      .from('default_questions')
      .select('question_id');
    
    if (!existingQuestions || existingQuestions.length === 0) {
      const { error: questionsError } = await supabaseAdmin
        .from('default_questions')
        .insert(AI_QUESTIONS);
      
      results.default_questions = questionsError 
        ? { inserted: 0, error: questionsError.message }
        : { inserted: AI_QUESTIONS.length };
    } else {
      results.default_questions = { inserted: 0, error: 'Already exists' };
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Taxonomy data initialization completed',
        results
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in init-taxonomy-data:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
