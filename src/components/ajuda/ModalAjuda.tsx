import { useState } from 'react'
import {
  X,
  BookOpen,
  Truck,
  Camera,
  ClipboardCheck,
  AlertTriangle,
  CheckCircle,
  FileText,
  Users,
  Shield,
  BarChart3,
  ArrowRight,
  ChevronRight,
  Settings,
  UserCheck,
  Database
} from 'lucide-react'
import { Card } from '@/components/ui/Card'

interface ModalAjudaProps {
  aberto: boolean
  onFechar: () => void
}

interface SecaoManual {
  id: string
  titulo: string
  icone: any
  cor: string
  conteudo: {
    descricao: string
    passos?: string[]
    dicas?: string[]
    observacoes?: string[]
  }[]
}

const SECOES_MANUAL: SecaoManual[] = [
  {
    id: 'visao-geral',
    titulo: 'Visão Geral do Sistema',
    icone: BookOpen,
    cor: 'bg-blue-100 text-blue-800',
    conteudo: [
      {
        descricao: 'O Sistema de Controle de Cargas Portuárias é uma aplicação completa para gerenciar operações de carregamento e descarregamento de cargas em terminais portuários. O sistema possui dois perfis de acesso:',
        passos: [
          '👷 Operador: Responsável por registrar e acompanhar as operações no dia a dia',
          '👨‍💼 Administrador: Responsável por gerenciar cadastros, visualizar relatórios e auditar operações'
        ],
        dicas: [
          'O sistema funciona em tempo real, com sincronização instantânea entre operador e administrador',
          'Todas as operações são registradas com fotos e histórico completo para auditoria'
        ]
      }
    ]
  },
  {
    id: 'operacoes',
    titulo: 'Tela de Operações (Operador)',
    icone: Truck,
    cor: 'bg-green-100 text-green-800',
    conteudo: [
      {
        descricao: 'A tela "Minhas Operações" exibe todas as operações registradas pelo operador logado. Cada operação mostra:',
        passos: [
          'Número da carga (identificador único)',
          'Tipo de operação (Carregamento ou Descarregamento)',
          'Status atual da operação (Recebida, Em Descarga, Em Inspeção, etc.)',
          'Quantidade de avarias registradas (se houver)',
          'Dados do cliente, processo e quantidade de itens',
          'Data e hora de recebimento'
        ],
        dicas: [
          'Clique em qualquer operação para abrir os detalhes e continuar o processo',
          'Use o botão "Carregamento" ou "Descarregamento" no menu lateral para iniciar uma nova operação'
        ]
      }
    ]
  },
  {
    id: 'nova-carga',
    titulo: 'Novo Carregamento / Descarregamento',
    icone: Settings,
    cor: 'bg-purple-100 text-purple-800',
    conteudo: [
      {
        descricao: 'Ao iniciar uma nova operação, você deve preencher os dados iniciais:',
        passos: [
          '1️⃣ Selecione o Tipo de Veículo: Carreta Aberta (Sider), Carreta Fechada (Truck) ou Carreta Container',
          '2️⃣ Selecione o Cliente na lista de cadastros',
          '3️⃣ Preencha a Quantidade de Itens (obrigatório)',
          '4️⃣ Para Container: preencha Número do Container, Número do Processo e Número do Lacre (apenas no descarregamento)',
          '5️⃣ Adicione Observações gerais (opcional)',
          '6️⃣ Envie as Fotos Obrigatórias (Placa, Carreta Fechada e Carreta Aberta)'
        ],
        observacoes: [
          'No Carregamento, o campo "Número do Lacre" não é exibido (apenas no Descarregamento com Container)',
          'As fotos obrigatórias são salvas automaticamente após a criação da carga',
          'O número da carga pode ser gerado automaticamente se não informado'
        ]
      }
    ]
  },
  {
    id: 'fotos-obrigatorias',
    titulo: 'Fotos Obrigatórias',
    icone: Camera,
    cor: 'bg-indigo-100 text-indigo-800',
    conteudo: [
      {
        descricao: 'As fotos obrigatórias documentam o estado inicial do veículo e devem ser tiradas antes de iniciar a operação:',
        passos: [
          '📷 Foto da Placa: Documenta a identificação do veículo',
          '📷 Foto Carreta Fechada: Mostra o estado da carreta com as portas fechadas',
          '📷 Foto Carreta Aberta: Mostra o interior da carreta antes do carregamento/descarregamento'
        ],
        dicas: [
          'Use a câmera do dispositivo para tirar fotos na hora, ou selecione da galeria',
          'As fotos são enviadas automaticamente para o servidor e vinculadas à operação',
          'É possível remover e reenviar fotos antes de confirmar a operação'
        ]
      }
    ]
  },
  {
    id: 'registro-fotografico',
    titulo: 'Registro Fotográfico (Etapas)',
    icone: Camera,
    cor: 'bg-cyan-100 text-cyan-800',
    conteudo: [
      {
        descricao: 'O registro fotográfico é dividido em três etapas para documentar todo o processo:',
        passos: [
          '📸 ANTES (Antes da Descarga/Carregamento): Fotos gerais, lacre, embalagens e pallets iniciais',
          '📸 DURANTE (Durante a Descarga/Carregamento): Fotos dos volumes, embalagens e processo em andamento',
          '📸 DEPOIS (Conferência Final): Fotos da carga descarregada/carregada e do local'
        ],
        dicas: [
          'As etapas "Durante" e "Depois" só ficam disponíveis após avançar as etapas anteriores',
          'Você pode adicionar múltiplas fotos em cada etapa',
          'As fotos podem ser excluídas individualmente se necessário'
        ],
        observacoes: [
          'As fotos obrigatórias (Placa, Carreta Fechada, Carreta Aberta) aparecem em seção separada',
          'O sistema evita duplicação: fotos de avaria não aparecem no registro fotográfico geral'
        ]
      }
    ]
  },
  {
    id: 'checklist',
    titulo: 'Checklist de Conferência',
    icone: ClipboardCheck,
    cor: 'bg-orange-100 text-orange-800',
    conteudo: [
      {
        descricao: 'O checklist é uma lista de verificação que deve ser preenchida durante a etapa de Conferência:',
        passos: [
          '1️⃣ Para cada item, selecione: SIM ✓, NÃO ✗ ou Não verificado',
          '2️⃣ Ao selecionar "NÃO", um campo de observação obrigatória aparece',
          '3️⃣ Descreva detalhadamente o problema encontrado',
          '4️⃣ Para o item "Carga sem avarias", ao marcar "NÃO", o modal de registro de avaria é aberto automaticamente'
        ],
        dicas: [
          'O progresso do checklist é mostrado no topo (ex: 5/10 concluídos)',
          'É possível adicionar observações mesmo em itens marcados como "SIM"',
          'O checklist deve ser concluído antes de finalizar a operação'
        ]
      }
    ]
  },
  {
    id: 'avarias',
    titulo: 'Registro de Avarias',
    icone: AlertTriangle,
    cor: 'bg-red-100 text-red-800',
    conteudo: [
      {
        descricao: 'O registro de avarias pode ser feito de duas formas:',
        passos: [
          '🔴 Botão "Registrar Avaria": Disponível durante toda a operação (após iniciar). Permite registrar avarias a qualquer momento',
          '🔴 Via Checklist: Ao marcar "NÃO" no item "Carga sem avarias", o modal de registro é aberto automaticamente'
        ],
        dicas: [
          'O modal de registro de avaria é UNIFICADO: ambos os métodos usam o mesmo formulário',
          'É obrigatório adicionar pelo menos uma foto e uma descrição da avaria',
          'As fotos são salvas com tipo "avaria" e aparecem apenas no card de avarias (sem duplicação)'
        ],
        observacoes: [
          'Ao registrar uma avaria, o status da carga é automaticamente alterado para "Com Avaria"',
          'É possível registrar múltiplas avarias na mesma operação',
          'As avarias são exibidas no painel administrativo com todas as fotos e descrições'
        ]
      }
    ]
  },
  {
    id: 'etapas',
    titulo: 'Etapas da Operação',
    icone: ArrowRight,
    cor: 'bg-teal-100 text-teal-800',
    conteudo: [
      {
        descricao: 'Cada operação segue um fluxo de etapas pré-definido:',
        passos: [
          '1️⃣ RECEBIDA: Operação criada, aguardando início',
          '2️⃣ DESCARGA: Início do carregamento/descarregamento (botão "Iniciar Carregamento/Descarga")',
          '3️⃣ INSPEÇÃO: Processo em andamento, fotos "Durante" disponíveis',
          '4️⃣ CONFERÊNCIA: Checklist deve ser preenchido, fotos "Depois" disponíveis',
          '5️⃣ FINALIZADA: Operação concluída com sucesso',
          '⚠️ COM AVARIA: Status automático quando há avarias registradas (retorna para Conferência após resolução)'
        ],
        dicas: [
          'O botão de avançar etapa fica no final da página',
          'É possível registrar avarias em qualquer etapa (exceto Recebida e Finalizada)',
          'O botão "Registrar Avaria" fica visível em todas as etapas após o início da operação'
        ]
      }
    ]
  },
  {
    id: 'quantidade-itens',
    titulo: 'Editar Quantidade de Itens',
    icone: Database,
    cor: 'bg-amber-100 text-amber-800',
    conteudo: [
      {
        descricao: 'Durante o Carregamento, é possível ajustar a quantidade real de itens carregados:',
        passos: [
          '1️⃣ Localize o campo "Quantidade de Itens" no cabeçalho da operação',
          '2️⃣ Clique no ícone de lápis (✏️) ao lado do valor',
          '3️⃣ Digite a nova quantidade (mínimo 1)',
          '4️⃣ Clique no botão verde para salvar ou no cinza para cancelar'
        ],
        dicas: [
          'Essa funcionalidade é útil quando não cabe todos os itens inicialmente previstos na carreta',
          'A alteração é salva imediatamente no banco de dados',
          'Disponível apenas em operações de Carregamento (não em Descarregamento)'
        ]
      }
    ]
  },
  {
    id: 'admin-dashboard',
    titulo: 'Dashboard (Administrador)',
    icone: BarChart3,
    cor: 'bg-violet-100 text-violet-800',
    conteudo: [
      {
        descricao: 'O Dashboard apresenta indicadores gerenciais do sistema:',
        passos: [
          '📊 Total de operações por status (Recebidas, Em andamento, Finalizadas)',
          '📊 Total de avarias registradas',
          '📊 Operações por cliente',
          '📊 Gráficos de desempenho mensal'
        ],
        dicas: [
          'Os dados são atualizados em tempo real',
          'Clique nos indicadores para filtrar a lista de operações'
        ]
      }
    ]
  },
  {
    id: 'admin-detalhes',
    titulo: 'Detalhes da Operação (Administrador)',
    icone: FileText,
    cor: 'bg-pink-100 text-pink-800',
    conteudo: [
      {
        descricao: 'A tela de detalhes mostra todas as informações da operação:',
        passos: [
          '📋 Dados gerais: Número, cliente, tipo de veículo, quantidade de itens',
          '📋 Timeline: Histórico completo de eventos com data/hora',
          '📋 Checklist: Todas as respostas do checklist de conferência',
          '📋 Avarias: Lista completa com fotos e descrições',
          '📋 Fotos Obrigatórias: Placa, Carreta Fechada e Carreta Aberta em card separado',
          '📋 Registro Fotográfico: Fotos das etapas (Antes, Durante, Depois)'
        ],
        dicas: [
          'Clique em qualquer foto para visualizar em tamanho ampliado',
          'O botão "Gerar Relatório PDF" cria um documento completo da operação',
          'O botão "Excluir" remove permanentemente a operação e todos os dados relacionados'
        ],
        observacoes: [
          'As fotos de avaria aparecem apenas no card "Avarias Registradas" (sem duplicação)',
          'O status "Finalizada" é exibido mesmo quando há avarias, se a operação foi concluída',
          'Campos como "Número do Processo" e "Rua/Local" são ocultos para Carreta Aberta/Fechada'
        ]
      }
    ]
  },
  {
    id: 'relatorio-pdf',
    titulo: 'Relatório PDF',
    icone: FileText,
    cor: 'bg-rose-100 text-rose-800',
    conteudo: [
      {
        descricao: 'O relatório PDF contém todas as informações da operação em formato imprimível:',
        passos: [
          '1️⃣ Cabeçalho: Tipo de operação, data de geração',
          '2️⃣ Dados da Operação: Número, cliente, status, quantidade',
          '3️⃣ Checklist de Conferência: Tabela com todas as respostas',
          '4️⃣ Avarias Registradas: Descrição e fotos de cada avaria',
          '5️⃣ Registro Fotográfico: Fotos agrupadas por etapa',
          '6️⃣ Timeline: Histórico completo de eventos'
        ],
        dicas: [
          'O relatório é gerado automaticamente e baixado no dispositivo',
          'As fotos são incluídas no PDF em tamanho adequado para visualização',
          'O nome do arquivo segue o padrão: relatorio_[tipo]_[numero].pdf'
        ],
        observacoes: [
          'As fotos de avaria aparecem apenas na seção "Avarias Registradas" (sem duplicação no Registro Fotográfico)',
          'Campos "Número do Processo" e "Rua/Local" foram removidos do relatório para operações Sider/Truck',
          'A observação da avaria foi removida do PDF (mantendo apenas Data, Descrição e Fotos)'
        ]
      }
    ]
  },
  {
    id: 'cadastros',
    titulo: 'Cadastros (Administrador)',
    icone: Users,
    cor: 'bg-sky-100 text-sky-800',
    conteudo: [
      {
        descricao: 'A seção de Cadastros permite gerenciar os dados mestre do sistema:',
        passos: [
          '👥 Clientes: Cadastro de empresas portuárias e clientes',
          '🚛 Transportadoras: Empresas de transporte cadastradas',
          '👨‍✈️ Motoristas: Motoristas vinculados às transportadoras',
          '🚗 Veículos: Veículos disponíveis para operações'
        ],
        dicas: [
          'Os cadastros alimentam as listas de seleção nas telas de operação',
          'É possível ativar/desativar cadastros sem excluí-los',
          'Cadastros desativados não aparecem nas listas de seleção'
        ]
      }
    ]
  },
  {
    id: 'usuarios',
    titulo: 'Usuários (Administrador)',
    icone: UserCheck,
    cor: 'bg-emerald-100 text-emerald-800',
    conteudo: [
      {
        descricao: 'Gerenciamento de usuários do sistema:',
        passos: [
          '👤 Criar novos usuários (Operador ou Administrador)',
          '✏️ Editar dados e perfil de acesso',
          '🔒 Ativar/Desativar usuários',
          '🔄 Redefinir senhas'
        ],
        dicas: [
          'Operadores só visualizam suas próprias operações',
          'Administradores têm acesso completo ao sistema',
          'É possível criar múltiplos operadores para diferentes turnos'
        ]
      }
    ]
  },
  {
    id: 'auditoria',
    titulo: 'Auditoria (Administrador)',
    icone: Shield,
    cor: 'bg-slate-100 text-slate-800',
    conteudo: [
      {
        descricao: 'A seção de Auditoria registra todas as ações importantes do sistema:',
        passos: [
          '📝 Login/Logout de usuários',
          '📝 Criação e edição de operações',
          '📝 Registro de avarias',
          '📝 Exclusão de dados',
          '📝 Alterações de status'
        ],
        dicas: [
          'Os registros de auditoria são imutáveis (não podem ser alterados)',
          'É possível filtrar por usuário, data e tipo de ação',
          'A auditoria é essencial para compliance e investigações'
        ]
      }
    ]
  }
]

