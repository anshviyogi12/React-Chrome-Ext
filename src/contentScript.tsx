import React from 'react';
import { createRoot } from 'react-dom/client';

const AI_BUTTON_CLASS = 'linkedin-analytics-ai-button';

interface AIButtonProps {
  postId: string;
}

const AIButton: React.FC<AIButtonProps> = ({ postId }) => {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Extract post data
    const postElement = document.querySelector(`[data-id="${postId}"]`);
    if (!postElement) return;

    const postData = {
      id: postId,
      text: postElement.querySelector('.feed-shared-update-v2__description')?.textContent || '',
      author: {
        name: postElement.querySelector('.update-components-actor__name')?.textContent || '',
        title: postElement.querySelector('.update-components-actor__description')?.textContent || '',
      },
      stats: {
        likes: postElement.querySelector('.social-details-social-counts__reactions-count')?.textContent || '0',
        comments: postElement.querySelector('.social-details-social-counts__comments')?.textContent || '0',
      }
    };

    chrome.runtime.sendMessage({ 
      action: 'openExtension',
      data: postData
    });
  };

  return (
    <div
      className={AI_BUTTON_CLASS}
      onClick={handleClick}
      style={{
        position: 'absolute',
        bottom: '12px',
        right: '12px',
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        backgroundColor: '#0073b1',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        zIndex: 1,
        transition: 'transform 0.2s ease',
      }}
      title="Analyze with AI"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
        <path d="M12 8v4l3 3"/>
      </svg>
    </div>
  );
};

const injectAIButtons = () => {
  // Find all LinkedIn posts
  const posts = document.querySelectorAll('.feed-shared-update-v2');
  
  posts.forEach(post => {
    // Check if button already exists
    if (post.querySelector(`.${AI_BUTTON_CLASS}`)) return;
    
    // Get post ID
    const postId = post.closest('[data-id]')?.getAttribute('data-id');
    if (!postId) return;
    
    // Create container for AI button
    const container = document.createElement('div');
    post.querySelector('.feed-shared-update-v2__description')?.appendChild(container);
    
    // Render AI button
    const root = createRoot(container);
    root.render(<AIButton postId={postId} />);
  });
};

// Initial injection
if (window.location.hostname.includes('linkedin.com')) {
  // Run initial injection
  injectAIButtons();
  
  // Set up observer for dynamically loaded posts
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.addedNodes.length) {
        injectAIButtons();
      }
    });
  });

  // Start observing the feed
  const feed = document.querySelector('.core-rail');
  if (feed) {
    observer.observe(feed, { 
      childList: true,
      subtree: true 
    });
  }
}
