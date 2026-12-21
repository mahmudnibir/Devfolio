import React, { useState, useRef, useEffect, useContext } from 'react';
import { DataContext } from '../contexts/DataContext';
import { getChatbotResponse } from '../services/geminiService';
import { ChatMessage } from '../types';
import { PaperAirplaneIcon, SparkleIcon } from './IconComponents';

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      id: 1, 
      text: "Hello! I'm DevFolio AI, your personal tour guide for this portfolio. What would you like to see first?", 
      sender: 'bot',
      suggestions: ["Tell me about him", "Show me his best work", "What are his skills?"],
      suggestionsUsed: false,
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { data: portfolioData } = useContext(DataContext);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (e: React.FormEvent | string) => {
    if (typeof e !== 'string') {
        e.preventDefault();
    }
    
    const messageText = typeof e === 'string' ? e : inputValue;

    if (!messageText.trim() || isLoading) return;

    // Mark suggestions as used on the message they belong to
    setMessages(prev => prev.map(m => m.suggestions ? {...m, suggestionsUsed: true} : m));

    const userMessage: ChatMessage = {
      id: Date.now(),
      text: messageText,
      sender: 'user',
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    
    // Add typing indicator
    setMessages(prev => [...prev, { id: Date.now() + 1, text: '', sender: 'bot', isTyping: true }]);

    try {
      // Pass the current message history, excluding the typing indicator
      const history = [...messages, userMessage];
      const botResponse = await getChatbotResponse(history, messageText, portfolioData);
      
      const botMessage: ChatMessage = {
        id: Date.now() + 2,
        text: botResponse.text,
        sender: 'bot',
        action: botResponse.action,
      };
      
      // Remove typing indicator and add bot response
      setMessages(prev => [...prev.filter(m => !m.isTyping), botMessage]);

    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = {
        id: Date.now() + 2,
        text: "Sorry, I encountered an error. Please try again.",
        sender: 'bot',
      };
      setMessages(prev => [...prev.filter(m => !m.isTyping), errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionClick = (action: ChatMessage['action']) => {
    if (!action) return;
    
    const targetId = action.type === 'contact' ? '#contact' : action.payload;
    if (targetId) {
        const element = document.querySelector(targetId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }
    setIsOpen(false);
  }

  return (
    <>
      <div className={`fixed bottom-8 right-8 z-[60] transition-all duration-300 ${isOpen ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100'}`}>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-amber-500 text-white rounded-full p-4 shadow-lg hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 focus:ring-offset-cream-50 transition-all duration-300 transform hover:scale-110"
          aria-label="Open AI Assistant"
        >
          <SparkleIcon className="w-8 h-8" />
        </button>
      </div>

      <div className={`fixed bottom-8 right-8 z-[70] w-[calc(100%-4rem)] max-w-sm h-[70vh] max-h-[600px] bg-cream-100 rounded-2xl shadow-2xl flex flex-col transition-all duration-500 ease-in-out ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-cream-200">
          <div className="flex items-center gap-2">
            <SparkleIcon className="w-6 h-6 text-amber-500" />
            <h3 className="font-bold text-stone-800">AI Tour Guide</h3>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-stone-400 hover:text-stone-600"
            aria-label="Close chat"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'bot' && <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0"><SparkleIcon className="w-5 h-5 text-amber-500" /></div>}
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${msg.sender === 'user' ? 'bg-amber-500 text-white rounded-br-none' : 'bg-cream-200 text-stone-800 rounded-bl-none'}`}>
                {msg.isTyping ? (
                    <div className="flex items-center gap-1.5 py-1">
                        <span className="h-2 w-2 rounded-full bg-stone-400 animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 rounded-full bg-stone-400 animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 rounded-full bg-stone-400 animate-bounce"></span>
                    </div>
                ) : (
                  <div className="text-sm space-y-2">
                    <p>{msg.text}</p>
                    {msg.action && (
                        <button
                            onClick={() => handleActionClick(msg.action)}
                            className="w-full text-center bg-amber-200 text-amber-800 font-semibold py-2 px-4 rounded-lg hover:bg-amber-300 transition-all duration-300 text-sm"
                        >
                            {msg.action.label}
                        </button>
                    )}
                    {msg.suggestions && !msg.suggestionsUsed && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {msg.suggestions.map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => handleSendMessage(suggestion)}
                            className="text-xs font-semibold text-amber-700 bg-amber-100/50 border border-amber-200 rounded-full px-3 py-1.5 hover:bg-amber-200 transition-colors"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-cream-200 bg-cream-100/50 rounded-b-2xl">
          <form onSubmit={handleSendMessage}>
            <div className="flex items-center bg-cream-200 rounded-full p-2 shadow-inner">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask a question..."
                  className="flex-1 w-full bg-transparent px-3 text-stone-700 placeholder-stone-500 focus:outline-none"
                  disabled={isLoading}
                  aria-label="Chat input"
                />
                <button
                  type="submit"
                  disabled={isLoading || !inputValue.trim()}
                  className="bg-amber-500 text-white rounded-full p-2.5 shadow hover:bg-amber-600 disabled:bg-stone-400 disabled:cursor-not-allowed transition-all transform hover:scale-110"
                  aria-label="Send message"
                >
                  <PaperAirplaneIcon className="w-5 h-5" />
                </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default Chatbot;