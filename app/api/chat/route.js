import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Almacenar historial en memoria (temporal)
// En producción considera usar Redis o DB
let conversationHistory = new Map();

export async function POST(request) {
  try {
    const { message, sessionId = 'default' } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Mensaje requerido' },
        { status: 400 }
      );
    }

    // Obtener o crear historial para esta sesión
    if (!conversationHistory.has(sessionId)) {
      conversationHistory.set(sessionId, []);
    }
    const history = conversationHistory.get(sessionId);

    // Agregar mensaje del usuario
    history.push({
      role: 'user',
      content: message
    });

    // Llamada a Claude
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: 'Eres un asistente útil, amigable y conversacional. Respondes de forma clara y concisa en español.',
      messages: history
    });

    const reply = response.content[0].text;

    // Agregar respuesta al historial
    history.push({
      role: 'assistant',
      content: reply
    });

    // Limitar historial a últimos 20 mensajes (10 intercambios)
    if (history.length > 20) {
      conversationHistory.set(sessionId, history.slice(-20));
    }

    return NextResponse.json({
      reply,
      historyLength: history.length
    });

  } catch (error) {
    console.error('Error con Claude API:', error);
    return NextResponse.json(
      { 
        error: 'Error al procesar el mensaje',
        details: error.message 
      },
      { status: 500 }
    );
  }
}