// Content script to capture page HTML data
console.log("Content script loaded - Hello World Extension");

// Function to capture the current page's HTML
function capturePageHTML() {
  try {
    // Get the current page's HTML
    const htmlContent = document.documentElement.outerHTML;

    // Create a blob from the HTML content
    const blob = new Blob([htmlContent], { type: "text/html" });

    // Create a URL for the blob
    const blobUrl = URL.createObjectURL(blob);

    // Get page metadata
    const pageInfo = {
      url: window.location.href,
      title: document.title,
      timestamp: new Date().toISOString(),
      htmlSize: htmlContent.length,
      blobUrl: blobUrl,
    };

    console.log("Page HTML captured successfully:", pageInfo);

    // Send the data back to the popup or background script
    chrome.runtime.sendMessage({
      action: "htmlCaptured",
      data: pageInfo,
      htmlContent: htmlContent,
    });

    return { blob, blobUrl, pageInfo };
  } catch (error) {
    console.error("Error capturing page HTML:", error);
    return null;
  }
}

// Function to download the HTML as a file
function downloadHTMLAsFile(htmlContent, filename = null) {
  try {
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename || `page-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Clean up the URL
    URL.revokeObjectURL(url);

    console.log("HTML file downloaded successfully");
    return true;
  } catch (error) {
    console.error("Error downloading HTML file:", error);
    return false;
  }
}

// Function to get page statistics
function getPageStats() {
  const stats = {
    title: document.title,
    url: window.location.href,
    elements: {
      total: document.querySelectorAll("*").length,
      links: document.querySelectorAll("a").length,
      images: document.querySelectorAll("img").length,
      scripts: document.querySelectorAll("script").length,
      styles: document.querySelectorAll('style, link[rel="stylesheet"]').length,
    },
    htmlSize: document.documentElement.outerHTML.length,
    captureTime: new Date().toISOString(),
  };

  return stats;
}

// Listen for messages from popup or background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Content script received message:", request);

  switch (request.action) {
    case "captureHTML":
      const result = capturePageHTML();
      sendResponse(result);
      break;

    case "downloadHTML":
      const success = downloadHTMLAsFile(request.htmlContent, request.filename);
      sendResponse({ success });
      break;

    case "getPageStats":
      const stats = getPageStats();
      sendResponse(stats);
      break;

    default:
      sendResponse({ error: "Unknown action" });
  }

  return true; // Keep the message channel open for async response
});

// Expose functions globally for debugging
window.helloWorldExtension = {
  capturePageHTML,
  downloadHTMLAsFile,
  getPageStats,
};

console.log("Hello World Extension content script ready!");
