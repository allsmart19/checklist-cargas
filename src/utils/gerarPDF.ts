import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { DadosRelatorio } from '@/services/relatorioService'
import { urlParaDataURL } from '@/services/relatorioService'
import { STATUS_CARGA_LABELS } from '@/constants/status'
import { TIPOS_AVARIA_LABELS } from '@/constants/tipos-avaria'
import { formatarDataHora } from './formatters'

function formatarNumeroCargaExibicao(valor: string | null | undefined): string {
  if (!valor) return '—'
  if (valor.startsWith('N/A-')) {
    return valor.replace('N/A-', '')
  }
  return valor
}

function sanitizarTexto(valor: unknown, fallback = '—'): string {
  if (valor === null || valor === undefined) return fallback
  const limpo = String(valor).replace(/\s+/g, ' ').trim()
  return limpo.length > 0 ? limpo : fallback
}

function formatarLabelTipoFoto(tipo: string | null | undefined): string {
  const bruto = sanitizarTexto(tipo, 'geral')
  return sanitizarTexto(
    (TIPOS_AVARIA_LABELS as Record<string, string>)[bruto] || bruto.replace(/_/g, ' '),
    'geral'
  )
}

// ✅ Tipos base de fotos obrigatórias (para todos os veículos)
const TIPOS_FOTOS_OBRIGATORIAS_BASE = ['placa', 'carreta_fechada', 'carreta_aberta']

// ✅ Labels das fotos obrigatórias (inclui 'lacre' para container)
const LABELS_FOTOS_OBRIGATORIAS: Record<string, string> = {
  placa: 'Foto da Placa',
  carreta_fechada: 'Foto Carreta Fechada',
  carreta_aberta: 'Foto Carreta Aberta',
  lacre: 'Foto do Lacre',
}

// ✅ Tipos excluídos do registro fotográfico geral (inclui 'lacre')
const TIPOS_FOTOS_EXCLUIDAS_GERAL = ['placa', 'carreta_fechada', 'carreta_aberta', 'lacre', 'avaria']

const RODAPE_Y = 290
const LIMITE_PAGINA = 262
const MARGEM = 15

