const GEMINI_API_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Load and display highlights
function loadHighlights() {
  chrome.storage.local.get(['highlights'], (result) => {
    const highlights = result.highlights || [];
    displayHighlights(highlights);
  });
}

// Display highlights in the popup
function displayHighlights(highlights) {
  const container = document.getElementById('highlights-container');
  
  if (highlights.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
        <p>No highlights yet!</p>
        <p style="font-size: 12px; margin-top: 5px;">Select text on any page to save</p>
      </div>
    `;
    return;
  }

  container.innerHTML = highlights.map(highlight => `
    <div class="highlight-item" data-id="${highlight.id}">
      <div class="highlight-text">${escapeHtml(highlight.text)}</div>
      <div class="highlight-meta">
        📅 ${new Date(highlight.timestamp).toLocaleString()}
      </div>
      <a href="${highlight.url}" class="highlight-url" target="_blank" title="${highlight.url}">
        🔗 ${highlight.title || highlight.url}
      </a>
      <div class="highlight-actions">
        <button class="action-btn summarize-btn" data-id="${highlight.id}">🤖 Summarize</button>
        <button class="action-btn delete-btn" data-id="${highlight.id}">🗑️ Delete</button>
      </div>
      <div class="summary" id="summary-${highlight.id}" style="display: none;"></div>
    </div>
  `).join('');

  // Add event listeners
  addEventListeners();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Add event listeners to buttons
function addEventListeners() {
  // Delete buttons
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      deleteHighlight(id);
    });
  });

  // Summarize buttons
  document.querySelectorAll('.summarize-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      summarizeHighlight(id, e.target);
    });
  });
}

// Delete a highlight
function deleteHighlight(id) {
  chrome.storage.local.get(['highlights'], (result) => {
    const highlights = result.highlights || [];
    const filtered = highlights.filter(h => h.id !== id);
    chrome.storage.local.set({ highlights: filtered }, () => {
      loadHighlights();
    });
  });
}

// Clear all highlights
document.getElementById('clear-all').addEventListener('click', () => {
  if (confirm('Delete all highlights?')) {
    chrome.storage.local.set({ highlights: [] }, () => {
      loadHighlights();
    });
  }
});

// API Configuration
document.getElementById('configure-api').addEventListener('click', () => {
  const apiConfig = document.getElementById('api-config');
  apiConfig.classList.toggle('show');
});

document.getElementById('save-api-key').addEventListener('click', () => {
  const apiKey = document.getElementById('api-key-input').value.trim();
  if (apiKey) {
    chrome.storage.local.set({ geminiApiKey: apiKey }, () => {
      alert('API Key saved!');
      document.getElementById('api-config').classList.remove('show');
      document.getElementById('api-key-input').value = '';
    });
  }
});

// Load saved API key
chrome.storage.local.get(['geminiApiKey'], (result) => {
  if (result.geminiApiKey) {
    document.getElementById('api-key-input').value = result.geminiApiKey;
  }
});


// Summarize highlight using Gemini API via background script
async function summarizeHighlight(id, button) {
  const summaryDiv = document.getElementById(`summary-${id}`);
  
  // Get API key
  chrome.storage.local.get(['geminiApiKey'], async (result) => {
    const apiKey = result.geminiApiKey;
    
    if (!apiKey) {
      summaryDiv.style.display = 'block';
      summaryDiv.innerHTML = '⚠️ Please configure your Gemini API key first!';
      return;
    }

    // Get highlight text
    chrome.storage.local.get(['highlights'], async (result) => {
      const highlight = result.highlights.find(h => h.id === id);
      
      if (!highlight) return;

      // Show loading
      button.disabled = true;
      button.textContent = '⏳ Loading...';
      summaryDiv.style.display = 'block';
      summaryDiv.innerHTML = '<div class="loading">Generating summary...</div>';

      try {
        // Send message to background script
        chrome.runtime.sendMessage(
          {
            action: 'summarize',
            text: highlight.text,
            apiKey: apiKey
          },
          (response) => {
            if (response.success) {
              summaryDiv.innerHTML = `<strong>📝 Summary:</strong><br>${escapeHtml(response.summary)}`;
            } else {
              throw new Error(response.error);
            }
            button.disabled = false;
            button.textContent = '🤖 Summarize';
          }
        );
      } catch (error) {
        console.error('Error:', error);
        summaryDiv.innerHTML = `⚠️ Error: ${error.message}`;
        button.disabled = false;
        button.textContent = '🤖 Summarize';
      }
    });
  });
}

// Load highlights on popup open
loadHighlights();