import { useEffect, useState, useMemo, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Package,
  ClipboardCheck,
  Image as ImageIcon,
  Container,
  Hash,
  MapPin,
  Layers,
  Camera,
  ZoomIn,
  X,
  Loader2
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { buscarCargaDetalhe, avancarEtapa } from '@/services/cargaService'
import { buscarChecklist, atualizarResposta, calcularEstatisticas } from '@/services/checklistService'
import { buscarFotosDaCarga } from '@/services/fotoService'
import { buscarAvariasDaCarga } from '@/services/avariaService'
import { ChecklistItem } from '@/components/checklist/ChecklistItem'
import { ChecklistProgresso } from '@/components/checklist/ChecklistProgresso'
import { FotoUploader } from '@/components/fotos/FotoUploader'
import { GaleriaFotos } from '@/components/fotos/GaleriaFotos'
import { AssinaturaDigital } from '@/components/assinatura/AssinaturaDigital'
import { STATUS_CARGA_LABELS, STATUS_CARGA_CORES } from '@/constants/status'
import { formatarDataHora } from '@/utils/formatters'
import { supabase } from '@/lib/supabase'
import type { CargaResumo, StatusCarga, ChecklistResposta, RespostaChecklist, TipoFoto, Foto, Avaria } from '@/types'

type TipoOperacao = 'carregamento' | 'descarregamento'
type TipoFotoObrigatoria = 'placa' | 'carreta_fechada' | 'carreta_aberta' | 'lacre'

interface FotoAvariaInfo {
  url: string
  caminhoStorage: string
}

interface TextosEtapa {
  proximo: StatusCarga
  label: string
  cor: string
}

const ETAPAS_POR_TIPO: Record<TipoOperacao, Record<StatusCarga, TextosEtapa | null>> = {
  carregamento: {
    recebida: { proximo: 'descarga', label: 'Iniciar Carregamento', cor: 'bg-blue-600 hover:bg-blue-700' },
    descarga: { proximo: 'inspecao', label: 'Iniciar Inspeção', cor: 'bg-purple-600 hover:bg-purple-700' },
    inspecao: { proximo: 'conferencia', label: 'Iniciar Conferência', cor: 'bg-orange-600 hover:bg-orange-700' },
    conferencia: { proximo: 'finalizada', label: 'Finalizar Carregamento', cor: 'bg-green-600 hover:bg-green-700' },
    finalizada: null,
    com_avaria: { proximo: 'conferencia', label: 'Prosseguir para Conferência', cor: 'bg-orange-600 hover:bg-orange-700' },
  },
  descarregamento: {
    recebida: { proximo: 'descarga', label: 'Iniciar Descarga', cor: 'bg-blue-600 hover:bg-blue-700' },
    descarga: { proximo: 'inspecao', label: 'Iniciar Inspeção', cor: 'bg-purple-600 hover:bg-purple-700' },
    inspecao: { proximo: 'conferencia', label: 'Iniciar Conferência', cor: 'bg-orange-600 hover:bg-orange-700' },
    conferencia: { proximo: 'finalizada', label: 'Finalizar Descarregamento', cor: 'bg-green-600 hover:bg-green-700' },
    finalizada: null,
    com_avaria: { proximo: 'conferencia', label: 'Prosseguir para Conferência', cor: 'bg-orange-600 hover:bg-orange-700' },
  }
}

const TEXTOS_FOTOS: Record<TipoOperacao, {
  titulo: string
  antes: { titulo: string; badge: string; tipoFoto: TipoFoto }
  durante: { titulo: string; badge: string; tipoFoto: TipoFoto }
  depois: { titulo: string; badge: string; tipoFoto: TipoFoto }
}> = {
  carregamento: {
    titulo: 'Registro Fotográfico - Carregamento',
    antes: { titulo: '📸 Antes do Carregamento', badge: 'Geral, Embalagem, Pallets', tipoFoto: 'geral_carga' },
    durante: { titulo: '📸 Durante o Carregamento', badge: 'Volumes, Embalagens, Processo', tipoFoto: 'descarga' },
    depois: { titulo: '📸 Depois / Conferência Final do Carregamento', badge: 'Carga carregada, Local', tipoFoto: 'carga_descarregada' }
  },
  descarregamento: {
    titulo: 'Registro Fotográfico - Descarregamento',
    antes: { titulo: '📸 Antes da Descarga', badge: 'Geral, Lacre, Embalagem, Pallets', tipoFoto: 'geral_carga' },
    durante: { titulo: '📸 Durante a Descarga', badge: 'Volumes, Embalagens, Processo', tipoFoto: 'descarga' },
    depois: { titulo: '📸 Depois / Conferência Final da Descarga', badge: 'Carga descarregada, Local', tipoFoto: 'carga_descarregada' }
  }
}

function ehValorPlaceholder(valor: string | null | undefined): boolean {
  if (!valor || valor.trim() === '') return true
  if (valor === 'N/A') return true
  if (valor.startsWith('N/A-')) return true
  return false
}

function ehCarretaAbertaOuFechada(carga: CargaResumo): boolean {
  const tipoVeiculoSalvo = (carga as any).tipo_veiculo
  if (tipoVeiculoSalvo === 'sider' || tipoVeiculoSalvo === 'truck') return true
  return (
    ehValorPlaceholder(carga.numero_carga) &&
    ehValorPlaceholder(carga.nota_fiscal) &&
    ehValorPlaceholder(carga.destino)
  )
}

function getLabelTipoVeiculo(carga: CargaResumo): string {
  const tipoVeiculoSalvo = (carga as any).tipo_veiculo
  if (tipoVeiculoSalvo === 'sider') return 'Carreta Aberta'
  if (tipoVeiculoSalvo === 'truck') return 'Carreta Fechada'
  if (tipoVeiculoSalvo === 'container') return 'Carreta Container'
  if (ehCarretaAbertaOuFechada(carga)) return 'Carreta Aberta/Fechada'
  return 'Carreta Container'
}

function formatarNumeroCargaExibicao(valor: string | null | undefined): string {
  if (!valor) return '—'
  if (valor.startsWith('N/A-')) {
    return valor.replace('N/A-', '')
  }
  return valor
}

// ✅ Tipos base de fotos obrigatórias (para todos os veículos)
const TIPOS_FOTOS_OBRIGATORIAS_BASE: TipoFotoObrigatoria[] = ['placa', 'carreta_fechada', 'carreta_aberta']

// ✅ Labels das fotos obrigatórias (inclui 'lacre' para container)
const LABELS_FOTOS_OBRIGATORIAS: Record<string, string> = {
  placa: 'Foto da Placa',
  carreta_fechada: 'Foto Carreta Fechada',
  carreta_aberta: 'Foto Carreta Aberta',
  lacre: 'Foto do Lacre',
}

// ✅ Função robusta para detectar se é container (testa múltiplos valores possíveis)
function ehContainer(tipoVeiculo: string | null | undefined): boolean {
  if (!tipoVeiculo) return false
  const tipo = tipoVeiculo.toLowerCase().trim()
  return (
    tipo === 'container' ||
    tipo === 'carreta_container' ||
    tipo === 'carreta container' ||
    tipo.includes('container')
  )
}

export function OperacaoCargaPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const [carga, setCarga] = useState<CargaResumo | null>(null)
  const [checklist, setChecklist] = useState<ChecklistResposta[]>([])
  const [fotos, setFotos] = useState<Foto[]>([])
  const [_avarias, setAvarias] = useState<Avaria[]>([])
  const [carregando, setCarregando] = useState(true)
  const [processando, setProcessando] = useState(false)
  const [salvandoItem, setSalvandoItem] = useState<string | null>(null)
  const [reloadTrigger, setReloadTrigger] = useState(0)
  const [fotoExpandida, setFotoExpandida] = useState<Foto | null>(null)
  const [isReloading, setIsReloading] = useState(false)
  const reloadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [modalAvariaAberto, setModalAvariaAberto] = useState(false)
  const [fotosAvaria, setFotosAvaria] = useState<FotoAvariaInfo[]>([])
  const [descricaoAvaria, setDescricaoAvaria] = useState('')
  const [uploadingFotoAvaria, setUploadingFotoAvaria] = useState(false)
  const [salvandoAvaria, setSalvandoAvaria] = useState(false)

  const [assinaturaData, setAssinaturaData] = useState<string | null>(null)
  const [nomeOperador, setNomeOperador] = useState<string>('')

  useEffect(() => {
    return () => {
      if (reloadTimeoutRef.current) {
        clearTimeout(reloadTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    let ativo = true

    async function load() {
      if (!id) {
        if (ativo) setCarregando(false)
        return
      }

      setCarregando(true)
      const { data } = await buscarCargaDetalhe(id)
      if (!ativo) return

      setCarga(data)

      if (data) {
        const tipoVeiculo = (data as any)?.tipo_veiculo
        console.log('🔍 DEBUG - Tipo de veículo no banco:', tipoVeiculo)
        console.log('🔍 DEBUG - É container?', ehContainer(tipoVeiculo))
        console.log('🔍 DEBUG - Dados completos da carga:', data)

        const [checklistRes, fotosRes, avariasRes] = await Promise.all([
          buscarChecklist(data.id),
          buscarFotosDaCarga(data.id),
          buscarAvariasDaCarga(data.id),
        ])
        if (!ativo) return

        setChecklist(checklistRes.data || [])
        setFotos(fotosRes.data || [])
        setAvarias(avariasRes.data || [])
      }

      if (ativo) setCarregando(false)
    }

    load()
    return () => {
      ativo = false
    }
  }, [id])

  useEffect(() => {
    if (usuario?.id) {
      supabase
        .from('usuarios')
        .select('nome')
        .eq('id', usuario.id)
        .single()
        .then(({ data }) => {
          if (data) setNomeOperador(data.nome)
        })
    }
  }, [usuario?.id])

  const tipoOperacao: TipoOperacao = (() => {
    if (!carga?.tipo_carga) return 'carregamento'
    const tipo = carga.tipo_carga.toLowerCase().trim()
    return (tipo === 'descarregamento' || tipo === 'descarga') ? 'descarregamento' : 'carregamento'
  })()

  const etapas = ETAPAS_POR_TIPO[tipoOperacao]
  const textosFotos = TEXTOS_FOTOS[tipoOperacao]
  const statusAtual = carga?.status || 'recebida'
  const etapaAtual = etapas[statusAtual]

  const ehSiderOuTruck = carga ? ehCarretaAbertaOuFechada(carga) : false
  const labelTipoVeiculo = carga ? getLabelTipoVeiculo(carga) : ''

  // ✅ Tipos dinâmicos de fotos obrigatórias: usa função robusta ehContainer()
  const tiposFotosObrigatorias = useMemo<TipoFotoObrigatoria[]>(() => {
    const tipos: TipoFotoObrigatoria[] = [...TIPOS_FOTOS_OBRIGATORIAS_BASE]
    const tipoVeiculoSalvo = (carga as any)?.tipo_veiculo

    console.log('🔍 useMemo - tipoVeiculoSalvo:', tipoVeiculoSalvo)
    console.log('🔍 useMemo - ehContainer:', ehContainer(tipoVeiculoSalvo))

    if (ehContainer(tipoVeiculoSalvo)) {
      tipos.push('lacre')
    }
    return tipos
  }, [carga])

  const fotosObrigatorias = useMemo(() => {
    return fotos.filter(f => tiposFotosObrigatorias.includes(f.tipo as TipoFotoObrigatoria))
  }, [fotos, tiposFotosObrigatorias])

  const fotosObrigatoriasPorTipo = useMemo(() => {
    const mapa: Partial<Record<TipoFotoObrigatoria, Foto>> = {}
    for (const foto of fotosObrigatorias) {
      const tipo = foto.tipo as TipoFotoObrigatoria
      if (!mapa[tipo]) {
        mapa[tipo] = foto
      }
    }
    return mapa
  }, [fotosObrigatorias])

  const checklistFiltrado = useMemo(() => {
    // ✅ Remove "Lacre conferido" no carregamento E "Carga sem avarias" em ambos
    const itensParaRemover = ['Carga sem avarias']
    if (tipoOperacao === 'carregamento') {
      itensParaRemover.push('Lacre conferido')
    }
    return checklist.filter((c) => !itensParaRemover.includes(c.item))
  }, [checklist, tipoOperacao])

  const stats = calcularEstatisticas(checklistFiltrado)
  const mostrarChecklist = statusAtual === 'conferencia' || statusAtual === 'com_avaria'
  const mostrarFotosDurante = ['descarga', 'inspecao', 'conferencia', 'finalizada', 'com_avaria'].includes(statusAtual)
  const mostrarFotosDepois = ['inspecao', 'conferencia', 'finalizada'].includes(statusAtual)

  const handleUploadSucesso = useCallback(() => {
    if (isReloading) return
    setIsReloading(true)
    if (reloadTimeoutRef.current) {
      clearTimeout(reloadTimeoutRef.current)
    }
    reloadTimeoutRef.current = setTimeout(() => {
      setReloadTrigger(prev => prev + 1)
      setIsReloading(false)
    }, 500)
  }, [isReloading])

  async function handleUploadFotoAvaria(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !carga || !usuario) return

    setUploadingFotoAvaria(true)

    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const fileName = `avaria_${Date.now()}_${Math.random().toString(36).slice(2)}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('fotos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage
        .from('fotos')
        .getPublicUrl(fileName)

      const publicUrl = urlData.publicUrl

      const fotoInfo: FotoAvariaInfo = {
        url: publicUrl,
        caminhoStorage: fileName,
      }

      setFotosAvaria(prev => [...prev, fotoInfo])
    } catch (error: any) {
      console.error('Erro ao upload foto de avaria:', error)
      alert('Erro ao enviar foto: ' + error.message)
    } finally {
      setUploadingFotoAvaria(false)
      if (e.target) e.target.value = ''
    }
  }

  function handleRemoverFotoAvaria(index: number) {
    setFotosAvaria(prev => prev.filter((_, i) => i !== index))
  }

  async function handleSalvarAvaria() {
    if (!carga || !usuario) return

    if (!descricaoAvaria.trim()) {
      alert('Por favor, descreva a avaria.')
      return
    }

    if (fotosAvaria.length === 0) {
      alert('Por favor, adicione pelo menos uma foto da avaria.')
      return
    }

    setSalvandoAvaria(true)

    try {
      const { error: avariaError } = await supabase
        .from('avarias')
        .insert({
          carga_id: carga.id,
          tipo: 'avaria_geral',
          descricao: descricaoAvaria,
          observacao: descricaoAvaria,
          data_hora: new Date().toISOString(),
          usuario_id: usuario.id,
        })

      if (avariaError) throw avariaError

      const fotosParaSalvar = fotosAvaria.map(foto => ({
        carga_id: carga.id,
        url: foto.url,
        caminho_storage: foto.caminhoStorage,
        tipo: 'avaria',
        etapa: 'conferencia',
        usuario_id: usuario.id,
      }))

      const { error: fotosError } = await supabase
        .from('fotos')
        .insert(fotosParaSalvar)

      if (fotosError) throw fotosError

      const statusAntes = statusAtual
      if (statusAntes !== 'com_avaria' && statusAntes !== 'finalizada') {
        await supabase
          .from('cargas')
          .update({ status: 'com_avaria' })
          .eq('id', carga.id)
      }

      if (statusAntes === 'conferencia') {
        await supabase
          .from('cargas')
          .update({ status: 'conferencia' })
          .eq('id', carga.id)
      }

      const [fotosRes, avariasRes] = await Promise.all([
        buscarFotosDaCarga(carga.id),
        buscarAvariasDaCarga(carga.id),
      ])
      setFotos(fotosRes.data || [])
      setAvarias(avariasRes.data || [])

      setModalAvariaAberto(false)
      setFotosAvaria([])
      setDescricaoAvaria('')

      alert('Avaria registrada com sucesso!')
    } catch (error: any) {
      console.error('Erro ao salvar avaria:', error)
      alert('Erro ao registrar avaria: ' + error.message)
    } finally {
      setSalvandoAvaria(false)
    }
  }

  async function handleAvancar() {
    if (!carga || !usuario || !etapaAtual) return

    if (statusAtual === 'conferencia' && etapaAtual.proximo === 'finalizada') {
      if (!assinaturaData) {
        alert('A assinatura do operador é obrigatória para finalizar a operação.')
        return
      }
    }

    if (statusAtual === 'conferencia') {
      if (!stats.concluido) {
        if (!confirm(`O checklist ainda não foi concluído (${stats.respondidos}/${stats.total}). Deseja finalizar mesmo assim?`)) {
          return
        }
      }
    }

    if (!confirm(`Confirma avançar para "${etapaAtual.label}"?`)) return

    setProcessando(true)

    if (statusAtual === 'conferencia' && etapaAtual.proximo === 'finalizada' && assinaturaData) {
      try {
        const fileExt = 'png'
        const fileName = `assinatura_${carga.id}_${Date.now()}.${fileExt}`

        const response = await fetch(assinaturaData)
        const blob = await response.blob()

        const { error: uploadError } = await supabase.storage
          .from('fotos')
          .upload(fileName, blob, {
            cacheControl: '3600',
            upsert: false,
            contentType: 'image/png'
          })

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage
          .from('fotos')
          .getPublicUrl(fileName)

        const { error: updateError } = await supabase
          .from('cargas')
          .update({
            assinatura_url: urlData.publicUrl,
            operador_nome: nomeOperador
          })
          .eq('id', carga.id)

        if (updateError) throw updateError
      } catch (error: any) {
        console.error('Erro ao salvar assinatura:', error)
        alert('Erro ao salvar assinatura: ' + error.message)
        setProcessando(false)
        return
      }
    }

    const { error } = await avancarEtapa(carga.id, etapaAtual.proximo, usuario.id)
    setProcessando(false)

    if (error) {
      alert('Erro ao avançar etapa: ' + error.message)
      return
    }

    const { data } = await buscarCargaDetalhe(carga.id)
    setCarga(data)
    const fotosRes = await buscarFotosDaCarga(carga.id)
    setFotos(fotosRes.data || [])
  }

  async function handleSalvarResposta(
    respostaId: string,
    resposta: RespostaChecklist,
    observacao: string
  ) {
    if (!usuario) return
    setSalvandoItem(respostaId)

    const { error } = await atualizarResposta(
      respostaId,
      resposta,
      observacao || null,
      usuario.id
    )

    setSalvandoItem(null)

    if (error) {
      alert('Erro ao salvar resposta: ' + error.message)
      return
    }

    if (carga) {
      const { data } = await buscarChecklist(carga.id)
      setChecklist(data || [])
    }
  }

  if (carregando) {
    return <div className="flex justify-center py-12"><Spinner size="lg" /></div>
  }

  if (!carga) {
    return <div className="text-center py-12 text-gray-500">Carga não encontrada.</div>
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate('/operacao')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Voltar para operações
      </button>

      <Card className="mb-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="w-6 h-6 text-blue-600" />
              Carga {formatarNumeroCargaExibicao(carga.numero_carga)}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {tipoOperacao === 'carregamento' ? 'Efetuado em' : 'Recebida em'} {formatarDataHora(carga.data_hora_recebimento)}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Badge className={tipoOperacao === 'carregamento' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}>
                {tipoOperacao === 'carregamento' ? 'Carregamento' : 'Descarregamento'}
              </Badge>
              <Badge className="bg-gray-100 text-gray-800">
                {labelTipoVeiculo}
              </Badge>
            </div>
          </div>
          <Badge className={`text-sm px-3 py-1 ${STATUS_CARGA_CORES[statusAtual]}`}>
            {STATUS_CARGA_LABELS[statusAtual]}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InfoCard icone={<Package className="w-4 h-4 text-blue-600" />} label="Cliente" value={carga.cliente_nome} />
          {!ehSiderOuTruck && (
            <InfoCard icone={<Container className="w-4 h-4 text-blue-600" />} label="Número do Container" value={formatarNumeroCargaExibicao(carga.numero_carga)} destaque />
          )}
          <InfoCard icone={<Layers className="w-4 h-4 text-blue-600" />} label="Quantidade de Itens" value={String(carga.quantidade_volumes)} />
          {!ehSiderOuTruck && (
            <InfoCard icone={<Hash className="w-4 h-4 text-blue-600" />} label="Número do Processo" value={carga.nota_fiscal} />
          )}
          {!ehSiderOuTruck && (
            <InfoCard icone={<MapPin className="w-4 h-4 text-blue-600" />} label="Rua / Local" value={carga.destino} full />
          )}
        </div>

        {carga.observacoes && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Observações</p>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{carga.observacoes}</p>
          </div>
        )}
      </Card>

      {carga.quantidade_avarias > 0 && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <div className="flex items-center gap-3 text-red-800">
            <AlertTriangle className="w-5 h-5" />
            <div>
              <p className="font-medium">Esta carga possui {carga.quantidade_avarias} avaria(s) registrada(s).</p>
              <p className="text-sm">O administrador poderá visualizar os detalhes no painel.</p>
            </div>
          </div>
        </Card>
      )}

      {statusAtual !== 'recebida' && statusAtual !== 'finalizada' && (
        <div className="mb-6">
          <Button
            onClick={() => setModalAvariaAberto(true)}
            className="w-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2"
            size="lg"
          >
            <AlertTriangle className="w-5 h-5" />
            Registrar Avaria
          </Button>
        </div>
      )}

      {/* ✅ Fotos Obrigatórias - Grid dinâmico (inclui Foto do Lacre apenas para Container) */}
      {fotosObrigatorias.length > 0 && (
        <Card className="mb-6 border-2 border-blue-200 bg-blue-50/30">
          <div className="flex items-center gap-3 mb-4">
            <Camera className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Fotos Obrigatórias</h2>
            <Badge className="bg-blue-100 text-blue-800 text-xs">{fotosObrigatorias.length} foto(s)</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tiposFotosObrigatorias.map((tipo) => {
              const foto = fotosObrigatoriasPorTipo[tipo]
              return (
                <FotoObrigatoriaCard
                  key={tipo}
                  foto={foto}
                  label={`${LABELS_FOTOS_OBRIGATORIAS[tipo] || tipo} *`}
                  onClick={() => {
                    if (foto) setFotoExpandida(foto)
                  }}
                />
              )
            })}
          </div>
        </Card>
      )}

      <Card className="mb-6">
        <div className="flex items-center gap-3 mb-6">
          <ImageIcon className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">{textosFotos.titulo}</h2>
        </div>
        <div className="space-y-8">
          <div className="border-b border-gray-100 pb-6">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="font-semibold text-gray-800">{textosFotos.antes.titulo}</h3>
              <Badge className="bg-blue-100 text-blue-800 text-xs">{textosFotos.antes.badge}</Badge>
            </div>
            <FotoUploader
              cargaId={carga.id}
              etapa="antes"
              tipo={textosFotos.antes.tipoFoto}
              onUploadSucesso={handleUploadSucesso}
            />
            <GaleriaFotos
              cargaId={carga.id}
              etapa="antes"
              excluirTipos={tiposFotosObrigatorias as unknown as TipoFoto[]}
              reloadTrigger={reloadTrigger}
            />
          </div>

          {mostrarFotosDurante && (
            <div className="border-b border-gray-100 pb-6">
              <div className="flex items-center gap-2 mb-3">
                <h3 className="font-semibold text-gray-800">{textosFotos.durante.titulo}</h3>
                <Badge className="bg-purple-100 text-purple-800 text-xs">{textosFotos.durante.badge}</Badge>
              </div>
              <FotoUploader
                cargaId={carga.id}
                etapa="durante"
                tipo={textosFotos.durante.tipoFoto}
                onUploadSucesso={handleUploadSucesso}
              />
              <GaleriaFotos
                cargaId={carga.id}
                etapa="durante"
                reloadTrigger={reloadTrigger}
              />
            </div>
          )}

          {mostrarFotosDepois && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="font-semibold text-gray-800">{textosFotos.depois.titulo}</h3>
                <Badge className="bg-green-100 text-green-800 text-xs">{textosFotos.depois.badge}</Badge>
              </div>
              <FotoUploader
                cargaId={carga.id}
                etapa="depois"
                tipo={textosFotos.depois.tipoFoto}
                onUploadSucesso={handleUploadSucesso}
              />
              <GaleriaFotos
                cargaId={carga.id}
                etapa="depois"
                reloadTrigger={reloadTrigger}
              />
            </div>
          )}
        </div>
      </Card>

      {mostrarChecklist && (
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <ClipboardCheck className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Checklist de Conferência</h2>
          </div>
          <ChecklistProgresso
            total={stats.total}
            respondidos={stats.respondidos}
            ok={stats.ok}
            naoOk={stats.naoOk}
            progresso={stats.progresso}
            concluido={stats.concluido}
          />
          <div className="mt-4 space-y-3">
            {checklistFiltrado.map((item) => (
              <div key={item.id} className="relative">
                {salvandoItem === item.id && (
                  <div className="absolute inset-0 bg-white/50 flex items-center justify-center rounded-lg z-10">
                    <Spinner size="sm" />
                  </div>
                )}
                <ChecklistItem
                  item={item}
                  onSalvar={handleSalvarResposta}
                  desabilitado={false}
                  onAbrirModalAvaria={() => setModalAvariaAberto(true)}
                />
              </div>
            ))}
          </div>

          {statusAtual === 'conferencia' && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AssinaturaDigital
                onAssinaturaChange={setAssinaturaData}
                nomeOperador={nomeOperador}
              />
            </div>
          )}
        </div>
      )}

      {etapaAtual && (
        <div className="flex justify-end">
          <Button
            onClick={handleAvancar}
            disabled={processando}
            size="lg"
            className={`${etapaAtual.cor} text-white flex items-center gap-2`}
          >
            {processando ? <Spinner size="sm" /> : <CheckCircle className="w-5 h-5" />}
            {etapaAtual.label}
          </Button>
        </div>
      )}

      {!etapaAtual && statusAtual === 'finalizada' && (
        <Card className="bg-green-50 border-green-200 text-center py-8">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-green-800">
            {tipoOperacao === 'carregamento' ? 'Carregamento Finalizado' : 'Descarregamento Finalizado'}
          </h2>
          <p className="text-sm text-green-700 mt-1">A operação foi concluída com sucesso.</p>
        </Card>
      )}

      {modalAvariaAberto && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                Registrar Avaria
              </h2>
              <button
                onClick={() => {
                  setModalAvariaAberto(false)
                  setFotosAvaria([])
                  setDescricaoAvaria('')
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fotos da Avaria *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {fotosAvaria.map((foto, index) => (
                    <div key={index} className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden border">
                      <img src={foto.url} alt={`Foto avaria ${index + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoverFotoAvaria(index)}
                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <label className={`aspect-square bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 hover:bg-gray-100 transition-colors cursor-pointer ${uploadingFotoAvaria ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    {uploadingFotoAvaria ? (
                      <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-gray-400" />
                        <span className="text-xs text-gray-500">Adicionar foto</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleUploadFotoAvaria}
                      disabled={uploadingFotoAvaria}
                      className="hidden"
                    />
                  </label>
                </div>
                {fotosAvaria.length === 0 && (
                  <p className="text-xs text-red-600 mt-2">* Pelo menos uma foto é obrigatória</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição da Avaria *
                </label>
                <textarea
                  rows={4}
                  value={descricaoAvaria}
                  onChange={(e) => setDescricaoAvaria(e.target.value)}
                  placeholder="Descreva detalhadamente a avaria encontrada..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                {descricaoAvaria.trim() === '' && (
                  <p className="text-xs text-red-600 mt-2">* A descrição é obrigatória</p>
                )}
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setModalAvariaAberto(false)
                  setFotosAvaria([])
                  setDescricaoAvaria('')
                }}
                disabled={salvandoAvaria}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleSalvarAvaria}
                disabled={salvandoAvaria || fotosAvaria.length === 0 || descricaoAvaria.trim() === ''}
                className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
              >
                {salvandoAvaria ? (
                  <>
                    <Spinner size="sm" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Registrar Avaria
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {fotoExpandida && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setFotoExpandida(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setFotoExpandida(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 text-sm"
            >
              ✕ Fechar
            </button>
            <img
              src={fotoExpandida.url || ''}
              alt={fotoExpandida.tipo}
              className="w-full h-auto rounded-lg shadow-2xl"
            />
            <div className="mt-3 text-center text-white">
              <p className="font-medium">{LABELS_FOTOS_OBRIGATORIAS[fotoExpandida.tipo] || fotoExpandida.tipo.replace('_', ' ')}</p>
              <p className="text-sm text-gray-300">Etapa: {fotoExpandida.etapa || '—'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FotoObrigatoriaCard({
  foto,
  label,
  onClick,
}: {
  foto: Foto | undefined
  label: string
  onClick: () => void
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="p-3 bg-gray-50 border-b border-gray-200">
        <p className="text-sm font-semibold text-gray-900">{label}</p>
      </div>
      {foto ? (
        <div
          className="relative aspect-square bg-gray-100 cursor-pointer hover:shadow-lg transition-shadow group"
          onClick={onClick}
        >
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

function InfoCard({
  icone,
  label,
  value,
  destaque = false,
  full = false
}: {
  icone: React.ReactNode
  label: string
  value: string | null
  destaque?: boolean
  full?: boolean
}) {
  return (
    <div className={`${full ? 'md:col-span-2' : ''} flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100`}>
      <div className="flex-shrink-0 mt-0.5">
        {icone}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
        <p className={`font-medium mt-0.5 break-words ${
          destaque ? 'text-lg text-blue-700 font-bold' : 'text-gray-900'
        }`}>
          {value || '—'}
        </p>
      </div>
    </div>
  )
}
