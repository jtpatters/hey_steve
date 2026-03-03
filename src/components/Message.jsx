import './ChatWindow.css'

export default function Message({ message }) {
  const isBot = message.role === 'assistant'

  return (
    <div className={`message-row ${isBot ? 'bot' : 'user'}`}>
      {isBot && (
        <div className="avatar">
          <img src="/steve.svg" alt="Alex" />
        </div>
      )}
      <div className={['bubble', isBot ? 'bot-bubble' : 'user-bubble'].join(' ')}>
        {formatText(message.content)}
      </div>
    </div>
  )
}

// Render **bold** and line breaks without a markdown library
function formatText(text) {
  if (!text) return null
  return text.split('\n').map((line, li, arr) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/)
    const nodes = parts.map((part, pi) =>
      part.startsWith('**') && part.endsWith('**')
        ? <strong key={pi}>{part.slice(2, -2)}</strong>
        : part
    )
    return (
      <span key={li}>
        {nodes}
        {li < arr.length - 1 && <br />}
      </span>
    )
  })
}
