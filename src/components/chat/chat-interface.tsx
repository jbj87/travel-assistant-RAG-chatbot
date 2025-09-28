"use client"

import { useEffect, useRef } from "react"
import { useChat } from "@ai-sdk/react"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Message } from "./message"
import { ChatInput } from "./chat-input"
import { MapPin, Clock, AlertCircle } from "lucide-react"

export function ChatInterface() {
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error
  } = useChat({
    api: '/api/chat', // This will connect to our Python backend via Next.js API route
    initialMessages: [
      {
        id: 'welcome',
        role: 'assistant',
        content: 'Hello! I\'m your Vienna & Budapest travel assistant. I can help you discover the best attractions, restaurants, and travel tips for these beautiful cities. What would you like to know?'
      }
    ]
  })

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages])

  const handleSendMessage = (message: string) => {
    // Create a synthetic form event for the useChat hook
    const syntheticEvent = {
      preventDefault: () => {},
      target: { message: { value: message } }
    } as any

    // Update input and submit
    handleInputChange({ target: { value: message } } as any)
    setTimeout(() => handleSubmit(syntheticEvent), 0)
  }

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-white">
            <MapPin size={20} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Vienna & Budapest Travel Assistant
            </h1>
            <p className="text-sm text-gray-600">
              Discover the best of Central Europe
            </p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="flex flex-col">
            {messages.map((message) => (
              <Message
                key={message.id}
                message={message}
              />
            ))}

            {/* Loading indicator for assistant response */}
            {isLoading && (
              <Message
                message={{
                  id: 'loading',
                  role: 'assistant',
                  content: ''
                }}
                isLoading={true}
              />
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Error Display */}
      {error && (
        <div className="border-t border-red-200 bg-red-50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <AlertCircle size={16} />
            <span>
              {error.message || "Something went wrong. Please try again."}
            </span>
          </div>
        </div>
      )}

      {/* Chat Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        placeholder="Ask me about attractions, restaurants, or travel tips for Vienna and Budapest..."
      />

      {/* Quick Suggestions */}
      {messages.length === 1 && (
        <div className="border-t bg-white px-4 pb-4">
          <div className="flex flex-wrap gap-2 pt-2">
            <QuickSuggestion
              text="Best attractions in Vienna"
              onClick={handleSendMessage}
            />
            <QuickSuggestion
              text="Traditional restaurants in Budapest"
              onClick={handleSendMessage}
            />
            <QuickSuggestion
              text="3-day itinerary for both cities"
              onClick={handleSendMessage}
            />
            <QuickSuggestion
              text="Budget travel tips"
              onClick={handleSendMessage}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function QuickSuggestion({
  text,
  onClick
}: {
  text: string
  onClick: (message: string) => void
}) {
  return (
    <button
      onClick={() => onClick(text)}
      className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-200 focus:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
    >
      {text}
    </button>
  )
}