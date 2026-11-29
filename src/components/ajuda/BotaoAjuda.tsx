import { useState } from 'react'
import { HelpCircle } from 'lucide-react'
import { ModalAjuda } from './ModalAjuda'

export function BotaoAjuda() {
  const [aberto, setAberto] = useState(false)

  return (
    <>
      <button
        onClick={() => setAberto(true)}
        className="fixed bottom-6 right-6 z-50 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all group"
        title="Ajuda - Manual de Uso"
      >
        <HelpCircle className="w-6 h-6" />
        <span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Ajuda
        </span>
      </button>

      <ModalAjuda aberto={aberto} onFechar={() => setAberto(false)} />
    </>
  )
}