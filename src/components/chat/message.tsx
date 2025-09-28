import { cn } from "@/lib/utils"
import { MapPin, User, Clock, Euro, Star, Navigation, LightbulbIcon } from "lucide-react"

interface MessageProps {
  message: {
    id: string
    role: "user" | "assistant"
    content: string
  }
  isLoading?: boolean
}

export function Message({ message, isLoading = false }: MessageProps) {
  const isUser = message.role === "user"

  // Advanced formatting for assistant messages
  const formatAssistantMessage = (content: string) => {
    // Split content into sections (double line breaks)
    const sections = content.split('\n\n').filter(s => s.trim())

    return sections.map((section, index) => {
      // Check for different types of content
      const isMainHeading = section.match(/^\*\*(.*?)\*\*$/)
      const isAttractionName = section.match(/^(Schönbrunn Palace|St\. Stephen's Cathedral|Hungarian Parliament|Széchenyi|Figlmüller|Café Central|Gundel|Frici Papa|Belvedere|Naschmarkt|Fisherman's Bastion|Chain Bridge|Buda Castle|Great Market Hall)/i)
      const isCityHeading = section.match(/^\*\*(Vienna|Budapest)\*\*$/i)
      const isTipsSection = section.toLowerCase().includes('tip') || section.toLowerCase().includes('advice') || section.toLowerCase().includes('recommend')

      // Main headings (cities, major sections)
      if (isCityHeading) {
        const cityName = section.replace(/^\*\*(.*?)\*\*$/, '$1').trim()
        return (
          <div key={index} className="mb-6 first:mt-0">
            <div className="flex items-center gap-3 mb-4 pb-2 border-b border-blue-100">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white">
                <MapPin size={16} />
              </div>
              <h2 className="text-xl font-bold text-blue-900">{cityName}</h2>
            </div>
          </div>
        )
      }

      // Attraction/Restaurant headings
      if (isMainHeading || isAttractionName) {
        const headingText = isMainHeading ?
          section.replace(/^\*\*(.*?)\*\*$/, '$1').trim() :
          section.trim()

        const isRestaurant = headingText.toLowerCase().includes('restaurant') ||
                           headingText.toLowerCase().includes('café') ||
                           headingText.toLowerCase().includes('figlmüller') ||
                           headingText.toLowerCase().includes('gundel') ||
                           headingText.toLowerCase().includes('frici')

        return (
          <div key={index} className="mb-5">
            <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-blue-50 to-emerald-50 rounded-xl border-l-4 border-blue-400 mb-3">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white ${isRestaurant ? 'bg-gradient-to-br from-emerald-500 to-emerald-600' : 'bg-gradient-to-br from-blue-500 to-blue-600'}`}>
                {isRestaurant ? '🍽️' : '🏛️'}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 leading-tight">
                  {headingText}
                </h3>
              </div>
            </div>
          </div>
        )
      }

      // Tips and advice sections
      if (isTipsSection) {
        return (
          <div key={index} className="mb-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <LightbulbIcon size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
                <FormattedParagraph content={section} className="text-amber-800" />
              </div>
            </div>
          </div>
        )
      }

      // Regular content with enhanced formatting
      return (
        <div key={index} className="mb-4 last:mb-0">
          <FormattedParagraph content={section} />
        </div>
      )
    })
  }

  return (
    <div
      className={cn(
        "flex w-full gap-4 px-4 py-6",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "flex max-w-[85%] gap-4",
          isUser ? "flex-row-reverse" : "flex-row"
        )}
      >
        {/* Enhanced Avatar */}
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-md",
            isUser
              ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white"
              : "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white"
          )}
        >
          {isUser ? <User size={18} /> : <Navigation size={18} />}
        </div>

        {/* Enhanced Message Content */}
        <div
          className={cn(
            "rounded-2xl px-5 py-4 shadow-lg border",
            isUser
              ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-300"
              : "bg-white text-gray-800 border-gray-200"
          )}
        >
          {isLoading ? (
            <div className="flex items-center gap-2 py-2">
              <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.3s]"></div>
              <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.15s]"></div>
              <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-400"></div>
              <span className="text-sm text-gray-500 ml-2">Finding travel recommendations...</span>
            </div>
          ) : (
            <div className={cn(
              "leading-relaxed",
              isUser ? "text-white" : "text-gray-800"
            )}>
              {isUser ? (
                <div className="font-medium">{message.content}</div>
              ) : (
                <div className="space-y-4">
                  {formatAssistantMessage(message.content)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Component to format individual paragraphs with enhanced styling
function FormattedParagraph({ content, className = "" }: { content: string; className?: string }) {
  // Enhanced regex patterns for travel information
  const priceRegex = /€(\d+(?:-\d+)?)/g
  const timeRegex = /(\d{1,2}:\d{2}(?:-\d{1,2}:\d{2})?(?:\s*(?:AM|PM|am|pm))?)/g
  const ratingRegex = /(\d+\.?\d*)\s*(?:\/5|stars?|⭐)/gi
  const addressRegex = /(\d+[\w\s,.-]+(?:Street|St|Avenue|Ave|Road|Rd|Square|Sq|Place|District))/gi
  const daysRegex = /(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun|Daily|Weekdays|Weekend)/gi
  const practicalInfoRegex = /(Address:|Location:|Hours?:|Opening Hours?:|Price:|Cost:|Rating:|Tip:|Note:)/gi

  // Split content and apply formatting
  let formattedContent = content

  // Replace prices with badges
  formattedContent = formattedContent.replace(priceRegex, (match, price) =>
    `<span class="price-badge">€${price}</span>`
  )

  // Replace times with badges
  formattedContent = formattedContent.replace(timeRegex, (match, time) =>
    `<span class="time-badge">${time}</span>`
  )

  // Replace ratings with badges
  formattedContent = formattedContent.replace(ratingRegex, (match, rating) =>
    `<span class="rating-badge">${rating} ⭐</span>`
  )

  // Replace addresses with styled elements
  formattedContent = formattedContent.replace(addressRegex, (match) =>
    `<span class="address-info">${match}</span>`
  )

  // Replace days/opening info
  formattedContent = formattedContent.replace(daysRegex, (match) =>
    `<span class="day-info">${match}</span>`
  )

  // Replace practical info labels
  formattedContent = formattedContent.replace(practicalInfoRegex, (match) =>
    `<span class="info-label">${match}</span>`
  )

  // Split by newlines and format as list items if they start with - or •
  const lines = formattedContent.split('\n').map((line, index) => {
    const trimmedLine = line.trim()

    if (trimmedLine.startsWith('-') || trimmedLine.startsWith('•')) {
      const listContent = trimmedLine.substring(1).trim()
      return (
        <li key={index} className="flex items-start gap-3 py-2 pl-2">
          <span className="text-emerald-500 mt-1 font-bold">•</span>
          <span dangerouslySetInnerHTML={{ __html: listContent }} className="flex-1" />
        </li>
      )
    }

    if (trimmedLine) {
      return (
        <p key={index} className={`mb-3 last:mb-0 leading-relaxed ${className}`} dangerouslySetInnerHTML={{ __html: trimmedLine }} />
      )
    }

    return null
  }).filter(Boolean)

  // Check if we have list items
  const hasListItems = lines.some(line => line?.type === 'li')

  return (
    <div className="space-y-2">
      {hasListItems ? (
        <ul className="space-y-1 pl-2 border-l-2 border-emerald-100">
          {lines}
        </ul>
      ) : (
        <div className="space-y-2">{lines}</div>
      )}

      <style jsx>{`
        .price-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          padding: 3px 10px;
          border-radius: 14px;
          font-size: 0.75rem;
          font-weight: 600;
          box-shadow: 0 2px 6px rgba(16, 185, 129, 0.25);
          margin: 0 2px;
        }

        .price-badge::before {
          content: "💰";
          font-size: 0.7rem;
        }

        .time-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          color: white;
          padding: 3px 10px;
          border-radius: 14px;
          font-size: 0.75rem;
          font-weight: 600;
          box-shadow: 0 2px 6px rgba(59, 130, 246, 0.25);
          margin: 0 2px;
        }

        .time-badge::before {
          content: "🕐";
          font-size: 0.7rem;
        }

        .rating-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
          padding: 3px 10px;
          border-radius: 14px;
          font-size: 0.75rem;
          font-weight: 600;
          box-shadow: 0 2px 6px rgba(245, 158, 11, 0.25);
          margin: 0 2px;
        }

        .address-info {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: linear-gradient(135deg, #8b5cf6, #7c3aed);
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 500;
          margin: 0 2px;
        }

        .address-info::before {
          content: "📍";
          font-size: 0.7rem;
        }

        .day-info {
          display: inline;
          background: rgba(99, 102, 241, 0.1);
          color: #4f46e5;
          padding: 1px 6px;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 500;
          margin: 0 1px;
        }

        .info-label {
          display: inline;
          background: rgba(16, 185, 129, 0.1);
          color: #047857;
          padding: 2px 6px;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 600;
          margin-right: 4px;
        }
      `}</style>
    </div>
  )
}