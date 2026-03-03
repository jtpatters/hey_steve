import { useState, useEffect, useRef, useCallback } from 'react'
import ChatWindow from './components/ChatWindow'
import InputArea from './components/InputArea'
import QuoteSummary from './components/QuoteSummary'
import { createConversationEngine } from './logic/conversationEngine'
import './App.css'

// Typing delay: base + per-character, capped at 2s
function typingDelay(text) {
  return Math.min(600 + text.length * 7, 2000)
}

export default function App() {
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [quoteData, setQuoteData] = useState(null)
  const engineRef = useRef(null)

  // Boot: create engine and show welcome message
  useEffect(() => {
    engineRef.current = createConversationEngine()
    const welcome = engineRef.current.getInitialMessage()
    setIsTyping(true)
    const timer = setTimeout(() => {
      setIsTyping(false)
      setMessages([{ role: 'assistant', content: welcome }])
    }, typingDelay(welcome))
    return () => clearTimeout(timer)
  }, [])

  const handleSend = useCallback(async (userText) => {
    setMessages(prev => [...prev, { role: 'user', content: userText }])
    setIsTyping(true)

    const { message, isComplete, quoteData: qd } = engineRef.current.process(userText)
    const delay = typingDelay(message)

    await new Promise(r => setTimeout(r, delay))

    setIsTyping(false)
    setMessages(prev => [...prev, { role: 'assistant', content: message }])

    if (isComplete && qd) setQuoteData(qd)
  }, [])

  const handleReset = () => window.location.reload()

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <img src="/steve.svg" alt="Steve" className="header-icon" />
          <div>
            <div className="header-title">Hey, Steve!</div>
            <div className="header-subtitle">Let's get you covered · Takes about 3 minutes</div>
          </div>
        </div>
        <button className="reset-btn" onClick={handleReset} title="Start over">
          Start Over
        </button>
      </header>

      <main className="app-main">
        <div className={`chat-column ${quoteData ? 'with-summary' : ''}`}>
          <ChatWindow messages={messages} isTyping={isTyping} />
          <InputArea
            onSend={handleSend}
            disabled={isTyping}
            completed={!!quoteData}
          />
        </div>

        {quoteData && (
          <div className="summary-column">
            <QuoteSummary data={quoteData} />
          </div>
        )}
      </main>
    </div>
  )
}
