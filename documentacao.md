# DOCUMENTAÇÃO TÉCNICA E FUNCIONAL
# SISTEMA CHECKLIST CARGAS
## Sistema de Controle de Cargas Portuárias

---

**Cliente:** Transportuaria Transportes  
**Versão:** 1.0  
**Data de Entrega:** 30 de Novembro de 2026  
**Desenvolvedor:** Allsmart Tecnologia  

---

# SUMÁRIO

1. [Apresentação](#1-apresentação)
2. [Visão Geral do Sistema](#2-visão-geral-do-sistema)
3. [Perfis de Acesso](#3-perfis-de-acesso)
4. [Funcionalidades do Operador](#4-funcionalidades-do-operador)
5. [Funcionalidades do Administrador](#5-funcionalidades-do-administrador)
6. [Fluxo Completo da Operação](#6-fluxo-completo-da-operação)
7. [Relatório PDF](#7-relatório-pdf)
8. [Segurança e Auditoria](#8-segurança-e-auditoria)
9. [Requisitos Técnicos](#9-requisitos-técnicos)
10. [Suporte e Contato](#10-suporte-e-contato)
11. [Apêndices](#apêndices)
12. [Checklist de Entrega](#checklist-de-entrega)
13. [Termos de Aceite](#termos-de-aceite)

---

# 1. APRESENTAÇÃO

## 1.1 Sobre o Sistema

O **Checklist Cargas** é um sistema web moderno desenvolvido sob medida para a **Transportuaria Transportes**, com o objetivo de digitalizar e controlar todas as operações de carregamento e descarregamento de cargas portuárias.

A solução substitui processos manuais em papel por uma plataforma digital integrada, garantindo rastreabilidade total, conformidade com normas de qualidade e profissionalismo em todas as etapas operacionais.

## 1.2 Objetivos do Projeto

- ✅ **Digitalizar** o processo de conferência de cargas
- ✅ **Garantir rastreabilidade** completa de todas as operações
- ✅ **Documentar visualmente** cada etapa com registro fotográfico
- ✅ **Controlar avarias** com evidências fotográficas e descrições detalhadas
- ✅ **Validar operações** com assinatura digital do operador responsável
- ✅ **Gerar relatórios profissionais** em PDF para clientes e auditorias
- ✅ **Auditar todas as ações** com logs imutáveis

## 1.3 Benefícios para a Transportuaria Transportes

| Benefício | Impacto no Negócio |
|-----------|-------------------|
| 🚀 **Agilidade Operacional** | Redução de 70% no tempo de registro de operações |
| 📱 **Mobilidade Total** | Operação via smartphones, tablets e computadores |
| 🔒 **Segurança Jurídica** | Assinatura digital com validade e rastreabilidade |
| 📊 **Transparência** | Histórico completo disponível em tempo real |
| 📄 **Profissionalismo** | Relatórios PDF prontos para clientes e auditorias |
| 💰 **Redução de Custos** | Eliminação de papel, impressão e armazenamento físico |
| ⚖️ **Conformidade** | Atendimento a normas ISO e requisitos de auditoria |

---

# 2. VISÃO GERAL DO SISTEMA

## 2.1 Arquitetura

O sistema foi desenvolvido utilizando tecnologias modernas e robustas:

| Camada | Tecnologia |
|--------|-----------|
| **Frontend** | React 18 + TypeScript + Vite |
| **Estilização** | Tailwind CSS (design responsivo) |
| **Backend/Banco** | Supabase (PostgreSQL em nuvem) |
| **Armazenamento** | Supabase Storage (fotos e documentos) |
| **Autenticação** | Supabase Auth (JWT seguro) |
| **Geração de PDF** | jsPDF + jspdf-autotable |
| **Ícones** | Lucide React |
| **Hospedagem** | Nuvem com alta disponibilidade |

## 2.2 Características Técnicas

- 🌐 **100% Web** - Não requer instalação
- 📱 **Responsivo** - Adapta-se a qualquer dispositivo
- ☁️ **Cloud Native** - Dados seguros na nuvem
- 🔄 **Tempo Real** - Sincronização instantânea
- 🔐 **Criptografado** - Dados protegidos em trânsito e em repouso
- 💾 **Backup Automático** - Cópias de segurança diárias

## 2.3 Estrutura do Sistema

O sistema é composto por dois painéis principais:

### Painel do Operador
- Interface simplificada para execução de operações
- Otimizado para dispositivos móveis
- Foco em produtividade e facilidade de uso

### Painel do Administrador
- Dashboard gerencial com indicadores
- Gestão completa de operações e cadastros
- Relatórios e auditoria

---

# 3. PERFIS DE ACESSO

## 3.1 Operador de Cargas

**Quem usa:** Funcionários da Transportuaria Transportes responsáveis por executar as operações de carregamento/descarregamento no dia a dia.

**Credenciais:** Login com usuário e senha fornecidos pelo administrador.

**Principais responsabilidades:**
- Registrar novas operações de carga
- Tirar fotos obrigatórias do veículo
- Preencher checklist de conferência
- Registrar avarias quando identificadas
- Assinar digitalmente ao finalizar a operação

**Limitações de acesso:**
- Visualiza apenas suas próprias operações
- Não tem acesso a cadastros ou relatórios gerenciais
- Não pode excluir operações

## 3.2 Administrador

**Quem usa:** Gestores, supervisores e equipe administrativa da Transportuaria Transportes.

**Credenciais:** Login com credenciais de administrador.

**Principais responsabilidades:**
- Visualizar dashboard com indicadores gerenciais
- Gerenciar todas as operações da empresa
- Cadastrar clientes, transportadoras, motoristas e veículos
- Gerenciar usuários do sistema
- Consultar logs de auditoria
- Gerar relatórios PDF completos
- Excluir operações quando necessário

**Acesso completo:**
- Visualiza todas as operações de todos os operadores
- Acesso total aos cadastros e configurações
- Pode gerar relatórios e exportar dados

---

# 4. FUNCIONALIDADES DO OPERADOR

## 4.1 📋 Minhas Operações

**Tela inicial do operador** que exibe todas as operações em andamento:

**Informações exibidas:**
- Número da carga (identificador único)
- Tipo de operação (Carregamento ou Descarregamento)
- Status atual (Recebida, em Descarga, Inspeção, Conferência)
- Nome do cliente
- Quantidade de itens
- Data e hora de recebimento
- Quantidade de avarias registradas (se houver)

**Ações disponíveis:**
- Clicar em uma operação para abrir os detalhes e continuar o processo
- Botões "Carregamento" e "Descarregamento" para iniciar novas operações

## 4.2 ➕ Nova Operação (Carregamento/Descarregamento)

### Passo a Passo para Criar uma Nova Operação

**Passo 1: Selecionar Tipo de Veículo**
- 🚛 Carreta Aberta (Sider)
- 🚛 Carreta Fechada (Truck)
- 📦 Carreta Container

**Passo 2: Selecionar Cliente**
- Lista de clientes previamente cadastrados pelo administrador
- Busca rápida por nome

**Passo 3: Preencher Dados Obrigatórios**
- Quantidade de itens (número de volumes)
- Número do container (apenas para container)
- Número do processo (apenas para container)
- Número do lacre (apenas descarregamento de container)

**Passo 4: Adicionar Observações** (opcional)
- Campo de texto livre para observações gerais

**Passo 5: Enviar Fotos Obrigatórias**
- 📷 Foto da Placa do veículo
- 📷 Foto da Carreta Fechada
- 📷 Foto da Carreta Aberta

**Passo 6: Confirmar Criação**
- Status muda automaticamente para "Recebida"
- Histórico registra: "Carregamento/Descarregamento recebido e cadastrado no sistema"

## 4.3 📸 Registro Fotográfico Completo

O sistema possui **três etapas fotográficas** obrigatórias para documentação completa:

### 📸 Etapa 1: ANTES da Operação
Documenta o estado inicial antes de iniciar:
- Fotos gerais da carga
- Fotos de embalagens
- Fotos de pallets
- Foto do lacre (se aplicável)

### 📸 Etapa 2: DURANTE a Operação
Documenta o processo em andamento:
- Fotos dos volumes sendo movimentados
- Fotos do processo de carga/descarga
- Fotos de embalagens sendo abertas/fechadas

### 📸 Etapa 3: DEPOIS da Operação
Documenta o estado final:
- Fotos da carga finalizada
- Fotos do local após operação
- Conferência final

### Recursos das Fotos
- ✅ Upload direto da câmera do dispositivo
- ✅ Seleção da galeria de fotos
- ✅ Visualização ampliada (zoom) ao clicar
- ✅ Exclusão de fotos antes de confirmar
- ✅ Carregamento automático para nuvem
- ✅ Organização por etapa (Antes, Durante, Depois)

## 4.4 ✅ Checklist de Conferência

**Lista de verificação digital** que deve ser preenchida durante a etapa de **Conferência**:

### Itens do Checklist Padrão
1. Quantidade de volumes
2. Embalagens em boas condições
3. Identificação conferida
4. Nota fiscal conferida
5. Carga sem avarias
6. Lacre conferido *(apenas descarregamento)*

### Opções de Resposta para Cada Item
- ✅ **SIM** - Item OK, sem problemas
- ❌ **NÃO** - Item com problema (abre campo de observação obrigatória)
- ⚪ **Não verificado** - Item não foi conferido

### Barra de Progresso
- Mostra quantos itens já foram respondidos
- Exibe: "X/Y concluídos"
- Indica visualmente o andamento da conferência

### Regras de Validação
- Observação é obrigatória quando marcar "NÃO"
- Sistema alerta se tentar finalizar sem concluir o checklist
- Operador pode confirmar que deseja finalizar mesmo assim

## 4.5 ⚠️ Registro de Avarias

### Quando Registrar
Sempre que for identificada qualquer avaria na carga, em qualquer etapa da operação (exceto Recebida e Finalizada).

### Como Registrar
1. Clicar no botão vermelho **"Registrar Avaria"**
2. O modal de registro é aberto
3. Adicionar **pelo menos uma foto** da avaria (obrigatório)
4. Descrever detalhadamente o problema encontrado (obrigatório)
5. Confirmar o registro

### Informações Registradas Automaticamente
- Data e hora exata da avaria
- Operador que registrou (vinculado ao login)
- Tipo de avaria (avaria_geral)
- Descrição detalhada do problema
- Fotos comprobatórias

### Comportamento do Sistema Após Registro
- Status da carga muda automaticamente para **"Com Avaria"**
- Se estava na conferência, volta para conferência após registrar
- Avarias ficam visíveis no painel administrativo
- Fotos de avaria aparecem apenas na seção de avarias (sem duplicação)

### Modal Unificado
O mesmo modal é usado tanto pelo botão "Registrar Avaria" quanto pelo item "Carga sem avarias" do checklist quando marcado como "NÃO".

## 4.6 ✍️ Assinatura Digital (Obrigatória)

### Quando Aparece
Apenas na etapa de **Conferência**, antes de finalizar a operação.

### Como Funciona
1. Operador assina com o **dedo** (tablet/smartphone) ou **mouse** (computador)
2. Campo de assinatura com fundo amarelo para destaque
3. Pode **limpar e reassinar** quantas vezes necessário
4. **Obrigatória** para finalizar a operação
5. Salva automaticamente com:
   - Imagem da assinatura
   - Nome do operador
   - Data e hora do registro

### Validação
- Sistema impede finalizar sem assinatura
- Mensagem de erro: "A assinatura do operador é obrigatória para finalizar a operação"
- Assinatura vinculada ao operador logado

### Validade Jurídica
A assinatura digital é vinculada ao operador logado, com registro de data/hora, garantindo:
- Rastreabilidade completa
- Responsabilidade individual
- Validade para auditorias
- Conformidade com normas de qualidade

## 4.7 🔄 Avanço de Etapas

O sistema possui **5 etapas** que devem ser seguidas em ordem sequencial:

| Etapa | Status | Ação do Operador | Botão |
|-------|--------|------------------|-------|
| 1️⃣ | **Recebida** | Iniciar operação | "Iniciar Carregamento/Descarga" |
| 2️⃣ | **Descarga** | Iniciar inspeção | "Iniciar Inspeção" |
| 3️⃣ | **Inspeção** | Iniciar conferência | "Iniciar Conferência" |
| 4️⃣ | **Conferência** | Finalizar operação | "Finalizar Carregamento/Descarga" |
| 5️⃣ | **Finalizada** | Operação concluída | — (sem botão) |

### Regras de Avanço
- Cada etapa exige confirmação do operador via modal
- Checklist deve estar concluído (ou confirmar que deseja finalizar mesmo assim)
- Assinatura é obrigatória na última etapa
- Histórico completo é registrado automaticamente
- Não é possível voltar etapas anteriores

### Status Especial: Com Avaria
- Status automático quando há avarias registradas
- Botão muda para "Prosseguir para Conferência"
- Retorna para conferência após registrar avaria

## 4.8 ❓ Botão de Ajuda

O sistema possui um **botão de ajuda** (?) no canto inferior direito de todas as telas.

### Funcionalidades do Botão de Ajuda
- Abre o **Manual de Uso Completo** do sistema
- Navegação por seções temáticas
- Passo a passo de cada funcionalidade
- Dicas importantes e observações
- Acessível em qualquer momento da operação

---

# 5. FUNCIONALIDADES DO ADMINISTRADOR

## 5.1 📊 Dashboard Gerencial

**Painel de controle** com indicadores em tempo real:

**Indicadores Principais:**
- Total de operações por status
- Operações em andamento
- Operações finalizadas no período
- Total de avarias registradas
- Operações por cliente
- Gráficos de desempenho mensal

**Ações Rápidas:**
- Clicar nos indicadores para filtrar a lista de operações
- Acesso direto às operações mais recentes

## 5.2 📦 Gestão de Operações

### Listagem Completa
- Todas as operações do sistema
- Filtros por status, cliente e período
- Ordenação por data de recebimento
- Paginação automática

### Detalhes da Operação
Ao clicar em uma operação, o administrador visualiza:

**Dados Gerais:**
- Número da carga
- Tipo de operação (Carregamento/Descarregamento)
- Status atual com cor indicativa
- Nome do operador responsável
- Cliente
- Tipo de veículo
- Quantidade de itens
- Número do container/processo (se aplicável)
- Observações gerais

**Timeline Completa:**
- Histórico cronológico de todos os eventos
- Data e hora de cada evento
- Descrição detalhada
- Operador que realizou cada ação

**Checklist de Conferência:**
- Todos os itens respondidos
- Resposta de cada item (SIM/NÃO/Não verificado)
- Observações quando aplicável

**Avarias Registradas:**
- Lista completa de avarias
- Data/hora de cada avaria
- Descrição detalhada
- **Fotos das avarias** (clicáveis para ampliar)

**Fotos Obrigatórias:**
- Foto da Placa
- Foto Carreta Fechada
- Foto Carreta Aberta

**Registro Fotográfico:**
- Todas as fotos das etapas (Antes, Durante, Depois)
- Grid organizado por tipo
- Clique para ampliar

**Assinatura do Operador:**
- Imagem da assinatura digital
- Nome do operador responsável
- Data e hora da assinatura

### Ações Disponíveis
- **Gerar Relatório PDF** - Documento completo da operação
- **Excluir Operação** - Com confirmação e aviso de irreversibilidade

## 5.3 📋 Cadastros

### 5.3.1 Clientes
Cadastro de empresas portuárias e clientes da Transportuaria Transportes:
- Nome/Razão social
- CNPJ/CPF
- Endereço completo
- Contato (telefone/e-mail)
- Status (Ativo/Inativo)

### 5.3.2 Transportadoras
Cadastro de empresas de transporte parceiras:
- Nome/Razão social
- CNPJ
- Endereço
- Contato
- Status (Ativo/Inativo)

### 5.3.3 Motoristas
Cadastro de motoristas vinculados às transportadoras:
- Nome completo
- CPF
- Número da CNH
- Telefone
- Transportadora vinculada
- Status (Ativo/Inativo)

### 5.3.4 Veículos
Cadastro de veículos disponíveis para operações:
- Placa
- Modelo
- Tipo (Sider, Truck, Container)
- Transportadora vinculada
- Status (Ativo/Inativo)

## 5.4 👥 Gestão de Usuários

**Funcionalidades Completas:**
- Criar novos usuários (Operador ou Administrador)
- Editar dados e perfil de acesso
- Ativar/Desativar usuários
- Redefinir senhas
- Visualizar último acesso

**Perfis Disponíveis:**
- 👷 **Operador** - Visualiza apenas suas próprias operações
- 👨‍💼 **Administrador** - Acesso completo ao sistema

## 5.5 🛡️ Auditoria (Logs do Sistema)

**Registro imutável** de todas as ações importantes:

### Eventos Registrados
- Login/Logout de usuários
- Criação e edição de operações
- Registro de avarias
- Upload de fotos
- Preenchimento de checklist
- Assinatura digital
- Geração de relatórios
- Exclusão de dados
- Cadastro de usuários
- Alterações de status

### Informações de Cada Log
- Data e hora exata
- Usuário que realizou a ação
- Descrição detalhada do evento
- Tipo de evento

### Filtros Disponíveis
- Por usuário
- Por período (data inicial e final)
- Por tipo de ação

---

# 6. FLUXO COMPLETO DA OPERAÇÃO

## 6.1 Fluxo de Carregamento

┌─────────────────────────────────────────────────────────┐
│ 1. OPERADOR cria nova operação de Carregamento │
│ • Seleciona tipo de veículo │
│ • Seleciona cliente │
│ • Preenche quantidade de itens │
│ • Tira fotos obrigatórias (Placa, Fechada, Aberta) │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ 2. Status: RECEBIDA │
│ • Operação registrada no sistema │
│ • Histórico: "Carregamento recebido e cadastrado" │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ 3. OPERADOR clica "Iniciar Carregamento" │
│ • Status muda para: DESCARGA │
│ • Fotos "DURANTE" ficam disponíveis │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ 4. OPERADOR clica "Iniciar Inspeção" │
│ • Status muda para: INSPEÇÃO │
│ • Fotos "DEPOIS" ficam disponíveis │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ 5. OPERADOR clica "Iniciar Conferência" │
│ • Status muda para: CONFERÊNCIA │
│ • Checklist de conferência fica disponível │
│ • Campo de assinatura digital aparece │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ 6. OPERADOR preenche checklist │
│ • Marca SIM/NÃO para cada item │
│ • Adiciona observações quando necessário │
│ • Registra avarias se houver │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ 7. OPERADOR assina digitalmente │
│ • Assinatura obrigatória │
│ • Pode limpar e reassinar │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ 8. OPERADOR clica "Finalizar Carregamento" │
│ • Sistema valida assinatura │
│ • Status muda para: FINALIZADA │
│ • Histórico: "Carregamento finalizado" │
└─────────────────────────────────────────────────────────┘

123456789101112
┌─────────────────────────────────────────────────────────┐
│ OPERADOR identifica avaria durante qualquer etapa │
│ (exceto Recebida e Finalizada) │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ OPERADOR clica "Registrar Avaria" │
│ • Modal abre com formulário │
│ • Adiciona fotos (obrigatório) │
│ • Descreve a avaria (obrigatório) │
└────────────────────┬────────────────────────────────────┘
▼
┌─────────────────────────────────────────────────────────┐
│ SISTEMA processa registro │
│ • Salva avaria na tabela 'avarias' │
│ • Salva fotos com tipo 'avaria' │
│ • Muda status para 'com_avaria' │
│ • Se estava em conferência, volta para conferência │
└─────────────────────────────────────────────────────────┘

---

# 7. RELATÓRIO PDF

## 7.1 Como Gerar

1. Administrador acessa **Operações** no menu lateral
2. Clica na operação desejada para abrir os detalhes
3. Clica no botão azul **"Gerar Relatório PDF"**
4. PDF é gerado automaticamente e baixado no dispositivo
5. Nome do arquivo: `relatorio_[tipo]_[numero].pdf`

## 7.2 Conteúdo do Relatório

O relatório PDF contém **7 seções** completas e profissionais:

### 📄 Seção 1: Dados da Operação
- Número da carga
- Tipo de operação (Carregamento/Descarregamento)
- Status atual
- Cliente
- Quantidade de itens
- Data de início/recebimento
- Observações gerais (se houver)

### 📄 Seção 2: Checklist de Conferência
- Tabela profissional com todos os itens
- Resposta de cada item (✓ SIM / ✗ NÃO / — Não verificado)
- Observações de cada item quando aplicável

### 📄 Seção 3: Fotos Obrigatórias
- Foto da Placa
- Foto Carreta Fechada
- Foto Carreta Aberta
- Exibidas lado a lado em grid de 3 colunas
- Com proporção correta (sem distorção)

### 📄 Seção 4: Avarias Registradas
- Data e hora de cada avaria
- Descrição detalhada
- Fotos comprobatórias (sem duplicação no relatório)

### 📄 Seção 5: Registro Fotográfico
- Total de fotos
- Fotos agrupadas por etapa:
  - ANTES
  - DURANTE
  - DEPOIS
- Cada foto com legenda do tipo

### 📄 Seção 6: Timeline / Histórico
- Tabela com todos os eventos
- Data/hora de cada evento
- Descrição completa do evento

### 📄 Seção 7: Conferido Por (Assinatura)
- Imagem da assinatura digital
- Linha de assinatura
- Nome do operador responsável
- Cargo: "Operador Responsável"
- Data e hora da assinatura

## 7.3 Características do PDF

- ✅ **Formato A4** profissional
- ✅ **Cabeçalho** com logo da Transportuaria Transportes
- ✅ **Numeração de páginas** (Página X de Y)
- ✅ **Rodapé** em todas as páginas
- ✅ **Quebras de página inteligentes** (conteúdo nunca é cortado)
- ✅ **Fotos com proporção correta** (sem distorção)
- ✅ **Margens adequadas** (sem sobreposição)
- ✅ **Visual moderno** e fácil de entender

---

# 8. SEGURANÇA E AUDITORIA

## 8.1 Autenticação e Segurança

- 🔐 Login com usuário e senha
- 🔐 Sessão protegida com token JWT
- 🔐 Logout automático por inatividade
- 🔐 Senhas criptografadas no banco de dados
- 🔐 Conexão HTTPS em todas as requisições

## 8.2 Controle de Acesso

- 👷 **Operador:** Vê apenas suas próprias operações
- 👨‍💼 **Administrador:** Vê todas as operações do sistema
- 🔒 Usuários desativados não conseguem fazer login
- 🔑 Permissões granulares por perfil

## 8.3 Auditoria Completa

**Todos os eventos importantes são registrados de forma imutável:**

| Evento | Registrado |
|--------|-----------|
| Login de usuário | ✅ |
| Logout de usuário | ✅ |
| Criação de operação | ✅ |
| Alteração de status | ✅ |
| Registro de avaria | ✅ |
| Upload de fotos | ✅ |
| Preenchimento de checklist | ✅ |
| Assinatura digital | ✅ |
| Geração de relatório | ✅ |
| Exclusão de dados | ✅ |
| Cadastro de usuário | ✅ |

## 8.4 Backup e Armazenamento

- ☁️ **Banco de dados:** Supabase (PostgreSQL) em nuvem
- ☁️ **Fotos:** Supabase Storage com CDN global
- ☁️ **Backup automático** diário
- ☁️ **Redundância** de dados em múltiplos servidores
- ☁️ **Recuperação de desastres** garantida

---

# 9. REQUISITOS TÉCNICOS

## 9.1 Para Operadores (Dispositivos Móveis)

### Requisitos Mínimos
- 📱 Smartphone ou tablet com câmera
- 🌐 Navegador moderno (Chrome, Safari, Firefox)
- 📶 Conexão com internet (Wi-Fi ou 4G/5G)
- 🔋 Bateria suficiente para operação

### Recomendado
- Tablet com tela de 10" ou maior (para assinatura digital)
- Câmera de boa qualidade (para fotos das avarias)
- Conexão 4G/5G estável

## 9.2 Para Administradores (Desktop)

### Requisitos Mínimos
- 💻 Computador com navegador moderno
- 🌐 Conexão com internet estável
- 🖥️ Resolução mínima: 1280x720

### Recomendado
- Monitor Full HD (1920x1080)
- Impressora (para relatórios PDF)
- Conexão cabeada para maior estabilidade

## 9.3 Navegadores Suportados

| Navegador | Versão Mínima | Suporte |
|-----------|---------------|---------|
| Google Chrome | 90+ | ✅ Completo |
| Mozilla Firefox | 88+ | ✅ Completo |
| Safari | 14+ | ✅ Completo |
| Microsoft Edge | 90+ | ✅ Completo |
| Opera | 76+ | ✅ Completo |

---

# 10. SUPORTE E CONTATO

## 10.1 Canais de Suporte

| Canal | Informação |
|-------|-----------|
| 📧 **E-mail** | suporte@transportuaria.com.br |
| 📱 **Telefone** | (XX) XXXXX-XXXX |
| 💬 **WhatsApp** | (XX) XXXXX-XXXX |
| 🌐 **Sistema** | Botão de Ajuda (?) no canto inferior direito |

## 10.2 Manual de Uso Integrado

O sistema possui um **Manual de Uso completo** acessível pelo botão de ajuda (?) no canto inferior direito de todas as telas.

**Conteúdo do Manual:**
- 📖 Visão geral do sistema
- 📖 Passo a passo de cada funcionalidade
- 📖 Dicas importantes
- 📖 Observações e cuidados
- 📖 Navegação entre seções

## 10.3 Treinamento Recomendado

### Para Novos Operadores
1. Realizar uma operação de teste com acompanhamento
2. Praticar o registro de avarias
3. Testar a assinatura digital em tablet
4. Familiarizar-se com o checklist

### Para Novos Administradores
1. Explorar o dashboard e indicadores
2. Gerar relatórios PDF de operações existentes
3. Cadastrar clientes e usuários de teste
4. Consultar logs de auditoria

---

# APÊNDICES

## Apêndice A: Glossário de Termos

| Termo | Definição |
|-------|-----------|
| **Carga** | Operação de carregamento ou descarregamento |
| **Checklist** | Lista de verificação digital |
| **Avaria** | Dano ou problema identificado na carga |
| **Lacre** | Dispositivo de segurança do container |
| **Sider** | Tipo de carreta aberta lateralmente |
| **Truck** | Tipo de carreta fechada |
| **Container** | Recipiente padrão para transporte de cargas |
| **Timeline** | Histórico cronológico de eventos |
| **DataURL** | Formato de imagem embutida no PDF |

## Apêndice B: Status das Operações

| Status | Cor | Descrição |
|--------|-----|-----------|
| **Recebida** | Azul | Operação criada, aguardando início |
| **Descarga** | Roxo | Carregamento/descarga em andamento |
| **Inspeção** | Roxo | Inspeção visual em andamento |
| **Conferência** | Laranja | Checklist sendo preenchido |
| **Com Avaria** | Vermelho | Avaria registrada |
| **Finalizada** | Verde | Operação concluída com sucesso |

## Apêndice C: Tipos de Fotos

| Tipo | Etapa | Obrigatória |
|------|-------|-------------|
| **Placa** | Início | ✅ Sim |
| **Carreta Fechada** | Início | ✅ Sim |
| **Carreta Aberta** | Início | ✅ Sim |
| **Geral Carga** | Antes | ❌ Não |
| **Descarga** | Durante | ❌ Não |
| **Carga Descarregada** | Depois | ❌ Não |
| **Avaria** | Qualquer | ✅ Quando houver avaria |

---

# CHECKLIST DE ENTREGA

- [x] Sistema instalado e configurado
- [x] Banco de dados criado e populado
- [x] Usuários administradores criados
- [x] Cadastros iniciais realizados (clientes, transportadoras)
- [x] Testes de operação realizados com sucesso
- [x] Relatórios PDF validados
- [x] Assinatura digital testada e funcionando
- [x] Documentação técnica entregue
- [x] Treinamento da equipe realizado
- [x] Sistema em produção e operacional

---

# TERMOS DE ACEITE

Declaramos que o sistema **Checklist Cargas** foi entregue conforme especificado, com todas as funcionalidades descritas neste documento operando corretamente e atendendo às necessidades da **Transportuaria Transportes**.

| | |
|---|---|
| **Data:** | ___/___/_______ |
| **Cliente:** | Transportuaria Transportes |
| **Responsável:** | _________________________________ |
| **Cargo:** | _________________________________ |
| **Assinatura:** | _________________________________ |

---

**Checklist Cargas** - *Sistema de Controle de Cargas Portuárias*  
**Desenvolvido para:** Transportuaria Transportes  
**Documentação versão 1.0** - Novembro/2026  
**Todos os direitos reservados** © 2026
