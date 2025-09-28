import os
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

from .rag_chatbot import ViennaBudapestRAGBot


# Pydantic models for request/response
class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[ChatMessage]] = []


class ChatResponse(BaseModel):
    response: str
    success: bool = True
    error: Optional[str] = None


# Initialize FastAPI app
app = FastAPI(
    title="Vienna & Budapest Travel RAG API",
    description="API for the Vienna & Budapest travel chatbot using RAG",
    version="1.0.0"
)

# Add CORS middleware to allow frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],  # Next.js dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the RAG chatbot
chatbot = None


def get_chatbot():
    """Initialize chatbot singleton."""
    global chatbot
    if chatbot is None:
        try:
            data_file = os.path.join(os.path.dirname(__file__), "..", "data", "travel_data.json")
            chatbot = ViennaBudapestRAGBot(data_file_path=data_file)
            print("RAG chatbot initialized successfully")
        except Exception as e:
            print(f"Error initializing chatbot: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to initialize chatbot: {str(e)}")
    return chatbot


@app.on_event("startup")
async def startup_event():
    """Initialize chatbot on startup."""
    try:
        get_chatbot()
        print("API server started successfully")
    except Exception as e:
        print(f"Failed to start API server: {e}")


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "message": "Vienna & Budapest Travel RAG API",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
async def health_check():
    """Detailed health check."""
    try:
        bot = get_chatbot()
        stats = bot.get_stats()
        return {
            "status": "healthy",
            "chatbot": "initialized",
            "vector_store_documents": stats["total_documents"],
            "model": stats["model"]
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }


@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    Chat endpoint that processes user messages and returns RAG-generated responses.
    """
    try:
        # Get the chatbot instance
        bot = get_chatbot()

        # Process the user's message
        response = bot.query(
            user_question=request.message,
            max_context_items=5
        )

        return ChatResponse(
            response=response,
            success=True
        )

    except Exception as e:
        print(f"Chat endpoint error: {e}")

        # Return a fallback response
        fallback_response = """I apologize, but I'm having trouble accessing my travel database right now.

However, I can still share some general highlights about Vienna and Budapest:

**Vienna:**
- Must-see: Schönbrunn Palace, St. Stephen's Cathedral, Belvedere Palace
- Food: Try schnitzel at Figlmüller, coffee at historic Café Central
- Tips: Book palace tours in advance, use public transport day passes

**Budapest:**
- Must-see: Parliament Building, Széchenyi Thermal Baths, Fisherman's Bastion
- Food: Traditional goulash, lángos, and Hungarian wines
- Tips: Best views from Buda side, thermal baths are amazing in winter

Feel free to ask more specific questions, and I'll do my best to help!"""

        return ChatResponse(
            response=fallback_response,
            success=False,
            error="Chatbot temporarily unavailable"
        )


@app.get("/stats")
async def get_stats():
    """Get chatbot statistics."""
    try:
        bot = get_chatbot()
        return bot.get_stats()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def main():
    """Run the API server."""
    print("Starting Vienna & Budapest Travel RAG API server...")
    print("Frontend should connect to: http://localhost:8000")
    print("API docs available at: http://localhost:8000/docs")

    uvicorn.run(
        "src.api_server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )


if __name__ == "__main__":
    main()