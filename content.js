// LinkedIn URL Cleaner - Content Script

// Function to clean LinkedIn profile URL (same logic as background script)
function cleanLinkedInUrl(url) {
  try {
    const urlObj = new URL(url);
    
    if (!urlObj.hostname.includes('linkedin.com') || !urlObj.pathname.startsWith('/in/')) {
      return null;
    }
    
    const pathParts = urlObj.pathname.split('/');
    if (pathParts.length < 3) {
      return null;
    }
    
    const username = pathParts[2];
    const cleanUrl = `https://www.linkedin.com/in/${username}/`;
    
    return cleanUrl;
  } catch (error) {
    console.error('Error cleaning LinkedIn URL:', error);
    return null;
  }
}

// Function to make profile elements clickable
function makeProfileElementsClickable() {
  // Find profile elements that might not have proper href attributes
  const profileSelectors = [
    // Profile pictures
    '[data-control-name="background_details_module"] img',
    '.pv-top-card__photo img',
    '.presence-entity__image img',
    '.feed-shared-actor__avatar img',
    '.comments-comment-item-comment-actor img',
    // Profile names and text
    '[data-control-name="background_details_module"] h1',
    '.pv-top-card__name',
    '.presence-entity__name',
    '.feed-shared-actor__name',
    '.comments-comment-item-comment-actor h3',
    // Profile containers
    '.pv-top-card',
    '.presence-entity',
    '.feed-shared-actor',
    '.comments-comment-item-comment-actor'
  ];
  
  profileSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      // Find the closest profile link or create one
      let profileLink = element.closest('a[href*="/in/"]');
      
      if (!profileLink) {
        // Try to find a parent element that might contain profile info
        const parent = element.closest('[data-entity-urn*="profile"]') || 
                      element.closest('.pv-top-card') ||
                      element.closest('.presence-entity') ||
                      element.closest('.feed-shared-actor');
        
        if (parent) {
          // Extract profile URL from data attributes or other sources
          const entityUrn = parent.getAttribute('data-entity-urn') || 
                           parent.querySelector('[data-entity-urn*="profile"]')?.getAttribute('data-entity-urn');
          
          if (entityUrn) {
            // Extract profile ID from entity URN
            const match = entityUrn.match(/profile:([^:]+)/);
            if (match) {
              const profileId = match[1];
              const profileUrl = `https://www.linkedin.com/in/${profileId}/`;
              
              // Make the element clickable
              element.style.cursor = 'pointer';
              element.setAttribute('data-profile-url', profileUrl);
              
              // Add click handler
              element.addEventListener('click', (e) => {
                e.preventDefault();
                window.open(profileUrl, '_blank');
              });
            }
          }
        }
      }
    });
  });
}

// Function to enhance existing profile links
function enhanceProfileLinks() {
  const profileLinks = document.querySelectorAll('a[href*="/in/"]');
  
  profileLinks.forEach(link => {
    // Ensure the link has proper href
    const href = link.getAttribute('href');
    if (href && href.includes('/in/')) {
      // Make sure it's a full URL
      if (href.startsWith('/')) {
        link.setAttribute('href', `https://www.linkedin.com${href}`);
      }
      
      // Add visual indicator that this is a cleanable profile link
      link.setAttribute('data-linkedin-profile', 'true');
    }
  });
}

// Add keyboard shortcut support (Ctrl+Shift+L)
document.addEventListener('keydown', (event) => {
  if (event.ctrlKey && event.shiftKey && event.key === 'L') {
    event.preventDefault();
    
    const currentUrl = window.location.href;
    const cleanUrl = cleanLinkedInUrl(currentUrl);
    
    if (cleanUrl) {
      navigator.clipboard.writeText(cleanUrl).then(() => {
        showNotification('Clean URL copied to clipboard!');
      }).catch(err => {
        console.error('Failed to copy:', err);
        showNotification('Failed to copy URL', 'error');
      });
    } else {
      showNotification('Not a valid LinkedIn profile URL', 'error');
    }
  }
});

// Function to show notification
function showNotification(message, type = 'success') {
  // Remove existing notification
  const existingNotification = document.getElementById('linkedin-cleaner-notification');
  if (existingNotification) {
    existingNotification.remove();
  }
  
  // Create notification element
  const notification = document.createElement('div');
  notification.id = 'linkedin-cleaner-notification';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'error' ? '#ff4444' : '#28a745'};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 10000;
    max-width: 300px;
    word-wrap: break-word;
    animation: slideIn 0.3s ease-out;
  `;
  
  notification.textContent = message;
  
  // Add CSS animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);
  
  // Add to page
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => {
        notification.remove();
        style.remove();
      }, 300);
    }
  }, 3000);
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'cleanUrl') {
    const currentUrl = window.location.href;
    const cleanUrl = cleanLinkedInUrl(currentUrl);
    
    if (cleanUrl) {
      navigator.clipboard.writeText(cleanUrl).then(() => {
        showNotification('Clean URL copied to clipboard!');
        sendResponse({ success: true, url: cleanUrl });
      }).catch(err => {
        console.error('Failed to copy:', err);
        showNotification('Failed to copy URL', 'error');
        sendResponse({ success: false, error: err.message });
      });
    } else {
      showNotification('Not a valid LinkedIn profile URL', 'error');
      sendResponse({ success: false, error: 'Not a valid LinkedIn profile URL' });
    }
    
    return true; // Keep message channel open for async response
  }
});

// Initialize the extension
function initializeExtension() {
  // Enhance existing profile links
  enhanceProfileLinks();
  
  // Make profile elements clickable
  makeProfileElementsClickable();
  
  // Set up mutation observer to handle dynamically loaded content
  const observer = new MutationObserver((mutations) => {
    let shouldUpdate = false;
    
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Check if new profile elements were added
            if (node.querySelector && (
              node.querySelector('a[href*="/in/"]') ||
              node.querySelector('.pv-top-card') ||
              node.querySelector('.presence-entity') ||
              node.querySelector('.feed-shared-actor')
            )) {
              shouldUpdate = true;
            }
          }
        });
      }
    });
    
    if (shouldUpdate) {
      // Debounce updates
      setTimeout(() => {
        enhanceProfileLinks();
        makeProfileElementsClickable();
      }, 500);
    }
  });
  
  // Start observing
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeExtension);
} else {
  initializeExtension();
}
