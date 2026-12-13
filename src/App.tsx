import { JanelaSalaInteligente } from './components/iot/SmartRoomWindow.tsx'
import { BancadaTransmissao } from './components/workbench/BroadcastWorkbench.tsx'

function ehVisaoSalaInteligente(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  const params = new URLSearchParams(window.location.search)
  return params.get('view') === 'iot'
}

export function App() {
  if (ehVisaoSalaInteligente()) {
    return <JanelaSalaInteligente />
  }

  return <BancadaTransmissao />
}

export default App
