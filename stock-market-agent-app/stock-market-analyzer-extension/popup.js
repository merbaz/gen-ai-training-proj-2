// Popup initialization script
document.addEventListener("DOMContentLoaded", async () => {
  console.log(
    "Popup initialized - starting HTML capture and chat session creation"
  );

  try {
    // Get the active tab
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!tab) {
      throw new Error("No active tab found");
    }

    // Check if we're on a supported page
    if (
      tab.url.startsWith("chrome://") ||
      tab.url.startsWith("chrome-extension://") ||
      tab.url.startsWith("moz-extension://")
    ) {
      throw new Error(
        "Content scripts cannot run on Chrome internal pages. Please try on a regular website like google.com"
      );
    }

    console.log("Capturing HTML from:", tab.url);

    // Capture HTML from the current tab
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: "captureHTML",
    });

    if (!response || !response.pageInfo) {
      throw new Error("Failed to capture HTML from the page");
    }

    const htmlContent = response.pageInfo.htmlContent;
    const pageInfo = response.pageInfo;

    console.log("HTML captured successfully:", {
      url: pageInfo.url,
      title: pageInfo.title,
      size: pageInfo.htmlSize,
    });

    // Create chat session with HTML content
    await window.chatServices.createChatSessionWithHTML(htmlContent, pageInfo);

    console.log("Chat session created with HTML content");
  } catch (error) {
    console.error("Error during initialization:", error);
    // Show error in chat interface
    if (window.chatRoom) {
      window.chatRoom.displayMessage(
        `Initialization failed: ${error.message}`,
        "model"
      );
    }
  }
});
