import React, { useState, useRef, useEffect } from 'react';
import { OpenAIService } from '../services/openai';
import './AIFeedbackChat.css';

interface Message {
  id: string;
  content: string;
  sender: 'ai' | 'user';
  timestamp: Date;
}

interface Props {
  onClose: () => void;
  currentReply: string;
  onUpdateReply: (newReply: string) => void;
}

export const AIFeedbackChat: React.FC<Props> = ({ onClose, currentReply, onUpdateReply }) => {
  const [messages, setMessages] = useState<Message[]>([{
    id: '1',
    content: "Hi, I'm Ink your personal AI Assistant. Please let me know how you'd like me to improve the response.",
    sender: 'ai',
    timestamp: new Date()
  }]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const aiResponse = await OpenAIService.generateComment({
        postContent: `Previous reply: "${currentReply}"\nUser feedback: "${inputMessage}"`,
        length: 'medium',
        tone: 'professional',
        includeHashtags: false,
        includeEmoji: false,
        makeQuestionable: false
      });

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      onUpdateReply(aiResponse);
    } catch (error) {
      console.error('Error generating AI response:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chat-overlay">
      <div className="chat-container">
        <div className="chat-header">
          <h3>
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" fill="currentColor" />
            </svg>
            Chat with Ink
          </h3>
          <button className="close-button" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" fill="currentColor" />
            </svg>
          </button>
        </div>
        
        <div className="chat-messages">
          {messages.map(message => (
            <div key={message.id} className={`message ${message.sender}`}>
              <div className="message-content">
                {message.content}
                {message.sender === 'ai' && message.content !== messages[0].content && (
                  <div className="message-actions">
                    <button
                      className="action-icon-button"
                      onClick={() => {
                        onUpdateReply(message.content);
                        onClose();
                      }}
                    >
                      <svg viewBox="0 0 24 24">
                        <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" fill="currentColor" />
                      </svg>
                      <span className="tooltip">Use Reply</span>
                    </button>
                    <button
                      className="action-icon-button"
                      onClick={() => {
                        navigator.clipboard.writeText(message.content);
                        const button = document.activeElement as HTMLButtonElement;
                        const tooltip = button.querySelector('.tooltip');
                        if (tooltip) {
                          tooltip.textContent = 'Copied!';
                          setTimeout(() => {
                            tooltip.textContent = 'Copy to Clipboard';
                          }, 2000);
                        }
                      }}
                    >
                      <svg viewBox="0 0 24 24">
                        <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" fill="currentColor" />
                      </svg>
                      <span className="tooltip">Copy to Clipboard</span>
                    </button>
                  </div>
                )}
              </div>
              <div className="message-timestamp">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="message ai">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input">
          <textarea
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            rows={1}
          />
          <button 
            className="send-button"
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isTyping}
          >
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
