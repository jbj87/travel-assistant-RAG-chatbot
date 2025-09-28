export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    // Get the last user message
    const lastMessage = messages[messages.length - 1]

    if (!lastMessage || lastMessage.role !== 'user') {
      return new Response('No user message found', { status: 400 })
    }

    // Call our Python RAG backend
    const pythonBackendUrl = process.env.PYTHON_BACKEND_URL || 'http://localhost:8000'

    const response = await fetch(`${pythonBackendUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: lastMessage.content,
        conversation_history: messages.slice(0, -1) // Previous messages for context
      }),
    })

    if (!response.ok) {
      throw new Error(`Python backend error: ${response.status}`)
    }

    // Get the response from Python backend
    const data = await response.json()
    const text = data.response || data.message || 'I apologize, but I encountered an error processing your request.'

    // Create a simple text stream
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(text))
        controller.close()
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain',
        'Transfer-Encoding': 'chunked',
      },
    })

  } catch (error) {
    console.error('Chat API error:', error)

    // Fallback response when Python backend is not available
    const fallbackMessage = `I'm currently unable to connect to the travel database. However, I can still help with general information about Vienna and Budapest!

Vienna highlights:
- Schönbrunn Palace - magnificent baroque architecture
- St. Stephen's Cathedral - iconic Gothic cathedral
- Figlmüller - famous for traditional schnitzel
- Café Central - historic coffeehouse experience

Budapest highlights:
- Hungarian Parliament Building - stunning neo-Gothic architecture
- Széchenyi Thermal Baths - largest medicinal bath complex in Europe
- Gundel - legendary fine dining restaurant
- Frici Papa - cozy traditional Hungarian restaurant

Please try your question again, or feel free to ask about specific aspects of these cities!`

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(fallbackMessage))
        controller.close()
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain',
        'Transfer-Encoding': 'chunked',
      },
    })
  }
}