# 📋 Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [1.4.0] - 2026-03-22

### Adicionado

#### 🔐 Controle de Acesso Baseado em Roles (RBAC)
- **Tabela `user_roles`**: Roles separadas com enum `app_role` (admin, moderator, user)
- **Função `has_role()`**: Security definer para RLS sem recursão
- **Hook `useUserRole`**: Verificação de roles client-side com `hasRole()` e `hasAnyRole()`
- **Admin Guard**: Proteção de rotas e componentes admin-only

#### 📊 Gestão de Dados Avançada (Admin)
- **Domínios Customizados**: Criação de domínios de segurança personalizados (admin-only)
- **Métricas Customizadas**: KPIs com fórmulas, aggregações, thresholds e snapshots
- **Baseline Controls**: Controles de segurança vinculados a coleções e domínios
- **Control Assessments**: Avaliação de controles com evidências
- **Importação via API**: Edge function `data-import` com autenticação por API Key
- **API Keys por Coleção**: Gestão de API keys com hash, expiração e permissões
- **Integrações S3/MinIO/GCS**: Importação automatizada via object storage
- **Import Logs**: Rastreamento completo de importações com status e erros

#### 🛡️ Segregação Admin vs Usuário
- **Configurações admin-only**: Domínios, frameworks e questões movidos para painel admin
- **Tela de Settings simplificada**: Apenas configurações do usuário (aparência, voz, notificações)
- **RLS granular**: Políticas diferenciadas para admin (CRUD) e usuário (leitura)

### Alterado
- Bumped version para 1.4.0
- Edge Functions incrementadas para 9 (adição de `data-import`)
- Tabelas de banco expandidas de 23 para 35+

---

## [1.3.0] - 2025-01-27

### Adicionado

#### 🎨 Sistema de Temas Dinâmico
- **8+ Temas Predefinidos**: Corporate Blue, Emerald Finance, Sunset Orange, Rose Garden, etc.
- **Customização Completa**: 25+ variáveis CSS (HSL) para light/dark modes
- **Clonagem de Temas**: Clone qualquer tema para criar variantes corporativas
- **Editor Visual**: Interface para customização de todas as cores do tema
- **Tokens Semânticos**: Sistema completo com `primary`, `secondary`, `accent`, `muted`
- **Cores de Status**: Tokens semânticos `success`, `warning`, `destructive` aplicados globalmente

#### 🌐 Internacionalização Completa (i18n)
- **2.888+ Chaves Sincronizadas**: Cobertura 100% em PT-BR, EN-US e ES-ES
- **Testes Automatizados**: Verificação de consistência via `i18n-keys.test.ts`
- **Cobertura Total**: Toasts, tooltips, placeholders, aria-labels, mensagens de erro
- **Namespace `errors`**: Consolidação de todas as mensagens de erro
- **Namespace `responses`**: Labels localizados para respostas (Sim, Não, Parcial, Pendente)

#### 🔧 Cores de Domínio Theme-Aware
- **AI Security**: Usa token `accent` (adapta ao tema)
- **Cloud Security**: Usa token `primary` (adapta ao tema)
- **DevSecOps**: Usa token `secondary` (adapta ao tema)
- **Consistência Visual**: Todas as cores de domínio seguem o tema ativo

#### 🛠️ Painel Administrativo Expandido
- **Gestão de Usuários**: CRUD completo, bulk actions, importação CSV
- **Dashboard Builder**: Editor visual com drag-and-drop e templates
- **Configurações de Sistema**: Feature toggles, branding, modo manutenção
- **Analytics de Uso**: Métricas de engajamento por usuário
- **Perfis de Acesso**: Controle granular de permissões

#### 📊 Dashboard Builder
- **Canvas Editor**: Edição visual com grid e snap-to-grid
- **Paleta de Componentes**: Organizada por categoria (KPIs, Charts, Controls)
- **Templates**: Galeria de templates predefinidos e salvos pelo usuário
- **Live Preview**: Visualização em tempo real durante edição
- **Favoritos e Recentes**: Acesso rápido a componentes frequentemente usados

#### 🎨 Sistema de Branding Customizável
- **Personalização Global**: Nome e logo da aplicação configuráveis
- **Upload de Logo**: Suporte a PNG, JPG, GIF, SVG, WebP (máx. 2MB)
- **Preview ao Vivo**: Visualização instantânea antes de salvar
- **Componente AppBranding**: Reutilizável em toda a aplicação

#### ✅ Testes e Qualidade
- 45+ testes para AdminSystemPanel
- Verificação de chaves i18n
- Testes de snapshot para traduções
- Testes de integração de branding

### Modificado

- **securityDomains.ts**: Cores de domínio agora usam tokens theme-aware
- **themes.ts**: Adicionados tokens semânticos de status (success, warning, destructive)
- **colorTokens.ts**: Novos tokens `CHART_HSL_COLORS` e `RESPONSE_CHART_COLORS`
- **Sidebar**: Navegação dinâmica via `useSidebarDashboards` com Supabase Realtime
- **Páginas de Dashboard**: Estados "disabled" totalmente localizados
- **Login.tsx**: Banner de demo account localizado
- **Profile.tsx**: Toasts e mensagens de erro localizados

### Corrigido

- Cores de tema não aplicadas no domínio DevSecOps (sidebar "Contexto")
- Colisão de namespace i18n `admin.system` (string vs objeto)
- Tokens semânticos não injetados em temas customizados

---

## [1.2.0] - 2025-01-17

### Adicionado

