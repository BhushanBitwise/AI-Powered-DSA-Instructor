// App.jsx - Fully Responsive DSA Mentor with Custom Scrollbar
// Created by bhushanbitwise

import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const App = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // FIXED: Use direct URL for development
  const API_URL = 'http://localhost:5000';

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/chat`, {
        messages: updatedMessages.map(({ role, content }) => ({ role, content }))
      });

      const botReply = {
        role: 'assistant',
        content: response.data.choices[0].message.content,
        timestamp: new Date().toISOString()
      };

      setMessages([...updatedMessages, botReply]);
    } catch (error) {
      console.error('Error:', error);
      setMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: '❌ **Error:** Unable to connect to the server. Please check your backend connection.',
          timestamp: new Date().toISOString(),
          isError: true
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Format message content with proper styling
  const formatMessage = (content) => {
    if (!content) return null;

    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        const textContent = content.substring(lastIndex, match.index);
        parts.push({
          type: 'text',
          content: textContent
        });
      }

      parts.push({
        type: 'code',
        language: match[1] || 'javascript',
        content: match[2].trim()
      });

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.substring(lastIndex)
      });
    }

    return parts;
  };

  // Format text with markdown-like syntax
  const formatText = (text) => {
    if (!text) return null;

    return text.split('\n').map((line, i) => {
      if (line.startsWith('###')) {
        return (
          <h3 key={i} className="text-base sm:text-lg font-bold text-white mt-3 sm:mt-4 mb-1 sm:mb-2">
            {line.replace('###', '').trim()}
          </h3>
        );
      }
      else if (line.includes('**')) {
        const parts = line.split(/(\*\*.*?\*\*)/g);
        return (
          <p key={i} className="mb-1 sm:mb-2 text-sm sm:text-base">
            {parts.map((part, j) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={j} className="font-semibold text-purple-300">{part.slice(2, -2)}</strong>;
              }
              return <span key={j}>{part}</span>;
            })}
          </p>
        );
      }
      else if (line.trim().startsWith('-')) {
        return (
          <li key={i} className="ml-3 sm:ml-4 mb-1 text-gray-200 text-sm sm:text-base">
            {line.replace('-', '').trim()}
          </li>
        );
      }
      else if (/^\d+\./.test(line.trim())) {
        return (
          <li key={i} className="ml-3 sm:ml-4 mb-1 text-gray-200 list-decimal text-sm sm:text-base">
            {line.replace(/^\d+\./, '').trim()}
          </li>
        );
      }
      else if (line.trim() === '') {
        return <br key={i} />;
      }
      else {
        return <p key={i} className="mb-1 sm:mb-2 text-gray-200 text-sm sm:text-base">{line}</p>;
      }
    });
  };

  // Extract complexity information
  const extractComplexity = (content) => {
    const timeMatch = content.match(/time complexity[:\s]*O\([^)]+\)/i);
    const spaceMatch = content.match(/space complexity[:\s]*O\([^)]+\)/i);
    
    return {
      time: timeMatch ? timeMatch[0] : null,
      space: spaceMatch ? spaceMatch[0] : null
    };
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      {/* Custom Scrollbar Styles */}
      <style>{`
        /* Custom Scrollbar - Thin & Purple */
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1f2937;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #8b5cf6;
          border-radius: 4px;
          transition: all 0.3s ease;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a78bfa;
        }
        
        /* For Firefox */
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #8b5cf6 #1f2937;
        }
        
        /* Mobile optimizations */
        @media (max-width: 640px) {
          .custom-scrollbar::-webkit-scrollbar {
            width: 3px;
          }
        }
      `}</style>

      {/* Header - Fully Responsive */}
      <header className="bg-gray-800 border-b border-gray-700 px-3 sm:px-4 md:px-6 py-2 sm:py-3 md:py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg md:text-xl font-semibold text-white truncate">DSA Mentor</h1>
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">Advanced AI Assistant</p>
          </div>
        </div>
        <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3 flex-shrink-0">
          <div className="px-2 sm:px-2.5 md:px-3 py-1 sm:py-1.5 bg-gray-700 rounded-full flex items-center space-x-1 sm:space-x-2">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full animate-pulse"></span>
            <span className="text-[10px] sm:text-xs md:text-sm text-gray-300">bhushanbitwise</span>
          </div>
        </div>
      </header>

      {/* Messages Area - Fully Responsive */}
      <div className="flex-1 overflow-y-auto bg-gray-900 custom-scrollbar">
        <div className="max-w-4xl mx-auto py-3 sm:py-4 md:py-6 lg:py-8 px-2 sm:px-3 md:px-4">
          {messages.length === 0 ? (
            <div className="text-center mt-8 sm:mt-12 md:mt-16 lg:mt-20 px-2">
              <div className="inline-block p-4 sm:p-5 md:p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl sm:rounded-3xl mb-4 sm:mb-5 md:mb-6">
                <svg className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 sm:mb-3">How can I help you today?</h2>
              <p className="text-xs sm:text-sm text-gray-400 mb-4 sm:mb-6 md:mb-8">Ask me anything about Data Structures & Algorithms</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 max-w-2xl mx-auto">
                {[
                  "Explain QuickSort algorithm",
                  "How to solve Two Sum?",
                  "BFS vs DFS difference",
                  "What is Dynamic Programming?",
                  "Binary Search Tree",
                  "Time complexity Merge Sort"
                ].map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setInput(suggestion);
                      setTimeout(() => sendMessage(), 100);
                    }}
                    className="p-2 sm:p-3 md:p-4 bg-gray-800 hover:bg-gray-750 rounded-lg sm:rounded-xl text-left text-xs sm:text-sm text-gray-300 transition-all border border-gray-700 hover:border-purple-500"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message, index) => {
              const complexity = message.role === 'assistant' && !message.isError 
                ? extractComplexity(message.content) 
                : null;

              return (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} mb-3 sm:mb-4 md:mb-5 lg:mb-6`}
                >
                  <div className={`flex max-w-[85%] sm:max-w-[80%] md:max-w-[75%] lg:max-w-3xl ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {/* Avatar - Hidden on very small screens */}
                    <div className={`flex-shrink-0 hidden xs:block ${message.role === 'user' ? 'ml-2 sm:ml-3 md:ml-4' : 'mr-2 sm:mr-3 md:mr-4'}`}>
                      {message.role === 'assistant' ? (
                        <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 bg-gray-700 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Message Content */}
                    <div className="flex-1 min-w-0">
                      <div className={`rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-5 lg:p-6 ${
                        message.role === 'user' 
                          ? 'bg-purple-600 text-white' 
                          : message.isError
                          ? 'bg-red-900/30 border border-red-700 text-red-200'
                          : 'bg-gray-800 text-gray-100'
                      }`}>
                        {message.role === 'assistant' && !message.isError ? (
                          <div className="prose prose-invert max-w-none">
                            {formatMessage(message.content).map((part, partIndex) => (
                              <div key={partIndex}>
                                {part.type === 'code' ? (
                                  <div className="relative group my-2 sm:my-3 md:my-4">
                                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg opacity-20"></div>
                                    <pre className="relative bg-gray-900 rounded-lg p-2 sm:p-3 md:p-4 overflow-x-auto border border-gray-700 text-xs sm:text-sm">
                                      <code className="text-gray-300 font-mono whitespace-pre-wrap break-words">
                                        {part.content}
                                      </code>
                                    </pre>
                                    <button
                                      onClick={() => copyToClipboard(part.content, index)}
                                      className="absolute top-2 right-2 p-1.5 sm:p-2 bg-gray-800 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-gray-700"
                                    >
                                      {copiedIndex === index ? (
                                        <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                      ) : (
                                        <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                      )}
                                    </button>
                                  </div>
                                ) : (
                                  <div className="text-gray-200 leading-relaxed text-xs sm:text-sm md:text-base">
                                    {formatText(part.content)}
                                  </div>
                                )}
                              </div>
                            ))}

                            {/* Complexity Badges */}
                            {complexity && (complexity.time || complexity.space) && (
                              <div className="flex flex-wrap gap-1.5 sm:gap-2 md:gap-3 mt-2 sm:mt-3 md:mt-4 pt-2 sm:pt-3 md:pt-4 border-t border-gray-700">
                                {complexity.time && (
                                  <div className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-2.5 md:px-3 py-1 sm:py-1.5 bg-purple-500/10 rounded-full">
                                    <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-[10px] sm:text-xs text-purple-300 truncate max-w-[120px] sm:max-w-none">{complexity.time}</span>
                                  </div>
                                )}
                                {complexity.space && (
                                  <div className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-2.5 md:px-3 py-1 sm:py-1.5 bg-pink-500/10 rounded-full">
                                    <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                                    </svg>
                                    <span className="text-[10px] sm:text-xs text-pink-300 truncate max-w-[120px] sm:max-w-none">{complexity.space}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap text-gray-100 text-xs sm:text-sm md:text-base">{message.content}</p>
                        )}
                      </div>

                      {/* Timestamp */}
                      {message.timestamp && (
                        <div className={`text-[10px] sm:text-xs text-gray-500 mt-1 sm:mt-2 ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex justify-start mb-3 sm:mb-4 md:mb-5 lg:mb-6">
              <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4">
                <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="bg-gray-800 rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4">
                  <div className="flex space-x-1 sm:space-x-2">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area - Fully Responsive */}
      <div className="bg-gray-800 border-t border-gray-700 p-2 sm:p-3 md:p-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a DSA question..."
              className="w-full p-2 sm:p-3 md:p-4 pr-16 sm:pr-20 bg-gray-700 border border-gray-600 rounded-lg sm:rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 resize-none text-sm sm:text-base"
              disabled={isLoading}
              rows="1"
              style={{ height: 'auto', maxHeight: '100px' }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
              }}
            />

            <div className="absolute right-2 bottom-2 sm:right-3 sm:bottom-3">
              <button
                onClick={sendMessage}
                disabled={isLoading || !input.trim()}
                className={`p-1.5 sm:p-2 rounded-lg transition-all ${
                  isLoading || !input.trim()
                    ? 'bg-gray-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
                }`}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between mt-2 sm:mt-3 text-[10px] sm:text-xs text-gray-500 gap-1 sm:gap-0">
            <div className="flex items-center space-x-2 sm:space-x-4">
              <span className="flex items-center space-x-1">
                <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="hidden xs:inline">Shift + Enter for new line</span>
                <span className="xs:hidden">Shift+Enter</span>
              </span>
            </div>
            <span className="text-gray-600">Created by bhushanbitwise</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;