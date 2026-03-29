// Create highlight popup element
function createHighlightPopup() {
  const popup = document.createElement('div');
  popup.id = 'highlight-save-popup';
  popup.innerHTML = `
    <button id="save-highlight-btn">💾 Save Highlight?</button>
  `;
  popup.style.display = 'none';
  document.body.appendChild(popup);
  return popup;
}

let highlightPopup = createHighlightPopup();

// Show popup near selected text
document.addEventListener('mouseup', (e) => {
  const selection = window.getSelection();
  const selectedText = selection.toString().trim();

  if (selectedText.length > 0) {
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    highlightPopup.style.display = 'block';
    highlightPopup.style.left = `${rect.left + window.scrollX}px`;
    highlightPopup.style.top = `${rect.bottom + window.scrollY + 5}px`;

    // Save button click handler
    const saveBtn = document.getElementById('save-highlight-btn');
    saveBtn.onclick = () => {
      saveHighlight(selectedText);
      highlightPopup.style.display = 'none';
      
      // Visual feedback
      highlightSelectedText(range);
    };
  } else {
    highlightPopup.style.display = 'none';
  }
});

// Hide popup when clicking elsewhere
document.addEventListener('mousedown', (e) => {
  if (!highlightPopup.contains(e.target)) {
    highlightPopup.style.display = 'none';
  }
});

// Save highlight to storage
function saveHighlight(text) {
  const highlight = {
    id: Date.now(),
    text: text,
    url: window.location.href,
    title: document.title,
    timestamp: new Date().toISOString()
  };

  chrome.storage.local.get(['highlights'], (result) => {
    const highlights = result.highlights || [];
    highlights.unshift(highlight);
    chrome.storage.local.set({ highlights }, () => {
      console.log('Highlight saved!');
    });
  });
}

// Visual highlight effect
function highlightSelectedText(range) {
  const span = document.createElement('span');
  span.className = 'highlighted-text';
  span.style.backgroundColor = '#ffeb3b';
  span.style.padding = '2px';
  
  try {
    range.surroundContents(span);
  } catch (e) {
    // Fallback if surroundContents fails
    console.log('Could not highlight complex selection');
  }
}