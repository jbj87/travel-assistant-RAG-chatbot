import os
import json
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import uuid


class TravelVectorStore:
    """Vector store for travel data using ChromaDB and sentence-transformers."""

    def __init__(self, persist_directory: str = "./travel_db", model_name: str = "all-MiniLM-L6-v2"):
        """
        Initialize the TravelVectorStore.

        Args:
            persist_directory: Directory to store the ChromaDB data
            model_name: Name of the sentence transformer model to use for embeddings
        """
        self.persist_directory = persist_directory
        self.model_name = model_name

        # Initialize sentence transformer model
        self.embedding_model = SentenceTransformer(model_name)

        # Initialize ChromaDB client with persistent storage
        self.client = chromadb.PersistentClient(
            path=persist_directory,
            settings=Settings(
                anonymized_telemetry=False,
                allow_reset=True
            )
        )

        # Create or get collection
        self.collection_name = "travel_data"
        try:
            self.collection = self.client.get_collection(name=self.collection_name)
            print(f"Loaded existing collection '{self.collection_name}'")
        except Exception:  # Catch any exception when collection doesn't exist
            # Collection doesn't exist, create it
            self.collection = self.client.create_collection(
                name=self.collection_name,
                metadata={"description": "Travel data for Vienna and Budapest"}
            )
            print(f"Created new collection '{self.collection_name}'")

    def _create_document_text(self, document: Dict[str, Any]) -> str:
        """
        Create a searchable text representation of a travel document.

        Args:
            document: Travel document dictionary

        Returns:
            Combined text for embedding and search
        """
        text_parts = [
            f"City: {document.get('city', '')}",
            f"Category: {document.get('category', '')}",
            f"Title: {document.get('title', '')}",
            f"Description: {document.get('description', '')}",
            f"Location: {document.get('location', '')}",
            f"Price Range: {document.get('price_range', '')}",
            f"Tips: {document.get('tips', '')}"
        ]
        return " | ".join(text_parts)

    def add_documents(self, documents: List[Dict[str, Any]]) -> None:
        """
        Add travel documents to the vector store.

        Args:
            documents: List of travel document dictionaries
        """
        if not documents:
            print("No documents to add")
            return

        # Prepare data for ChromaDB
        texts = []
        metadatas = []
        ids = []

        for doc in documents:
            # Create searchable text
            text = self._create_document_text(doc)
            texts.append(text)

            # Store original document as metadata
            metadatas.append(doc)

            # Generate unique ID
            doc_id = str(uuid.uuid4())
            ids.append(doc_id)

        # Generate embeddings
        print(f"Generating embeddings for {len(documents)} documents...")
        embeddings = self.embedding_model.encode(texts, convert_to_tensor=False).tolist()

        # Add to ChromaDB collection
        self.collection.add(
            embeddings=embeddings,
            documents=texts,
            metadatas=metadatas,
            ids=ids
        )

        print(f"Successfully added {len(documents)} documents to the vector store")

    def search(self, query: str, n_results: int = 5, filter_city: Optional[str] = None,
               filter_category: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Search for relevant travel documents.

        Args:
            query: Search query text
            n_results: Number of results to return
            filter_city: Optional city filter (e.g., "Vienna", "Budapest")
            filter_category: Optional category filter (e.g., "attraction", "restaurant")

        Returns:
            List of relevant travel documents with scores
        """
        # Generate embedding for query
        query_embedding = self.embedding_model.encode([query], convert_to_tensor=False).tolist()[0]

        # Prepare filters
        where_clause = {}
        if filter_city:
            where_clause["city"] = filter_city
        if filter_category:
            where_clause["category"] = filter_category

        # Search in ChromaDB
        search_kwargs = {
            "query_embeddings": [query_embedding],
            "n_results": min(n_results, self.get_document_count()),
            "include": ["metadatas", "documents", "distances"]
        }

        if where_clause:
            search_kwargs["where"] = where_clause

        results = self.collection.query(**search_kwargs)

        # Format results
        formatted_results = []
        if results["metadatas"] and results["metadatas"][0]:
            for i, metadata in enumerate(results["metadatas"][0]):
                result = {
                    "document": metadata,
                    "score": 1 - results["distances"][0][i],  # Convert distance to similarity score
                    "text": results["documents"][0][i] if results["documents"] else ""
                }
                formatted_results.append(result)

        return formatted_results

    def get_document_count(self) -> int:
        """Get the total number of documents in the vector store."""
        return self.collection.count()

    def load_from_json(self, json_file_path: str) -> None:
        """
        Load travel data from a JSON file and add to vector store.

        Args:
            json_file_path: Path to the JSON file containing travel data
        """
        try:
            with open(json_file_path, 'r', encoding='utf-8') as file:
                documents = json.load(file)

            if isinstance(documents, list):
                self.add_documents(documents)
                print(f"Loaded {len(documents)} documents from {json_file_path}")
            else:
                print("Error: JSON file should contain a list of documents")

        except FileNotFoundError:
            print(f"Error: File {json_file_path} not found")
        except json.JSONDecodeError as e:
            print(f"Error parsing JSON file: {e}")
        except Exception as e:
            print(f"Error loading documents: {e}")

    def reset_database(self) -> None:
        """Reset the vector database (delete all data)."""
        self.client.delete_collection(name=self.collection_name)
        self.collection = self.client.create_collection(
            name=self.collection_name,
            metadata={"description": "Travel data for Vienna and Budapest"}
        )
        print("Vector database reset successfully")


def main():
    """Example usage of TravelVectorStore."""
    # Initialize vector store
    vector_store = TravelVectorStore()

    # Load data from JSON file
    data_file = os.path.join(os.path.dirname(__file__), "..", "data", "travel_data.json")
    if os.path.exists(data_file):
        vector_store.load_from_json(data_file)
    else:
        print(f"Data file not found: {data_file}")
        return

    # Example searches
    print("\n" + "="*50)
    print("EXAMPLE SEARCHES")
    print("="*50)

    # Search for attractions
    print("\nSearching for 'palace attractions':")
    results = vector_store.search("palace attractions", n_results=3)
    for i, result in enumerate(results, 1):
        doc = result["document"]
        print(f"{i}. {doc['title']} in {doc['city']} (Score: {result['score']:.3f})")
        print(f"   {doc['description'][:100]}...")

    # Search for restaurants
    print("\nSearching for 'traditional restaurants':")
    results = vector_store.search("traditional restaurants", n_results=3)
    for i, result in enumerate(results, 1):
        doc = result["document"]
        print(f"{i}. {doc['title']} in {doc['city']} (Score: {result['score']:.3f})")
        print(f"   {doc['description'][:100]}...")

    # Search with city filter
    print("\nSearching for 'best places' in Vienna only:")
    results = vector_store.search("best places", n_results=3, filter_city="Vienna")
    for i, result in enumerate(results, 1):
        doc = result["document"]
        print(f"{i}. {doc['title']} - {doc['category']} (Score: {result['score']:.3f})")

    print(f"\nTotal documents in database: {vector_store.get_document_count()}")


if __name__ == "__main__":
    main()