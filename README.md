# 🛡️ TrustLayer - Security Governance Platform

Uma plataforma completa de governança de segurança multi-domínio para **AI Security**, **Cloud Security** e **DevSecOps**, baseada em frameworks reconhecidos internacionalmente como NIST AI RMF, ISO 27001/27002, LGPD, CSA CCM, OWASP e outros.

<div align="center">

<!-- Build & Quality -->
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen?logo=github&logoColor=white)](https://shield-assess-insight.lovable.app)
[![Tests](https://img.shields.io/badge/tests-passing-brightgreen?logo=vitest&logoColor=white)](https://shield-assess-insight.lovable.app)
[![Coverage](https://img.shields.io/badge/coverage-85%25-green?logo=codecov&logoColor=white)](https://shield-assess-insight.lovable.app)
[![Code Quality](https://img.shields.io/badge/code%20quality-A-brightgreen?logo=codacy&logoColor=white)](https://shield-assess-insight.lovable.app)

<!-- Version & Tech -->
[![Version](https://img.shields.io/badge/version-1.4.0-blue?logo=semanticrelease&logoColor=white)](https://shield-assess-insight.lovable.app)
[![React](https://img.shields.io/badge/React-18.3.1-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646cff?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<!-- Backend & Infra -->
[![Supabase](https://img.shields.io/badge/Supabase-Cloud-3ecf8e?logo=supabase&logoColor=white)](https://supabase.com/)
[![Edge Functions](https://img.shields.io/badge/Edge%20Functions-9-3ecf8e?logo=deno&logoColor=white)](https://supabase.com/docs/guides/functions)
[![RBAC](https://img.shields.io/badge/RBAC-Role%20Based-orange?logo=shield&logoColor=white)](https://shield-assess-insight.lovable.app)

<!-- License & Community -->
[![License](https://img.shields.io/badge/license-MIT-blue?logo=opensourceinitiative&logoColor=white)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?logo=github&logoColor=white)](https://shield-assess-insight.lovable.app)
[![i18n](https://img.shields.io/badge/i18n-3%20languages-blueviolet?logo=googletranslate&logoColor=white)](https://shield-assess-insight.lovable.app)

<!-- Frameworks Supported -->
[![NIST](https://img.shields.io/badge/NIST-AI%20RMF%20%7C%20SSDF-orange)](https://www.nist.gov/)
[![ISO](https://img.shields.io/badge/ISO-27001%20%7C%2027002%20%7C%2023894-blue)](https://www.iso.org/)
[![CSA](https://img.shields.io/badge/CSA-CCM%20v4-yellow)](https://cloudsecurityalliance.org/)
[![OWASP](https://img.shields.io/badge/OWASP-Top%2010-red)](https://owasp.org/)

</div>

## 📸 Screenshots

<div align="center">

### 🔐 Login - Autenticação Segura
<img src="docs/screenshots/login.png" alt="Login" width="800" />

*Tela de login com credenciais demo pré-preenchidas para teste rápido*

---

### 🏠 Home - Visão Geral da Plataforma
<img src="docs/screenshots/home.png" alt="Home" width="800" />

*Página inicial com navegação lateral, seletor de domínio (AI Security, Cloud, DevSecOps) e KPIs consolidados*

---

### 📋 Assessment - Seleção de Frameworks
<img src="docs/screenshots/assessment.png" alt="Assessment" width="800" />

*Questionário estruturado com seleção de frameworks por domínio e categorização por criticidade*

---

### 📊 Dashboard Executivo
<img src="docs/screenshots/dashboard-executive.png" alt="Dashboard Executivo" width="800" />

*Visão estratégica com KPIs de maturidade, gaps críticos, cobertura e indicadores por domínio*

---

### ⚙️ Configurações - Preferências do Usuário
<img src="docs/screenshots/settings.png" alt="Configurações" width="800" />

*Painel de preferências pessoais: aparência, voz, notificações e assessment*

---

### 🛡️ Administração - Painel Admin
<img src="docs/screenshots/admin.png" alt="Administração" width="800" />

*Painel administrativo com gestão de usuários, dashboards, SIEM, conteúdo e configurações do sistema*

</div>

---

## 📋 Sobre o Projeto

Esta ferramenta permite que organizações avaliem sua postura de segurança em múltiplos domínios, identificando gaps críticos, gerando roadmaps de remediação e acompanhando a evolução da maturidade ao longo do tempo.

### ✨ Principais Funcionalidades

#### 🎯 Avaliação Multi-Domínio
- **AI Security**: Avaliação baseada em NIST AI RMF, ISO 23894
- **Cloud Security**: Avaliação baseada em CSA CCM, ISO 27017
- **DevSecOps**: Avaliação baseada em NIST SSDF, OWASP

#### 📊 Dashboards Especializados
- **Executivo**: Visão estratégica para CISO e liderança com KPIs consolidados
- **GRC**: Governança, Riscos e Compliance com foco em cobertura de frameworks
- **Especialista**: Detalhes técnicos para arquitetos e engenheiros de segurança
- **Dinâmico**: Dashboards customizáveis com componentes drag-and-drop

#### 🎨 Sistema de Temas Dinâmico
- **8+ Temas Predefinidos**: Corporate Blue, Emerald Finance, Sunset Orange, e mais
- **Customização Visual**: Editor de 25+ variáveis CSS (HSL) para light/dark modes
- **Clonagem de Temas**: Clone qualquer tema para criar variantes corporativas
- **Tokens Semânticos**: Cores adaptáveis ao tema (`primary`, `secondary`, `accent`)
- **Cores de Status**: Tokens para estados (`success`, `warning`, `destructive`)

#### 📈 Análise de Tendências
- **Histórico de Maturidade**: Snapshots automáticos diários para acompanhamento temporal
- **Comparação de Períodos**: Visualização side-by-side de diferentes intervalos de tempo
- **Anotações em Gráficos**: Marcação de eventos e milestones importantes
- **Indicadores por Domínio**: Métricas específicas (NIST Functions, CSA Domains, SDLC Phases)

#### 🤖 Assistente de IA
- **Chat Interativo**: Análise contextual do assessment com suporte a múltiplos provedores
- **Provedores de IA Configuráveis**: OpenAI, Claude, Gemini, Ollama, Hugging Face
- **Padrão IA**: Utiliza **Lovable AI Gateway** por padrão (sem necessidade de API key)
  - Modelos suportados: GPT-5, GPT-5-mini, Gemini 2.5 Pro/Flash, entre outros
  - Fallback automático para provedores configurados pelo usuário

#### 🎙️ Sistema de Voz Inteligente

**Text-to-Speech (TTS):**
- **Padrão**: Web Speech API nativa do navegador (sem custo, funciona offline)
- Configurações personalizáveis: idioma, velocidade, tom, volume e voz preferida
- Auto-speak opcional para respostas do assistente

**Speech-to-Text (STT):**
- **Padrão**: Web Speech API (reconhecimento em tempo real, gratuito)
- **Alternativas configuráveis**:
  - OpenAI Whisper (alta precisão, requer API key)
  - Endpoint customizado (para modelos próprios)
- Suporte a transcrição de arquivos de áudio

**Perfil de Voz (Speaker Verification):**
- **Cadastro biométrico**: Grave frases para treinar o sistema a reconhecer sua voz
- **Níveis de enrollment**: Padrão (6 frases, ~2min) ou Avançado (12 frases, ~5min)
- **Verificação automática**: Filtra comandos de vozes não cadastradas
- **Processamento em Web Worker**: Extração de features em background sem bloquear UI
- **Visualização em tempo real**: Barras de áudio que respondem ao volume do microfone
- **Barra de progresso**: Indicador visual durante processamento de áudio
- **Indicador visual**: Mostra status de verificação em tempo real no chat
- **Sensibilidade ajustável**: Slider para calibrar rigor da verificação

**Features de Áudio Extraídas:**
- MFCC (13 coeficientes) - Timbre vocal
- Pitch Mean/Std - Tom de voz
- RMS Energy - Intensidade
- Zero Crossing Rate - Características espectrais
- Speaking Rate - Ritmo da fala

**Comandos de Voz:**
- Navegação entre páginas por comando de voz
- Consulta de dados e métricas
- Troca de domínios de segurança
- Exportação de relatórios

#### 🔗 Integrações
- **SIEM Integration**: Encaminhamento de eventos em JSON, CEF, LEEF, Syslog
- **Monitoramento de Saúde**: Métricas de latência, taxa de sucesso e status de conexão
- **Audit Logging**: Logs detalhados com IP, user-agent e geolocalização
- **S3/MinIO/GCS**: Importação automatizada de dados via object storage

#### 📋 Gestão de Conteúdo
- **Frameworks Customizáveis**: Adicionar, editar ou desabilitar frameworks
- **Questões Personalizadas**: Criar questões específicas da organização
- **Versionamento**: Histórico de alterações com diff e rollback
- **Import/Export**: Importação em massa via Excel e exportação de configurações

#### 📊 Gestão de Dados (Admin)
- **Data Collections**: Coleções genéricas com schema dinâmico e validação
- **Domínios Customizados**: Criação de domínios de segurança personalizados (admin-only)
- **Métricas Customizadas**: Definição de KPIs com fórmulas, thresholds e aggregações
- **Importação via API**: Edge function `data-import` com autenticação por API Key
- **Baseline Controls**: Controles de segurança vinculados a coleções e domínios
- **Explicabilidade**: Drill-down dos dados de origem para cada resultado

#### 🔐 Controle de Acesso (RBAC)
- **Roles Separadas**: Tabela `user_roles` com enum (`admin`, `moderator`, `user`)
- **Security Definer**: Função `has_role()` para RLS sem recursão
- **Admin Guard**: Proteção de rotas administrativas via hook `useUserRole`
- **Segregação de Funcionalidades**: Configurações admin-only vs. usuário comum

#### 🛠️ Painel Administrativo
- **Gestão de Usuários**: CRUD completo com bulk actions e importação via CSV
- **Gestão de Dados**: Collections, domínios, métricas e integrações S3
- **Dashboards Customizáveis**: Builder visual com drag-and-drop e templates
- **Configurações de Sistema**: Feature toggles, branding e manutenção
- **Analytics de Uso**: Métricas de engajamento e atividade por usuário
- **Perfis de Acesso**: Controle granular de permissões por perfil

#### 🌐 Internacionalização Completa
- **100% Parametrizado**: Todas as strings via i18n (2.888+ chaves sincronizadas)
- **3 Idiomas Suportados**: Português (BR), English (US), Español (ES)
- **Testes Automatizados**: Verificação de consistência entre locales
- **Cobertura Total**: Toasts, tooltips, placeholders, aria-labels, erros

#### 📄 Exportação de Relatórios
- **HTML Standalone**: Relatórios fiéis ao estado atual do dashboard
- **Gráficos SVG**: Visualizações vetoriais de alta qualidade
- **Roadmap Estratégico**: Priorização em horizontes de 30/60/90 dias
- **Export PDF**: Timeline de usuários e analytics

## 🛠️ Stack Tecnológica

| Tecnologia | Uso |
|------------|-----|
| [React 18](https://react.dev/) | Framework UI |
| [TypeScript](https://www.typescriptlang.org/) | Tipagem estática |
| [Vite](https://vitejs.dev/) | Build tool e dev server |
| [Tailwind CSS](https://tailwindcss.com/) | Estilização com tokens semânticos |
| [shadcn/ui](https://ui.shadcn.com/) | Componentes UI |
| [Zustand](https://zustand-demo.pmnd.rs/) | Gerenciamento de estado |
| [Recharts](https://recharts.org/) | Visualização de dados |
| [Supabase](https://supabase.com/) | Backend (banco de dados, auth, edge functions) |
| [TanStack Query](https://tanstack.com/query) | Gerenciamento de dados assíncronos |
| [React Router](https://reactrouter.com/) | Roteamento |
| [i18next](https://www.i18next.com/) | Internacionalização |
| [ExcelJS](https://github.com/exceljs/exceljs) | Importação/Exportação Excel |
| [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) | TTS/STT nativo do navegador |
| [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) | Análise de áudio em tempo real |
| [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) | Processamento em background |
| [Framer Motion](https://www.framer.com/motion/) | Animações |
| [@dnd-kit](https://dndkit.com/) | Drag-and-drop para dashboards |

## 🎨 Sistema de Design

### Tokens Semânticos

O projeto utiliza um sistema de design totalmente parametrizado:

| Token | Uso |
|-------|-----|
| `--primary` | Cor principal do tema |
| `--secondary` | Cor secundária adaptável |
| `--accent` | Destaques e ênfases |
| `--muted` | Fundos sutis e textos secundários |
| `--success` | Estados de sucesso |
| `--warning` | Alertas e avisos |
| `--destructive` | Erros e ações destrutivas |

### Cores por Domínio

| Domínio | Token Utilizado | Descrição |
|---------|-----------------|-----------|
| AI Security | `accent` | Adapta-se ao tema ativo |
| Cloud Security | `primary` | Cor principal do tema |
| DevSecOps | `secondary` | Cor secundária do tema |

> **Nota**: Todas as cores de domínio são theme-aware e se adaptam automaticamente ao tema escolhido pelo usuário.

## 🔊 Configuração Padrão de IA e Voz

### Inteligência Artificial

| Configuração | Padrão | Alternativas |
|--------------|--------|--------------|
| **Gateway** | Lovable AI Gateway | Provedores customizados |
| **Modelo LLM** | GPT-5 / Gemini 2.5 Pro | GPT-5-mini, Gemini Flash, Claude, Ollama |
| **API Key** | Não necessária (gateway) | Obrigatória para provedores externos |
| **Contexto** | Assessment atual + histórico | Personalizável por provedor |

### Síntese de Voz (TTS)

| Configuração | Padrão | Faixa |
|--------------|--------|-------|
| **Provedor** | Web Speech API | Nativo do navegador |
| **Idioma** | pt-BR | pt-BR, en-US, es-ES |
| **Velocidade** | 1.0x | 0.5x - 2.0x |
| **Tom (Pitch)** | 1.0 | 0.5 - 2.0 |
| **Volume** | 1.0 | 0.0 - 1.0 |
| **Auto-Speak** | Desativado | Ativável por toggle |

### Reconhecimento de Voz (STT)

| Configuração | Padrão | Alternativas |
|--------------|--------|--------------|
| **Provedor** | Web Speech API | OpenAI Whisper, Custom Endpoint |
| **Modo** | Tempo real | Transcrição de arquivo (Whisper) |
| **Idioma** | pt-BR | Configurável no perfil |
| **API Key** | Não necessária | Obrigatória para Whisper |

### Perfil de Voz (Verificação de Locutor)

| Configuração | Padrão | Descrição |
|--------------|--------|-----------|
| **Status** | Desativado | Ativado após enrollment |
| **Nível** | Padrão (6 frases) | Avançado (12 frases) disponível |
| **Sensibilidade** | 65% | Ajustável de 40% a 90% |
| **Processamento** | Web Worker | Background thread, não bloqueia UI |
| **Visualização** | Tempo real | 12 barras de frequência animadas |
| **Features** | MFCC, Pitch, Spectral, Energy | Análise multi-dimensional |

## 📦 Pré-requisitos

- **Node.js** 18.x ou superior
- **npm** 9.x ou superior (ou yarn/pnpm)

## 🚀 Instalação e Execução Local

### 1. Clone o repositório

```bash
git clone https://github.com/trustlayer/trustlayer.git
cd trustlayer
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Execute o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`

> **Nota**: O projeto utiliza Lovable Cloud para backend, que é configurado automaticamente.

## 📜 Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera build de produção |
| `npm run preview` | Visualiza o build de produção localmente |
| `npm run lint` | Executa o linter (ESLint) |
| `npm run test` | Executa os testes |

## 📁 Estrutura do Projeto

```
src/
├── components/           # Componentes React reutilizáveis
│   ├── ui/              # Componentes shadcn/ui
│   ├── dashboard/       # Componentes de dashboard
│   ├── settings/        # Componentes de configuração
│   ├── admin/           # Componentes administrativos
│   ├── ai-assistant/    # Componentes do assistente IA
│   ├── auth/            # Componentes de autenticação
│   ├── onboarding/      # Fluxo de onboarding
│   └── tour/            # Product tour
├── contexts/            # React Contexts (Tour, Voice, Theme)
├── data/                # Dados estáticos (frameworks, questões, taxonomia)
├── hooks/               # Custom React hooks
├── i18n/                # Arquivos de internacionalização
│   └── locales/         # Traduções (pt-BR, en-US, es-ES) - 2.888+ chaves
├── integrations/        # Integrações externas (Supabase)
├── lib/                 # Utilitários e lógica de negócio
│   ├── database.ts      # Operações de banco de dados
│   ├── scoring.ts       # Cálculos de maturidade e métricas
│   ├── frameworks.ts    # Gerenciamento de frameworks
│   ├── securityDomains.ts # Gerenciamento de domínios
│   ├── themes.ts        # Sistema de temas dinâmico
│   ├── colorTokens.ts   # Tokens de cores semânticas
│   ├── siemIntegration.ts # Integração SIEM
│   ├── auditLog.ts      # Sistema de auditoria
│   └── stores.ts        # Stores Zustand
├── pages/               # Páginas da aplicação
│   ├── Home.tsx         # Página inicial com onboarding
│   ├── Assessment.tsx   # Questionário de avaliação
│   ├── Dashboard*.tsx   # Dashboards (Executive, GRC, Specialist, Dynamic)
│   ├── Profile.tsx      # Perfil do usuário
│   ├── Settings.tsx     # Configurações
│   ├── Admin.tsx        # Painel administrativo
│   ├── Signup.tsx       # Cadastro de usuários
│   └── admin/           # Sub-páginas admin
└── test/                # Testes (i18n, componentes, integração)

supabase/
├── functions/           # Edge Functions
│   ├── ai-assistant/    # Assistente de IA
│   ├── audit-log/       # Registro de auditoria
│   ├── siem-forward/    # Encaminhamento SIEM
│   ├── admin-create-user/  # Criação de usuários (admin)
│   ├── admin-update-user/  # Atualização de usuários
│   ├── admin-reset-password/ # Reset de senha
│   ├── init-demo-data/  # Dados de demonstração
│   ├── init-reference-data/ # Dados de referência
│   └── init-taxonomy-data/  # Dados de taxonomia
└── config.toml          # Configuração Supabase
```

## 🗄️ Banco de Dados

### Principais Tabelas

| Tabela | Descrição |
|--------|-----------|
| `user_roles` | Roles de usuário (admin, moderator, user) via enum |
| `security_domains` | Domínios de segurança (AI, Cloud, DevSecOps) |
| `domains` | Categorias L1 da taxonomia |
| `subcategories` | Subcategorias L2 da taxonomia |
| `default_questions` | Questões padrão do sistema |
| `custom_questions` | Questões personalizadas do usuário |
| `answers` | Respostas do assessment |
| `default_frameworks` | Frameworks padrão |
| `custom_frameworks` | Frameworks personalizados |
| `assessment_meta` | Metadados (frameworks habilitados/selecionados) |
| `maturity_snapshots` | Histórico de maturidade |
| `chart_annotations` | Anotações em gráficos |
| `ai_providers` | Configurações de provedores IA |
| `siem_integrations` | Integrações SIEM |
| `siem_metrics` | Métricas de saúde SIEM |
| `change_logs` | Logs de auditoria |
| `question_versions` | Versionamento de questões |
| `profiles` | Perfis de usuário |
| `voice_profiles` | Perfis de voz para verificação de locutor |
| `voice_enrollment_samples` | Amostras de áudio do enrollment |
| `custom_dashboards` | Dashboards customizados |
| `dashboard_components` | Componentes de dashboards |
| `user_dashboard_templates` | Templates salvos pelo usuário |
| `access_profiles` | Perfis de acesso |
| `user_access_profiles` | Associação usuário-perfil |
| `system_settings` | Configurações globais do sistema |
| `custom_user_domains` | Domínios customizados do usuário (admin) |
| `custom_metrics` | Métricas customizadas com fórmulas |
| `metric_snapshots` | Histórico de valores de métricas |
| `data_collections` | Coleções de dados genéricas |
| `data_records` | Registros das coleções |
| `collection_api_keys` | API keys para importação de dados |
| `import_logs` | Logs de importação de dados |
| `baseline_controls` | Controles de segurança baseline |
| `control_assessments` | Avaliações de controles |
| `bulk_action_logs` | Logs de ações em massa |
| `dashboard_access_profiles` | Permissões de acesso por dashboard |

## 🎯 Fluxo de Uso

1. **Login/Cadastro**: Acesse com suas credenciais ou crie uma conta
2. **Selecione o Domínio**: Escolha entre AI Security, Cloud Security ou DevSecOps
3. **Personalize o Tema**: Configure cores e aparência via Administração > Sistema
4. **Configure Frameworks**: Habilite os frameworks relevantes para sua organização
5. **Avaliação**: Responda às questões (Sim/Parcial/Não/NA) com evidências
6. **Dashboards**: Analise métricas, gaps e roadmap por perfil (Executivo/GRC/Especialista)
7. **Compare Períodos**: Visualize evolução comparando diferentes intervalos de tempo
8. **Exporte**: Gere relatórios HTML para compartilhamento

## 🔒 Segurança

- **Row Level Security (RLS)**: Habilitado em todas as tabelas com políticas granulares
- **RBAC**: Controle de acesso baseado em roles (`user_roles` table + `has_role()` security definer)
- **Autenticação**: Email/senha com confirmação de email
- **Rate Limiting**: Proteção contra brute-force no login
- **Validação de Senha**: Requisitos de complexidade (8+ chars, maiúsculas, números, símbolos)
- **Auditoria**: Logs detalhados de todas as ações com IP e user-agent
- **Isolamento Multi-Tenant**: Dados segregados por usuário e domínio
- **Admin Guard**: Rotas administrativas protegidas por verificação server-side de roles
- **API Key Auth**: Importação de dados via API keys com hash seguro

## 🧪 Testes

```bash
# Executar todos os testes
npm run test

# Testes incluem:
# - Validação de chaves i18n (100% sincronização entre locales)
# - Consistência de placeholders
# - Snapshots de traduções
# - Componentes UI
# - Integração de branding
```

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

Consulte [CONTRIBUTING.md](docs/CONTRIBUTING.md) para guidelines detalhados.

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 📞 Suporte

- **Demo ao vivo**: https://shield-assess-insight.lovable.app
- **Credenciais demo**: demo@aiassess.app / Demo@2025!
- Abra uma issue para reportar bugs
- Discussões e sugestões são bem-vindas

## 📚 Documentação Adicional

- [API Reference](docs/API.md) - Documentação das Edge Functions
- [Architecture](docs/ARCHITECTURE.md) - Diagramas de arquitetura do sistema
- [Contributing](docs/CONTRIBUTING.md) - Guia de contribuição
- [Changelog](docs/CHANGELOG.md) - Histórico de mudanças
- [LLM Reference](llm.txt) - Referência para assistentes de IA

---

Desenvolvido com ❤️ para a comunidade de segurança
