// Simple Markdown Parser for Chrome Extension
// Based on markdown.js but simplified for extension use

var markdown = (function () {
  function markdown() {}

  markdown.toHTML = function (text) {
    if (!text) return "";

    // Convert line breaks to <br> tags
    text = text.replace(/\n/g, "<br>");

    // Headers
    text = text.replace(/^### (.*$)/gim, "<h3>$1</h3>");
    text = text.replace(/^## (.*$)/gim, "<h2>$1</h2>");
    text = text.replace(/^# (.*$)/gim, "<h1>$1</h1>");

    // Bold
    text = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/__(.*?)__/g, "<strong>$1</strong>");

    // Italic
    text = text.replace(/\*(.*?)\*/g, "<em>$1</em>");
    text = text.replace(/_(.*?)_/g, "<em>$1</em>");

    // Code blocks
    text = text.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");
    text = text.replace(/`([^`]+)`/g, "<code>$1</code>");

    // Links
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

    // Lists
    text = text.replace(/^\* (.*$)/gim, "<li>$1</li>");
    text = text.replace(/^- (.*$)/gim, "<li>$1</li>");
    text = text.replace(/^(\d+)\. (.*$)/gim, "<li>$2</li>");

    // Wrap lists in ul/ol tags
    text = text.replace(/(<li>.*<\/li>)/gim, "<ul>$1</ul>");

    // Blockquotes
    text = text.replace(/^> (.*$)/gim, "<blockquote>$1</blockquote>");

    // Paragraphs (wrap text that's not already wrapped)
    text = text.replace(/^(?!<[h|u|o|b|p|d])(.+)$/gim, "<p>$1</p>");

    // Clean up multiple <br> tags
    text = text.replace(/<br><br>/g, "</p><p>");
    text = text.replace(/<p><br><\/p>/g, "");

    // Clean up empty paragraphs
    text = text.replace(/<p><\/p>/g, "");

    return text;
  };

  return markdown;
})();
