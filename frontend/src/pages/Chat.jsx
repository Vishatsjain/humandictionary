import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import api from '../lib/axios';
import { format } from 'date-fns';

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi! I can help you search through your Instagram memories. Ask me anything like "Show me my birthday posts" or "What did I post in Greece?"',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await api.post('/search/chat', { query: userMessage });
      const data = response.data.data;

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.response,
          posts: data.posts,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please make sure you have configured your LLM provider in Settings.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const examples = [
    'Show me my birthday posts',
    'What did I post last month?',
    'Find posts from my trip',
    'Show me food posts',
  ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-light tracking-wide flex items-center gap-3" style={{ color: '#4A4238' }}>
          <Sparkles className="w-9 h-9" style={{ color: '#E07856' }} strokeWidth={1.5} />
          chat
        </h1>
        <p className="font-light mt-1" style={{ color: '#B39B8D' }}>Ask about your memories</p>
      </div>

      {/* Messages */}
      <div className="flex-1 rounded-3xl soft-shadow overflow-hidden flex flex-col" style={{ backgroundColor: '#FFFCF7' }}>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-8 h-8 organic-blob flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #E07856 0%, #C67B5C 100%)' }}>
                  <Bot className="w-5 h-5 text-white" strokeWidth={1.5} />
                </div>
              )}
              <div className={`max-w-[80%] ${message.role === 'user' ? 'order-first' : ''}`}>
                <div
                  className="rounded-3xl px-5 py-3 font-light"
                  style={{
                    backgroundColor: message.role === 'user' ? '#9CAF88' : '#F5F1E8',
                    color: message.role === 'user' ? '#FFFCF7' : '#4A4238'
                  }}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                </div>
                {message.posts && message.posts.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {message.posts.slice(0, 6).map((post) => (
                      <div
                        key={post._id}
                        className="aspect-square rounded-2xl overflow-hidden group cursor-pointer soft-shadow"
                      >
                        <img
                          src={post.thumbnailUrl || post.mediaUrl}
                          alt={post.caption?.substring(0, 30) || 'Post'}
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {message.role === 'user' && (
                <div className="w-8 h-8 organic-blob flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#D4C5B0' }}>
                  <User className="w-5 h-5" style={{ color: '#4A4238' }} strokeWidth={1.5} />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 organic-blob flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #E07856 0%, #C67B5C 100%)' }}>
                <Bot className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <div className="rounded-3xl px-5 py-3" style={{ backgroundColor: '#F5F1E8' }}>
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: '#B39B8D', animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: '#B39B8D', animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: '#B39B8D', animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Example Questions */}
        {messages.length === 1 && (
          <div className="px-6 py-4" style={{ borderTop: '1px solid #F5F1E8' }}>
            <p className="text-sm font-light tracking-wide mb-3" style={{ color: '#4A4238' }}>Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {examples.map((example) => (
                <button
                  key={example}
                  onClick={() => setInput(example)}
                  className="px-4 py-2 text-sm rounded-2xl transition font-light"
                  style={{ backgroundColor: '#E8F0E4', color: '#7A8450' }}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4" style={{ borderTop: '1px solid #F5F1E8' }}>
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your memories..."
              className="flex-1 px-4 py-3 rounded-2xl outline-none font-light"
              style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-6 py-3 rounded-2xl transition disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)', color: '#FFFCF7' }}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
