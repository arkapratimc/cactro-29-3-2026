// Handle Gemini API requests from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'summarize') {
    summarizeText(request.text, request.apiKey)
      .then(summary => sendResponse({ success: true, summary }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    
    // Return true to indicate async response
    return true;
  }
});

async function summarizeText(text, apiKey) {
  // Use the exact model name from your curl command
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              // This is where we inject the user's highlighted text
              text: `Please summarize the following text in 2-3 sentences: ${text}`
            }
          ]
        }
      ]
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || 'API request failed');
  }

  const data = await response.json();
  // Extract the text from the specific JSON structure Gemini returns
  return data.candidates[0].content.parts[0].text;
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Highlight Extension installed!');
});