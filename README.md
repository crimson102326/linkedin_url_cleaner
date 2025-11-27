# LinkedIn URL Cleaner

A Chrome browser extension that cleans LinkedIn profile URLs by removing query parameters and adding a trailing slash.

## Features

- **Context Menu Integration**: Right-click on any LinkedIn profile page or link to access "Copy clean URL" option
- **Keyboard Shortcut**: Use `Ctrl+Shift+L` to quickly copy the clean URL
- **Floating Button**: Click the floating "LC" button on LinkedIn profile pages
- **Popup Interface**: Use the extension popup to copy clean URLs from the current page
- **Smart URL Detection**: Only works on LinkedIn profile URLs (`/in/username`)

## What it does

Transforms messy LinkedIn URLs like this:
```
https://www.linkedin.com/in/tiagosoriano?miniProfileUrn=urn%3Ali%3Afs_miniProfile%3AACoAAC7jCS4ByRU5l-IncvihmmETAzHORoy0ADA&lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_browsemaps_see_all%3BsAdjg%2BffTIOxWhQFF1%2FTQA%3D%3D
```

Into clean, shareable URLs like this:
```
https://www.linkedin.com/in/tiagosoriano/
```

## Installation

### Method 1: Load as Unpacked Extension (Development)

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension should now appear in your extensions list

### Method 2: Create Icon Files (Required)

The extension requires icon files. Create these files in the extension directory:

- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels) 
- `icon128.png` (128x128 pixels)

You can use any image editor to create simple icons, or use online icon generators.

## Usage

### Context Menu
1. Navigate to any LinkedIn profile page
2. Right-click anywhere on the page or on a LinkedIn profile link
3. Select "Copy clean URL" from the context menu
4. The clean URL is automatically copied to your clipboard

### Keyboard Shortcut
1. Navigate to any LinkedIn profile page
2. Press `Ctrl+Shift+L` (Windows/Linux) or `Cmd+Shift+L` (Mac)
3. The clean URL is copied to your clipboard

### Floating Button
1. Navigate to any LinkedIn profile page
2. Look for the floating "LC" button in the bottom-right corner
3. Click it to copy the clean URL

### Extension Popup
1. Click the extension icon in your browser toolbar
2. Click "Copy Clean URL for Current Page" button
3. The clean URL is copied to your clipboard

## Permissions

This extension requires the following permissions:
- **contextMenus**: To add the "Copy clean URL" option to the right-click menu
- **activeTab**: To access the current tab's URL
- **clipboardWrite**: To copy the cleaned URL to your clipboard
- **Host permissions for linkedin.com**: To work on LinkedIn pages

## File Structure

```
linkedin-url-cleaner/
├── manifest.json          # Extension configuration
├── background.js          # Background service worker
├── content.js            # Content script for LinkedIn pages
├── popup.html            # Extension popup interface
├── popup.css             # Popup styling
├── popup.js              # Popup functionality
├── icon16.png            # 16x16 extension icon
├── icon48.png            # 48x48 extension icon
├── icon128.png           # 128x128 extension icon
└── README.md             # This file
```

## How it Works

1. **URL Detection**: The extension detects LinkedIn profile URLs by checking for the `/in/` path pattern
2. **URL Cleaning**: It extracts the username from the URL path and removes all query parameters
3. **URL Reconstruction**: It builds a clean URL with the format `https://www.linkedin.com/in/username/`
4. **Clipboard Integration**: The cleaned URL is copied to the user's clipboard

## Browser Compatibility

- Chrome (Manifest V3)
- Edge (Chromium-based)
- Other Chromium-based browsers

## Development

To modify or extend this extension:

1. Edit the relevant files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Test your changes

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve this extension.
