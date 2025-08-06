import { LinkedInPost, LinkedInProfile, Comment } from '../types/LinkedInPost';



export const extractLinkedInPost = (): LinkedInPost | null => {
  try {
    const profileContainer = document.querySelector('.update-components-actor__container');
    if (!profileContainer) return null;

    const profile: LinkedInProfile = {
      name: '',
      title: '',
      profileImage: '',
      profileUrl: '',
      isPremium: false,
      connection: '',
      timestamp: ''
    };

    // Get profile image
    const profileImg = profileContainer.querySelector('img.ivm-view-attr__img--centered');
    if (profileImg) {
      profile.profileImage = (profileImg as HTMLImageElement).src;
    }

    // Get profile name and check if premium
    const nameElement = profileContainer.querySelector('.update-components-actor__title');
    if (nameElement) {
      const nameSpan = nameElement.querySelector('span[dir]');
      if (nameSpan) {
        profile.name = nameSpan.textContent?.trim() || '';
      }
      profile.isPremium = nameElement.innerHTML.includes('linkedin-bug-premium');
    }

    // Get profile title/description
    const titleElement = profileContainer.querySelector('.update-components-actor__description');
    if (titleElement) {
      const titleSpan = titleElement.querySelector('span[dir]');
      if (titleSpan) {
        profile.title = titleSpan.textContent?.trim() || '';
      }
    }

    // Get profile URL
    const profileLink = profileContainer.querySelector('.update-components-actor__meta-link');
    if (profileLink) {
      profile.profileUrl = (profileLink as HTMLAnchorElement).href;
    }

    // Get connection degree
    const connectionElement = profileContainer.querySelector('.update-components-actor__supplementary-actor-info');
    console.log(connectionElement?.textContent, 'connectionElement check by ansh')
    if (connectionElement) {
      const connectionText = connectionElement.textContent?.trim().split('\n')[0];
      profile.connection = connectionText || '';
    }

    // Get website if exists
    const websiteElement = profileContainer.querySelector('.update-components-actor__sub-description-button-text');
    if (websiteElement) {
      const websiteLink = websiteElement.closest('a');
      if (websiteLink) {
        profile.website = {
          text: websiteElement.textContent?.trim() || '',
          url: (websiteLink as HTMLAnchorElement).href
        };
      }
    }

    // Get timestamp
    const timestampElement = profileContainer.querySelector('.update-components-actor__sub-description');

    console.log(timestampElement?.textContent, 'timestampElement check by ansh')
    if (timestampElement) {
      const timestampRaw = timestampElement.textContent?.trim() || '';
      profile.timestamp = timestampRaw.split('·')[0].trim(); // Strip "· Public" or similar
    }

    // Extract post content
    const contentContainer = document.querySelector('.feed-shared-update-v2__description, .update-components-text');
    const content = {
      text: '',
      hashtags: [] as string[]
    };

    if (contentContainer) {
      let textContent = '';
      const textBlocks = contentContainer.querySelectorAll('span.break-words, div.update-components-text__container');

      textBlocks.forEach(p => {
        const html = p.innerHTML.replace(/<br\s*\/?>/gi, '\n');
        const div = document.createElement('div');
        div.innerHTML = html;
        const text = div.textContent || '';
        if (text.trim()) {
          textContent += text;
        }
      });

      content.text = textContent.trim();

      // Extract hashtags
      const hashtagElements = contentContainer.querySelectorAll('a[href*="hashtag"], a[href*="search/results/all/?keywords=%23"]');
      content.hashtags = Array.from(hashtagElements)
        .map(el => el.textContent?.trim() || '')
        .filter(tag => tag.startsWith('#'));
    }

    // Extract comments
    const comments: Comment[] = [];
    const commentElements = document.querySelectorAll('.comments-comment-entity');
    
    commentElements.forEach((commentEl) => {
      const authorEl = commentEl.querySelector('.comments-comment-meta__actor');
      const authorImageEl = authorEl?.querySelector('.ivm-view-attr__img-wrapper img');
      const authorNameEl = authorEl?.querySelector('.comments-comment-meta__description-title');
      const authorTitleEl = authorEl?.querySelector('.comments-comment-meta__description-subtitle');
      const timestampEl = commentEl.querySelector('time.comments-comment-meta__data');
      const contentEl = commentEl.querySelector('.comments-comment-item__main-content .update-components-text span');
      const isPremiumEl = authorEl?.querySelector('.text-view-model__linkedin-bug-premium-v2');
      const connectionDegreeEl = authorEl?.querySelector('.comments-comment-meta__data span:nth-child(2)');
      
      if (authorNameEl && contentEl) {
        const comment: Comment = {
          id: commentEl.getAttribute('data-id') || Math.random().toString(),
          text: contentEl.textContent?.trim() || '',
          timestamp: timestampEl?.textContent?.trim() || '',
          author: {
            name: authorNameEl.textContent?.trim() || '',
            profileImage: authorImageEl?.getAttribute('src') || '',
            title: authorTitleEl?.textContent?.trim() || '',
            connectionDegree: connectionDegreeEl?.textContent?.trim()?.match(/\d+(?:rd|st|nd|th)\+?/)?.[0] || '',
            isPremium: !!isPremiumEl
          },
          likes: 0,
          replies: []
        };
        
        comments.push(comment);
      }
    });

    return {
      profile,
      content,
      comments
    };
  } catch (error) {
    console.error('Error extracting LinkedIn post:', error);
    return null;
  }
};
