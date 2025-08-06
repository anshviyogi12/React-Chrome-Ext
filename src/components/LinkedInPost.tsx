import React, { useEffect, useState } from 'react';
import { LinkedInPost as LinkedInPostType } from '../types/LinkedInPost';
import './LinkedInPost.css';
import { AICommentOptions } from './AICommentOptions';
import { InkChat } from './InkChat';

interface Props {
  post: LinkedInPostType;
}

interface Comment {
  id: string;
  text: string;
  timestamp: string;
  author: {
    name: string;
    profileImage: string;
    title: string;
    connectionDegree: string;
    isPremium: boolean;
  };
  likes: number;
  replies: Comment[];
}

interface PostData {
  id: string;
  text: string;
  author: {
    name: string;
    title: string;
  };
  stats: {
    likes: string;
    comments: string;
  };
}

export const LinkedInPost: React.FC<Props> = ({ post }) => {
  const [currentPostData, setCurrentPostData] = useState<PostData | null>(null);

  useEffect(() => {
    // Request post data from background script
    chrome.runtime.sendMessage({ action: 'getPostData' }, (response) => {
      if (response) {
        setCurrentPostData(response);
      }
    });
  }, []);
  const [isExpanded, setIsExpanded] = useState(false);
  const [comment, setComment] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showAIOptions, setShowAIOptions] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [selectedCommentForAI, setSelectedCommentForAI] = useState<Comment | null>(null);
  const { profile, content } = post;

  console.log(profile,content,'this is a check for profile and content')

  // Function to format the connection string
  const formatConnection = (connection: string) => {
    return connection.replace(/Premium\s*•\s*/, '');
  };

  // Function to trigger LinkedIn's native comment button
  const triggerLinkedInComment = (commentText: string, commentId?: string) => {
    // We need to execute this in the context of the webpage
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentTab = tabs[0];
      if (currentTab?.id) {
        // Stringify the arguments to pass them as a single string
        const args = JSON.stringify({ text: commentText, replyToCommentId: commentId });
        chrome.scripting.executeScript({
          target: { tabId: currentTab.id },
          func: function injectScript(serializedArgs: string) {
            const { text, replyToCommentId } = JSON.parse(serializedArgs);
            function simulateUserInput() {
              let commentBox;
              let editor;
              
              if (replyToCommentId) {
                // Find the reply button for the specific comment and click it
                const commentArticle = document.querySelector(`[data-id="${replyToCommentId}"]`);
                if (!commentArticle) {
                  console.log('Comment article not found');
                  return;
                }

                // Find the reply button within the social bar
                const replyButton = commentArticle.querySelector('button.artdeco-button.comments-comment-social-bar__reply-action-button--cr');
                if (replyButton instanceof HTMLElement) {
                  replyButton.click();
                  // Wait for the reply box to appear
                  setTimeout(() => {
                    // Find the comment box that appears after clicking reply
                    commentBox = commentArticle.querySelector('.comments-comment-box-comment__text-editor');
                    if (commentBox) {
                      editor = commentBox.querySelector('.ql-editor[contenteditable="true"]') as HTMLElement;
                      if (editor) {
                        fillAndSubmitComment(editor, text);
                      }
                    }
                  }, 1000); // Increased timeout to ensure the reply box appears
                  return;
                } else {
                  console.log('Reply button not found');
                  return;
                }
              }

              // For top-level comments
              commentBox = document.querySelector('.comments-comment-box-comment__text-editor');
              if (!commentBox) {
                console.log('Comment box not found');
                return;
              }

              editor = commentBox.querySelector('.ql-editor[contenteditable="true"]') as HTMLElement;
              if (!editor) {
                console.log('Editor not found');
                return;
              }

              fillAndSubmitComment(editor, text);
            }

            function fillAndSubmitComment(editor: HTMLElement, text: string) {
              // Focus the editor
              editor.focus();
              
              // Set content and dispatch input event
              editor.innerHTML = `<p>${text}</p>`;
              editor.dispatchEvent(new Event('focus', { bubbles: true }));
              editor.dispatchEvent(new InputEvent('input', { bubbles: true }));

              // Wait for LinkedIn to process the input
              setTimeout(() => {
                // Find the comment button
                const commentButton = editor.closest('.comments-comment-box-comment__text-editor')?.querySelector('.comments-comment-box__submit-button--cr');
                if (commentButton instanceof HTMLButtonElement && !commentButton.disabled) {
                  // Click the button
                  commentButton.click();
                } else {
                  // If button not ready, try again
                  setTimeout(() => fillAndSubmitComment(editor, text), 500);
                }
              }, 300);
            }

            // Start the process
            simulateUserInput();
          },
          args: [args]
        });
      }
    });
  };



  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleReply = (commentId: string) => {
    setReplyToId(commentId);
    // Open LinkedIn's native reply box for this comment
    triggerLinkedInComment('', commentId);
  };

  const handleReplyTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setReplyText(e.target.value);
  };

  const submitReply = () => {
    if (replyToId && replyText.trim()) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const currentTab = tabs[0];
        if (currentTab?.id) {
          chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            func: (text) => {
              return new Promise<void>((resolve) => {
                const maxAttempts = 10;
                let attempts = 0;

                const findAndSubmit = () => {
                  attempts++;
                  // First try to find the active reply box
                  const replyBox = document.querySelector('.comments-comment-box--reply');
                  if (!replyBox) {
                    console.log(`[Attempt ${attempts}] Reply box not found`);
                    if (attempts < maxAttempts) {
                      setTimeout(findAndSubmit, 500);
                    } else {
                      resolve();
                    }
                    return;
                  }

                  // Find the editor within the reply box
                  const editor = replyBox.querySelector('.ql-editor[contenteditable="true"]') as HTMLElement;
                  if (!editor) {
                    console.log(`[Attempt ${attempts}] Editor not found`);
                    if (attempts < maxAttempts) {
                      setTimeout(findAndSubmit, 500);
                    } else {
                      resolve();
                    }
                    return;
                  }

                  // Set the text content
                  editor.focus();
                  editor.innerHTML = `<p>${text}</p>`;
                  editor.dispatchEvent(new Event('focus', { bubbles: true }));
                  editor.dispatchEvent(new InputEvent('input', { bubbles: true }));

                  // Wait to ensure text is properly set
                  setTimeout(() => {
                    // Find the submit button within the reply box
                    const submitButton = replyBox.querySelector('.comments-comment-box__submit-button--cr');
                    if (!submitButton || !(submitButton instanceof HTMLElement)) {
                      console.log(`[Attempt ${attempts}] Submit button not found`);
                      if (attempts < maxAttempts) {
                        setTimeout(findAndSubmit, 500);
                      } else {
                        resolve();
                      }
                      return;
                    }

                    // Make sure the button is enabled
                    if (submitButton.getAttribute('disabled') === 'true') {
                      console.log(`[Attempt ${attempts}] Submit button is disabled`);
                      if (attempts < maxAttempts) {
                        setTimeout(findAndSubmit, 500);
                      } else {
                        resolve();
                      }
                      return;
                    }

                    // Click the submit button
                    submitButton.click();
                    console.log('Reply submitted successfully');

                    // Wait to ensure the submission is processed
                    setTimeout(resolve, 1000);
                  }, 1000);
                };

                // Start the process
                findAndSubmit();
              });
            },
            args: [replyText]
          }).then(() => {
            // Only clear state after we're sure the reply was submitted
            setTimeout(() => {
              setReplyText('');
              setReplyToId(null);
            }, 500);
          });
        }
      });
    }
  };

  const isValidProfileImage = (url: string): boolean => {
    return typeof url === 'string' && !url.startsWith('data:image');
  };

  const renderComment = (comment: Comment) => {
    console.log(comment,'this is a check for comment')
    
    return (
      <article key={comment.id} className="comment-item">
        {comment.author.profileImage ? (
          <img src={isValidProfileImage(comment.author.profileImage) ? comment.author.profileImage : 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTS_lSNw7Ee7u6J7SWu5Ku6BP6H3kMcOI9TFw&s'} alt={comment.author.name} className="author-image" />
        ) : (
          <div className="default-avatar" aria-label={comment.author.name}>
            {getInitials(comment.author.name)}
          </div>
        )}
        <div className="comment-main">
          <div className="comment-header">
            <span className="author-name">
              {comment.author.name}
              {comment.author.isPremium && (
                <span className="premium-badge">
                  <img 
                    src="https://static.licdn.com/aero-v1/sc/h/7lputkpzv6s224ks0n6c7h2qo" 
                    alt="Premium"
                    width="14"
                    height="14"
                  />
                </span>
              )}
              <span className="connection-degree">• {comment.author.connectionDegree}</span>
            </span>
            <span className="author-title">{comment.author.title}</span>
            <time className="comment-timestamp">{comment.timestamp}</time>
          </div>
          
          <div className="comment-content">
            {comment.text}
          </div>
          
          <div className="comment-actions">
            {/* <button className="action-button">Like</button> */}
            <button 
              className="action-button"
              onClick={() => alert('Coming Soon!')}
            >
              Reply
            </button>
            <span 
              className="ask-ink-text" 
              onClick={() => {
                setSelectedCommentForAI(comment);
                setShowAIOptions(true);
              }}
            >
              Ask Ink
            </span>
          </div>
          {replyToId === comment.id && (
            <div className="reply-input-container">
              <div className="reply-input-wrapper">
                <input
                  type="text"
                  placeholder="Add a reply..."
                  value={replyText}
                  onChange={handleReplyTextChange}
                  className="reply-input"
                />
                <div className="reply-actions">
                  <button 
                    className="reply-button"
                    onClick={submitReply}
                  >
                    Reply
                  </button>
                  <button 
                    className="cancel-button"
                    onClick={() => {
                      setReplyToId(null);
                      setReplyText('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {comment.replies && comment.replies.length > 0 && (
          <div className="comment-replies">
            {comment.replies.map(reply => renderComment(reply))}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="linkedin-post">
      
      <div className="chat-with-ink-container">
          <button 
            className="chat-with-ink-button"
            onClick={() => setShowChat(true)}
          >
            <span className="ink-icon">🤖</span>
            Chat with Ink
          </button>
      </div>
      <div className="post-header">
        <div className="profile-section">
          <img src={profile.profileImage} alt={profile.name} className="profile-image" />
          <div className="profile-info">
            <div className="name-container">
              <h3 className="profile-name">
                {profile.name.split('•')[0].trim()}
                {profile.isPremium && (
                  <span className="premium-badge">
                    <img 
                      src="https://static.licdn.com/aero-v1/sc/h/7lputkpzv6s224ks0n6c7h2qo" 
                      alt="Premium"
                      width="14"
                      height="14"
                    />
                  </span>
                )}
              </h3>
              <span className="connection-degree">{formatConnection(profile.connection)}</span>
            </div>
            <p className="profile-title">{profile.title}</p>
            {profile.website && (
              <a href={profile.website.url} target="_blank" rel="noopener noreferrer" className="website-link">
                {profile.website.text}
              </a>
            )}
            <span className="timestamp">{profile.timestamp}</span>
          </div>
        </div>
      </div>
      
      <div className="post-content">
        <div className="content-text">
          {content.text.split('\n\n').slice(0, isExpanded ? undefined : 6).map((paragraph, i) => (
            <p key={i} className="content-paragraph">
              {paragraph}
            </p>
          ))}
          {content.text.split('\n\n').length > 6 && (
            <button 
              onClick={() => setIsExpanded(!isExpanded)} 
              className="show-more-btn"
            >
              {isExpanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
        {content.hashtags.length > 0 && (
          <div className="hashtags">
            {content.hashtags.map((tag, index) => (
              <span key={index} className="hashtag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="comment-section">
        <div className="comment-input-container">
          <input
            type="text"
            placeholder="Add a comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="comment-input"
          />
          <div className="comment-actions">
            {comment && (
              <button 
                className="send-button" 
                onClick={() => {
                  // Handle comment submission
                  triggerLinkedInComment(comment);
                  setComment('');
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M21.6 2.4L0 12l7.2 3.6L18 6l-8.4 12l3.6 7.2L21.6 2.4z"/>
                </svg>
              </button>
            )}
            <button 
              className="ai-assist-button" 
              onClick={() => setShowAIOptions(true)}
              title="Get AI-assisted reply"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                <path d="M20.5 3.5l-1.8 1.8c-.6-.9-1.5-1.6-2.5-2L17 1.5c1.1.4 2.2 1.1 3 2zM14 3.8c1.3 0 2.4.7 3 1.7l-7.5 7.5-1.8-1.8L14 3.8zm-8.2 9.4l1.8 1.8-3 3c-.4-.9-.6-1.9-.6-2.9 0-.7.1-1.3.2-1.9l1.6-.1zM20 11c0 5-4 9-9 9-.9 0-1.8-.1-2.6-.4l2.9-2.9 1.8 1.8 2.1-2.1-1.8-1.8L20 7.9c0 1 0 2-.1 3z" fill="currentColor"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="comments-section">
        <h4 className="comments-header">Comments</h4>
        <div className="comments-list">
          {post.comments && post.comments.map(comment => renderComment(comment))}
        </div>
      </div>
      {showChat && (
        <InkChat onBack={() => setShowChat(false)} />
      )}
      {showAIOptions && (
        <AICommentOptions
          postContent={post.content.text}
          selectedComment={selectedCommentForAI}
          onBack={() => {
            setShowAIOptions(false);
            setSelectedCommentForAI(null);
          }}
          onGenerateComment={(options) => {
            if (options.generatedReply) {
              if (selectedCommentForAI) {
                // Set as reply to the selected comment
                setReplyToId(selectedCommentForAI.id);
                setReplyText(options.generatedReply);
              } else {
                // Set as a new top-level comment
                setComment(options.generatedReply);
              }
              setShowAIOptions(false);
              setSelectedCommentForAI(null);
            }
          }}
        />
      )}
    </div>
  );
};
