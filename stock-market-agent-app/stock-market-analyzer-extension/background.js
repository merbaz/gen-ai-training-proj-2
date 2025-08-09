// Background service worker for Hello World Extension
console.log("Background service worker loaded");

// Store captured HTML data
let capturedData = null;

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Background received message:", request);

  if (request.action === "htmlCaptured") {
    // Store the captured data
    capturedData = {
      pageInfo: request.data,
      htmlContent: request.htmlContent,
      timestamp: new Date().toISOString(),
    };

    console.log("HTML data stored in background:", capturedData.pageInfo);

    // Send response back
    sendResponse({ success: true, message: "HTML captured and stored" });
  }

  return true;
});

// Handle extension icon click
chrome.action.onClicked.addListener(async (tab) => {
  console.log("Extension icon clicked on tab:", tab.id);

  try {
    // Execute content script to capture HTML
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: () => {
        // This function runs in the context of the web page
        if (window.helloWorldExtension) {
          return window.helloWorldExtension.capturePageHTML();
        } else {
          // Fallback if content script isn't loaded
          const htmlContent = document.documentElement.outerHTML;
          const blob = new Blob([htmlContent], { type: "text/html" });
          const blobUrl = URL.createObjectURL(blob);

          return {
            blob,
            blobUrl,
            pageInfo: {
              url: window.location.href,
              title: document.title,
              timestamp: new Date().toISOString(),
              htmlSize: htmlContent.length,
              blobUrl: blobUrl,
            },
          };
        }
      },
    });

    if (results && results[0] && results[0].result) {
      const result = results[0].result;
      capturedData = {
        pageInfo: result.pageInfo,
        htmlContent:
          result.pageInfo.htmlContent || document.documentElement.outerHTML,
        timestamp: new Date().toISOString(),
      };

      console.log("HTML captured via scripting API:", capturedData.pageInfo);

      // Show a notification
      chrome.notifications.create({
        type: "basic",
        iconUrl:
          "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4IiByeD0iOCIgZmlsbD0iIzM0OTg2YiIvPgo8cGF0aCBkPSJNMTYgMjRMMjQgMzJMMzIgMjQiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=",
        title: "Hello World Extension",
        message: `HTML captured from ${result.pageInfo.title}`,
      });
    }
  } catch (error) {
    console.error("Error capturing HTML:", error);
  }
});

// Handle installation
chrome.runtime.onInstalled.addListener(() => {
  console.log("Hello World Extension installed");
});

// Handle startup
chrome.runtime.onStartup.addListener(() => {
  console.log("Hello World Extension started");
});