export function ModalAjuda({ aberto, onFechar }: ModalAjudaProps) {
  const [secaoAtiva, setSecaoAtiva] = useState<string>('visao-geral')

  if (!aberto) return null

  const secaoAtual = SECOES_MANUAL.find(s => s.id === secaoAtiva)

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-xl w-[95%] sm:w-[90%] md:w-[85%] lg:max-w-6xl max-h-[95vh] sm:max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header compacto no topo */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <div className="min-w-0">
              <h2 className="font-bold text-gray-900 text-sm sm:text-base truncate">Manual de Uso</h2>
              <p className="text-xs text-gray-500 hidden sm:block">Sistema de Controle de Cargas</p>
            </div>
          </div>
          <button
            onClick={onFechar}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Layout adaptativo: coluna no mobile, linha no desktop */}
        <div className="flex flex-col md:flex-row flex-1 min-h-0">
          {/* Sidebar com navegação */}
          <div className="w-full md:w-72 lg:w-80 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200 overflow-y-auto flex-shrink-0 max-h-[40vh] md:max-h-none">
            <nav className="p-2 space-y-1">
              {SECOES_MANUAL.map((secao) => {
                const Icone = secao.icone
                const ativo = secaoAtiva === secao.id
                return (
                  <button
                    key={secao.id}
                    onClick={() => setSecaoAtiva(secao.id)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs sm:text-sm transition-colors ${
                      ativo
                        ? 'bg-blue-100 text-blue-800 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icone className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1 truncate">{secao.titulo}</span>
                    {ativo && <ChevronRight className="w-4 h-4 flex-shrink-0" />}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Conteúdo principal */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            {/* Header da seção */}
            <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-b border-gray-200 bg-white flex-shrink-0">
              {secaoAtual && (
                <>
                  <div className={`p-2 rounded-lg ${secaoAtual.cor} flex-shrink-0`}>
                    <secaoAtual.icone className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <h3 className="text-sm sm:text-lg font-bold text-gray-900 truncate">
                    {secaoAtual.titulo}
                  </h3>
                </>
              )}
            </div>

            {/* Conteúdo scrollável */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6">
              {secaoAtual && (
                <div className="space-y-4 sm:space-y-6">
                  {secaoAtual.conteudo.map((bloco, index) => (
                    <Card key={index} className="border border-gray-200">
                      <div className="space-y-3 sm:space-y-4 p-3 sm:p-4">
                        {/* Descrição */}
                        <p className="text-gray-700 leading-relaxed text-xs sm:text-sm">
                          {bloco.descricao}
                        </p>

                        {/* Passos */}
                        {bloco.passos && bloco.passos.length > 0 && (
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                              <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600 flex-shrink-0" />
                              Passo a Passo
                            </h4>
                            <ul className="space-y-1.5 sm:space-y-2">
                              {bloco.passos.map((passo, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                                  <span className="text-blue-600 font-medium mt-0.5 flex-shrink-0">•</span>
                                  <span>{passo}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Dicas */}
                        {bloco.dicas && bloco.dicas.length > 0 && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 sm:p-3">
                            <h4 className="text-xs sm:text-sm font-bold text-blue-900 mb-1.5 sm:mb-2 flex items-center gap-2">
                              <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                              Dicas Importantes
                            </h4>
                            <ul className="space-y-1 sm:space-y-1.5">
                              {bloco.dicas.map((dica, i) => (
                                <li key={i} className="text-xs sm:text-sm text-blue-800 flex items-start gap-2">
                                  <span className="flex-shrink-0">💡</span>
                                  <span>{dica}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Observações */}
                        {bloco.observacoes && bloco.observacoes.length > 0 && (
                          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 sm:p-3">
                            <h4 className="text-xs sm:text-sm font-bold text-amber-900 mb-1.5 sm:mb-2 flex items-center gap-2">
                              <AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                              Observações
                            </h4>
                            <ul className="space-y-1 sm:space-y-1.5">
                              {bloco.observacoes.map((obs, i) => (
                                <li key={i} className="text-xs sm:text-sm text-amber-800 flex items-start gap-2">
                                  <span className="flex-shrink-0">⚠️</span>
                                  <span>{obs}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Footer com navegação */}
            <div className="p-3 sm:p-4 border-t border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 flex-shrink-0">
              <div className="text-xs text-gray-500 text-center sm:text-left">
                Sistema de Controle de Cargas Portuárias v1.0
              </div>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => {
                    const idx = SECOES_MANUAL.findIndex(s => s.id === secaoAtiva)
                    if (idx > 0) setSecaoAtiva(SECOES_MANUAL[idx - 1].id)
                  }}
                  disabled={SECOES_MANUAL.findIndex(s => s.id === secaoAtiva) === 0}
                  className="px-3 py-1.5 text-xs sm:text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => {
                    const idx = SECOES_MANUAL.findIndex(s => s.id === secaoAtiva)
                    if (idx < SECOES_MANUAL.length - 1) setSecaoAtiva(SECOES_MANUAL[idx + 1].id)
                  }}
                  disabled={SECOES_MANUAL.findIndex(s => s.id === secaoAtiva) === SECOES_MANUAL.length - 1}
                  className="px-3 py-1.5 text-xs sm:text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Próximo →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}