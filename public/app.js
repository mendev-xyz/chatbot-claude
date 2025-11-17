// Generar ID de sesión único
const sessionId = 'session_' + Math.random().toString(36).substring(7);

const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

// Auto-resize del textarea
if (userInput) {
  userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
  });

  userInput.addEventListener('keydown', handleKeyDown);
  sendBtn.addEventListener('click', sendMessage);
}

function getCurrentTime() {
  const now = new Date();
  return now.toLocaleTimeString('es-ES', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

function addMessage(text, isUser) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
  
  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = isUser ? '👤' : '🤖';
  
  const content = document.createElement('div');
  content.className = 'message-content';
  
  const textP = document.createElement('p');
  textP.textContent = text;
  
  const time = document.createElement('span');
  time.className = 'message-time';
  time.textContent = getCurrentTime();
  
  content.appendChild(textP);
  content.appendChild(time);
  
  messageDiv.appendChild(avatar);
  messageDiv.appendChild(content);
  
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addLoadingMessage() {
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'loading-message';
  loadingDiv.id = 'loading';
  
  loadingDiv.innerHTML = `
    <div class="message-avatar">🤖</div>
    <div class="loading-dots">
      <div class="dot"></div>
      <div class="dot"></div>
      <div class="dot"></div>
    </div>
  `;
  
  chatMessages.appendChild(loadingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeLoadingMessage() {
  const loading = document.getElementById('loading');
  if (loading) loading.remove();
}

async function sendMessage() {
  const message = userInput.value.trim();
  if (!message) return;

  // Deshabilitar input
  sendBtn.disabled = true;
  userInput.disabled = true;
  
  // Mostrar mensaje del usuario
  addMessage(message, true);
  userInput.value = '';
  userInput.style.height = 'auto';

  // Mostrar indicador de carga
  addLoadingMessage();

  try {
    // Llamada al API endpoint de Next.js
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        message,
        sessionId 
      })
    });

    const data = await response.json();
    
    removeLoadingMessage();
    
    if (data.reply) {
      addMessage(data.reply, false);
      console.log(`💬 Historial: ${data.historyLength} mensajes`);
    } else if (data.error) {
      addMessage(`Error: ${data.error}`, false);
    }

  } catch (error) {
    removeLoadingMessage();
    addMessage('❌ Error de conexión. Por favor intenta de nuevo.', false);
    console.error('Error:', error);
  } finally {
    // Rehabilitar input
    sendBtn.disabled = false;
    userInput.disabled = false;
    userInput.focus();
  }
}

function handleKeyDown(event) {
  // Enter sin Shift = enviar
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

async function clearChat() {
  if (!confirm('¿Estás seguro de que quieres limpiar la conversación?')) {
    return;
  }
  
  try {
    await fetch('/api/clear-history', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ sessionId })
    });
    
    chatMessages.innerHTML = `
      <div class="message bot-message">
        <div class="message-avatar">🤖</div>
        <div class="message-content">
          <p>Conversación limpiada. ¿En qué más puedo ayudarte?</p>
          <span class="message-time">${getCurrentTime()}</span>
        </div>
      </div>
    `;
    
    console.log('✅ Historial limpiado');
  } catch (error) {
    console.error('Error al limpiar:', error);
    alert('Error al limpiar el chat');
  }
}

function exportChat() {
  const messages = document.querySelectorAll('.message-content p');
  let chatText = '=== Conversación con Claude ===\n';
  chatText += `Fecha: ${new Date().toLocaleString('es-ES')}\n\n`;
  
  messages.forEach((msg) => {
    const isUser = msg.closest('.user-message');
    const prefix = isUser ? '👤 Tú' : '🤖 Claude';
    chatText += `${prefix}:\n${msg.textContent}\n\n`;
  });
  
  const blob = new Blob([chatText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `chat-claude-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  
  console.log('📥 Chat exportado');
}

// Exponer funciones globalmente para los botones
window.clearChat = clearChat;
window.exportChat = exportChat;

// Focus automático al cargar
if (userInput) {
  userInput.focus();
}