async function carregarLogoDataURL(): Promise<string | null> {
  try {
    const response = await fetch('/logo.png')
    if (!response.ok) return null
    const blob = await response.blob()
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

async function urlParaDataURLSeguro(url: string): Promise<string | null> {
  try {
    const response = await fetch(url)
    if (!response.ok) return null
    const blob = await response.blob()
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

function calcularDimensaoProporcional(
  larguraOriginal: number,
  alturaOriginal: number,
  larguraMaxima: number,
  alturaMaxima: number
): { largura: number; altura: number } {
  if (!larguraOriginal || !alturaOriginal) {
    return { largura: larguraMaxima, altura: alturaMaxima }
  }
  const proporcaoOriginal = larguraOriginal / alturaOriginal
  const proporcaoMaxima = larguraMaxima / alturaMaxima
  if (proporcaoOriginal > proporcaoMaxima) {
    return { largura: larguraMaxima, altura: larguraMaxima / proporcaoOriginal }
  }
  return { largura: alturaMaxima * proporcaoOriginal, altura: alturaMaxima }
}

function garantirEspaco(
  doc: jsPDF,
  yAtual: number,
  alturaNecessaria: number,
  yTopoNovaPagina = 20
): number {
  if (yAtual + alturaNecessaria > LIMITE_PAGINA) {
    doc.addPage()
    return yTopoNovaPagina
  }
  return yAtual
}

// ✅ Função auxiliar para formatar tamanho do arquivo
function formatarTamanhoArquivo(bytes: number): string {
  if (!bytes || bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

export async function gerarRelatorioPDF(dados: DadosRelatorio) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  })

  const { carga, checklist, avarias, fotos, historico } = dados
  const larguraPagina = doc.internal.pageSize.getWidth()
  const larguraUtil = larguraPagina - 2 * MARGEM
  let y = 15

  const ehCarregamento = carga.tipo_carga === 'carregamento'
  const tipoOperacao = ehCarregamento ? 'Carregamento' : 'Descarregamento'
  const logoDataURL = await carregarLogoDataURL()

  // ===== CABEÇALHO =====
  doc.setFillColor(30, 58, 138)
  doc.rect(0, 0, larguraPagina, 35, 'F')

  let temLogoValido = false
  if (logoDataURL) {
    try {
      const imgProps = doc.getImageProperties(logoDataURL)
      const { largura, altura } = calcularDimensaoProporcional(
        imgProps.width,
        imgProps.height,
        25,
        25
      )
      const yLogo = 5 + (25 - altura) / 2
      doc.addImage(logoDataURL, 'PNG', MARGEM, yLogo, largura, altura)
      temLogoValido = true
    } catch (err) {
      console.warn('Erro ao carregar logo no PDF:', err)
    }
  }

  const tituloX = temLogoValido ? MARGEM + 30 : MARGEM
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(17)
  doc.setFont('helvetica', 'bold')
  doc.text(`RELATÓRIO DE ${tipoOperacao.toUpperCase()}`, tituloX, 15)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Sistema de Controle de Cargas Portuárias', tituloX, 22)
  doc.setFontSize(9)
  doc.text(`Gerado em: ${sanitizarTexto(formatarDataHora(new Date().toISOString()))}`, tituloX, 28)

  y = 44

  // ===== 1. DADOS DA OPERAÇÃO =====
  doc.setTextColor(30, 58, 138)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('1. DADOS DA OPERAÇÃO', MARGEM, y)
  y += 5

  const labelData = ehCarregamento ? 'Data de Início:' : 'Data de Recebimento:'
  const statusLabel = sanitizarTexto(
    STATUS_CARGA_LABELS[carga.status] || carga.status
  )

  const dadosCarga = [
    ['Número da Carga:', formatarNumeroCargaExibicao(carga.numero_carga)],
    ['Tipo de Operação:', tipoOperacao],
    ['Status:', statusLabel],
    ['Cliente:', sanitizarTexto(carga.cliente_nome)],
    ['Quantidade de Itens:', sanitizarTexto(carga.quantidade_volumes, '0')],
    [labelData, sanitizarTexto(formatarDataHora(carga.data_hora_recebimento))]
  ]

  autoTable(doc, {
    startY: y,
    head: [],
    body: dadosCarga,
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 2.5,
      textColor: [31, 41, 55],
      lineColor: [229, 231, 235],
      lineWidth: 0.2
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 48, fillColor: [248, 250, 252] },
      1: { cellWidth: 'auto', fillColor: [255, 255, 255] }
    },
    margin: { left: MARGEM, right: MARGEM, bottom: 32 }
  })

  y = ((doc as any).lastAutoTable?.finalY ?? y) + 7

  if (carga.observacoes && sanitizarTexto(carga.observacoes, '') !== '') {
    const obsTexto = sanitizarTexto(carga.observacoes)
    const obsLines = doc.splitTextToSize(obsTexto, larguraUtil)
    y = garantirEspaco(doc, y, 8 + obsLines.length * 4.5)
    doc.setTextColor(31, 41, 55)
    doc.setFontSize(9.5)
    doc.setFont('helvetica', 'bold')
    doc.text('Observações:', MARGEM, y)
    y += 4.5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(obsLines, MARGEM, y)
    y += obsLines.length * 4.5 + 6
  }

  // ===== 2. CHECKLIST DE CONFERÊNCIA =====
  if (Array.isArray(checklist) && checklist.length > 0) {
    const checklistFiltrado = ehCarregamento
      ? checklist.filter(item => item.item !== 'Lacre conferido')
      : checklist

    if (checklistFiltrado.length > 0) {
      y = garantirEspaco(doc, y, 26)
      doc.setTextColor(30, 58, 138)
      doc.setFontSize(13)
      doc.setFont('helvetica', 'bold')
      doc.text('2. CHECKLIST DE CONFERÊNCIA', MARGEM, y)
      y += 5

      const checklistData = checklistFiltrado.map(item => {
        const respostaFormatada =
          item.resposta === 'ok'
            ? 'SIM'
            : item.resposta === 'nao_ok'
              ? 'NÃO'
              : 'Não verificado'
        return [
          sanitizarTexto(item.item),
          respostaFormatada,
          sanitizarTexto(item.observacao)
        ]
      })

      autoTable(doc, {
        startY: y,
        head: [['Item', 'Resposta', 'Observação']],
        body: checklistData,
        theme: 'striped',
        headStyles: {
          fillColor: [30, 58, 138],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 9
        },
        styles: {
          fontSize: 9,
          cellPadding: 2.5,
          textColor: [31, 41, 55],
          lineColor: [229, 231, 235],
          lineWidth: 0.2
        },
        columnStyles: {
          0: { cellWidth: 68, fontStyle: 'bold' },
          1: { cellWidth: 32, halign: 'center' },
          2: { cellWidth: 'auto' }
        },
        margin: { left: MARGEM, right: MARGEM, bottom: 32 }
      })

      y = ((doc as any).lastAutoTable?.finalY ?? y) + 8
    }
  }

  // ===== 3. FOTOS OBRIGATÓRIAS =====
  // ✅ Tipos dinâmicos: inclui 'lacre' apenas para container
  const tipoVeiculoSalvo = (carga as any)?.tipo_veiculo
  const ehContainer = tipoVeiculoSalvo === 'container'
  const tiposFotosObrigatorias = ehContainer
    ? [...TIPOS_FOTOS_OBRIGATORIAS_BASE, 'lacre']
    : TIPOS_FOTOS_OBRIGATORIAS_BASE

  const fotosObrigatorias = (fotos || []).filter(f =>
    tiposFotosObrigatorias.includes(f.tipo)
  )

  if (fotosObrigatorias.length > 0) {
    const fotosPorLinha = ehContainer ? 4 : 3
    const espacamento = 4
    const larguraSlot = (larguraUtil - (fotosPorLinha - 1) * espacamento) / fotosPorLinha
    const alturaFoto = 44
    const alturaCardObrig = alturaFoto + 12

    y = garantirEspaco(doc, y, 16 + alturaCardObrig)
    doc.setTextColor(30, 58, 138)
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('3. FOTOS OBRIGATÓRIAS', MARGEM, y)
    y += 7

    let col = 0
    for (const foto of fotosObrigatorias) {
      if (col === 0) {
        y = garantirEspaco(doc, y, alturaCardObrig + 4)
      }
      const xPos = MARGEM + col * (larguraSlot + espacamento)
      const label = sanitizarTexto(
        LABELS_FOTOS_OBRIGATORIAS[foto.tipo] || formatarLabelTipoFoto(foto.tipo)
      )

      doc.setDrawColor(229, 231, 235)
      doc.setFillColor(250, 251, 252)
      doc.roundedRect(xPos, y, larguraSlot, alturaCardObrig, 2, 2, 'FD')

      doc.setTextColor(31, 41, 55)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.text(label, xPos + 2.5, y + 4.5, { maxWidth: larguraSlot - 5 })

      try {
        const dataURL = await urlParaDataURL(foto.url || '')
        if (dataURL) {
          const imgProps = doc.getImageProperties(dataURL)
          const { largura, altura } = calcularDimensaoProporcional(
            imgProps.width,
            imgProps.height,
            larguraSlot - 5,
            alturaFoto - 3
          )
          const xPosFoto = xPos + (larguraSlot - largura) / 2
          const yPosFoto = y + 6.5 + (alturaFoto - 3 - altura) / 2
          doc.addImage(dataURL, 'JPEG', xPosFoto, yPosFoto, largura, altura)
        } else {
          doc.setFont('helvetica', 'italic')
          doc.setFontSize(7.5)
          doc.setTextColor(120, 120, 120)
          doc.text('Imagem indisponível', xPos + larguraSlot / 2, y + 26, { align: 'center' })
        }
      } catch (err) {
        console.warn('Erro ao carregar foto obrigatória:', err)
      }

      col++
      if (col >= fotosPorLinha) {
        col = 0
        y += alturaCardObrig + 5
      }
    }

    if (col > 0) {
      y += alturaCardObrig + 5
    }
    y += 4
  }

  // ===== 4. AVARIAS REGISTRADAS =====
  if (Array.isArray(avarias) && avarias.length > 0) {
    y = garantirEspaco(doc, y, 22)
    doc.setTextColor(185, 28, 28)
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('4. AVARIAS REGISTRADAS', MARGEM, y)
    doc.setTextColor(31, 41, 55)
    y += 7

    const fotosAvaria = (fotos || []).filter(f => f.tipo === 'avaria')

    for (let index = 0; index < avarias.length; index++) {
      const avaria = avarias[index]
      const descLines = doc.splitTextToSize(
        `Descrição: ${sanitizarTexto(avaria.descricao)}`,
        larguraUtil
      )
      y = garantirEspaco(doc, y, 10 + descLines.length * 4.2)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text(
        `Ocorrência #${index + 1} — ${sanitizarTexto(formatarDataHora(avaria.data_hora))}`,
        MARGEM,
        y
      )
      y += 4.2
      doc.setFont('helvetica', 'normal')
      doc.text(descLines, MARGEM, y)
      y += descLines.length * 4.2 + 3

      if (index === 0 && fotosAvaria.length > 0) {
        const larguraSlot = 56
        const alturaFoto = 42
        const espacamento = 6
        const fotosPorLinha = 3

        y = garantirEspaco(doc, y, 8 + alturaFoto)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(8.5)
        doc.text(`Fotos da avaria (${fotosAvaria.length}):`, MARGEM, y)
        y += 4.5

        let col = 0
        for (const foto of fotosAvaria) {
          if (col === 0) {
            y = garantirEspaco(doc, y, alturaFoto + 4)
          }
          const xPos = MARGEM + col * (larguraSlot + espacamento)
          doc.setDrawColor(229, 231, 235)
          doc.roundedRect(xPos, y, larguraSlot, alturaFoto, 2, 2, 'S')

          try {
            const dataURL = await urlParaDataURL(foto.url || '')
            if (dataURL) {
              const imgProps = doc.getImageProperties(dataURL)
              const { largura, altura } = calcularDimensaoProporcional(
                imgProps.width,
                imgProps.height,
                larguraSlot - 4,
                alturaFoto - 4
              )
              const xPosFoto = xPos + (larguraSlot - largura) / 2
              const yPosFoto = y + (alturaFoto - altura) / 2
              doc.addImage(dataURL, 'JPEG', xPosFoto, yPosFoto, largura, altura)
            }
          } catch (err) {
            console.warn('Erro ao carregar foto de avaria:', err)
          }

          col++
          if (col >= fotosPorLinha) {
            col = 0
            y += alturaFoto + 5
          }
        }

        if (col > 0) {
          y += alturaFoto + 5
        }
      }
      y += 3
    }
    y += 4
  }

  // ===== 5. REGISTRO FOTOGRÁFICO =====
  const fotosGerais = (fotos || []).filter(
    f => !TIPOS_FOTOS_EXCLUIDAS_GERAL.includes(f.tipo)
  )

  if (fotosGerais.length > 0) {
    y = garantirEspaco(doc, y, 24)
    doc.setTextColor(30, 58, 138)
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('5. REGISTRO FOTOGRÁFICO', MARGEM, y)
    y += 6
    doc.setTextColor(75, 85, 99)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(`Total de fotos: ${fotosGerais.length}`, MARGEM, y)
    y += 7

    const fotosPorEtapa: Record<string, any[]> = {}
    fotosGerais.forEach(foto => {
      const etapa = sanitizarTexto(foto.etapa, 'outros').toLowerCase()
      if (!fotosPorEtapa[etapa]) fotosPorEtapa[etapa] = []
      fotosPorEtapa[etapa].push(foto)
    })

    const larguraSlot = 56
    const alturaFoto = 42
    const alturaCardFoto = alturaFoto + 9
    const espacamento = 6
    const fotosPorLinha = 3
    const espacamentoEntreLinhas = 5
    const espacamentoEntreEtapas = 7

    for (const [etapa, fotosEtapa] of Object.entries(fotosPorEtapa)) {
      y = garantirEspaco(doc, y, 12 + alturaCardFoto)
      doc.setTextColor(31, 41, 55)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text(`Etapa: ${etapa.toUpperCase()} (${fotosEtapa.length} fotos)`, MARGEM, y)
      y += 5.5

      let col = 0
      for (const foto of fotosEtapa) {
        if (col === 0) {
          y = garantirEspaco(doc, y, alturaCardFoto + 2)
        }
        const xPos = MARGEM + col * (larguraSlot + espacamento)
        doc.setDrawColor(229, 231, 235)
        doc.setFillColor(255, 255, 255)
        doc.roundedRect(xPos, y, larguraSlot, alturaCardFoto, 2, 2, 'FD')

        try {
          const dataURL = await urlParaDataURL(foto.url || '')
          if (dataURL) {
            const imgProps = doc.getImageProperties(dataURL)
            const { largura, altura } = calcularDimensaoProporcional(
              imgProps.width,
              imgProps.height,
              larguraSlot - 4,
              alturaFoto - 3
            )
            const xPosFoto = xPos + (larguraSlot - largura) / 2
            const yPosFoto = y + 1.5 + (alturaFoto - 3 - altura) / 2
            doc.addImage(dataURL, 'JPEG', xPosFoto, yPosFoto, largura, altura)
          } else {
            doc.setFont('helvetica', 'italic')
            doc.setFontSize(7.5)
            doc.setTextColor(120, 120, 120)
            doc.text('Imagem indisponível', xPos + larguraSlot / 2, y + alturaFoto / 2, {
              align: 'center'
            })
          }
        } catch (err) {
          console.warn('Erro ao carregar foto:', err)
        }

        const legendaLimpa = formatarLabelTipoFoto(foto.tipo)
        doc.setFontSize(7.5)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(75, 85, 99)
        doc.text(legendaLimpa, xPos + 2.5, y + alturaFoto + 5.5, {
          maxWidth: larguraSlot - 5
        })

        col++
        if (col >= fotosPorLinha) {
          col = 0
          y += alturaCardFoto + espacamentoEntreLinhas
        }
      }

      if (col > 0) {
        y += alturaCardFoto + espacamentoEntreLinhas
      }
      y += espacamentoEntreEtapas
    }
  }

  // ===== 6. TIMELINE / HISTÓRICO =====
  if (Array.isArray(historico) && historico.length > 0) {
    y = garantirEspaco(doc, y, 24)
    doc.setTextColor(30, 58, 138)
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('6. TIMELINE / HISTÓRICO', MARGEM, y)
    y += 5

    const historicoData = historico.map(h => [
      sanitizarTexto(formatarDataHora(h.data_hora)),
      sanitizarTexto(h.descricao)
    ])

    autoTable(doc, {
      startY: y,
      head: [['Data/Hora', 'Evento']],
      body: historicoData,
      theme: 'striped',
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9
      },
      styles: {
        fontSize: 9,
        cellPadding: 2.5,
        textColor: [31, 41, 55],
        lineColor: [229, 231, 235],
        lineWidth: 0.2
      },
      columnStyles: {
        0: { cellWidth: 46 },
        1: { cellWidth: 'auto' }
      },
      margin: { left: MARGEM, right: MARGEM, bottom: 32 }
    })

    y = ((doc as any).lastAutoTable?.finalY ?? y) + 8
  }

  // ===== ✅ 7. ANEXO: LISTA DE ITENS (agora vem ANTES da assinatura) =====
  const arquivoListaItensUrl = (carga as any)?.arquivo_lista_itens_url || null
  const arquivoListaItensNome = (carga as any)?.arquivo_lista_itens_nome || null
  const arquivoListaItensTamanho = (carga as any)?.arquivo_lista_itens_tamanho || 0
  const arquivoListaItensData = (carga as any)?.arquivo_lista_itens_data || null

  if (arquivoListaItensUrl && arquivoListaItensNome) {
    doc.addPage()
    y = 20
    doc.setTextColor(126, 34, 206)
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('7. ANEXO: LISTA DE ITENS', MARGEM, y)
    y += 10

    // Card de fundo
    doc.setFillColor(250, 245, 255)
    doc.setDrawColor(216, 180, 254)
    doc.roundedRect(MARGEM, y, larguraUtil, 50, 2, 2, 'FD')

    // Ícone de documento
    doc.setDrawColor(126, 34, 206)
    doc.setFillColor(237, 233, 254)
    doc.roundedRect(MARGEM + 8, y + 10, 14, 18, 1, 1, 'FD')
    doc.setDrawColor(126, 34, 206)
    doc.setLineWidth(0.3)
    doc.line(MARGEM + 11, y + 15, MARGEM + 19, y + 15)
    doc.line(MARGEM + 11, y + 18, MARGEM + 19, y + 18)
    doc.line(MARGEM + 11, y + 21, MARGEM + 17, y + 21)

    // Nome do arquivo
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(31, 41, 55)
    const nomeArquivo = sanitizarTexto(arquivoListaItensNome)
    const nomeTruncado = nomeArquivo.length > 50
      ? nomeArquivo.substring(0, 47) + '...'
      : nomeArquivo
    doc.text(`Arquivo: ${nomeTruncado}`, MARGEM + 28, y + 14)

    // ✅ LINK CLICÁVEL - usando textWithLink para garantir precisão
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(37, 99, 235)
    const linkTexto = 'Clique aqui para acessar o arquivo'

    // ✅ Usa textWithLink que cria texto + link automaticamente
    const linkX = MARGEM + 28
    const linkY = y + 22
    doc.textWithLink(linkTexto, linkX, linkY, { url: arquivoListaItensUrl })

    // Sublinhado manual para indicar que é link
    const linkWidth = doc.getTextWidth(linkTexto)
    doc.setDrawColor(37, 99, 235)
    doc.setLineWidth(0.2)
    doc.line(linkX, linkY + 1, linkX + linkWidth, linkY + 1)

    // URL completa (menor, em cinza)
    doc.setFontSize(7)
    doc.setTextColor(107, 114, 128)
    const urlTruncada = arquivoListaItensUrl.length > 70
      ? arquivoListaItensUrl.substring(0, 67) + '...'
      : arquivoListaItensUrl
    doc.text(`URL: ${urlTruncada}`, MARGEM + 28, y + 29)

    // Informações adicionais
    doc.setFontSize(8)
    doc.setTextColor(75, 85, 99)
    const tamanhoFormatado = formatarTamanhoArquivo(arquivoListaItensTamanho)
    const dataFormatada = arquivoListaItensData
      ? sanitizarTexto(formatarDataHora(arquivoListaItensData))
      : '—'
    doc.text(`Tamanho: ${tamanhoFormatado} | Anexado em: ${dataFormatada}`, MARGEM + 28, y + 36)

    // Instrução
    doc.setFontSize(7.5)
    doc.setTextColor(107, 114, 128)
    doc.setFont('helvetica', 'italic')
    doc.text(
      'Nota: Este link so funcionara em leitores de PDF que suportam links externos (Adobe Reader, navegador, etc.)',
      MARGEM + 8,
      y + 45,
      { maxWidth: larguraUtil - 16 }
    )

    y += 55
  }

  // ===== ✅ 8. CONFERIDO POR (ASSINATURA DO OPERADOR) - agora vem DEPOIS =====
  const assinaturaUrl = (carga as any)?.assinatura_url || null
  const nomeOperadorAssinatura = sanitizarTexto(
    (carga as any)?.operador_nome,
    'Operador Responsável'
  )

  if (assinaturaUrl) {
    doc.addPage()
    y = 20
    doc.setTextColor(30, 58, 138)
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('8. CONFERIDO POR:', MARGEM, y)
    y += 10

    try {
      const assinaturaDataURL = await urlParaDataURLSeguro(assinaturaUrl)
      if (assinaturaDataURL) {
        const imgProps = doc.getImageProperties(assinaturaDataURL)
        const { largura, altura } = calcularDimensaoProporcional(
          imgProps.width,
          imgProps.height,
          120,
          60
        )
        doc.addImage(assinaturaDataURL, 'PNG', MARGEM, y, largura, altura)
        y += altura + 5

        doc.setDrawColor(55, 65, 81)
        doc.setLineWidth(0.3)
        doc.line(MARGEM, y, MARGEM + 85, y)
        y += 5

        doc.setFontSize(9.5)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(31, 41, 55)
        doc.text(nomeOperadorAssinatura, MARGEM, y)
        y += 4.5

        doc.setFontSize(8.5)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(107, 114, 128)
        doc.text('Operador Responsável', MARGEM, y)
        doc.setTextColor(31, 41, 55)
      } else {
        doc.setFontSize(9)
        doc.setFont('helvetica', 'italic')
        doc.setTextColor(120, 120, 120)
        doc.text('Assinatura não disponível', MARGEM, y)
      }
    } catch (err) {
      console.warn('Erro ao carregar assinatura no PDF:', err)
      doc.setFontSize(9)
      doc.setFont('helvetica', 'italic')
      doc.setTextColor(120, 120, 120)
      doc.text('Erro ao carregar assinatura', MARGEM, y)
    }
  }

  // ===== RODAPÉ =====
  const numPaginas = doc.getNumberOfPages()
  for (let i = 1; i <= numPaginas; i++) {
    doc.setPage(i)
    doc.setDrawColor(229, 231, 235)
    doc.setLineWidth(0.2)
    doc.line(MARGEM, RODAPE_Y - 4, larguraPagina - MARGEM, RODAPE_Y - 4)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(107, 114, 128)
    doc.text(
      `Página ${i} de ${numPaginas} | Relatório gerado automaticamente pelo Sistema de Controle de Cargas`,
      MARGEM,
      RODAPE_Y
    )
  }

  // ===== SALVAR =====
  const numeroLimpo = formatarNumeroCargaExibicao(carga.numero_carga).replace(/\s+/g, '_')
  const nomeArquivo = `relatorio_${ehCarregamento ? 'carregamento' : 'descarregamento'}_${numeroLimpo}.pdf`
  doc.save(nomeArquivo)
}