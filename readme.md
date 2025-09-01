# Persian RAG System with LangGraph 🤖

An intelligent Persian-language Retrieval-Augmented Generation (RAG) system built with LangGraph, featuring conversational memory, query understanding, and smart document retrieval for company-specific knowledge bases.

## 🚀 Key Features

- **Conversational Memory**: Maintains conversation history using MemorySaver
- **Smart Query Processing**: Automatically detects standalone vs. follow-up questions
- **Intelligent Query Rephrasing**: Converts follow-up questions into standalone queries
- **Vector-Based Retrieval**: Uses ChromaDB for efficient document search
- **Persian Language Support**: Native Persian prompts and responses
- **Local LLM Integration**: Runs entirely offline using Ollama
- **State Management**: Advanced workflow orchestration with LangGraph
- **Web Application** : Use Flask as Backend and React as Front

## 📋 Requirements

### Core Dependencies
```bash
pip install langchain huggingface_hub langchain-community langchain_ollama chromadb langchain-huggingface jq
pip install langgraph langchain-chroma langchain-huggingface
```

### System Requirements
- Python 3.8+
- Ollama installed locally
- At least 8GB RAM (16GB recommended for larger models)
- GPU support (optional but recommended)

## 🏗️ Architecture Overview

### Core Components

```mermaid
graph TD
    A[User Query] --> B[Query Router & Rephraser]
    B --> C[Context Retrieval]
    C --> D[Response Generation]
    D --> E[Conversational Memory]
    E --> F[User Response]
```

### 1. Query Router & Rephraser
- **Classification**: Determines if queries are standalone or follow-ups
- **Context-Aware**: Uses conversation history for intelligent routing
- **Smart Rephrasing**: Converts follow-ups into comprehensive standalone questions

### 2. Document Retrieval System
- **Vector Store**: ChromaDB with Snowflake Arctic embeddings
- **Similarity Search**: Top-k document retrieval (k=7)
- **Metadata Handling**: Preserves question-answer pairs and IDs

### 3. Response Generation
- **Persian-Optimized Prompts**: Native Persian language processing
- **Context Integration**: Seamlessly incorporates retrieved documents
- **Company-Specific**: Customized for Abfa company domain

### 4. Memory Management
- **Conversation History**: Maintains multi-turn conversations
- **Thread-Based**: Separate conversation threads per user
- **State Persistence**: Preserves context across sessions

## 🛠️ Setup Instructions

### 1. Install Ollama
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### 2. Start Ollama Service
```bash
# Option 1: Direct start
ollama serve

# Option 2: Background service
nohup ollama serve > ollama.log 2>&1 &
```

### 3. Download LLM Model
```bash
# Recommended models (choose one):
ollama pull hf.co/unsloth/gemma-3-12b-it-GGUF:Q4_K_XL
ollama pull hf.co/unsloth/gemma-3-27b-it-GGUF:Q4_K_XL
ollama pull hf.co/unsloth/gemma-3n-E4B-it-GGUF:UD-Q4_K_XL
```

### 4. Prepare Your Data

#### Option A: Convert from CSV
If you have your Q&A data in a CSV file, use the provided conversion script:

1. **Prepare your CSV file** (`QA_sheet.csv`) with columns:
   - `question`: Your Persian questions
   - `answer`: Corresponding answers
   - Any additional metadata columns

2. **Run the conversion script**:
```bash
python csv_to_json.py
```

This script will:
- Clean Persian text by removing invisible characters and formatting marks
- Handle zero-width joiners and directional marks
- Add incremental IDs to each entry
- Generate a properly formatted `QA.json` file

#### Option B: Manual JSON Creation
Create a JSON file with your Q&A pairs:
```json
[
  {
    "id": 0,
    "question": "سوال اول",
    "answer": "جواب اول"
  },
  {
    "id": 1, 
    "question": "سوال دوم",
    "answer": "جواب دوم"
  }
]
```

## 📊 Configuration

### Model Selection
```python
# Choose your preferred model
local_model = "hf.co/unsloth/gemma-3-12b-it-GGUF:Q4_K_XL"
llm = ChatOllama(model=local_model)
```

