// Chat room functionality
class ChatRoom {
  constructor() {
    this.chatHistory = [];
    this.isInitialized = false;

    this.messageInput = document.getElementById("messageInput");
    this.sendButton = document.getElementById("sendButton");
    this.chatMessages = document.getElementById("chatMessages");
    this.typingIndicator = document.getElementById("typingIndicator");

    this.initializeEventListeners();
    this.waitForInitialization();
  }

  waitForInitialization() {
    // Check if chat services is ready every 100ms
    const checkInterval = setInterval(() => {
      if (window.chatServices && window.chatServices.hasActiveSession()) {
        this.isInitialized = true;
        clearInterval(checkInterval);
        console.log("Chat room ready - session initialized by popup");
      }
    }, 100);

    // Timeout after 10 seconds
    setTimeout(() => {
      clearInterval(checkInterval);
      if (!this.isInitialized) {
        this.displayMessage(
          "Failed to initialize chat session. Please try again.",
          "model"
        );
      }
    }, 10000);
  }

  initializeEventListeners() {
    // Send button click
    this.sendButton.addEventListener("click", () => {
      this.sendMessage();
    });

    // Enter key press
    this.messageInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.sendMessage();
      }
    });

    // Input focus for better UX
    this.messageInput.addEventListener("focus", () => {
      this.scrollToBottom();
    });
  }

  async sendMessage() {
    const message = this.messageInput.value.trim();

    if (!message) {
      return;
    }

    if (!this.isInitialized) {
      this.displayMessage("Chat session not ready. Please wait...", "model");
      return;
    }

    // Add user message to history
    this.chatHistory.push({
      user: message,
    });

    // Display user message
    this.displayMessage(message, "user");

    // Clear input
    this.messageInput.value = "";

    // Show typing indicator
    this.showTypingIndicator();

    try {
      // Send message to API
      const response = await window.chatServices.sendChatMessage(message);

      // Hide typing indicator
      this.hideTypingIndicator();

      // Update chat history with the full response
      this.chatHistory = response;

      // Display all messages
      this.displayChatHistory();
    } catch (error) {
      console.error("Error sending message:", error);
      this.hideTypingIndicator();
      this.displayMessage("Failed to send message. Please try again.", "model");
    }
  }

  displayMessage(message, sender) {
    const messageElement = document.createElement("div");
    messageElement.className = `message ${sender}-message`;

    // Render markdown for model messages, plain text for user messages
    if (sender === "model") {
      messageElement.innerHTML = markdown.toHTML(message);
    } else {
      messageElement.textContent = message;
    }

    this.chatMessages.appendChild(messageElement);
    this.scrollToBottom();
  }

  displayChatHistory() {
    this.chatMessages.innerHTML = "";

    this.chatHistory.forEach((item) => {
      if (item.user) {
        this.displayMessage(item.user, "user");
      } else if (item.model) {
        this.displayMessage(item.model, "model");
      }
    });
  }

  showTypingIndicator() {
    this.typingIndicator.style.display = "block";
    this.scrollToBottom();
  }

  hideTypingIndicator() {
    this.typingIndicator.style.display = "none";
  }

  scrollToBottom() {
    setTimeout(() => {
      this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }, 100);
  }

  // Method to get chat history (for external use)
  getChatHistory() {
    return this.chatHistory;
  }

  // Method to add message programmatically
  addMessage(message, sender) {
    if (sender === "user") {
      this.chatHistory.push({ user: message });
    } else if (sender === "model") {
      this.chatHistory.push({ model: message });
    }
    this.displayMessage(message, sender);
  }

  // Method to clear chat history
  clearChat() {
    this.chatHistory = [];
    this.chatMessages.innerHTML = "";
  }
}

// Initialize chat room when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.chatRoom = new ChatRoom();
  console.log("Chat room initialized");
});
