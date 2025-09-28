#!/usr/bin/env python3
"""
Initialize the vector store with travel data.
"""

import os
from src.vector_store import TravelVectorStore

def main():
    print("🚀 Initializing Vienna & Budapest Travel Vector Store...")

    # Create vector store (this will create the collection)
    print("📦 Creating ChromaDB collection...")
    vector_store = TravelVectorStore()

    # Load travel data
    data_file = os.path.join("data", "travel_data.json")
    print(f"📄 Loading travel data from {data_file}...")

    if os.path.exists(data_file):
        vector_store.load_from_json(data_file)
        count = vector_store.get_document_count()
        print(f"✅ Successfully loaded {count} travel documents!")
        print("🎉 Vector store is ready for RAG queries!")
    else:
        print(f"❌ Error: Travel data file not found at {data_file}")
        return False

    return True

if __name__ == "__main__":
    success = main()
    if success:
        print("\n🌟 Vector store initialization complete!")
        print("You can now use the RAG chatbot with Vienna & Budapest travel data.")
    else:
        print("\n💥 Vector store initialization failed!")