#### 🎨 Sistema de Design
- Novo sistema de skeleton loading animado com efeitos shimmer e pulse
- Componentes `ShimmerSkeleton`, `PulseSkeleton`, `StatsCardSkeleton`, `TableSkeleton`, `ChartSkeleton`
- Skeletons específicos para `AuditLogsPanel`, `SIEMIntegrationsPanel`, `AIProvidersPanel`
- Animações de entrada em cascata (stagger) para cards em todas as abas de Settings
- Efeitos de hover com scale e glow em cards interativos

#### 🔧 Configurações
- Painel de Preferências centralizado na página de Settings
- Busca global de configurações com suporte i18n
- Filtros e ordenação para listas de gerenciamento

#### 📊 Analytics
- Comparação de períodos side-by-side nos dashboards
- Anotações em gráficos para marcar milestones
- Indicadores específicos por domínio (NIST Functions, CSA Domains, SDLC Phases)

#### 🔗 Integrações
- Painel de saúde SIEM com métricas de latência e taxa de sucesso
- Logs de auditoria com captura de IP, geolocalização e device info
- Múltiplos formatos de export SIEM (JSON, CEF, LEEF, Syslog)

### Modificado

- Skeletons de loading agora usam animações Framer Motion
- Cards de configurações com estados de loading animados
- Header de Settings alinhado a 56px para consistência com sidebar

### Corrigido

- Tooltip de charts funcionando fora de ChartContainer
- Z-index de dropdowns em modais
- Overflow de conteúdo em cards de dashboard

---

## [1.1.0] - 2025-01-16

### Adicionado

#### 🎤 Sistema de Voz
- **Voice Profile**: Cadastro biométrico de voz do usuário
  - Níveis de enrollment: Padrão (6 frases) e Avançado (12 frases)
  - Extração de features via Web Worker (MFCC, Pitch, Spectral, Energy)
  - Visualização de ondas sonoras em tempo real (12 barras de frequência)
  - Barra de progresso durante processamento de áudio
  - Sensibilidade ajustável de verificação
- **Speech-to-Text**: Suporte a Web Speech API, OpenAI Whisper e endpoints customizados
- **Text-to-Speech**: Fila de prioridade, controles de reprodução, pré-processamento de texto
- **Comandos de Voz**: Navegação, troca de domínios, consultas de dados, exportação

#### 🤖 Assistente de IA
- Suporte ao Lovable AI Gateway (sem necessidade de API key)
- Múltiplos provedores: OpenAI, Claude, Gemini, Ollama, Hugging Face
- Respostas streaming via SSE
- Contexto automático do assessment
- Indicador visual de verificação de voz

#### 📊 Dashboards Multi-Domínio
- **DomainSwitcher**: Alternância entre AI Security, Cloud Security, DevSecOps
- **Indicadores Específicos**: 
  - AI Security: NIST AI RMF Functions (Govern, Map, Measure, Manage)
  - Cloud Security: CSA CCM Control Domains
  - DevSecOps: NIST SSDF SDLC Phases
- **Period Comparison**: Comparação visual de dois períodos (30 dias vs. anteriores)

#### 📋 Gestão de Conteúdo
- Import/Export de questões via Excel
- Versionamento de questões com diff e rollback
- Frameworks customizáveis por domínio

### Modificado

- Migração de `xlsx` para `exceljs` (correção de vulnerabilidades de segurança)
- Dashboards agora são 100% domain-aware
- Sistema de navegação para gaps críticos com highlight visual

---

## [1.0.0] - 2025-01-15

### Adicionado

#### 🏗️ Arquitetura Base
- Plataforma React 18 + TypeScript + Vite
- Integração Supabase (Auth, PostgreSQL, Edge Functions)
- Design system com shadcn/ui + Tailwind CSS
- Internacionalização completa (PT-BR, EN-US, ES-ES)

#### 🔐 Autenticação
- Login/Signup com email/senha
- Auto-confirm de email habilitado
- Rate limiting no login com exponential backoff
- Password strength meter com requisitos visuais

#### 📊 Dashboards
- **Executivo**: KPIs estratégicos, roadmap 30/60/90 dias, top gaps
- **GRC**: Cobertura por framework, distribuição de respostas, métricas de evidência
- **Especialista**: Análise por categoria, ownership, gaps por domínio L2

#### 📝 Assessment
- Questionário estruturado por taxonomia L1/L2
- Respostas: Sim, Parcial, Não, NA
- Campos de evidência com links e notas
- Filtros por framework e criticidade

#### 🔒 Segurança
- Row Level Security em todas as tabelas
- Triggers de auto-populate para user_id
- Isolamento multi-tenant por usuário e domínio
- Audit logging básico

#### 📄 Exportação
- Relatórios HTML standalone com gráficos SVG
- Exportação Excel (ExcelJS)

### Estrutura de Dados

- **3 domínios**: AI Security, Cloud Security, DevSecOps
- **143 questões** de AI Security (NIST AI RMF, ISO 42001, etc.)
- **36 questões** de Cloud Security (CSA CCM, CIS Controls, etc.)
- **44 questões** de DevSecOps (NIST SSDF, OWASP SAMM, etc.)
- **20+ frameworks** mapeados

---

## Tipos de Mudanças

- **Adicionado** para novas funcionalidades
- **Modificado** para mudanças em funcionalidades existentes
- **Obsoleto** para funcionalidades que serão removidas em breve
- **Removido** para funcionalidades removidas
- **Corrigido** para correções de bugs
- **Segurança** para vulnerabilidades corrigidas
