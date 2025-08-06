import React, { useState } from 'react';
import { OpenAIService } from '../services/openai';
import './InkChat.css';

interface Props {
  onBack: () => void;
}

interface Message {
  type: 'system' | 'user' | 'assistant';
  content: string;
}

export const InkChat: React.FC<Props> = ({ onBack }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      type: 'assistant',
      content: "Hi there! I'm Ink 👋 Feel free to ask me about your LinkedIn profile!"
    },
    {
      type: 'system',
      content: (
        <span>
          You're not connected with your PostPen account. Try to connect your account{' '}
          <a 
            href="https://app.postpen.ai" 
            target="_blank" 
            rel="noopener noreferrer"
            className="postpen-link"
          >
            here
          </a>
          {' '}to get enhanced data as per your persona.
        </span>
      ) as unknown as string
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setMessages(prev => [...prev, { type: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await OpenAIService.generateChatResponse(userMessage);
      setMessages(prev => [...prev, { type: 'assistant', content: response }]);
    } catch (error) {
      console.error('Error generating response:', error);
      setMessages(prev => [...prev, { 
        type: 'system', 
        content: 'Sorry, I encountered an error. Please try again.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="ink-chat">
      <div className="ink-chat-header">
        <button className="back-button" onClick={onBack}>
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" />
          </svg>
          Back
        </button>
        <h2>Chat with Ink</h2>
      </div>

      <div className="messages-container">
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.type}`}>
            {message.type === 'assistant' && (
              <div className="ink-avatar">🤖</div>
            )}
            <div className="message-content">
              {message.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message assistant">
            <div className="ink-avatar">🤖</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="input-container">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
        />
        <button type="submit" disabled={!inputValue.trim() || isLoading}>
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path d="M21.6 2.4L0 12l7.2 3.6L18 6l-8.4 12l3.6 7.2L21.6 2.4z" fill="currentColor"/>
          </svg>
        </button>
      </form>
    </div>
  );
};
