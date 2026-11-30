import { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Package,
  AlertTriangle,
  ClipboardCheck,
  Image as ImageIcon,
  Clock,
  CheckCircle,
  XCircle,
  HelpCircle,
  FileText,
  Loader2,
  Trash2,
  User,
  ZoomIn,
  Camera,
  PenTool,
  Lock
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { ImageModal } from '@/components/ui/ImageModal'
import { buscarCargaDetalhe, excluirCarga } from '@/services/cargaService'
import { buscarChecklist } from '@/services/checklistService'
import { buscarAvariasDaCarga } from '@/services/avariaService'
import { buscarHistorico } from '@/services/historicoService'
import { buscarFotosDaCarga } from '@/services/fotoService'
import { gerarRelatorioPDF } from '@/utils/gerarPDF'
import { buscarDadosRelatorio } from '@/services/relatorioService'
import { STATUS_CARGA_LABELS, STATUS_CARGA_CORES } from '@/constants/status'
import { TIPOS_AVARIA_LABELS } from '@/constants/tipos-avaria'
import { formatarDataHora } from '@/utils/formatters'
import { supabase } from '@/lib/supabase'
import type { CargaResumo, ChecklistResposta, Avaria, HistoricoCarga, Foto, TipoFoto } from '@/types'

function formatarNumeroCargaExibicao(valor: string | null | undefined): string {
  if (!valor) return '—'
  if (valor.startsWith('N/A-')) {
    return valor.replace('N/A-', '')
  }
  return valor
}

const TIPOS_FOTOS_OBRIGATORIAS = ['placa', 'carreta_fechada', 'carreta_aberta']
const LABELS_FOTOS_OBRIGATORIAS: Record<string, string> = {
  placa: 'Foto da Placa',
  carreta_fechada: 'Foto Carreta Fechada',
  carreta_aberta: 'Foto Carreta Aberta',
  avaria: 'Foto da Avaria',
}

export function DetalheCargaPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [carregando, setCarregando] = useState(true)
  const [excluindo, setExcluindo] = useState(false)
  const [gerandoPDF, setGerandoPDF] = useState(false)
  const [carga, setCarga] = useState<CargaResumo | null>(null)
  const [checklist, setChecklist] = useState<ChecklistResposta[]>([])
  const [avarias, setAvarias] = useState<Avaria[]>([])
  const [historico, setHistorico] = useState<HistoricoCarga[]>([])
  const [fotos, setFotos] = useState<Foto[]>([])
  const [nomeOperador, setNomeOperador] = useState<string>('—')
  const [fotoExpandida, setFotoExpandida] = useState<Foto | null>(null)
  const [assinaturaExpandida, setAssinaturaExpandida] = useState<string | null>(null)

  // ✅ NOVOS ESTADOS: Modal de confirmação de senha para exclusão
  const [modalSenhaAberto, setModalSenhaAberto] = useState(false)
  const [senhaAdmin, setSenhaAdmin] = useState('')
  const [erroSenha, setErroSenha] = useState('')
  const [validandoSenha, setValidandoSenha] = useState(false)

  useEffect(() => {
    async function carregar() {
      if (!id) return
      setCarregando(true)
      const [resCarga, resCheck, resAvar, resHist, resFoto] = await Promise.all([
        buscarCargaDetalhe(id),
        buscarChecklist(id),
        buscarAvariasDaCarga(id),
        buscarHistorico(id),
        buscarFotosDaCarga(id)
      ])
      setCarga(resCarga.data)
      setChecklist(resCheck.data || [])
      setAvarias(resAvar.data || [])
      setHistorico(resHist.data || [])
      setFotos(resFoto.data || [])
        let usuarioId = resCarga.data?.criado_por
        if (!usuarioId && resCheck.data && resCheck.data.length > 0) {
          const itemComUsuario = resCheck.data.find(item => item.usuario_id)
          if (itemComUsuario) usuarioId = itemComUsuario.usuario_id
        }
        if (!usuarioId && resHist.data && resHist.data.length > 0) {
          const eventoComUsuario = resHist.data.find(evento => evento.usuario_id)
          if (eventoComUsuario) usuarioId = eventoComUsuario.usuario_id
        }
        if (usuarioId) {
          const { data: usuarioData } = await supabase
            .from('usuarios')
            .select('nome')
            .eq('id', usuarioId)
            .single()
          if (usuarioData) setNomeOperador(usuarioData.nome)
        }
        setCarregando(false)
      }
      carregar()
    }, [id])

  const ehCarregamento = carga?.tipo_carga === 'carregamento'

  const foiFinalizada = useMemo(() => {
    if (!historico) return false
    return historico.some(h =>
      h.descricao.toLowerCase().includes('finalizad') ||
      h.descricao.toLowerCase().includes('concluíd')
    )
  }, [historico])

  const statusExibicao = useMemo(() => {
    if (!carga) return 'Carregando...'
    if (carga.status === 'finalizada') return 'Finalizada'
    if (carga.status === 'com_avaria' && foiFinalizada) return 'Finalizada'
    if (ehCarregamento && carga.status === 'recebida') return 'Efetuado'
    return STATUS_CARGA_LABELS[carga.status] || carga.status
  }, [carga?.status, foiFinalizada, ehCarregamento])

  const corStatus = useMemo(() => {
    if (!carga) return 'bg-gray-100 text-gray-800'
    if (statusExibicao === 'Finalizada') return 'bg-green-100 text-green-800'
    if (statusExibicao === 'Com Avaria') return 'bg-red-100 text-red-800'
    return STATUS_CARGA_CORES[carga.status] || 'bg-gray-100 text-gray-800'
  }, [statusExibicao, carga?.status])

  const cargaComTipo = carga as CargaResumo & { tipo_veiculo?: string }
  const tipoVeiculoSalvo = cargaComTipo?.tipo_veiculo

  const ehValorPlaceholder = (valor: string | null | undefined): boolean => {
    if (!valor || valor.trim() === '') return true
    if (valor === 'N/A') return true
    if (valor.startsWith('N/A-')) return true
    return false
  }

  const ehSiderOuTruck = useMemo(() => {
    if (!carga) return false
    return (
      tipoVeiculoSalvo === 'sider' ||
      tipoVeiculoSalvo === 'truck' ||
      (ehValorPlaceholder(carga.numero_carga) &&
        ehValorPlaceholder(carga.nota_fiscal) &&
        ehValorPlaceholder(carga.destino))
    )
  }, [carga, tipoVeiculoSalvo])

  const labelTipoVeiculo = useMemo(() => {
    if (!carga) return 'Carreta Container'
    if (tipoVeiculoSalvo === 'sider') return 'Carreta Aberta'
    if (tipoVeiculoSalvo === 'truck') return 'Carreta Fechada'
    if (tipoVeiculoSalvo === 'container') return 'Carreta Container'
    if (ehSiderOuTruck) return 'Carreta Aberta/Fechada'
    return 'Carreta Container'
  }, [tipoVeiculoSalvo, ehSiderOuTruck])

  const fotosObrigatorias = useMemo(() => {
    if (!fotos) return []
    return fotos.filter(f => TIPOS_FOTOS_OBRIGATORIAS.includes(f.tipo))
  }, [fotos])

  const fotosGerais = useMemo(() => {
    if (!fotos) return []
    return fotos.filter(f => !TIPOS_FOTOS_OBRIGATORIAS.includes(f.tipo) && f.tipo !== 'avaria')
  }, [fotos])

  const fotosAvaria = useMemo(() => {
    if (!fotos) return []
    return fotos.filter(f => f.tipo === 'avaria')
  }, [fotos])

  const assinaturaUrl = (carga as any)?.assinatura_url || null
  const nomeOperadorAssinatura = (carga as any)?.operador_nome || nomeOperador

  if (carregando) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!carga) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-red-600 mb-2">Carga não encontrada</h2>
        <p className="text-gray-500 mb-4">Não foi possível carregar os dados desta operação.</p>
        <Button onClick={() => navigate('/admin/cargas')}>Voltar para Operações</Button>
      </div>
    )
  }

  async function handleGerarPDF() {
    if (!id) return
    setGerandoPDF(true)
    const dados = await buscarDadosRelatorio(id)
    if (!dados) {
      alert('Erro ao carregar dados para o relatório.')
      setGerandoPDF(false)
      return
    }
    try {
      await gerarRelatorioPDF(dados)
    } catch (error) {
      console.error('Erro ao gerar PDF:', error)
      alert('Erro ao gerar o PDF. Verifique o console.')
    } finally {
      setGerandoPDF(false)
    }
  }

  // ✅ Abre o modal de confirmação de senha (não exclui diretamente)
  function handleExcluir() {
    if (!carga) return
    setSenhaAdmin('')
    setErroSenha('')
    setModalSenhaAberto(true)
  }

  function fecharModalSenha() {
    if (validandoSenha || excluindo) return
    setModalSenhaAberto(false)
    setSenhaAdmin('')
    setErroSenha('')
  }

  // ✅ Valida a senha do admin logado e, se correta, executa a exclusão
  async function handleConfirmarExclusao() {
    if (!carga) return
    if (!senhaAdmin) {
      setErroSenha('Digite a senha para confirmar a exclusão.')
      return
    }

    setValidandoSenha(true)
    setErroSenha('')

    try {
      // Obtém o e-mail do usuário autenticado
      const { data: { user } } = await supabase.auth.getUser()
      const email = user?.email

      if (!email) {
        throw new Error('Não foi possível identificar o usuário logado.')
      }

      // Valida a senha via RPC (compara com o hash do Supabase Auth, sem deslogar)
      const { data: valido, error: erroRpc } = await supabase.rpc('validar_senha_usuario', {
        p_email: email,
        p_senha: senhaAdmin
      })

      if (erroRpc) {
        throw new Error('Erro ao validar senha. Verifique a função no banco.')
      }

      if (!valido) {
        setErroSenha('Senha incorreta. Tente novamente.')
        setValidandoSenha(false)
        return
      }

      // ✅ Senha correta → executa a exclusão
      setExcluindo(true)
      const { error } = await excluirCarga(carga.id)
      setExcluindo(false)
      setValidandoSenha(false)

      if (error) {
        alert('Erro ao excluir carga: ' + error.message)
        return
      }

      setModalSenhaAberto(false)
      alert('Operação excluída com sucesso!')
      navigate('/admin/cargas')
    } catch (error: any) {
      console.error('Erro ao excluir:', error)
      setErroSenha(error.message || 'Erro ao confirmar a exclusão.')
      setValidandoSenha(false)
      setExcluindo(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <button
        onClick={() => navigate('/admin/cargas')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar para listagem
      </button>

      <Card className="mb-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="w-6 h-6 text-blue-600" />
              {ehCarregamento ? 'Carregamento' : 'Descarregamento'} {formatarNumeroCargaExibicao(carga.numero_carga)}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {ehCarregamento ? 'Efetuado em' : 'Recebida em'} {formatarDataHora(carga.data_hora_recebimento)}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <User className="w-3 h-3 text-gray-400" />
              <p className="text-sm text-gray-600">
                <span className="font-medium">Operador:</span> {nomeOperador}
              </p>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge className={`${ehCarregamento ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                {ehCarregamento ? 'Carregamento' : 'Descarregamento'}
              </Badge>
              <Badge className="bg-gray-100 text-gray-800">
                {labelTipoVeiculo}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`text-sm px-3 py-1 ${corStatus}`}>
              {statusExibicao}
            </Badge>
            <Button
              onClick={handleGerarPDF}
              disabled={gerandoPDF}
              size="sm"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {gerandoPDF ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Gerando...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Gerar Relatório PDF
                </>
              )}
            </Button>
            <Button
              onClick={handleExcluir}
              disabled={excluindo}
              size="sm"
              variant="danger"
              className="flex items-center gap-2"
            >
              {excluindo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              {excluindo ? 'Excluindo...' : 'Excluir'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InfoCard icone={<Package className="w-4 h-4 text-blue-600" />} label="Cliente" value={carga.cliente_nome} />
          {!ehSiderOuTruck && (
            <InfoCard icone={<Package className="w-4 h-4 text-blue-600" />} label="Número do Container" value={formatarNumeroCargaExibicao(carga.numero_carga)} destaque />
          )}
          <InfoCard icone={<Package className="w-4 h-4 text-blue-600" />} label="Quantidade de Itens" value={String(carga.quantidade_volumes)} />
          {!ehSiderOuTruck && (
            <InfoCard icone={<Package className="w-4 h-4 text-blue-600" />} label="Número do Processo" value={carga.nota_fiscal} />
          )}
          {!ehSiderOuTruck && (
            <InfoCard icone={<Package className="w-4 h-4 text-blue-600" />} label="Rua / Local" value={carga.destino} full />
          )}
        </div>

        {carga.observacoes && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Observações</p>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{carga.observacoes}</p>
          </div>
        )}
      </Card>

      <Card className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-gray-900">Timeline</h2>
        </div>
        {historico.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">Nenhum evento registrado</p>
        ) : (
          <div className="relative pl-6 border-l-2 border-blue-200 space-y-4">
            {historico.map((evento) => (
              <div key={evento.id} className="relative">
                <div className="absolute -left-[29px] top-1 w-4 h-4 rounded-full bg-blue-500 border-2 border-white" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{evento.descricao}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatarDataHora(evento.data_hora)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <ClipboardCheck className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-gray-900">Checklist de Conferência</h2>
        </div>
        {checklist.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">Checklist não iniciado</p>
        ) : (
          <div className="space-y-2">
            {checklist
              .filter(item => !(ehCarregamento && item.item === 'Lacre conferido'))
              .map((item) => {
                const IconeComponent = item.resposta === 'ok' ? CheckCircle : item.resposta === 'nao_ok' ? XCircle : HelpCircle
                const cor = item.resposta === 'ok' ? 'text-green-600' : item.resposta === 'nao_ok' ? 'text-red-600' : 'text-gray-400'
                const label = item.resposta === 'ok' ? 'SIM' : item.resposta === 'nao_ok' ? 'NÃO' : 'Não verificado'
                return (
                  <div key={item.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.item}</p>
                      {item.observacao && <p className="text-xs text-gray-600 mt-1 italic">"{item.observacao}"</p>}
                    </div>
                    <div className={`flex items-center gap-1 ${cor}`}>
                      <IconeComponent className="w-4 h-4" />
                      <span className="text-xs font-medium">{label}</span>
                    </div>
                  </div>
                )
              })}
          </div>
        )}
      </Card>

      {avarias.length > 0 && (
        <Card className="mb-6 border-red-200">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h2 className="text-lg font-bold text-red-900">Avarias Registradas ({avarias.length})</h2>
          </div>
          <div className="space-y-3">
            {avarias.map((avaria) => (
              <div key={avaria.id} className="p-4 bg-red-50 rounded-lg border border-red-100">
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-red-100 text-red-800">
                    {TIPOS_AVARIA_LABELS[avaria.tipo as keyof typeof TIPOS_AVARIA_LABELS] || avaria.tipo}
                  </Badge>
                  <span className="text-xs text-gray-500">{formatarDataHora(avaria.data_hora)}</span>
                </div>
                <p className="text-sm font-medium text-gray-900">{avaria.descricao}</p>
                {avaria.observacao && <p className="text-xs text-gray-600 mt-2 italic">"{avaria.observacao}"</p>}
              </div>
            ))}
          </div>
          {fotosAvaria.length > 0 && (
            <div className="mt-4 pt-4 border-t border-red-100">
              <p className="text-sm font-semibold text-red-900 mb-3 flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Fotos das Avarias ({fotosAvaria.length})
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {fotosAvaria.map((foto) => (
                  <div
                    key={foto.id}
                    className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden border cursor-pointer hover:shadow-lg transition-shadow group"
                    onClick={() => setFotoExpandida(foto)}
                  >
                    <img src={foto.url || ''} alt="Foto da avaria" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {fotosObrigatorias.length > 0 && (
        <Card className="mb-6 border-2 border-blue-200 bg-blue-50/30">
          <div className="flex items-center gap-3 mb-4">
            <Camera className="w-6 h-6 text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900">Fotos Obrigatórias</h2>
            <Badge className="bg-blue-100 text-blue-800 text-xs">{fotosObrigatorias.length} foto(s)</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FotoObrigatoriaCard
              foto={fotosObrigatorias.find(f => f.tipo === ('placa' as TipoFoto))}
              label="Foto da Placa *"
              onClick={() => { const foto = fotosObrigatorias.find(f => f.tipo === ('placa' as TipoFoto)); if (foto) setFotoExpandida(foto) }}
            />
            <FotoObrigatoriaCard
              foto={fotosObrigatorias.find(f => f.tipo === ('carreta_fechada' as TipoFoto))}
              label="Foto Carreta Fechada *"
              onClick={() => { const foto = fotosObrigatorias.find(f => f.tipo === ('carreta_fechada' as TipoFoto)); if (foto) setFotoExpandida(foto) }}
            />
            <FotoObrigatoriaCard
              foto={fotosObrigatorias.find(f => f.tipo === ('carreta_aberta' as TipoFoto))}
              label="Foto Carreta Aberta *"
              onClick={() => { const foto = fotosObrigatorias.find(f => f.tipo === ('carreta_aberta' as TipoFoto)); if (foto) setFotoExpandida(foto) }}
            />
          </div>
        </Card>
      )}

      {fotosGerais.length > 0 && (
        <Card className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <ImageIcon className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900">Registro Fotográfico ({fotosGerais.length})</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {fotosGerais.map((foto) => (
              <div
                key={foto.id}
                className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden border cursor-pointer hover:shadow-lg transition-shadow group"
                onClick={() => setFotoExpandida(foto)}
              >
                <img src={foto.url || ''} alt={foto.tipo} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <p className="text-white text-xs truncate">{foto.etapa || '—'}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {assinaturaUrl && (
        <Card className="mb-6 border-2 border-green-200 bg-green-50/30">
          <div className="flex items-center gap-3 mb-4">
            <PenTool className="w-6 h-6 text-green-700" />
            <h2 className="text-lg font-bold text-gray-900">Conferido por:</h2>
            <Badge className="bg-green-100 text-green-800 text-xs">Assinatura Validada</Badge>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setAssinaturaExpandida(assinaturaUrl)}
            >
              <img
                src={assinaturaUrl}
                alt="Assinatura do operador"
                className="max-w-xs h-auto mx-auto"
              />
            </div>
            <div className="mt-4 pt-3 border-t border-gray-200">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Operador Responsável</p>
              <p className="text-sm font-medium text-gray-900 mt-1">{nomeOperadorAssinatura}</p>
            </div>
          </div>
        </Card>
      )}

      {fotoExpandida && (
        <ImageModal
          url={fotoExpandida.url || ''}
          alt={`${LABELS_FOTOS_OBRIGATORIAS[fotoExpandida.tipo] || fotoExpandida.tipo.replace('_', ' ')} - ${fotoExpandida.etapa || ''}`}
          onClose={() => setFotoExpandida(null)}
        />
      )}

      {assinaturaExpandida && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setAssinaturaExpandida(null)}
        >
          <div className="relative max-w-2xl w-full bg-white rounded-lg p-6" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setAssinaturaExpandida(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕ Fechar
            </button>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Conferido por:</h3>
            <img
              src={assinaturaExpandida}
              alt="Assinatura do operador"
              className="w-full h-auto rounded-lg border border-gray-200"
            />
            <div className="mt-4 pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-700">
                <strong>Operador:</strong> {nomeOperadorAssinatura}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ✅ MODAL DE CONFIRMAÇÃO DE SENHA PARA EXCLUSÃO */}
      {modalSenhaAberto && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={fecharModalSenha}
        >
          <div
            className="relative w-full max-w-md bg-white rounded-lg shadow-xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Confirmar Exclusão</h3>
                  <p className="text-xs text-gray-500">Ação irreversível</p>
                </div>
              </div>

              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm font-medium text-red-800 mb-2">
                  ⚠️ Esta ação NÃO pode ser desfeita e excluirá permanentemente:
                </p>
                <ul className="text-xs text-red-700 space-y-1 list-disc list-inside">
                  <li>Dados da carga <strong>{formatarNumeroCargaExibicao(carga.numero_carga)}</strong></li>
                  <li>Checklist e avarias</li>
                  <li>Fotos e histórico</li>
                  <li>Assinatura digital</li>
                </ul>
              </div>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Digite sua senha de administrador para confirmar:
              </label>
              <input
                type="password"
                value={senhaAdmin}
                onChange={(e) => {
                  setSenhaAdmin(e.target.value)
                  if (erroSenha) setErroSenha('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !validandoSenha && !excluindo) {
                    handleConfirmarExclusao()
                  }
                }}
                placeholder="Senha do administrador"
                autoFocus
                disabled={validandoSenha || excluindo}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-60"
              />

              {erroSenha && (
                <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {erroSenha}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 px-6 pb-6">
              <Button
                type="button"
                variant="outline"
                onClick={fecharModalSenha}
                disabled={validandoSenha || excluindo}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleConfirmarExclusao}
                disabled={validandoSenha || excluindo || !senhaAdmin}
                className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
              >
                {validandoSenha || excluindo ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {excluindo ? 'Excluindo...' : 'Validando...'}
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Confirmar Exclusão
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FotoObrigatoriaCard({ foto, label, onClick }: { foto: Foto | undefined; label: string; onClick: () => void }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="p-3 bg-gray-50 border-b border-gray-200">
        <p className="text-sm font-semibold text-gray-900">{label}</p>
      </div>
      {foto ? (
        <div className="relative aspect-square bg-gray-100 cursor-pointer hover:shadow-lg transition-shadow group" onClick={onClick}>
          <img src={foto.url || ''} alt={label} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
            <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      ) : (
        <div className="aspect-square bg-gray-100 flex items-center justify-center">
          <p className="text-sm text-gray-400">Não disponível</p>
        </div>
      )}
    </div>
  )
}

function InfoCard({ icone, label, value, destaque = false, full = false }: { icone: React.ReactNode; label: string; value: string | null; destaque?: boolean; full?: boolean }) {
  return (
    <div className={`${full ? 'md:col-span-2' : ''} flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100`}>
      <div className="flex-shrink-0 mt-0.5">{icone}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
        <p className={`font-medium mt-0.5 break-words ${destaque ? 'text-lg text-blue-700 font-bold' : 'text-gray-900'}`}>{value || '—'}</p>
      </div>
    </div>
  )
}