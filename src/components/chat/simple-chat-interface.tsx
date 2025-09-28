"use client"

import { useState, useEffect, useRef } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Message } from "./message"
import { ChatInput } from "./chat-input"
import { SuggestedQuestions } from "./suggested-questions"
import { MapPin, AlertCircle, Plane, Castle, Utensils, Clock } from "lucide-react"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
}

export function SimpleChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages])

  const handleSendMessage = async (userMessage: string) => {
    // Add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: userMessage
    }

    setMessages(prev => [...prev, userMsg])
    setIsLoading(true)
    setError(null)

    try {
      // Call our API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMsg]
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let assistantMessage = ""

      if (reader) {
        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: ""
        }
        setMessages(prev => [...prev, assistantMsg])

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          assistantMessage += chunk

          setMessages(prev => prev.map(msg =>
            msg.id === assistantMsg.id
              ? { ...msg, content: assistantMessage }
              : msg
          ))
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')

      // Add fallback response
      const fallbackMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `I apologize, but I'm having trouble connecting to my travel database right now.

However, I can share some general highlights about Vienna and Budapest:

**Vienna:**
- Must-see: Schönbrunn Palace, St. Stephen's Cathedral, Belvedere Palace
- Food: Try schnitzel at Figlmüller, coffee at historic Café Central
- Tips: Book palace tours in advance, use public transport day passes

**Budapest:**
- Must-see: Parliament Building, Széchenyi Thermal Baths, Fisherman's Bastion
- Food: Traditional goulash, lángos, and Hungarian wines
- Tips: Best views from Buda side, thermal baths are amazing in winter

Feel free to ask more specific questions!`
      }
      setMessages(prev => [...prev, fallbackMsg])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {/* Enhanced Header */}
      <div className="border-b bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-md">
              <Plane size={20} className="rotate-45" />
            </div>
            <div className="hidden sm:flex gap-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                <Castle size={14} />
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-white">
                <Utensils size={14} />
              </div>
            </div>
          </div>
          <div className="flex-1">
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">
              Vienna & Budapest Travel Assistant
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-tight">
              🏰 Discover the best of Central Europe • ✈️ Personalized recommendations
            </p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="flex flex-col min-h-full">
            {/* Welcome Message */}
            {messages.length === 0 && (
              <div className="flex-1 flex items-center justify-center p-8">
                <div className="max-w-md mx-auto text-center space-y-6">
                  <div className="flex justify-center space-x-4">
                    <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg">
                      <Castle size={24} />
                    </div>
                    <div className="h-16 w-16 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-lg">
                      <Utensils size={24} />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Welcome to Your Travel Assistant!
                    </h2>
                    <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                      I'm your expert guide to Vienna and Budapest. I can help you discover:
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 p-3 bg-white/50 rounded-lg border border-blue-100">
                      <Castle size={16} className="text-blue-600" />
                      <span className="text-gray-700">Historic attractions & palaces</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-white/50 rounded-lg border border-emerald-100">
                      <Utensils size={16} className="text-emerald-600" />
                      <span className="text-gray-700">Traditional restaurants</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-white/50 rounded-lg border border-amber-100">
                      <MapPin size={16} className="text-amber-600" />
                      <span className="text-gray-700">Local hidden gems</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-white/50 rounded-lg border border-purple-100">
                      <Clock size={16} className="text-purple-600" />
                      <span className="text-gray-700">Detailed itineraries</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    💡 Start by asking about attractions, restaurants, or travel tips!
                  </p>
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="space-y-1">
              {messages.map((message) => (
                <Message
                  key={message.id}
                  message={message}
                />
              ))}

              {/* Enhanced Loading indicator */}
              {isLoading && (
                <div className="flex w-full gap-4 px-4 py-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md">
                    <Plane size={18} className="animate-pulse" />
                  </div>
                  <div className="flex max-w-[85%] flex-col gap-2 rounded-2xl px-5 py-4 bg-white border border-gray-200 shadow-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex space-x-1">
                        <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.3s]"></div>
                        <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.15s]"></div>
                        <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-400"></div>
                      </div>
                      <span className="text-sm text-emerald-600 font-medium animate-pulse">
                        Planning your perfect trip...
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 animate-pulse">
                      Searching through Vienna & Budapest recommendations
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Error Display */}
      {error && (
        <div className="border-t border-red-200 bg-red-50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <AlertCircle size={16} />
            <span>
              {error || "Something went wrong. Please try again."}
            </span>
          </div>
        </div>
      )}

      {/* Persistent Quick Questions */}
      {messages.length > 0 && (
        <SuggestedQuestions onQuestionClick={handleSendMessage} variant="compact" />
      )}

      {/* Chat Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        placeholder="Ask me about attractions, restaurants, or travel tips for Vienna and Budapest..."
      />

      {/* Welcome Suggested Questions */}
      {messages.length === 0 && (
        <SuggestedQuestions onQuestionClick={handleSendMessage} variant="welcome" />
      )}
    </div>
  )
}

