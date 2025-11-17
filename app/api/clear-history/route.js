import { NextResponse } from 'next/server';

// Esta variable debe coincidir con la del route.js de chat
// En producción, usa una solución persistente
const conversationHistory = new Map();

export async function POST(request) {
  try {
    const { sessionId = 'default' } = await request.json();
    
    if (conversationHistory.has(sessionId)) {
      conversationHistory.delete(sessionId);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Historial limpiado' 
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al limpiar historial' },
      { status: 500 }
    );
  }
}