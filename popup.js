// LinkedIn URL Cleaner - Popup Script

document.addEventListener('DOMContentLoaded', function() {
    const cleanCurrentUrlBtn = document.getElementById('cleanCurrentUrl');
    const statusElement = document.getElementById('status');
    
    // Function to update status
    function updateStatus(message, type = 'success') {
        statusElement.textContent = message;
        statusElement.className = `status ${type}`;
        
        // Clear status after 3 seconds
        setTimeout(() => {
            statusElement.textContent = '';
            statusElement.className = 'status';
        }, 3000);
    }
    
    // Function to clean LinkedIn URL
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
    
    // Handle clean current URL button click
    cleanCurrentUrlBtn.addEventListener('click', async function() {
        try {
            // Get current active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab || !tab.url) {
                updateStatus('No active tab found', 'error');
                return;
            }
            
            // Check if current tab is a LinkedIn profile page
            if (!tab.url.includes('linkedin.com/in/')) {
                updateStatus('Not on a LinkedIn profile page', 'error');
                return;
            }
            
            // Clean the URL
            const cleanUrl = cleanLinkedInUrl(tab.url);
            
            if (cleanUrl) {
                // Copy to clipboard
                await navigator.clipboard.writeText(cleanUrl);
                updateStatus('Clean URL copied to clipboard!', 'success');
            } else {
                updateStatus('Failed to clean URL', 'error');
            }
            
        } catch (error) {
            console.error('Error:', error);
            updateStatus('Error occurred', 'error');
        }
    });
    
    // Check if current tab is a LinkedIn profile page and update button state
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
        if (tabs[0] && tabs[0].url && tabs[0].url.includes('linkedin.com/in/')) {
            cleanCurrentUrlBtn.disabled = false;
            cleanCurrentUrlBtn.textContent = 'Copy Clean URL for Current Page';
        } else {
            cleanCurrentUrlBtn.disabled = true;
            cleanCurrentUrlBtn.textContent = 'Not on LinkedIn Profile Page';
        }
    });
});
