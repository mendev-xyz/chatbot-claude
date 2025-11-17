'use client'

import { useEffect } from 'react'

export default function Home() {
  useEffect(() => {
    // Cargar el script de app.js cuando el componente se monte
    const script = document.createElement('script')
    script.src = '/app.js'
    script.async = true
    document.body.appendChild(script)

    return () => {
      // Limpiar el script cuando el componente se desmonte
      document.body.removeChild(script)
    }
  }, [])

  return (
    <div className="container">
      <div className="chat-header">
        <div className="header-content">
          <h1>💬 Chat con Claude</h1>
          <p>Powered by Anthropic</p>
        </div>
        <div className="header-actions">
          <button className="btn-clear" title="Limpiar conversación">
            🗑️ Limpiar
          </button>
          <button className="btn-export" title="Exportar chat">
            📥 Exportar
          </button>
        </div>
      </div>
      
      <div className="chat-messages" id="chatMessages">
        <div className="message bot-message">
          <div className="message-avatar">🤖</div>
          <div className="message-content">
            <p>¡Hola! Soy Claude, tu asistente IA creado por Anthropic. ¿En qué puedo ayudarte hoy?</p>
            <span className="message-time">Ahora</span>
          </div>
        </div>
      </div>
      
      <div className="chat-input-wrapper">
        <div className="chat-input">
          <textarea 
            id="userInput" 
            placeholder="Escribe tu mensaje aquí..."
            rows={1}
          />
          <button id="sendBtn" title="Enviar mensaje">
            <span className="send-icon">➤</span>
          </button>
        </div>
        <div className="input-hint">
          Presiona <kbd>Enter</kbd> para enviar, <kbd>Shift + Enter</kbd> para nueva línea
        </div>
      </div>
    </div>
  )
}