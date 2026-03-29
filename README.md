# 🔖 Web Highlight & AI Summarizer

A powerful Chrome Extension that allows users to capture important text snippets from any webpage, store them locally, and generate AI-powered summaries using the Google Gemini API.

## 🛠️ Tech Stack

- **Manifest V3**: Built using the latest Chrome Extension standard for improved security and performance.
- **JavaScript (ES6+)**: Utilizing asynchronous patterns (`async/await`) for API communication.
- **Chrome APIs**: 
  - `chrome.storage`: For local data persistence.
  - `chrome.runtime`: For communication between the popup and the background service worker.
- **CSS3**: Custom styling with animations for a smooth user experience.
- **Gemini AI API**: Leveraged for high-speed, high-quality text summarization.

## 🚀 Local Setup & Installation

Follow these steps to get the extension running on your local machine:

### 1. Download the Extension
Clone this repository or download the project folder to your local machine.

### 2. Load into Chrome
1. Open the Google Chrome browser.
2. Navigate to `chrome://extensions/` in the address bar.
3. In the top right corner, toggle the **Developer mode** switch to **ON**.
4. Click the **Load unpacked** button that appears.
5. Select the folder containing the extension files.

### 3. Pin the Extension to Toolbar
1. Find the "Text Highlighter" extension card on the extensions page.
2. Click the **Details** button.
3. Enable **"Pin to toolbar"** to make the extension icon visible in your Chrome toolbar.

### 4. Configuration (For AI Summaries)
The AI summarization feature is optional. To enable it:
1. Open the extension popup.
2. Click the **⚙️ API Key** button.
3. Paste your **Gemini API Key** (obtained from [Google AI Studio](https://aistudio.google.com/)).
4. Click **Save Key**.

## 📖 How to Use

1. **Highlight**: Go to any website and select a piece of text with your mouse.
2. **Save**: Click the **"💾 Save Highlight?"** button that appears near the text.
3. **View**: Click the extension icon in the toolbar to see your list of saved highlights.
4. **Summarize**: Click the **"🤖 Summarize"** button on any saved highlight to see an AI-generated summary.
5. **Manage**: Click the **"🗑️ Delete"** button to remove a specific highlight, or use **"Clear All"** to reset your list.