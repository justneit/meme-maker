import { useState, useRef, useEffect } from 'react'
import './App.css'
import MemeEditor from './components/MemeEditor'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🎭 Meme Maker Pro</h1>
        <p>Tạo meme chuyên nghiệp với nhiều hiệu ứng và khung hình</p>
      </header>
      <main className="app-main">
        <MemeEditor />
      </main>
    </div>
  )
}

export default App


