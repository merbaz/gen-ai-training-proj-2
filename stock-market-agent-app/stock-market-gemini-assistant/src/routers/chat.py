import os
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import Literal, Optional
from google import genai
from ..classes.assistant import GeminiAssistant
import uuid


router = APIRouter(
    prefix="/chat",
    tags=["chat"],
    responses={404: {"description": "Not found"}},
)


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str


gemini_assistants: dict[str, GeminiAssistant] = {}


@router.post("/gemini")
async def create_chat(html_file: Optional[UploadFile] = File(None)):

    if html_file and html_file.content_type != "text/html":
        raise HTTPException(status_code=400, detail="File must be HTML format")

    chat_id = str(uuid.uuid4())

    # Pass the file object directly to GeminiAssistant
    gemini_assistants[chat_id] = GeminiAssistant(html_file=html_file)
    return {"chat_id": chat_id, "message": "Chat session created"}


@router.get("/gemini/{chat_id}")
async def get_chat(chat_id: str):
    assistant = gemini_assistants[chat_id]
    return assistant.get_history()


class TextMessage(BaseModel):
    text: str


@router.post("/gemini/{chat_id}")
async def user_sent_message(chat_id: str, message: TextMessage):

    assistant = gemini_assistants[chat_id]

    if not message.text:
        raise HTTPException(status_code=400, detail="Message is required")

    if not assistant:
        raise HTTPException(status_code=404, detail="Chat not found")

    assistant.generate(message.text)

    return assistant.get_history()


@router.delete("/gemini/{chat_id}")
async def delete_chat(chat_id: str):
    del gemini_assistants[chat_id]
    return f"Chat {chat_id} deleted"
