// Chat API Services
class ChatServices {
  constructor() {
    this.baseUrl = "http://localhost:8000";
    this.currentChatId = null;
  }

  /**
   * Creates a new chat session with HTML content
   * @param {string} htmlContent - The HTML content from the page
   * @param {Object} pageInfo - Page metadata (url, title, etc.)
   * @returns {Promise<Object>} Response with chat_id and message
   */
  async createChatSessionWithHTML(htmlContent, pageInfo) {
    try {
      // Create a blob from the HTML content
      const htmlBlob = new Blob([htmlContent], { type: "text/html" });

      // Create FormData to send both the blob and metadata
      const formData = new FormData();
      formData.append("html_file", htmlBlob, "page.html");
      formData.append("page_info", JSON.stringify(pageInfo));

      const response = await fetch(`${this.baseUrl}/chat/gemini`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      this.currentChatId = data.chat_id;

      console.log("Chat session created with HTML file:", data);
      return data;
    } catch (error) {
      console.error("Error creating chat session with HTML:", error);
      throw error;
    }
  }

  /**
   * Creates a new chat session (legacy method)
   * @returns {Promise<Object>} Response with chat_id and message
   */
  async createChatSession() {
    try {
      const response = await fetch(`${this.baseUrl}/chat/gemini`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      this.currentChatId = data.chat_id;

      console.log("Chat session created:", data);
      return data;
    } catch (error) {
      console.error("Error creating chat session:", error);
      throw error;
    }
  }

  /**
   * Sends a message to the chat session
   * @param {string} message - The message to send
   * @returns {Promise<Array>} Response array with user and model messages
   */
  async sendChatMessage(message) {
    if (!this.currentChatId) {
      throw new Error("No active chat session. Please create a session first.");
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/chat/gemini/${this.currentChatId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: message,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Message sent successfully:", data);
      return data;
    } catch (error) {
      console.error("Error sending message:", error);
      throw error;
    }
  }

  /**
   * Gets the current chat ID
   * @returns {string|null} Current chat ID or null if no session
   */
  getCurrentChatId() {
    return this.currentChatId;
  }

  /**
   * Checks if there's an active chat session
   * @returns {boolean} True if there's an active session
   */
  hasActiveSession() {
    return this.currentChatId !== null;
  }

  /**
   * Resets the current chat session
   */
  resetSession() {
    this.currentChatId = null;
    console.log("Chat session reset");
  }
}

// Create a global instance
window.chatServices = new ChatServices();
