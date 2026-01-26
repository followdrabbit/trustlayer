import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Security Domains
const SECURITY_DOMAINS = [
  {
    domain_id: 'AI_SECURITY',
    domain_name: 'AI Security',
    short_name: 'AI Sec',
    description: 'Segurança de IA: riscos de modelo, dados, runtime, governança e abuso',
    icon: 'brain',
    display_order: 1,
    is_enabled: true,
    color: 'purple'
  },
  {
    domain_id: 'CLOUD_SECURITY',
    domain_name: 'Cloud Security',
    short_name: 'Cloud Sec',
    description: 'Segurança em nuvem: responsabilidade compartilhada, identidade, proteção de dados, postura',
    icon: 'cloud',
    display_order: 2,
    is_enabled: true,
    color: 'blue'
  },
  {
    domain_id: 'DEVSECOPS',
    domain_name: 'DevSecOps Security',
    short_name: 'DevSecOps',
    description: 'Segurança de desenvolvimento: AppSec, InfraSec, CI/CD e Pipeline Security',
    icon: 'code',
    display_order: 3,
    is_enabled: true,
    color: 'green'
  }
];

// Frameworks
const FRAMEWORKS = [
  {
    framework_id: 'NIST_AI_RMF',
    framework_name: 'NIST AI Risk Management Framework',
    short_name: 'NIST AI RMF',
    description: 'Framework primário para gestão de riscos de IA, organizando controles em quatro funções: Govern, Map, Measure, Manage.',
    target_audience: ['Executive', 'GRC'],
    assessment_scope: 'Governança, mapeamento de riscos, medição e gestão de sistemas de IA',
    default_enabled: true,
    version: '1.0',
    category: 'core',
    security_domain_id: 'AI_SECURITY',
    reference_links: ['https://www.nist.gov/itl/ai-risk-management-framework']
  },
  {
    framework_id: 'ISO_27001_27002',
    framework_name: 'ISO/IEC 27001 / 27002',
    short_name: 'ISO 27001/27002',
    description: 'Padrão internacional para gestão de segurança da informação, fornecendo baseline de controles de segurança.',
    target_audience: ['GRC', 'Engineering'],
    assessment_scope: 'Controles de segurança da informação, políticas, gestão de ativos e acessos',
    default_enabled: true,
    version: '2022',
    category: 'core',
    security_domain_id: 'AI_SECURITY',
    reference_links: ['https://www.iso.org/standard/27001']
  },
  {
    framework_id: 'ISO_23894',
    framework_name: 'ISO/IEC 23894',
    short_name: 'ISO 23894',
    description: 'Orientação para gestão de riscos em sistemas de IA, complementando frameworks de segurança tradicionais.',
    target_audience: ['GRC', 'Executive'],
    assessment_scope: 'Riscos específicos de IA, viés, explicabilidade e impacto em direitos',
    default_enabled: true,
    version: '2023',
    category: 'high-value',
    security_domain_id: 'AI_SECURITY',
    reference_links: ['https://www.iso.org/standard/77304.html']
  },
  {
    framework_id: 'LGPD',
    framework_name: 'LGPD (Lei Geral de Proteção de Dados)',
    short_name: 'LGPD',
    description: 'Legislação brasileira de proteção de dados pessoais, incluindo requisitos para decisões automatizadas.',
    target_audience: ['GRC', 'Executive'],
    assessment_scope: 'Privacidade, consentimento, direitos dos titulares e impacto de decisões automatizadas',
    default_enabled: true,
    version: 'Lei 13.709/2018',
    category: 'core',
    security_domain_id: 'AI_SECURITY',
    reference_links: ['https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm']
  },
  {
    framework_id: 'CSA_AI',
    framework_name: 'CSA AI Security / AI Governance Guidance',
    short_name: 'CSA AI Security',
    description: 'Orientações práticas de segurança para IA em ambientes cloud, cobrindo plataformas e infraestrutura.',
    target_audience: ['Engineering', 'GRC'],
    assessment_scope: 'Segurança de plataformas de IA, cloud, APIs e infraestrutura',
    default_enabled: true,
    version: '2024',
    category: 'high-value',
    security_domain_id: 'AI_SECURITY',
    reference_links: ['https://cloudsecurityalliance.org/research/ai/']
  },
  {
    framework_id: 'OWASP_LLM',
    framework_name: 'OWASP Top 10 for LLM Applications',
    short_name: 'OWASP LLM Top 10',
    description: 'Principais riscos de segurança em aplicações que utilizam Large Language Models.',
    target_audience: ['Engineering'],
    assessment_scope: 'Prompt injection, data leakage, insecure plugins, model theft e outros riscos de LLM',
    default_enabled: true,
    version: '1.1',
    category: 'tech-focused',
    security_domain_id: 'AI_SECURITY',
    reference_links: ['https://owasp.org/www-project-top-10-for-large-language-model-applications/']
  },
  {
    framework_id: 'CSA_CCM',
    framework_name: 'CSA Cloud Controls Matrix',
    short_name: 'CSA CCM',
    description: 'Framework de controles de segurança para cloud computing, com 17 domínios cobrindo governança, IAM, proteção de dados e infraestrutura.',
    target_audience: ['GRC', 'Engineering'],
    assessment_scope: 'Controles de segurança cloud: identidade, criptografia, logging, BCM, compliance e infraestrutura',
    default_enabled: true,
    version: '4.0',
    category: 'core',
    security_domain_id: 'CLOUD_SECURITY',
    reference_links: ['https://cloudsecurityalliance.org/research/cloud-controls-matrix/']
  },
  {
    framework_id: 'CIS_BENCHMARKS',
    framework_name: 'CIS Benchmarks',
    short_name: 'CIS Benchmarks',
    description: 'Benchmarks de configuração segura para sistemas operacionais, containers, cloud providers e aplicações.',
    target_audience: ['Engineering'],
    assessment_scope: 'Hardening de infraestrutura, configuração segura de sistemas e serviços cloud',
    default_enabled: true,
    version: '2024',
    category: 'tech-focused',
    security_domain_id: 'CLOUD_SECURITY',
    reference_links: ['https://www.cisecurity.org/cis-benchmarks']
  },
  {
    framework_id: 'NIST_SSDF',
    framework_name: 'NIST Secure Software Development Framework',
    short_name: 'NIST SSDF',
    description: 'Práticas de desenvolvimento seguro para ciclo de vida de software, aplicável a pipelines de ML/AI.',
    target_audience: ['Engineering'],
    assessment_scope: 'Segurança do ciclo de desenvolvimento, código, dependências e deploy',
    default_enabled: true,
    version: '1.1',
    category: 'core',
    security_domain_id: 'DEVSECOPS',
    reference_links: ['https://csrc.nist.gov/Projects/ssdf']
  },
  {
    framework_id: 'OWASP_API',
    framework_name: 'OWASP API Security Top 10',
    short_name: 'OWASP API Top 10',
    description: 'Principais vulnerabilidades de segurança em APIs, essencial para sistemas de IA expostos via API.',
    target_audience: ['Engineering'],
    assessment_scope: 'Autenticação, autorização, rate limiting, injeção e exposição de dados via API',
    default_enabled: true,
    version: '2023',
    category: 'tech-focused',
    security_domain_id: 'DEVSECOPS',
    reference_links: ['https://owasp.org/API-Security/']
  },
  {
    framework_id: 'OWASP_ASVS',
    framework_name: 'OWASP Application Security Verification Standard',
    short_name: 'OWASP ASVS',
    description: 'Padrão de verificação de segurança de aplicações com requisitos detalhados por nível de maturidade.',
    target_audience: ['Engineering', 'GRC'],
    assessment_scope: 'Autenticação, sessões, validação de entrada, criptografia, tratamento de erros e logging',
    default_enabled: true,
    version: '4.0.3',
    category: 'high-value',
    security_domain_id: 'DEVSECOPS',
    reference_links: ['https://owasp.org/www-project-application-security-verification-standard/']
  },
  {
    framework_id: 'SLSA',
    framework_name: 'Supply-chain Levels for Software Artifacts',
    short_name: 'SLSA',
    description: 'Framework para integridade da cadeia de suprimentos de software, com níveis progressivos de segurança.',
    target_audience: ['Engineering'],
    assessment_scope: 'Build integrity, provenance, dependency management e artifact signing',
    default_enabled: true,
    version: '1.0',
    category: 'tech-focused',
    security_domain_id: 'DEVSECOPS',
    reference_links: ['https://slsa.dev/']
  }
];

