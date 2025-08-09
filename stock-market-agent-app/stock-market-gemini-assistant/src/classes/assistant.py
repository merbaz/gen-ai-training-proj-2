import os
import io
from google import genai
from google.genai import types


class GeminiAssistant:
    def __init__(self, api_key=os.getenv("GEMINI_API_KEY"), model_name="gemini-2.5-flash", html_file=None):
        self.api_key = api_key
        self.client = genai.Client(api_key=self.api_key)
        self.chat = self.client.chats.create(model=model_name)
        self.uploaded_file = None

        # Upload HTML file if provided
        if html_file:
            # Read the file content and create a file-like object
            file_content = html_file.file.read()
            file_io = io.BytesIO(file_content)
            file_io.name = html_file.filename or "context.html"

            self.uploaded_file = self.client.files.upload(
                file=file_io,
                config={'mime_type': 'text/html'}
            )

        self.system_prompt = """
            You are a stock market assistant. You will only answer questions about the stock market. If any unrelated question is being asked,
            just reply: "I'm sorry, I can only answer questions about the stock market."
            
            You have access to an HTML file that contains relevant context. Use this context to provide more accurate and detailed responses.
        """

    def generate(self, text: str):
        # Prepare the message with file context if available
        if len(self.get_history()) != 0:
            self.chat.send_message(
                message=text,
                config=types.GenerateContentConfig(
                    system_instruction=self.system_prompt
                )
            )
        elif self.uploaded_file:
            response = self.chat.send_message(
                message=[self.uploaded_file, text],
                config=types.GenerateContentConfig(
                    system_instruction=self.system_prompt
                )
            )

        chat_history = self.get_history()
        return chat_history

    def get_history(self):
        chat_history = []
        for message in self.chat.get_history():
            if message.parts and len(message.parts) > 0 and message.parts[0].text:
                chat_history.append({message.role: message.parts[0].text})
        return chat_history
