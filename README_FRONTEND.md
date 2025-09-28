# Vienna & Budapest Travel RAG Chatbot

A full-stack application combining a Python RAG backend with a modern React/Next.js frontend.

## Architecture

- **Backend**: Python FastAPI server with RAG using ChromaDB and Anthropic Claude
- **Frontend**: Next.js 14 with TypeScript, Tailwind CSS, and shadcn/ui components
- **AI**: Claude Sonnet for natural language responses with vector search context

## Setup Instructions

### 1. Backend Setup

First, ensure all Python dependencies are installed:

```bash
# Install Python dependencies
pip3 install -r requirements.txt

# Set up your API key in .env
echo "ANTHROPIC_API_KEY=your_anthropic_api_key_here" >> .env
```

### 2. Frontend Setup

Install Node.js dependencies:

```bash
# Install frontend dependencies
npm install

# The frontend is already configured to connect to the Python backend
```

### 3. Running the Application

**Terminal 1 - Start the Python Backend:**
```bash
# Run the RAG API server
python3 run_backend.py
```

The backend will start on `http://localhost:8000`
- API docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

**Terminal 2 - Start the Frontend:**
```bash
# Run the Next.js development server
npm run dev
```

The frontend will start on `http://localhost:3000`

## Features

### Backend Features
- **RAG Architecture**: Retrieval-Augmented Generation with vector search
- **ChromaDB Integration**: Persistent vector storage for travel data
- **Sentence Transformers**: 'all-MiniLM-L6-v2' for embeddings
- **FastAPI**: Modern Python API with automatic documentation
- **CORS Support**: Configured for frontend-backend communication

### Frontend Features
- **Modern Chat UI**: Beautiful chat interface with shadcn/ui components
- **Real-time Streaming**: Uses AI SDK's useChat hook
- **Responsive Design**: Works on desktop and mobile
- **Loading States**: Elegant loading indicators and error handling
- **Quick Suggestions**: Pre-made queries for common travel questions

### Chat Interface Components
- **Message Component**: Displays user and assistant messages with avatars
- **Chat Input**: Input field with send button and keyboard shortcuts
- **Chat Interface**: Main chat container with scroll area and suggestions

## Project Structure

```
travel/
├── src/
│   ├── __init__.py              # Python package init
│   ├── vector_store.py          # ChromaDB vector store implementation
│   ├── rag_chatbot.py          # RAG chatbot with Anthropic integration
│   ├── api_server.py           # FastAPI backend server
│   ├── app/
│   │   ├── layout.tsx          # Next.js app layout
│   │   ├── page.tsx            # Main chat page
│   │   └── api/
│   │       └── chat/
│   │           └── route.ts    # API route connecting to Python backend
│   └── components/
│       ├── ui/                 # shadcn/ui components
│       └── chat/
│           ├── chat-interface.tsx  # Main chat interface
│           ├── message.tsx         # Individual message component
│           └── chat-input.tsx      # Chat input component
├── data/
│   └── travel_data.json        # Sample Vienna & Budapest travel data
├── .env                        # Backend environment variables
├── .env.local                  # Frontend environment variables
├── requirements.txt            # Python dependencies
├── package.json               # Node.js dependencies
└── run_backend.py             # Backend startup script
```

## Usage Examples

Once both servers are running, you can:

1. **Ask about attractions**: "What are the best attractions in Vienna?"
2. **Find restaurants**: "Recommend traditional restaurants in Budapest"
3. **Get travel tips**: "What's the best time to visit Schönbrunn Palace?"
4. **Plan itineraries**: "Help me plan a 3-day trip to both cities"

## Development

### Adding New Travel Data

Edit `data/travel_data.json` to add new attractions, restaurants, or travel information. The vector store will automatically reindex the data when the backend restarts.

### Customizing the Chat Interface

The chat components are in `src/components/chat/` and use shadcn/ui for consistent styling. You can customize:

- Colors and themes in `src/app/globals.css`
- Component styling in individual component files
- Chat behavior in `chat-interface.tsx`

### Backend API

The Python backend exposes these endpoints:

- `POST /chat` - Main chat endpoint
- `GET /health` - Health check
- `GET /stats` - Vector store statistics
- `GET /docs` - API documentation

## Troubleshooting

**Backend won't start:**
- Ensure ANTHROPIC_API_KEY is set in `.env`
- Check that all Python dependencies are installed
- Verify ChromaDB can create the `./travel_db` directory

**Frontend won't connect:**
- Ensure backend is running on port 8000
- Check browser console for CORS errors
- Verify `.env.local` has correct PYTHON_BACKEND_URL

**Chat responses are slow:**
- First query may be slow due to model loading
- Check your internet connection for Anthropic API calls
- Monitor backend logs for performance issues