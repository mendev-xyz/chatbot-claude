import './globals.css'

export const metadata = {
  title: 'Chat con Claude IA',
  description: 'Chatbot potenciado por Claude de Anthropic',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}