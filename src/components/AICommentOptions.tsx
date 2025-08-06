import React, { useState } from 'react';
import { OpenAIService } from '../services/openai';
import { AIFeedbackChat } from './AIFeedbackChat';
import './AICommentOptions.css';

interface Props {
  onGenerateComment: (options: CommentOptions) => void;
  onBack: () => void;
  postContent: string;
  selectedComment?: {
    id: string;
    text: string;
    author: {
      name: string;
      title: string;
    };
  } | null;
}

interface CommentOptions {
  length: 'short' | 'medium' | 'long';
  tone: string;
  includeHashtags: boolean;
  includeEmoji: boolean;
  makeQuestionable: boolean;
  generatedReply?: string;
}



export const AICommentOptions: React.FC<Props> = ({ onGenerateComment, onBack, postContent, selectedComment }) => {
  const [loading, setLoading] = useState(false);
  const [generatedReply, setGeneratedReply] = useState('');
  const [showFeedbackChat, setShowFeedbackChat] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<CommentOptions>({
    length: 'medium',
    tone: 'professional',
    includeHashtags: false,
    includeEmoji: false,
    makeQuestionable: false,
  });

  return (
    <div className="ai-options-screen">
      <div className="ai-options-header">
        <button className="back-button" onClick={onBack}>
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" />
          </svg>
          Back
        </button>
        <h2>Customize Your AI Reply</h2>
      </div>

      <div className="options-container">
        {loading && (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <p className="loading-text">Crafting your professional response...</p>
            <p className="loading-subtext">This may take a few moments</p>
          </div>
        )}
        <div className="progress-bar">
          <div className="progress-step active">Length</div>
          <div className="progress-step active">Tone</div>
          <div className="progress-step active">Persona</div>
          <div className="progress-step active">Extras</div>
        </div>

        <section className="option-section">
          <h3>Response Length</h3>
          <div className="option-buttons">
            <button
              className={`option-button ${selectedOptions.length === 'short' ? 'selected' : ''}`}
              onClick={() => setSelectedOptions({ ...selectedOptions, length: 'short' })}
            >
              <span className="option-title">Short</span>
              <span className="option-desc">2-3 sentences</span>
            </button>
            <button
              className={`option-button ${selectedOptions.length === 'medium' ? 'selected' : ''}`}
              onClick={() => setSelectedOptions({ ...selectedOptions, length: 'medium' })}
            >
              <span className="option-title">Medium</span>
              <span className="option-desc">4-5 sentences</span>
            </button>
            <button
              className={`option-button ${selectedOptions.length === 'long' ? 'selected' : ''}`}
              onClick={() => setSelectedOptions({ ...selectedOptions, length: 'long' })}
            >
              <span className="option-title">Long</span>
              <span className="option-desc">6+ sentences</span>
            </button>
          </div>
        </section>

        <section className="option-section">
          <h3>Tone</h3>
          <div className="option-buttons">
            <button
              className={`option-button ${selectedOptions.tone === 'professional' ? 'selected' : ''}`}
              onClick={() => setSelectedOptions({ ...selectedOptions, tone: 'professional' })}
            >
              <span className="option-title">Professional</span>
              <span className="option-desc">Formal & business-like</span>
            </button>
            <button
              className={`option-button ${selectedOptions.tone === 'casual' ? 'selected' : ''}`}
              onClick={() => setSelectedOptions({ ...selectedOptions, tone: 'casual' })}
            >
              <span className="option-title">Casual</span>
              <span className="option-desc">Friendly & conversational</span>
            </button>
            <button
              className={`option-button ${selectedOptions.tone === 'enthusiastic' ? 'selected' : ''}`}
              onClick={() => setSelectedOptions({ ...selectedOptions, tone: 'enthusiastic' })}
            >
              <span className="option-title">Enthusiastic</span>
              <span className="option-desc">Energetic & engaging</span>
            </button>
            <button
              className={`option-button ${selectedOptions.tone === 'supportive' ? 'selected' : ''}`}
              onClick={() => setSelectedOptions({ ...selectedOptions, tone: 'supportive' })}
            >
              <span className="option-title">Supportive</span>
              <span className="option-desc">Encouraging & helpful</span>
            </button>
          </div>
        </section>

        <section className="option-section persona-section">
          <div className="section-header">
            <h3>Persona</h3>
            <div className="coming-soon-badge">Coming Soon</div>
          </div>
          <div className="persona-content">
            <div className="persona-info">
              <img src="/postpen.png" alt="PostPen Logo" width="24" height="24" className="persona-icon" />
              <div className="persona-text">
                <p className="persona-title">Connect your Persona</p>
                <p className="persona-description">Enhance your AI responses with your PostPen profile data. Your persona contains your professional history, writing style, and preferences.</p>
              </div>
            </div>
            <button className="connect-persona-button" disabled>
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2z" fill="currentColor" />
              </svg>
              Connect Persona
            </button>
          </div>
        </section>

        <section className="option-section">
          <h3>Additional Options</h3>
          <div className="toggle-options-grid">
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={selectedOptions.includeHashtags}
                onChange={(e) => setSelectedOptions({ ...selectedOptions, includeHashtags: e.target.checked })}
              />
              <span className="toggle-label">Include relevant hashtags</span>
            </label>
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={selectedOptions.includeEmoji}
                onChange={(e) => setSelectedOptions({ ...selectedOptions, includeEmoji: e.target.checked })}
              />
              <span className="toggle-label">Add appropriate emojis</span>
            </label>
            <label className="toggle-option">
              <input
                type="checkbox"
                checked={selectedOptions.makeQuestionable}
                onChange={(e) => setSelectedOptions({ ...selectedOptions, makeQuestionable: e.target.checked })}
              />
              <span className="toggle-label">Make it Questionable</span>
              {/* <span className="toggle-description">End with thought-provoking questions</span> */}
            </label>
          </div>
        </section>

        {generatedReply && (
          <section className="option-section generated-reply-section">
            <div className="section-header">
              <h3>
                <svg viewBox="0 0 24 24" width="20" height="20">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" fill="currentColor" />
                </svg>
                Generated Reply
              </h3>

            </div>
            <div className="reply-container">
              <p>{generatedReply}</p>

              <div className="generated-action-buttons">
                <button
                  className="action-icon-button"
                  onClick={() => {
                    onGenerateComment({
                      ...selectedOptions,
                      generatedReply
                    });
                  }}
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" fill="currentColor" />
                  </svg>
                  <span className="tooltip">Use Reply</span>
                </button>
                <button
                  className="action-icon-button"
                  onClick={(e) => {
                    const button = e.currentTarget;
                    const tooltip = button.querySelector('.tooltip');
                    navigator.clipboard.writeText(generatedReply);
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
                <button
                  className="action-icon-button feedback-button"
                  onClick={() => setShowFeedbackChat(true)}
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M9.21 19.48l1.29-.48L19.16 3.46l-1.73-1-8.66 15.54zm10.85-15.02l-1.73-1-1.73 1 1.73 1 1.73-1zm-13.06 15l-2-.37L7.86 17l2 .37-2.86 2.09zM14.16 3H3v18h18V9l-2 2v8H5V5h7.16l2-2z" fill="currentColor" />
                  </svg>
                  <span className="tooltip">Improve this Response</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </div>

      {!generatedReply && (
        <div className="button-container">
          <button
            className="generate-button"
            onClick={async () => {
              try {
                setLoading(true);
                const comment = await OpenAIService.generateComment({
                  postContent: postContent,
                  commentContext: selectedComment ? {
                    text: selectedComment.text,
                    author: {
                      name: selectedComment.author.name,
                      title: selectedComment.author.title
                    }
                  } : undefined,
                  length: selectedOptions.length,
                  tone: selectedOptions.tone,
                  includeHashtags: selectedOptions.includeHashtags,
                  includeEmoji: selectedOptions.includeEmoji,
                  makeQuestionable: selectedOptions.makeQuestionable
                });
                setGeneratedReply(comment);
              } catch (error) {
                console.error('Error generating reply:', error);
                // You could add error handling UI here
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="button-spinner"></div>
                Generating...
              </>
            ) : (
              <>
                {!generatedReply && (
                  <>
                    <svg viewBox="0 0 24 24" width="20" height="20">
                      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" fill="currentColor" />
                    </svg>
                    Generate AI Reply
                  </>
                )}
              </>
            )}
          </button>
          {/* {generatedReply && (
          <button
            className="use-reply-button"
            onClick={() => {
              onGenerateComment({
                ...selectedOptions,
                generatedReply // Pass the generated reply back
              });
            }}
          >
            Use This Reply
          </button>
        )} */}
        </div>
      )}
      {showFeedbackChat && (
        <AIFeedbackChat
          onClose={() => setShowFeedbackChat(false)}
          currentReply={generatedReply}
          onUpdateReply={setGeneratedReply}
        />
      )}
    </div>
  );
};
