import { useEffect, useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { PlusCircle, AlertCircle, Upload, Download, Camera, X, Loader2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Card } from '@/components/ui/Card'
import { Spinner } from '@/components/ui/Spinner'
import { criarCarga, buscarCadastrosAuxiliares } from '@/services/cargaService'
import { supabase } from '@/lib/supabase'

type TipoOperacao = 'carregamento' | 'descarregamento'
type TipoVeiculo = 'sider' | 'truck' | 'container' | ''

interface NovaCargaPageProps {
  tipo: TipoOperacao
}

// ✅ Interface que guarda URL + caminhoStorage (necessário para o campo NOT NULL)
interface FotoInfo {
  url: string
  caminhoStorage: string
}

// ✅ Schema para Sider e Truck (sem container, processo e lacre obrigatórios)
const schemaSiderTruck = z.object({
  tipo_veiculo: z.string().min(1, 'Selecione o tipo de veículo'),
  cliente_id: z.string().min(1, 'Cliente é obrigatório'),
  numero_carga: z.string().optional(),
  quantidade_volumes: z.coerce.number().min(1, 'Quantidade de itens é obrigatória'),
  nota_fiscal: z.string().optional(),
  numero_lacre: z.string().optional(),
  observacoes: z.string().optional(),
})

// ✅ Schema para Container (com lacre obrigatório APENAS no descarregamento)
const schemaContainer = z.object({
  tipo_veiculo: z.string().min(1, 'Selecione o tipo de veículo'),
  cliente_id: z.string().min(1, 'Cliente é obrigatório'),
  numero_carga: z.string().optional(),
  quantidade_volumes: z.coerce.number().min(1, 'Quantidade de itens é obrigatória'),
  nota_fiscal: z.string().optional(),
  numero_lacre: z.string().optional(), // ✅ Tornado opcional para carregamento
  observacoes: z.string().optional(),
})

type FormDataSiderTruck = z.infer<typeof schemaSiderTruck>
type FormDataContainer = z.infer<typeof schemaContainer>
type FormData = FormDataSiderTruck | FormDataContainer

const OPCOES_VEICULO = [
  { value: 'sider', label: 'Carreta Aberta' },
  { value: 'truck', label: 'Carreta Fechada' },
  { value: 'container', label: 'Carreta Container' },
]

export function NovaCargaPage({ tipo }: NovaCargaPageProps) {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [clientes, setClientes] = useState<{ id: string; nome: string }[]>([])
  const [tipoVeiculo, setTipoVeiculo] = useState<TipoVeiculo>('')
  
  // ✅ Estados para fotos (agora para CARREGAMENTO e DESCARREGAMENTO)
  const [fotoPlaca, setFotoPlaca] = useState<FotoInfo | null>(null)
  const [fotoCarretaFechada, setFotoCarretaFechada] = useState<FotoInfo | null>(null)
  const [fotoCarretaAberta, setFotoCarretaAberta] = useState<FotoInfo | null>(null)
  // ✅ NOVO: Estado para foto do lacre (apenas container)
  const [fotoLacre, setFotoLacre] = useState<FotoInfo | null>(null)
  const [uploadingFoto, setUploadingFoto] = useState<string | null>(null)
  
  const ehDescarregamento = tipo === 'descarregamento'
  const ehContainer = tipoVeiculo === 'container'
  
  // ✅ Schema dinâmico baseado no tipo de veículo
  const schema = ehContainer ? schemaContainer : schemaSiderTruck
  
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      tipo_veiculo: '',
      quantidade_volumes: 1,
      numero_carga: '',
      nota_fiscal: '',
      numero_lacre: '',
      observacoes: ''
    },
    mode: 'onChange'
  })
  
  const tipoVeiculoWatch = register('tipo_veiculo')
  
  useEffect(() => {
    const observer = setInterval(() => {
      const selectElement = document.querySelector('select[name="tipo_veiculo"]') as HTMLSelectElement
      if (selectElement && selectElement.value !== tipoVeiculo) {
        setTipoVeiculo(selectElement.value as TipoVeiculo)
      }
    }, 300)
    return () => clearInterval(observer)
  }, [tipoVeiculo])
  
  useEffect(() => {
    async function loadClientes() {
      const dados = await buscarCadastrosAuxiliares()
      setClientes(dados.clientes || [])
    }
    loadClientes()
  }, [])
  
  // ✅ FUNÇÃO DE UPLOAD CORRIGIDA: guarda URL + caminhoStorage
  async function handleUploadFoto(
    e: React.ChangeEvent<HTMLInputElement>,
    tipoFoto: 'placa' | 'carreta_fechada' | 'carreta_aberta' | 'lacre'
  ) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingFoto(tipoFoto)
    
    try {
      // Sanitizar extensão (sempre minúscula)
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      // Nome de arquivo seguro e único
      const fileName = `${tipo}_${tipoFoto}_${Date.now()}.${fileExt}`
      console.log(`📤 Iniciando upload: ${fileName}`)
      
      const { error: uploadError } = await supabase.storage
        .from('fotos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })
      
      if (uploadError) {
        console.error('❌ Erro no upload do storage:', uploadError)
        throw uploadError
      }
      
      const { data: urlData } = supabase.storage
        .from('fotos')
        .getPublicUrl(fileName)
      
      const publicUrl = urlData.publicUrl
      console.log(`✅ Upload bem-sucedido! URL: ${publicUrl}`)
      
      // ✅ Guarda a URL E o caminho no storage (necessário para o campo NOT NULL)
      const fotoInfo: FotoInfo = {
        url: publicUrl,
        caminhoStorage: fileName,
      }
      
      if (tipoFoto === 'placa') setFotoPlaca(fotoInfo)
      else if (tipoFoto === 'carreta_fechada') setFotoCarretaFechada(fotoInfo)
      else if (tipoFoto === 'carreta_aberta') setFotoCarretaAberta(fotoInfo)
      else if (tipoFoto === 'lacre') setFotoLacre(fotoInfo)
    } catch (error: any) {
      console.error('❌ Erro ao fazer upload da foto:', error)
      alert('Erro ao enviar foto: ' + (error.message || 'Erro desconhecido no upload. Verifique o console (F12).'))
    } finally {
      setUploadingFoto(null)
      if (e.target) e.target.value = ''
    }
  }
  
  function handleRemoverFoto(tipoFoto: 'placa' | 'carreta_fechada' | 'carreta_aberta' | 'lacre') {
    if (tipoFoto === 'placa') setFotoPlaca(null)
    if (tipoFoto === 'carreta_fechada') setFotoCarretaFechada(null)
    if (tipoFoto === 'carreta_aberta') setFotoCarretaAberta(null)
    if (tipoFoto === 'lacre') setFotoLacre(null)
  }
  
  // ✅ FUNÇÃO: Insere as fotos obrigatórias na tabela 'fotos'
  // Inclui o campo OBRIGATÓRIO caminho_storage
  async function salvarFotosObrigatoriasNaTabelaFotos(cargaId: string) {
    if (!usuario) return
    
    const fotosParaInserir = [
      { foto: fotoPlaca, tipo: 'placa' },
      { foto: fotoCarretaFechada, tipo: 'carreta_fechada' },
      { foto: fotoCarretaAberta, tipo: 'carreta_aberta' },
      // ✅ Adiciona foto do lacre apenas se existir (container)
      ...(ehContainer && fotoLacre ? [{ foto: fotoLacre, tipo: 'lacre' }] : []),
    ].filter(f => f.foto !== null)
    
    if (fotosParaInserir.length === 0) {
      console.log('⚠️ Nenhuma foto obrigatória para salvar')
      return
    }
    
    const registros = fotosParaInserir.map(f => ({
      carga_id: cargaId,
      url: f.foto!.url,
      caminho_storage: f.foto!.caminhoStorage, // ✅ Campo NOT NULL agora preenchido
      tipo: f.tipo,
      etapa: 'antes',
    }))
    
    console.log('💾 Inserindo fotos na tabela fotos:', registros)
    
    const { error, data } = await supabase
      .from('fotos')
      .insert(registros)
      .select()
    
    if (error) {
      console.error('❌ Erro ao salvar fotos obrigatórias na tabela fotos:', error)
      alert('Carga criada, mas houve erro ao salvar as fotos: ' + error.message)
    } else {
      console.log('✅ Fotos obrigatórias salvas na tabela fotos:', data?.length, 'registros')
    }
  }
  
  async function onSubmit(data: FormData) {
    if (!usuario) return
    setErro(null)
    
    // ✅ Validação de fotos obrigatórias em CARREGAMENTO e DESCARREGAMENTO
    if (!fotoPlaca) {
      setErro('Foto da placa é obrigatória')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (!fotoCarretaFechada) {
      setErro('Foto da carreta fechada é obrigatória')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (!fotoCarretaAberta) {
      setErro('Foto da carreta aberta é obrigatória')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    // ✅ Validação da foto do lacre apenas para container
    if (ehContainer && !fotoLacre) {
      setErro('Foto do lacre é obrigatória para Carreta Container')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    
    setCarregando(true)
    
    const tipoNormalizado = tipo === 'carregamento' ? 'carregamento' : 'descarregamento'
    
    const numeroCargaFinal = data.numero_carga && data.numero_carga.trim() !== ''
      ? data.numero_carga.toUpperCase()
      : `N/A-${Date.now().toString().slice(-6)}`
    
    const notaFiscalFinal = data.nota_fiscal && data.nota_fiscal.trim() !== ''
      ? data.nota_fiscal
      : 'N/A'
    
    // ✅ Número do Lacre: obrigatório APENAS no descarregamento com container
    const numeroLacreFinal = ehContainer && ehDescarregamento && data.numero_lacre && data.numero_lacre.trim() !== ''
      ? data.numero_lacre
      : (ehContainer && ehDescarregamento ? 'N/A' : null)
    
    // ✅ Campos foto_* REMOVIDOS (as fotos vão para a tabela 'fotos', não para 'cargas')
    const dadosParaSalvar = {
      numero_carga: numeroCargaFinal,
      cliente_id: data.cliente_id,
      quantidade_volumes: data.quantidade_volumes,
      nota_fiscal: notaFiscalFinal,
      destino: 'N/A',
      numero_lacre: numeroLacreFinal,
      tipo_veiculo: tipoVeiculo,
      observacoes: data.observacoes || null,
      origem: null,
      transportadora_id: null,
      motorista_id: null,
      veiculo_id: null,
      quantidade_containers: 0,
      tipo_carga: tipoNormalizado
    }
    
    console.log('💾 Salvando carga:', dadosParaSalvar)
    
    const { error, carga } = await criarCarga(dadosParaSalvar, usuario.id)
    
    if (error) {
      setCarregando(false)
      setErro(error.message || 'Erro ao criar carga.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    
    console.log('✅ Carga criada com sucesso:', carga)
    
    // ✅ INSERIR AS FOTOS NA TABELA 'fotos' APÓS CRIAR A CARGA
    if (carga?.id) {
      await salvarFotosObrigatoriasNaTabelaFotos(carga.id)
    }
    
    setCarregando(false)
    navigate(`/operacao/carga/${carga.id}`)
  }
  
  const titulo = ehDescarregamento ? 'Novo Descarregamento' : 'Novo Carregamento'
  const corIcone = ehDescarregamento ? 'text-green-600' : 'text-blue-600'
  const corBotao = ehDescarregamento ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'
  const IconeOperacao = ehDescarregamento ? Download : Upload
  
  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <IconeOperacao className={`w-8 h-8 ${corIcone}`} />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{titulo}</h1>
          <p className="text-sm text-gray-500">Preencha os dados para iniciar o registro</p>
        </div>
      </div>
      
      {erro && (
        <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm">{erro}</p>
        </div>
      )}
      
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* ✅ Dropdown Tipo de Veículo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Veículo *</label>
            <select
              {...tipoVeiculoWatch}
              className={`w-full rounded-lg border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white ${
                errors.tipo_veiculo ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Selecione o tipo de veículo</option>
              {OPCOES_VEICULO.map(op => (
                <option key={op.value} value={op.value}>{op.label}</option>
              ))}
            </select>
            {errors.tipo_veiculo && <p className="mt-1 text-xs text-red-500">{errors.tipo_veiculo.message}</p>}
          </div>
          
          {/* ✅ Campos condicionais - aparecem APÓS selecionar o tipo de veículo */}
          {tipoVeiculo && (
            <>
              <Select
                label="Cliente *"
                placeholder="Selecione o cliente"
                options={clientes.map(c => ({ value: c.id, label: c.nome }))}
                error={errors.cliente_id?.message}
                {...register('cliente_id')}
              />
              
              {/* ✅ Campos específicos para Carreta Container */}
              {ehContainer && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Número do Container</label>
                    <input
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.numero_carga ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Ex: MSCU1234567 (opcional)"
                      {...register('numero_carga')}
                    />
                    {errors.numero_carga && <p className="mt-1 text-xs text-red-500">{errors.numero_carga.message}</p>}
                  </div>
                  <Input
                    label="Número do Processo"
                    placeholder="Ex: PROC-2024-001 (opcional)"
                    error={errors.nota_fiscal?.message}
                    {...register('nota_fiscal')}
                  />
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                  label="Quantidade de Itens *"
                  type="number"
                  min="1"
                  error={errors.quantidade_volumes?.message}
                  {...register('quantidade_volumes')}
                />
                {/* ✅ Número do Lacre - APENAS Container + Descarregamento */}
                {ehContainer && ehDescarregamento && (
                  <Input
                    label="Número do Lacre *"
                    placeholder="Ex: LAC-2024-001"
                    error={errors.numero_lacre?.message}
                    {...register('numero_lacre')}
                  />
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
                <textarea
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Informações adicionais sobre a carga..."
                  {...register('observacoes')}
                />
              </div>
              
              {/* ✅ Fotos obrigatórias - APARECEM EM CARREGAMENTO E DESCARREGAMENTO */}
              <div className="space-y-4 pt-4 border-t border-gray-200">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Camera className="w-4 h-4" />
                  Fotos Obrigatórias
                </h3>
                {/* ✅ Grid dinâmico: 3 colunas para sider/truck, 4 colunas para container */}
                <div className={`grid gap-4 ${ehContainer ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'}`}>
                  <FotoUpload
                    label="Foto da Placa *"
                    foto={fotoPlaca?.url || null}
                    uploading={uploadingFoto === 'placa'}
                    onUpload={(e) => handleUploadFoto(e, 'placa')}
                    onRemover={() => handleRemoverFoto('placa')}
                  />
                  <FotoUpload
                    label="Foto Carreta Fechada *"
                    foto={fotoCarretaFechada?.url || null}
                    uploading={uploadingFoto === 'carreta_fechada'}
                    onUpload={(e) => handleUploadFoto(e, 'carreta_fechada')}
                    onRemover={() => handleRemoverFoto('carreta_fechada')}
                  />
                  <FotoUpload
                    label="Foto Carreta Aberta *"
                    foto={fotoCarretaAberta?.url || null}
                    uploading={uploadingFoto === 'carreta_aberta'}
                    onUpload={(e) => handleUploadFoto(e, 'carreta_aberta')}
                    onRemover={() => handleRemoverFoto('carreta_aberta')}
                  />
                  {/* ✅ Foto do Lacre - aparece apenas quando ehContainer é true */}
                  {ehContainer && (
                    <FotoUpload
                      label="Foto do Lacre *"
                      foto={fotoLacre?.url || null}
                      uploading={uploadingFoto === 'lacre'}
                      onUpload={(e) => handleUploadFoto(e, 'lacre')}
                      onRemover={() => handleRemoverFoto('lacre')}
                    />
                  )}
                </div>
              </div>
            </>
          )}
          
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="outline" onClick={() => navigate('/operacao')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={carregando} className={`flex items-center gap-2 ${corBotao} text-white`}>
              {carregando ? <Spinner size="sm" /> : <PlusCircle className="w-4 h-4" />}
              {carregando ? 'Salvando...' : `Iniciar ${ehDescarregamento ? 'Descarregamento' : 'Carregamento'}`}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

// ✅ Componente de Upload de Foto
function FotoUpload({
  label,
  foto,
  uploading,
  onUpload,
  onRemover
}: {
  label: string
  foto: string | null
  uploading: boolean
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemover: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {foto ? (
        <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden border">
          <img src={foto} alt={label} className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={onRemover}
            className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full aspect-square bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 hover:bg-gray-100 transition-colors disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
          ) : (
            <>
              <Camera className="w-8 h-8 text-gray-400" />
              <span className="text-xs text-gray-500">Clique para enviar</span>
            </>
          )}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onUpload}
        className="hidden"
      />
    </div>
  )
}