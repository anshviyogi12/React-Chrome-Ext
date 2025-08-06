import React, { useEffect, useState } from 'react';
import './App.css';
import { LinkedInPost as LinkedInPostComponent } from './components/LinkedInPost';
import { LinkedInPost } from './types/LinkedInPost';
import { extractLinkedInPost } from './utils/linkedinScraper';

function App() {
  const [post, setPost] = useState<LinkedInPost | null>(null);
  const [mode, setMode] = useState<'read' | 'analyse'>('read');

  useEffect(()=> {
    setPost(null);
  }, [mode])

  const checkUrlAndSetMode = (url: string) => {
    if (!url) return;
    
    // Check if it's a LinkedIn post URL
    const isPostUrl = url.match(/linkedin\.com\/feed\/update\/urn:li:activity:\d+/);
    
    // Set mode based on URL pattern
    setMode(isPostUrl ? 'read' : 'analyse');
  };

  useEffect(() => {
    // Listen for tab updates
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.url) {
        checkUrlAndSetMode(changeInfo.url);
      }
    });

    // Listen for tab activation changes
    chrome.tabs.onActivated.addListener((activeInfo) => {
      chrome.tabs.get(activeInfo.tabId, (tab) => {
        if (tab.url) {
          checkUrlAndSetMode(tab.url);
        }
      });
    });

    // Check current tab on component mount
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.url) {
        checkUrlAndSetMode(tabs[0].url);
      }
    });

    // Function to extract post data
    const extractPost = () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs: chrome.tabs.Tab[]) => {
        const currentTab = tabs[0];
        if (currentTab?.url?.includes('linkedin.com') && currentTab.id) {
          chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            func: extractLinkedInPost,
          }, (results?: chrome.scripting.InjectionResult[]) => {
            if (results && results[0]?.result) {
              setPost(results[0].result as LinkedInPost);
            }
          });
        }
      });
    };

    extractPost();
  }, [mode]);

  return (
    <div className="App">
      <header>
        <h1>
          <div className="logo-container">
            <span className="brand-text brand-postpen">PostPen</span>
            <span className="divider">×</span>
            <span className="brand-text brand-linkedin">LinkedIn</span>
          </div>
          <div className="post-mode-toggle">
        <div className="toggle-container">
          <button 
            className={`toggle-button ${mode === 'read' ? 'active' : ''}`}
            onClick={() => setMode('read')}
          >
            Read
          </button>
          <button 
            className={`toggle-button ${mode === 'analyse' ? 'active' : ''}`}
            onClick={() => setMode('analyse')}
          >
            Analyse
          </button>
          <div 
            className="toggle-slider" 
            style={{ 
              transform: `translateX(${mode === 'analyse' ? '100%' : '0'})` 
            }}
          />
        </div>
      </div>
        </h1>
      </header>
      <main>
        <div className="content">
          {post ? (
            <LinkedInPostComponent post={post} />
          ) : (
            <div className="card">
              <p>Loading LinkedIn post data...</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
