// LinkedIn URL Cleaner - Background Script

// Function to clean LinkedIn URL (for both profiles and companies)
function cleanLinkedInUrl(url) {
  try {
    const urlObj = new URL(url);

    // Check LinkedIn domain
    if (!urlObj.hostname.includes('linkedin.com')) {
      return null;
    }

    const pathParts = urlObj.pathname.split('/').filter(Boolean); // removes empty parts
    if (pathParts.length < 2) {
      return null;
    }

    const type = pathParts[0]; // "in" or "company"
    const identifier = pathParts[1];

    // Handle user profiles
    if (type === 'in') {
      return `https://www.linkedin.com/in/${identifier}/`;
    }

    // Handle company pages
    if (type === 'company') {
      return `https://www.linkedin.com/company/${identifier}/`;
    }

    return null;
  } catch (error) {
    console.error('Error cleaning LinkedIn URL:', error);
    return null;
  }
}

// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'copyCleanLinkedInUrl',
    title: 'Copy cleaned LinkedIn URL',
    contexts: ['link'],
    documentUrlPatterns: ['https://www.linkedin.com/*'],
    targetUrlPatterns: [
      'https://www.linkedin.com/in/*',
      'https://www.linkedin.com/company/*'
    ]
  });
});

// Handle right-click menu
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'copyCleanLinkedInUrl' && info.linkUrl) {
    const cleanUrl = cleanLinkedInUrl(info.linkUrl);
    

    if (cleanUrl) {
      try {
        // Inject script to copy to clipboard (service workers can't access clipboard directly)
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: async (text) => {
            const showNotification = (success) => {
              const notification = document.createElement('div');
              notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${success ? "#28a745" : "#dc3545"};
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
              `;
              notification.textContent = success ? 'Clean URL copied to clipboard!' : 'Failed to copy URL';
              document.body.appendChild(notification);
              setTimeout(() => notification.remove(), 3000);
            }
    
            let success = false;
            try {
              await navigator.clipboard.writeText(text);
              success = true;
            } catch {
              success = false;
            }
            showNotification(success);
          },
          args: [cleanUrl]
        });
      } catch (error) {
        console.error('Error executing script:', error);
      }
    } else {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon48.png',
        title: 'LinkedIn URL Cleaner',
        message: 'Not a valid LinkedIn profile or company URL'
      });
    }
  }
});
