#!/usr/bin/env python3
"""
Simple test server to verify the frontend-backend connection.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

app = FastAPI(title="Test Travel API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3002", "http://127.0.0.1:3002"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    conversation_history: list = []

class ChatResponse(BaseModel):
    response: str

@app.get("/")
async def root():
    return {"message": "Test Travel API is running!", "status": "ok"}

@app.get("/health")
async def health():
    return {"status": "healthy", "chatbot": "test mode"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    """Simple test chat endpoint."""

    # Get the user message from the request
    user_message = request.message

    # Simple response for testing
    response = f"""Hello! I received your message: "{user_message}"

This is a test response to verify the frontend-backend connection is working.

**Vienna & Budapest Travel Info:**
- Vienna: Beautiful palaces, amazing coffee culture, and classical music
- Budapest: Stunning architecture, thermal baths, and vibrant nightlife

The full RAG system with AI responses will be available once you set up your Anthropic API key.

Frontend ↔ Backend connection: ✅ Working!"""

    return {"response": response}

if __name__ == "__main__":
    print("Starting test server...")
    print("Visit: http://localhost:8000")
    print("Frontend should connect successfully!")

    uvicorn.run(
        "test_server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )