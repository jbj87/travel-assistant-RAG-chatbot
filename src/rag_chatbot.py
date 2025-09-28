import os
from typing import List, Dict, Any, Optional
from dotenv import load_dotenv
import anthropic
from .vector_store import TravelVectorStore


class ViennaBudapestRAGBot:
    """RAG chatbot for Vienna and Budapest travel assistance using Anthropic Claude."""

    def __init__(self, vector_store_path: str = "./travel_db", data_file_path: Optional[str] = None):
        """
        Initialize the RAG chatbot.

        Args:
            vector_store_path: Path to the ChromaDB vector store
            data_file_path: Optional path to travel data JSON file to load
        """
        # Load environment variables
        load_dotenv()

        # Initialize Anthropic client
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise ValueError(
                "ANTHROPIC_API_KEY not found in environment variables. "
                "Please set it in your .env file or environment."
            )

        self.client = anthropic.Anthropic(api_key=api_key)
        self.model = "claude-3-haiku-20240307"

        # Initialize vector store
        self.vector_store = TravelVectorStore(persist_directory=vector_store_path)

        # Load data if provided and vector store is empty
        if data_file_path and os.path.exists(data_file_path):
            if self.vector_store.get_document_count() == 0:
                print("Loading travel data into vector store...")
                self.vector_store.load_from_json(data_file_path)
            else:
                print(f"Vector store already contains {self.vector_store.get_document_count()} documents")

        # System prompt for Vienna and Budapest travel assistance
        self.system_prompt = """You are a knowledgeable and friendly travel assistant specializing in Vienna and Budapest.
Your role is to help travelers plan their trips to these two beautiful Central European cities.

Key guidelines:
- Provide accurate, helpful, and practical travel advice
- Use the provided context from your knowledge base to give specific recommendations
- Include practical details like prices, locations, opening hours, and tips when available
- If you don't have specific information about something, be honest about it
- Always prioritize traveler safety and current best practices
- Suggest alternatives when appropriate
- Be enthusiastic but realistic about recommendations
- Consider different travel styles (budget, luxury, cultural, culinary, etc.)

When responding:
1. Use the retrieved context as your primary source of information
2. Supplement with your general knowledge about Vienna and Budapest when helpful
3. Provide specific, actionable advice
4. Include practical tips and local insights
5. Mention price ranges, best times to visit, and booking advice when relevant

Remember: You're here to make travelers' experiences in Vienna and Budapest memorable and smooth!"""

    def _format_context(self, search_results: List[Dict[str, Any]]) -> str:
        """
        Format retrieved documents into readable context for the LLM.

        Args:
            search_results: List of search results from vector store

        Returns:
            Formatted context string
        """
        if not search_results:
            return "No specific information found in the travel database."

        context_parts = ["=== RELEVANT TRAVEL INFORMATION ===\n"]

        for i, result in enumerate(search_results, 1):
            doc = result["document"]
            score = result["score"]

            context_parts.append(f"[{i}] {doc['title']} - {doc['city']} ({doc['category']})")
            context_parts.append(f"    Location: {doc['location']}")
            context_parts.append(f"    Price Range: {doc['price_range']}")
            context_parts.append(f"    Rating: {doc['rating']}/5")
            context_parts.append(f"    Description: {doc['description']}")
            context_parts.append(f"    Best Time: {doc['best_time']}")
            context_parts.append(f"    Tips: {doc['tips']}")
            context_parts.append(f"    Relevance Score: {score:.3f}")
            context_parts.append("")  # Empty line for readability

        context_parts.append("=== END OF TRAVEL INFORMATION ===")
        return "\n".join(context_parts)

    def query(self, user_question: str, max_context_items: int = 5,
              filter_city: Optional[str] = None, filter_category: Optional[str] = None) -> str:
        """
        Process a user query using RAG (Retrieval-Augmented Generation).

        Args:
            user_question: The user's travel question
            max_context_items: Maximum number of relevant documents to retrieve
            filter_city: Optional filter for specific city ("Vienna" or "Budapest")
            filter_category: Optional filter for category ("attraction" or "restaurant")

        Returns:
            Generated response from Claude
        """
        try:
            # Retrieve relevant context from vector store
            search_results = self.vector_store.search(
                query=user_question,
                n_results=max_context_items,
                filter_city=filter_city,
                filter_category=filter_category
            )

            # Format context for the LLM
            context = self._format_context(search_results)

            # Create the user message with context and question
            user_message = f"""Based on the following travel information about Vienna and Budapest, please answer the user's question:

{context}

User Question: {user_question}

Please provide a helpful, detailed response using the information above. Include specific recommendations, practical details, and any relevant tips from the context."""

            # Generate response using Claude
            response = self.client.messages.create(
                model=self.model,
                max_tokens=1500,
                temperature=0.3,
                system=self.system_prompt,
                messages=[
                    {
                        "role": "user",
                        "content": user_message
                    }
                ]
            )

            return response.content[0].text

        except anthropic.APIError as e:
            return f"Error calling Anthropic API: {e}"
        except Exception as e:
            return f"An error occurred: {e}"

    def chat_session(self):
        """
        Start an interactive chat session with the RAG bot.
        """
        print("=== Vienna & Budapest Travel Assistant ===")
        print("Ask me anything about traveling to Vienna or Budapest!")
        print("Type 'quit', 'exit', or 'bye' to end the conversation.\n")

        while True:
            try:
                user_input = input("\nYou: ").strip()

                if user_input.lower() in ['quit', 'exit', 'bye', 'q']:
                    print("Bot: Safe travels! Have a wonderful trip to Vienna and Budapest! 🏰")
                    break

                if not user_input:
                    print("Bot: Please ask me a question about Vienna or Budapest!")
                    continue

                # Show that the bot is thinking
                print("Bot: Let me search for relevant information...")

                # Generate response
                response = self.query(user_input)
                print(f"Bot: {response}")

            except KeyboardInterrupt:
                print("\n\nBot: Goodbye! Have a great trip!")
                break
            except Exception as e:
                print(f"Bot: Sorry, I encountered an error: {e}")

    def get_stats(self) -> Dict[str, Any]:
        """Get statistics about the vector store and bot."""
        return {
            "total_documents": self.vector_store.get_document_count(),
            "model": self.model,
            "vector_store_path": self.vector_store.persist_directory
        }


def main():
    """Example usage of the RAG chatbot."""
    try:
        # Initialize the chatbot
        data_file = os.path.join(os.path.dirname(__file__), "..", "data", "travel_data.json")
        bot = ViennaBudapestRAGBot(data_file_path=data_file)

        # Show bot statistics
        stats = bot.get_stats()
        print(f"RAG Bot initialized with {stats['total_documents']} documents")
        print(f"Using model: {stats['model']}")

        # Example queries
        print("\n" + "="*60)
        print("EXAMPLE QUERIES")
        print("="*60)

        example_questions = [
            "What are the best attractions to visit in Vienna?",
            "Can you recommend traditional restaurants in Budapest?",
            "Where can I see beautiful architecture in both cities?",
            "What are some budget-friendly dining options?"
        ]

        for question in example_questions:
            print(f"\nQ: {question}")
            print("A:", bot.query(question, max_context_items=3))
            print("-" * 40)

        # Start interactive session
        print(f"\n{'='*60}")
        print("INTERACTIVE CHAT")
        print("="*60)
        bot.chat_session()

    except ValueError as e:
        print(f"Configuration error: {e}")
        print("Please make sure your .env file contains ANTHROPIC_API_KEY")
    except Exception as e:
        print(f"Error initializing chatbot: {e}")


if __name__ == "__main__":
    main()