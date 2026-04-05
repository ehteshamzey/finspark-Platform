import { useState } from 'react'
import { useApp } from '../App'
import { askAI } from '../api/client'
import { Sparkles, Send } from 'lucide-react'

const EXAMPLES = [
  'Which features are unused this month?',
  'What are the adoption trends for core features?',
  'Which tenants have the highest feature engagement?',
  'Give me an executive summary of feature usage.',
  'What features should we deprecate based on usage?',
  'Which features have the best ROI?'
]

export default function AskAI() {
  const { tenantId } = useApp()
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  const handleAsk = async (q = question) => {
    if (!q.trim()) return

    setLoading(true)
    setMessages(prev => [...prev, { type: 'user', text: q }])
    setQuestion('')

    const response = await askAI(q, tenantId)
    setMessages(prev => [...prev, { type: 'ai', text: response.answer || response }])
    setLoading(false)
  }

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Ask AI</h1>
        <p className="text-slate-400 mt-2">Natural language insights powered by Claude</p>
      </div>

      {/* Chat Interface */}
      <div className="flex-1 overflow-y-auto mb-6 space-y-4 bg-slate-900 border border-slate-800 rounded-xl p-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <Sparkles size={48} className="text-blue-400 mb-4 opacity-50" />
            <p className="text-slate-400 mb-8">Ask me anything about your feature usage and adoption</p>

            <div className="w-full max-w-2xl">
              <p className="text-slate-400 text-sm mb-4">Example questions:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {EXAMPLES.map((ex, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAsk(ex)}
                    className="text-left px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition border border-slate-700"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xl px-4 py-3 rounded-lg ${
                msg.type === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-slate-800 text-slate-100 rounded-bl-none border border-slate-700'
              }`}
            >
              {msg.type === 'ai' && (
                <div className="flex items-start gap-2 mb-2">
                  <Sparkles size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold text-blue-300">FinSpark AI</p>
                </div>
              )}
              <p className="leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 text-slate-100 px-4 py-3 rounded-lg rounded-bl-none border border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse animation-delay-100"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse animation-delay-200"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !loading) {
                handleAsk()
              }
            }}
            placeholder="Ask about feature adoption, ROI, trends..."
            className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            disabled={loading}
          />
          <button
            onClick={() => handleAsk()}
            disabled={loading || !question.trim()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white rounded-lg font-semibold transition flex items-center gap-2"
          >
            <Send size={18} />
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
