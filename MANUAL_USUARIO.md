# MANUAL DO USUÁRIO
# Sistema Checklist Cargas Portuárias
## Versão 2.0 - Novembro/2026

**Cliente:** Transportuaria Transportes  
**URL do Sistema:** https://checklist-cargas.vercel.app  
**Suporte:** suporte@transportuaria.com.br  

---

# SUMÁRIO

1. [Acesso ao Sistema](#1-acesso-ao-sistema)
2. [Instalação no Celular (PWA)](#2-instalação-no-celular-pwa)
3. [Interface do Sistema](#3-interface-do-sistema)
4. [Perfil Administrador](#4-perfil-administrador)
5. [Perfil Operador](#5-perfil-operador)
6. [Fluxo Completo de Operação](#6-fluxo-completo-de-operação)
7. [Registro de Avarias](#7-registro-de-avarias)
8. [Assinatura Digital](#8-assinatura-digital)
9. [Relatório PDF](#9-relatório-pdf)
10. [Botão de Ajuda](#10-botão-de-ajuda)
11. [Suporte Técnico](#11-suporte-técnico)

---

# 1. ACESSO AO SISTEMA

## 1.1 Pelo Computador

1. Abra o navegador (Chrome, Edge, Firefox ou Safari)
2. Acesse: **https://checklist-cargas.vercel.app**
3. Digite seu **usuário** e **senha**
4. Clique em **"Entrar"**

## 1.2 Pelo Celular (App Instalado)

1. Toque no ícone **"Checklist Cargas"** na tela inicial
2. Digite seu usuário e senha
3. Clique em **"Entrar"**

## 1.3 Esqueci Minha Senha

Entre em contato com o administrador do sistema para redefinir sua senha.

---

# 2. INSTALAÇÃO NO CELULAR (PWA)

O sistema pode ser instalado como um aplicativo no celular, funcionando de forma semelhante a um app nativo.

## 2.1 Android (Chrome)

1. Acesse o link do sistema no Chrome
2. Toque no menu (⋮) no canto superior direito
3. Selecione **"Instalar aplicativo"** ou **"Adicionar à tela inicial"**
4. Confirme a instalação
5. O ícone aparecerá na tela inicial do celular

## 2.2 iPhone (Safari)

1. Acesse o link do sistema no Safari
2. Toque no botão **Compartilhar** (quadrado com seta para cima)
3. Role para baixo e toque em **"Adicionar à Tela de Início"**
4. Confirme o nome e toque em **"Adicionar"**
5. O ícone aparecerá na tela inicial

## 2.3 Vantagens da Instalação

- ✅ Acesso rápido pela tela inicial
- ✅ Experiência semelhante a um app nativo
- ✅ Tela cheia (sem barra do navegador)
- ✅ Funciona melhor com a câmera do celular

---

# 3. INTERFACE DO SISTEMA

## 3.1 Menu Lateral

O menu lateral está presente em todas as telas e contém:

### No Perfil Administrador:
- 🏠 **Dashboard** - Painel de indicadores
- 📦 **Operações** - Lista de todas as cargas
- 📋 **Cadastros** - Clientes, transportadoras, motoristas, veículos
- 👥 **Usuários** - Gestão de usuários do sistema
- 🛡️ **Auditoria** - Logs de todas as ações

### No Perfil Operador:
- 📋 **Operações** - Minhas operações em andamento
- ⬆️ **Carregamento** - Criar nova operação de carregamento
- ⬇️ **Descarregamento** - Criar nova operação de descarregamento

## 3.2 Logo do Sistema

A logo da **Transportuaria Transportes** aparece no topo do menu lateral e no cabeçalho mobile, identificando visualmente o sistema.

## 3.3 Botão de Ajuda (?)

No canto inferior direito de **todas as telas**, há um botão azul com o ícone de interrogação (?). Ao clicar, abre-se o **Manual de Uso completo** do sistema, com navegação por seções.

---

# 4. PERFIL ADMINISTRADOR

## 4.1 Dashboard

O Dashboard é a tela inicial do administrador e mostra indicadores em tempo real:

### Indicadores Principais:
- **Total de Cargas** - Quantidade total registrada no sistema
- **Em Andamento** - Cargas em processamento (Recebida, Descarga, Inspeção, Conferência)
- **Finalizadas** - Cargas concluídas com sucesso
- **Com Avaria** - Cargas com problemas registrados
- **Top Clientes** - Ranking de clientes por volume de operações
- **Avarias por Tipo** - Gráfico dos tipos de avarias mais comuns

### Ações Rápidas:
- Clique nos indicadores para filtrar a lista de operações
- Acesso direto às operações mais recentes

## 4.2 Operações

### Listar Cargas
- Visualize todas as cargas registradas no sistema
- Use os filtros para buscar por:
  - Número da carga
  - Cliente
  - Status (Recebida, Descarga, Inspeção, Conferência, Com Avaria, Finalizada)
  - Período (data inicial e final)
- Clique em **"Detalhes"** para ver informações completas

### Criar Nova Operação

#### Carregamento:
1. Menu lateral → **"Carregamento"**
2. Selecione o **Tipo de Veículo**:
   - 🚛 **Carreta Aberta (Sider)** - Para veículos com laterais abertas
   - 🚛 **Carreta Fechada (Truck)** - Para veículos fechados
   - 📦 **Carreta Container** - Para containers
3. Preencha os campos obrigatórios:
   - **Cliente** (selecione da lista)
   - **Quantidade de Volumes**
   - **Número do Container** (apenas para container)
   - **Número do Processo** (apenas para container)
4. Adicione **Observações** (opcional)
5. Envie as **Fotos Obrigatórias**:
   - 📷 Foto da Placa
   - 📷 Foto da Carreta Fechada
   - 📷 Foto da Carreta Aberta
6. Clique em **"Criar Carga"**

#### Descarregamento:
1. Menu lateral → **"Descarregamento"**
2. Preencha os mesmos campos do carregamento
3. **Campo adicional para Container:**
   - **Número do Lacre** (obrigatório para container)
4. Clique em **"Criar Carga"**

### Detalhes da Operação

Ao clicar em uma operação, o administrador visualiza:

#### Dados Gerais:
- Número da carga
- Tipo de operação (Carregamento/Descarregamento)
- Status atual (com cor indicativa)
- Nome do operador responsável
- Cliente
- Tipo de veículo
- Quantidade de itens
- Número do container/processo (se aplicável)
- Observações gerais

#### Timeline:
- Histórico cronológico de todos os eventos
- Data e hora de cada evento
- Descrição detalhada
- Operador que realizou cada ação

#### Checklist de Conferência:
- Todos os itens respondidos
- Resposta de cada item (SIM/NÃO/Não verificado)
- Observações quando aplicável

#### Avarias Registradas:
- Lista completa de avarias
- Data/hora de cada avaria
- Descrição detalhada
- **Fotos das avarias** (clicáveis para ampliar)

#### Fotos Obrigatórias:
- Foto da Placa
- Foto Carreta Fechada
- Foto Carreta Aberta

#### Registro Fotográfico:
- Todas as fotos das etapas (Antes, Durante, Depois)
- Grid organizado por tipo
- Clique para ampliar

#### Conferido por (Assinatura):
- Imagem da assinatura digital do operador
- Nome do operador responsável
- Badge "Assinatura Validada"

### Ações Disponíveis:
- **Gerar Relatório PDF** - Documento completo da operação
- **Excluir Operação** - Com confirmação e aviso de irreversibilidade

## 4.3 Cadastros

### 4.3.1 Clientes
Cadastro de empresas portuárias e clientes da Transportuaria Transportes:
- Nome/Razão social
- CNPJ/CPF
- Endereço completo
- Contato (telefone/e-mail)
- Status (Ativo/Inativo)

### 4.3.2 Transportadoras
Cadastro de empresas de transporte parceiras:
- Nome/Razão social
- CNPJ
- Endereço
- Contato
- Status (Ativo/Inativo)

### 4.3.3 Motoristas
Cadastro de motoristas vinculados às transportadoras:
- Nome completo
- CPF
- Número da CNH
- Telefone
- Transportadora vinculada
- Status (Ativo/Inativo)

### 4.3.4 Veículos
Cadastro de veículos disponíveis para operações:
- Placa
- Modelo
- Tipo (Sider, Truck, Container)
- Transportadora vinculada
- Status (Ativo/Inativo)

## 4.4 Usuários

### Criar Novo Usuário
1. Menu lateral → **"Usuários"**
2. Clique em **"Novo Usuário"**
3. Preencha:
   - Nome completo
   - Username (login)
   - Senha (mínimo 6 caracteres)
   - Perfil: **Administrador** ou **Operador**
4. Clique em **"Salvar"**

### Editar/Desativar Usuário
1. Na lista de usuários, clique no ícone de edição (✏️)
2. Altere as informações necessárias
3. Para desativar: desmarque a opção **"Ativo"**
4. Clique em **"Salvar"**

### Perfis de Acesso

| Perfil | Acesso |
|--------|--------|
| **Administrador** | Acesso completo ao sistema |
| **Operador** | Visualiza apenas suas próprias operações |

## 4.5 Auditoria

Visualize o histórico completo de ações no sistema:

### Eventos Registrados:
- ✅ Logins realizados
- ✅ Cargas criadas/modificadas/excluídas
- ✅ Alterações de status
- ✅ Registro de avarias
- ✅ Upload de fotos
- ✅ Preenchimento de checklist
- ✅ Assinaturas digitais
- ✅ Geração de relatórios
- ✅ Cadastro de usuários

### Informações de Cada Log:
- Data e hora exata
- Usuário que realizou a ação
- Descrição detalhada do evento
- Tipo de evento

### Filtros Disponíveis:
- Por usuário
- Por período (data inicial e final)
- Por tipo de ação

---

# 5. PERFIL OPERADOR

## 5.1 Minhas Operações

Lista apenas as cargas criadas pelo operador logado, filtradas por status:

### Status das Operações:
- 📥 **Recebida** - Operação criada, aguardando início
- 🔄 **Descarga** - Carregamento/descarga em andamento
- 🔍 **Inspeção** - Inspeção visual em andamento
- ✅ **Conferência** - Checklist sendo preenchido
- ⚠️ **Com Avaria** - Avaria registrada
- ✔️ **Finalizada** - Operação concluída com sucesso

### Informações Exibidas:
- Número da carga
- Tipo de operação (Carregamento/Descarregamento)
- Status atual (com cor indicativa)
- Nome do cliente
- Quantidade de itens
- Data e hora de recebimento
- Quantidade de avarias (se houver)

## 5.2 Avançar Etapas

1. Abra uma operação em andamento
2. Preencha o checklist de conferência (quando disponível)
3. Assine digitalmente (na etapa de conferência)
4. Clique em **"Avançar Etapa"** no final da página
5. O status será atualizado automaticamente

### Sequência de Etapas:

| Etapa | Botão | Próximo Status |
|-------|-------|----------------|
| Recebida | "Iniciar Carregamento/Descarga" | Descarga |
| Descarga | "Iniciar Inspeção" | Inspeção |
| Inspeção | "Iniciar Conferência" | Conferência |
| Conferência | "Finalizar Carregamento/Descarga" | Finalizada |

## 5.3 Checklist de Conferência

O checklist aparece na etapa de **Conferência** e deve ser preenchido antes de finalizar a operação.

### Opções de Resposta:
- ✅ **SIM** - Item conferido e OK
- ❌ **NÃO** - Item com problema (abre campo de observação obrigatória)
- ⚪ **Não verificado** - Item não conferido

### Itens do Checklist:
1. Quantidade de volumes
2. Embalagens em boas condições
3. Identificação conferida
4. Nota fiscal conferida
5. Carga sem avarias
6. Lacre conferido *(apenas descarregamento)*

### Barra de Progresso:
- Mostra quantos itens já foram respondidos
- Exibe: "X/Y concluídos"
- Indica visualmente o andamento da conferência

### Regras Importantes:
- A observação é **obrigatória** quando marcar "NÃO"
- O sistema alerta se tentar finalizar sem concluir o checklist
- O operador pode confirmar que deseja finalizar mesmo assim

## 5.4 Fotos Obrigatórias

As fotos obrigatórias devem ser tiradas no início da operação:

### Tipos de Fotos Obrigatórias:
1. 📷 **Foto da Placa** - Documenta a identificação do veículo
2. 📷 **Foto Carreta Fechada** - Mostra o estado com portas fechadas
3. 📷 **Foto Carreta Aberta** - Mostra o interior antes da operação

### Como Tirar as Fotos:
1. Na tela de detalhes da carga, role até **"Fotos Obrigatórias"**
2. Clique no ícone de câmera em cada tipo de foto
3. Escolha:
   - **Tirar foto** - Usa a câmera do celular
   - **Escolher da galeria** - Seleciona foto existente
4. A foto é enviada automaticamente para o sistema

## 5.5 Registro Fotográfico (3 Etapas)

O registro fotográfico documenta todo o processo em três etapas:

### 📸 Etapa 1: ANTES da Operação
- Fotos gerais da carga
- Fotos de embalagens
- Fotos de pallets
- Foto do lacre (se aplicável)

### 📸 Etapa 2: DURANTE a Operação
- Fotos dos volumes sendo movimentados
- Fotos do processo de carga/descarga
- Fotos de embalagens sendo abertas/fechadas

### 📸 Etapa 3: DEPOIS da Operação
- Fotos da carga finalizada
- Fotos do local após operação
- Conferência final

### Recursos das Fotos:
- ✅ Upload direto da câmera do dispositivo
- ✅ Seleção da galeria de fotos
- ✅ Visualização ampliada (zoom) ao clicar
- ✅ Exclusão de fotos antes de confirmar
- ✅ Carregamento automático para nuvem
- ✅ Organização por etapa (Antes, Durante, Depois)

---

# 6. FLUXO COMPLETO DE OPERAÇÃO

## 6.1 Fluxo de Carregamento

OPERADOR cria nova operação
↓
Status: RECEBIDA
↓
OPERADOR clica "Iniciar Carregamento"
→ Status: DESCARGA
→ Fotos "DURANTE" ficam disponíveis
↓
OPERADOR clica "Iniciar Inspeção"
→ Status: INSPEÇÃO
→ Fotos "DEPOIS" ficam disponíveis
↓
OPERADOR clica "Iniciar Conferência"
→ Status: CONFERÊNCIA
→ Checklist fica disponível
→ Campo de assinatura aparece
↓
OPERADOR preenche checklist
↓
OPERADOR assina digitalmente
↓
OPERADOR clica "Finalizar Carregamento"
→ Status: FINALIZADA


## 6.2 Fluxo de Descarregamento

O fluxo é **idêntico ao de carregamento**, com as seguintes diferenças:

- Botões mostram "Descarregamento" em vez de "Carregamento"
- Item "Lacre conferido" aparece no checklist
- Campo "Número do Lacre" é obrigatório para Container
- Histórico registra "Descarregamento" em vez de "Carregamento"

---

# 7. REGISTRO DE AVARIAS

## 7.1 Quando Registrar

Sempre que for identificada qualquer avaria na carga, em qualquer etapa da operação (exceto Recebida e Finalizada).

## 7.2 Como Registrar

### Método 1: Botão "Registrar Avaria"
1. Clique no botão vermelho **"Registrar Avaria"**
2. O modal de registro é aberto
3. Adicione **pelo menos uma foto** da avaria (obrigatório)
4. Descreva detalhadamente o problema encontrado (obrigatório)
5. Clique em **"Registrar Avaria"**

### Método 2: Via Checklist
1. No checklist, marque **"NÃO"** no item "Carga sem avarias"
2. O modal de registro é aberto automaticamente
3. Preencha as fotos e descrição
4. Confirme o registro

## 7.3 Informações Registradas Automaticamente

- Data e hora exata da avaria
- Operador que registrou (vinculado ao login)
- Tipo de avaria (avaria_geral)
- Descrição detalhada do problema
- Fotos comprobatórias

## 7.4 Comportamento do Sistema Após Registro

- Status da carga muda automaticamente para **"Com Avaria"**
- Se estava na conferência, volta para conferência após registrar
- Avarias ficam visíveis no painel administrativo
- Fotos de avaria aparecem apenas na seção de avarias (sem duplicação)

## 7.5 Visualização das Avarias

### No Painel do Operador:
- Card vermelho no topo da operação
- Mostra quantidade de avarias registradas
- Botão "Registrar Avaria" sempre visível

### No Painel do Administrador:
- Seção "Avarias Registradas" nos detalhes
- Lista completa com data/hora e descrição
- **Fotos das avarias** em grid (clicáveis para ampliar)
- Badge com tipo de avaria

---

# 8. ASSINATURA DIGITAL

## 8.1 O Que É

A assinatura digital é um campo onde o operador assina com o **dedo** (tablet/smartphone) ou **mouse** (computador) para validar a operação.

## 8.2 Quando Aparece

Apenas na etapa de **Conferência**, antes de finalizar a operação.

## 8.3 Como Assinar

1. Na etapa de Conferência, role até o final da página
2. Localize o campo amarelo **"Assinatura do Operador"**
3. Assine com o dedo (no celular/tablet) ou mouse (no computador)
4. Se errar, clique em **"Limpar"** e reassine
5. A assinatura é salva automaticamente

## 8.4 Validação

- A assinatura é **OBRIGATÓRIA** para finalizar a operação
- O sistema impede finalizar sem assinatura
- Mensagem de erro: *"A assinatura do operador é obrigatória para finalizar a operação"*
- A assinatura é vinculada ao operador logado

## 8.5 Validade Jurídica

A assinatura digital garante:
- ✅ Rastreabilidade completa
- ✅ Responsabilidade individual do operador
- ✅ Validade para auditorias
- ✅ Conformidade com normas de qualidade
- ✅ Data e hora do registro

## 8.6 Visualização da Assinatura

### No Painel do Administrador:
- Seção "Conferido por:" com card verde
- Imagem da assinatura clicável (amplia ao clicar)
- Nome do operador responsável
- Badge "Assinatura Validada"

### No Relatório PDF:
- Seção "7. CONFERIDO POR:"
- Imagem da assinatura
- Linha de assinatura
- Nome do operador
- Cargo: "Operador Responsável"

---

# 9. RELATÓRIO PDF

## 9.1 Como Gerar

### Pelo Administrador:
1. Acesse **Operações** no menu lateral
2. Clique na operação desejada
3. Clique no botão azul **"Gerar Relatório PDF"**
4. O PDF é gerado e baixado automaticamente
5. Nome do arquivo: `relatorio_[tipo]_[numero].pdf`

### Pelo Operador:
1. Abra os detalhes da operação
2. Clique em **"Gerar Relatório PDF"**
3. O PDF é baixado no dispositivo

## 9.2 Conteúdo do Relatório

O relatório PDF contém **7 seções** completas e profissionais:

### 📄 Seção 1: Dados da Operação
- Número da carga
- Tipo de operação (Carregamento/Descarregamento)
- Status atual
- Cliente
- Quantidade de itens
- Data de início/recebimento
- Observações gerais

### 📄 Seção 2: Checklist de Conferência
- Tabela profissional com todos os itens
- Resposta de cada item (✓ SIM / ✗ NÃO / — Não verificado)
- Observações de cada item

### 📄 Seção 3: Fotos Obrigatórias
- Foto da Placa
- Foto Carreta Fechada
- Foto Carreta Aberta
- Exibidas lado a lado em grid de 3 colunas

### 📄 Seção 4: Avarias Registradas
- Data e hora de cada avaria
- Descrição detalhada
- Fotos comprobatórias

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

## 9.3 Características do PDF

- ✅ **Formato A4** profissional
- ✅ **Cabeçalho** com logo da Transportuaria Transportes
- ✅ **Numeração de páginas** (Página X de Y)
- ✅ **Rodapé** em todas as páginas
- ✅ **Quebras de página inteligentes** (conteúdo nunca é cortado)
- ✅ **Fotos com proporção correta** (sem distorção)
- ✅ **Margens adequadas** (sem sobreposição)
- ✅ **Visual moderno** e fácil de entender

---

# 10. BOTÃO DE AJUDA

## 10.1 Como Acessar

O botão de ajuda (?) está no **canto inferior direito** de todas as telas do sistema.

## 10.2 Conteúdo do Manual

Ao clicar no botão, abre-se o manual completo com:

- 📖 **Visão Geral do Sistema** - Explicação geral
- 📖 **Tela de Operações** - Como usar a lista de operações
- 📖 **Nova Carga** - Passo a passo para criar operação
- 📖 **Fotos Obrigatórias** - Como tirar as fotos
- 📖 **Registro Fotográfico** - Etapas Antes/Durante/Depois
- 📖 **Checklist de Conferência** - Como preencher
- 📖 **Registro de Avarias** - Como registrar problemas
- 📖 **Etapas da Operação** - Fluxo completo
- 📖 **Dashboard** - Indicadores do administrador
- 📖 **Detalhes da Operação** - Visualização completa
- 📖 **Relatório PDF** - Como gerar e conteúdo
- 📖 **Cadastros** - Gestão de clientes, transportadoras, etc.
- 📖 **Usuários** - Gestão de acessos
- 📖 **Auditoria** - Logs do sistema

## 10.3 Navegação no Manual

- Use o menu lateral para navegar entre seções
- Botões "Anterior" e "Próximo" para navegar sequencialmente
- Clique fora do modal para fechar

---

# 11. SUPORTE TÉCNICO

## 11.1 Canais de Suporte

| Canal | Informação |
|-------|-----------|
| 📧 **E-mail** | suporte@transportuaria.com.br |
| 📱 **Telefone** | (XX) XXXXX-XXXX |
| 💬 **WhatsApp** | (XX) XXXXX-XXXX |
| 🌐 **Sistema** | Botão de Ajuda (?) no canto inferior direito |

## 11.2 Problemas Comuns

### Não Consigo Fazer Login
- Verifique se o usuário e senha estão corretos
- Confirme se o usuário está ativo (contate o administrador)
- Limpe o cache do navegador

### Fotos Não Carregam
- Verifique a conexão com a internet
- Confirme se a foto não é muito grande (máx. 10MB)
- Tente tirar a foto novamente

### Assinatura Não Aparece
- Certifique-se de estar na etapa de Conferência
- Verifique se o campo de assinatura está visível
- Tente limpar e reassinar

### Relatório PDF Não Gera
- Verifique a conexão com a internet
- Confirme se há dados na operação
- Tente gerar novamente

## 11.3 Horários de Suporte

- **Segunda a Sexta:** 08h às 18h
- **Sábado:** 08h às 12h
- **Emergências:** Ligue para o número de plantão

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
| **PWA** | Progressive Web App (aplicativo web progressivo) |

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

## Apêndice D: Requisitos Técnicos

### Para Operadores (Dispositivos Móveis)
- 📱 Smartphone ou tablet com câmera
- 🌐 Navegador moderno (Chrome, Safari, Firefox)
- 📶 Conexão com internet (Wi-Fi ou 4G/5G)
- 🔋 Bateria suficiente para operação

### Para Administradores (Desktop)
- 💻 Computador com navegador moderno
- 🌐 Conexão com internet estável
- 🖥️ Resolução mínima: 1280x720
- 🖨️ Impressora (para relatórios PDF)

---

**Checklist Cargas** - *Sistema de Controle de Cargas Portuárias*  
**Desenvolvido para:** Transportuaria Transportes  
**Manual versão 2.0** - Novembro/2026  
**Todos os direitos reservados** © 2026