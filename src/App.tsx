import './App.css'
import { usePwaInstall } from './usePwaInstall'

export default function App() {
  const { canInstall, install } = usePwaInstall()

  return (
    <main className="hello">
      <h1>Crease</h1>
      <p>origami, folded with focus</p>
      {canInstall && (
        <button type="button" className="install" onClick={install}>
          Install
        </button>
      )}
    </main>
  )
}
