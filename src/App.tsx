import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [platform, setPlatform] = useState<string>('unknown')

  useEffect(() => {
    // Access Electron API through the exposed context bridge
    if (window.electron) {
      setPlatform(window.electron.platform)
    }
  }, [])

  return (
    <div className="app">
      <div className="container">
        <h1>Landy</h1>
        <p className="subtitle">Premium Screen Recording</p>

        <div className="info-card">
          <p>Platform: <strong>{platform}</strong></p>
          <p className="status">Project initialized successfully</p>
        </div>

        <div className="placeholder">
          <p>🎬 Recording widget will appear here</p>
          <p className="note">Next: Implementing floating widget UI</p>
        </div>
      </div>
    </div>
  )
}

export default App
