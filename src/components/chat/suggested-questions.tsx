"use client"

interface SuggestedQuestion {
  id: string
  text: string
  shortText: string
  color: "blue" | "emerald" | "amber" | "purple" | "rose" | "indigo" | "orange" | "teal" | "gray" | "slate"
}

interface SuggestedQuestionsProps {
  onQuestionClick: (question: string) => void
  variant?: "compact" | "welcome"
}

const suggestedQuestions: SuggestedQuestion[] = [
  {
    id: "vienna-attractions",
    text: "What are the best attractions to visit in Vienna?",
    shortText: "Vienna attractions",
    color: "blue"
  },
  {
    id: "budapest-restaurants",
    text: "Recommend traditional restaurants in Budapest",
    shortText: "Budapest food",
    color: "emerald"
  },
  {
    id: "travel-between",
    text: "How to travel between Vienna and Budapest?",
    shortText: "Travel between cities",
    color: "purple"
  },
  {
    id: "budget-tips",
    text: "Budget travel tips for both cities",
    shortText: "Budget guide",
    color: "amber"
  },
  {
    id: "3-day-itinerary",
    text: "Plan a 3-day itinerary for Vienna and Budapest",
    shortText: "3-day itinerary",
    color: "rose"
  },
  {
    id: "budapest-attractions",
    text: "Must-see attractions in Budapest",
    shortText: "Budapest sights",
    color: "indigo"
  },
  {
    id: "vienna-food",
    text: "Where to try authentic Viennese cuisine?",
    shortText: "Vienna food",
    color: "orange"
  },
  {
    id: "best-time",
    text: "When is the best time to visit these cities?",
    shortText: "Best time to visit",
    color: "teal"
  },
  {
    id: "getting-around",
    text: "How to get around Vienna and Budapest using public transport?",
    shortText: "Getting around",
    color: "slate"
  },
  {
    id: "hidden-gems",
    text: "What are some hidden gems and local favorites?",
    shortText: "Hidden gems",
    color: "gray"
  }
]

export function SuggestedQuestions({ onQuestionClick, variant = "compact" }: SuggestedQuestionsProps) {
  const getColorClasses = (color: SuggestedQuestion["color"]) => {
    const colorMap = {
      blue: "text-blue-700 hover:bg-blue-100 hover:text-blue-800",
      emerald: "text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800",
      amber: "text-amber-700 hover:bg-amber-100 hover:text-amber-800",
      purple: "text-purple-700 hover:bg-purple-100 hover:text-purple-800",
      rose: "text-rose-700 hover:bg-rose-100 hover:text-rose-800",
      indigo: "text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800",
      orange: "text-orange-700 hover:bg-orange-100 hover:text-orange-800",
      teal: "text-teal-700 hover:bg-teal-100 hover:text-teal-800",
      slate: "text-slate-700 hover:bg-slate-100 hover:text-slate-800",
      gray: "text-gray-700 hover:bg-gray-100 hover:text-gray-800"
    }
    return colorMap[color]
  }

  if (variant === "welcome") {
    return (
      <div className="p-6 bg-white/80 backdrop-blur-sm border-t shadow-lg">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            ✨ Popular Travel Questions
          </h3>
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {suggestedQuestions.map((question) => (
              <button
                key={question.id}
                onClick={() => onQuestionClick(question.text)}
                className={`
                  rounded-full px-4 py-2 text-sm font-medium transition-all duration-200
                  bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-1
                  active:scale-95 ${getColorClasses(question.color)}
                `}
              >
                {question.shortText}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500">
            💡 Click any pill above or type your own questions about Vienna & Budapest
          </p>
        </div>
      </div>
    )
  }

  // Compact variant for persistent display
  return (
    <div className="bg-white/80 backdrop-blur-sm border-t border-gray-200 px-4 py-3">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-gray-600 whitespace-nowrap hidden sm:block">
            Quick questions:
          </span>
          <div className="flex flex-wrap gap-2 flex-1">
            {suggestedQuestions.slice(0, 8).map((question) => (
              <button
                key={question.id}
                onClick={() => onQuestionClick(question.text)}
                className={`
                  rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200
                  bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-1 focus:ring-offset-1
                  active:scale-95 whitespace-nowrap ${getColorClasses(question.color)}
                `}
              >
                {question.shortText}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}