### Embedding Model
```python
# Best performing embedding model for Persian
embedding_model = HuggingFaceEmbeddings(
    model_name="Snowflake/snowflake-arctic-embed-l-v2.0"
)
```

### Vector Store Configuration
```python
vector_store = Chroma.from_documents(
    documents=data,
    embedding=embedding_model,
    persist_directory="./chroma_db"
)
```

## 🎯 Usage Examples

### Basic Query
```python
# Initialize the system
config = {"configurable": {"thread_id": "user123"}}

# Ask a question
result = graph.invoke(
    {"messages": [HumanMessage(content="آیا شرکت آبفا چه خدماتی ارائه می‌دهد؟")]},
    config=config
)

print(result["messages"][-1].content)
```

### Multi-turn Conversation
```python
# First question
ask_question("هزینه سرویس اینترنت من چقدر است؟", thread_id="user123")

# Follow-up (automatically detected and rephrased)  
ask_question("چطور می‌تونم پرداختش کنم؟", thread_id="user123")
```

### Custom Thread Management
```python
def ask_question(question: str, thread_id: str = "abc123"):
    config = {"configurable": {"thread_id": thread_id}}
    result = graph.invoke(
        {"messages": [HumanMessage(content=question)]},
        config=config
    )
    return result["messages"][-1].content
```

## 🔧 Advanced Features

### Conversation History Management
- Maintains last 7 messages per thread
- Automatically truncates old conversations
- Preserves context for follow-up questions

### Intelligent Routing
The system uses two-stage classification:
1. **Standalone Detection**: Identifies self-contained questions
2. **Follow-up Processing**: Rephrases context-dependent questions

## 📝 Customization

### Persian Prompt Template
The system includes a comprehensive Persian prompt that handles:
- Company-specific responses
- Polite rejection of off-topic questions
- Emoji usage for friendly interactions
- Persian-only responses

### Response Guidelines
- **Greeting**: Friendly acknowledgment for relevant questions
- **Accuracy**: Only uses provided context, never fabricates
- **Language**: Strictly Persian responses
- **Tone**: Professional yet approachable

## 🎛️ Model Performance

| Model | Size | RAM Usage | Speed | Persian Quality |
|-------|------|-----------|-------|----------------|
| Gemma-3 12B | ~7GB | 8-12GB | Fast | Excellent |
| Gemma-3 27B | ~16GB | 16-20GB | Medium | Superior |
| Gemma-3n 4B | ~5GB | 6-8GB | Very Fast | Good |


## 🚦 Best Practices

### Data Preparation
1. **Clean JSON Structure**: Ensure consistent ID, question, answer format
2. **Quality Questions**: Include variations of common queries
3. **Comprehensive Answers**: Provide detailed, helpful responses

### Performance Optimization
1. **Model Selection**: Choose appropriate model size for your hardware
2. **Chunk Size**: Optimize retrieval parameters (k=7 recommended)
3. **Memory Management**: Use appropriate thread IDs for user sessions

### Persian Language Considerations
1. **Encoding**: Ensure UTF-8 encoding for all text files
2. **Normalization**: Handle zero-width characters and diacritics
3. **Directionality**: Account for RTL text processing


## 🌐 Web Application
This system also includes a Flask backend with ngrok (for Colab compatibility) and a React frontend (Vite-based) for an interactive chatbot UI.

⚙️ Backend (Flask + Ngrok)

Provides a REST API endpoint (/chat) for sending user questions

Wraps the LangGraph RAG pipeline

Uses ngrok to expose the API when running inside Google Colab

Run Backend:
```bash
pip install flask flask-cors pyngrok
python app.py
``` 
💻 Frontend (React + Vite)

A simple React + Vite web app allows chatting with the RAG system.
It connects to the Flask backend via Axios.

Run Frontend:
```bash 
npm install
npm run dev
```

## 🛡️ Troubleshooting

### Common Issues

**Ollama Service Issues**
```bash
# Check if Ollama is running
ps aux | grep ollama

# Restart Ollama
pkill ollama
ollama serve
```

**Memory Issues**
- Reduce model size or switch to smaller variant
- Increase system swap space
- Use CPU instead of GPU if memory limited

**Note**: This system is optimized for Persian language processing and company-specific knowledge bases. Ensure your data follows the expected JSON format for optimal performance.