// Domains (L1 categories)
const DOMAINS = [
  { domain_id: 'GOVERN', domain_name: 'Governança e Gestão de Riscos', display_order: 1, nist_ai_rmf_function: 'GOVERN', strategic_question: 'A organização possui estrutura de governança adequada para IA?', description: 'Políticas, papéis, responsabilidades e estrutura de accountability para iniciativas de IA', banking_relevance: 'Crítico para atender expectativas do BACEN sobre governança de tecnologia e gestão de riscos operacionais', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'MAP', domain_name: 'Mapeamento e Contexto de Riscos', display_order: 2, nist_ai_rmf_function: 'MAP', strategic_question: 'Os riscos de IA são identificados e contextualizados adequadamente?', description: 'Identificação de riscos, classificação de sistemas, contexto operacional e impacto', banking_relevance: 'Alinhado com requisitos de gestão de riscos operacionais e de modelo (Res. CMN 4.557)', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'DATA', domain_name: 'Dados e Privacidade', display_order: 3, nist_ai_rmf_function: 'MAP', strategic_question: 'Os dados são geridos de forma segura e em conformidade?', description: 'Gestão de dados de treinamento e inferência, privacidade, qualidade e ciclo de vida', banking_relevance: 'Essencial para conformidade com LGPD, sigilo bancário e requisitos de qualidade de dados do BACEN', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'DEVELOP', domain_name: 'Desenvolvimento Seguro e MLOps', display_order: 4, nist_ai_rmf_function: 'GOVERN', strategic_question: 'O ciclo de desenvolvimento de IA segue práticas de segurança?', description: 'Pipeline de ML, segurança de código, dependências, versionamento e reprodutibilidade', banking_relevance: 'Suporta requisitos de segregação de ambientes e controles de mudança do BACEN', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'MEASURE', domain_name: 'Avaliação e Validação de Modelos', display_order: 5, nist_ai_rmf_function: 'MEASURE', strategic_question: 'Os modelos são avaliados quanto a riscos, robustez e fairness?', description: 'Testes adversariais, fairness, explicabilidade, validação contínua e model risk management', banking_relevance: 'Alinhado com práticas de Model Risk Management (MRM) esperadas pelo BACEN e órgãos internacionais', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'PROTECT', domain_name: 'Proteção e Controles de Runtime', display_order: 6, nist_ai_rmf_function: 'MANAGE', strategic_question: 'Os sistemas de IA estão protegidos em produção?', description: 'Infraestrutura, controles de acesso, guardrails, proteção de APIs e defesa contra abusos', banking_relevance: 'Atende requisitos de segurança cibernética e proteção de infraestrutura crítica', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'DETECT', domain_name: 'Monitoramento e Detecção', display_order: 7, nist_ai_rmf_function: 'MEASURE', strategic_question: 'Anomalias e incidentes são detectados tempestivamente?', description: 'Observabilidade, drift detection, logging, SIEM e alertas de segurança', banking_relevance: 'Suporta capacidade de detecção exigida pela Res. CMN 4.893 (segurança cibernética)', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'RESPOND', domain_name: 'Resposta a Incidentes e Resiliência', display_order: 8, nist_ai_rmf_function: 'MANAGE', strategic_question: 'A organização responde efetivamente a incidentes de IA?', description: 'Resposta a incidentes, continuidade, recuperação, notificação e lições aprendidas', banking_relevance: 'Alinhado com requisitos de resposta a incidentes e continuidade de negócios do BACEN', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'SUPPLY', domain_name: 'Terceiros e Cadeia de Suprimentos', display_order: 9, nist_ai_rmf_function: 'GOVERN', strategic_question: 'Os riscos de fornecedores e modelos externos são geridos?', description: 'Due diligence de fornecedores, modelos pré-treinados, APIs externas e gestão contratual', banking_relevance: 'Crítico para conformidade com requisitos de terceirização e gestão de fornecedores do BACEN', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'PEOPLE', domain_name: 'Pessoas e Supervisão Humana', display_order: 10, nist_ai_rmf_function: 'GOVERN', strategic_question: 'As pessoas estão preparadas para operar IA de forma segura e responsável?', description: 'Treinamento, conscientização, ética, supervisão humana, override e competências', banking_relevance: 'Suporta requisitos de capacitação e cultura de riscos esperados pelo BACEN', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'LLM', domain_name: 'Segurança de LLMs e IA Generativa', display_order: 11, nist_ai_rmf_function: 'MANAGE', strategic_question: 'Os sistemas de LLM e IA generativa possuem controles adequados contra as principais ameaças?', description: 'Proteção contra prompt injection, vazamento de dados, alucinações, supply chain e abusos específicos de LLMs', banking_relevance: 'Crítico para uso seguro de IA generativa em atendimento ao cliente, análise de documentos e automação', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'API', domain_name: 'Segurança de APIs de IA', display_order: 12, nist_ai_rmf_function: 'MANAGE', strategic_question: 'As APIs de IA estão protegidas contra as principais vulnerabilidades?', description: 'Controles de autorização, autenticação, rate limiting, validação de entrada e proteção contra abusos de API', banking_relevance: 'Essencial para proteção de APIs de modelos expostas a clientes e parceiros', security_domain_id: 'AI_SECURITY' },
  { domain_id: 'CCM', domain_name: 'Controles Cloud (CSA CCM)', display_order: 13, nist_ai_rmf_function: 'MANAGE', strategic_question: 'A infraestrutura cloud de IA possui controles de segurança adequados?', description: 'Controles de segurança cloud conforme CSA CCM: IAM, criptografia, logging, BCM, compliance e gestão de vulnerabilidades', banking_relevance: 'Crítico para conformidade com requisitos de cloud computing do BACEN e segurança de ambientes de IA em nuvem', security_domain_id: 'AI_SECURITY' }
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

    // 1. Insert Security Domains
    const { data: existingDomains } = await supabaseAdmin
      .from('security_domains')
      .select('domain_id');
    
    if (!existingDomains || existingDomains.length === 0) {
      const { error: domainsError } = await supabaseAdmin
        .from('security_domains')
        .insert(SECURITY_DOMAINS);
      
      results.security_domains = domainsError 
        ? { inserted: 0, error: domainsError.message }
        : { inserted: SECURITY_DOMAINS.length };
    } else {
      results.security_domains = { inserted: 0, error: 'Already exists' };
    }

    // 2. Insert Default Frameworks
    const { data: existingFrameworks } = await supabaseAdmin
      .from('default_frameworks')
      .select('framework_id');
    
    if (!existingFrameworks || existingFrameworks.length === 0) {
      const { error: frameworksError } = await supabaseAdmin
        .from('default_frameworks')
        .insert(FRAMEWORKS);
      
      results.default_frameworks = frameworksError 
        ? { inserted: 0, error: frameworksError.message }
        : { inserted: FRAMEWORKS.length };
    } else {
      results.default_frameworks = { inserted: 0, error: 'Already exists' };
    }

    // 3. Insert Domains (L1 categories)
    const { data: existingL1Domains } = await supabaseAdmin
      .from('domains')
      .select('domain_id');
    
    if (!existingL1Domains || existingL1Domains.length === 0) {
      const { error: l1DomainsError } = await supabaseAdmin
        .from('domains')
        .insert(DOMAINS);
      
      results.domains = l1DomainsError 
        ? { inserted: 0, error: l1DomainsError.message }
        : { inserted: DOMAINS.length };
    } else {
      results.domains = { inserted: 0, error: 'Already exists' };
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Reference data initialization completed',
        results
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in init-reference-data:', error);
    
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
