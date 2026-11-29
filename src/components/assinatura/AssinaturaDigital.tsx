import { useRef, useEffect, useState, useCallback } from 'react'
import { Trash2 } from 'lucide-react'

interface AssinaturaDigitalProps {
  onAssinaturaChange: (dataURL: string | null) => void
  nomeOperador?: string
}

function aplicarEstiloCaneta(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.setLineDash([])
  ctx.strokeStyle = '#000000'
  ctx.lineWidth = 4.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.restore()
  ctx.setLineDash([])
  ctx.strokeStyle = '#000000'
  ctx.lineWidth = 4.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}

function desenharGuiaAssinatura(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save()
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  // Linha tracejada guia
  ctx.strokeStyle = '#d1d5db'
  ctx.lineWidth = 1
  ctx.setLineDash([5, 5])
  ctx.beginPath()
  ctx.moveTo(20, height - 30)
  ctx.lineTo(width - 20, height - 30)
  ctx.stroke()

  // Marcador "X"
  ctx.setLineDash([])
  ctx.fillStyle = '#6b7280'
  ctx.font = 'bold 12px Arial'
  ctx.fillText('X', 10, height - 35)
  ctx.restore()

  // Garante que a caneta volte sempre para preto sólido
  aplicarEstiloCaneta(ctx)
}

export function AssinaturaDigital({ onAssinaturaChange, nomeOperador }: AssinaturaDigitalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasSignature, setHasSignature] = useState(false)
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null)

  // Inicializar canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.scale(dpr, dpr)
    desenharGuiaAssinatura(ctx, rect.width, rect.height)
    setContext(ctx)
  }, [])

  // Obter posição do toque/mouse
  const getPosition = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }

    const rect = canvas.getBoundingClientRect()

    if ('touches' in e && e.touches.length > 0) {
      const touch = e.touches[0]
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      }
    }

    const mouseEvent = e as React.MouseEvent
    return {
      x: mouseEvent.clientX - rect.left,
      y: mouseEvent.clientY - rect.top
    }
  }, [])

  // Iniciar desenho
  const startDrawing = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault()
      if (!context) return

      aplicarEstiloCaneta(context)
      const pos = getPosition(e)
      setIsDrawing(true)
      setHasSignature(true)

      context.beginPath()
      context.moveTo(pos.x, pos.y)
    },
    [context, getPosition]
  )

  // Desenhar
  const draw = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault()
      if (!isDrawing || !context) return

      aplicarEstiloCaneta(context)
      const pos = getPosition(e)

      context.lineTo(pos.x, pos.y)
      context.stroke()
      context.beginPath()
      context.moveTo(pos.x, pos.y)
    },
    [isDrawing, context, getPosition]
  )

  // Parar desenho
  const stopDrawing = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault()
      if (!isDrawing || !context) return

      context.closePath()
      setIsDrawing(false)

      const canvas = canvasRef.current
      if (canvas) {
        const dataURL = canvas.toDataURL('image/png')
        onAssinaturaChange(dataURL)
      }
    },
    [isDrawing, context, onAssinaturaChange]
  )

  // Limpar assinatura
  const limparAssinatura = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !context) return

    const rect = canvas.getBoundingClientRect()
    desenharGuiaAssinatura(context, rect.width, rect.height)

    setHasSignature(false)
    onAssinaturaChange(null)
  }, [context, onAssinaturaChange])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-900">Assinatura do Operador *</h3>
          {nomeOperador && (
            <p className="text-xs text-gray-500 mt-1">Operador: {nomeOperador}</p>
          )}
        </div>
        <button
          type="button"
          onClick={limparAssinatura}
          disabled={!hasSignature}
          className="flex items-center gap-1 px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-3 h-3" />
          Limpar
        </button>
      </div>

      <div className="border-2 border-gray-300 rounded-lg overflow-hidden bg-white">
        <canvas
          ref={canvasRef}
          className="w-full h-48 cursor-crosshair touch-none"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>

      {!hasSignature && (
        <p className="text-xs text-amber-600 flex items-center gap-1">
          <span>⚠️</span>
          Assinatura é obrigatória para finalizar a operação
        </p>
      )}
    </div>
  )
}