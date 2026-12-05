# KnowledgeMesh

> A document-based knowledge assistant built with Java, Spring Boot,
> React, PostgreSQL, pgvector and Ollama.

KnowledgeMesh is an end-to-end Retrieval-Augmented Generation (RAG)
application that lets users upload PDF documents and ask
natural-language questions about their contents. It extracts and chunks
document text, generates embeddings, retrieves relevant passages through
hybrid search, and uses a locally hosted language model to generate
answers grounded in the retrieved content.

The application includes a React and TypeScript interface for document
uploads, document browsing, conversational question answering, and
source references.

## Features

### Document ingestion

-   PDF upload with file validation and a 25 MB upload limit
-   Text extraction using Apache PDFBox
-   Overlapping text chunking
-   Embedding generation using Ollama and `nomic-embed-text`
-   Document, chunk, and vector persistence in PostgreSQL with pgvector
-   Database schema management with Flyway
-   Duplicate-content detection during upload

### Retrieval and answer generation

-   Vector similarity search using pgvector
-   Keyword retrieval using PostgreSQL full-text search
-   Hybrid retrieval combining vector and keyword results
-   Context construction from retrieved document chunks
-   Answer generation using a locally hosted Qwen model through Ollama
-   Source metadata returned with answers, including document, page, and
    chunk references

### Frontend

-   Responsive React and TypeScript document workspace
-   Document library populated from the backend
-   PDF upload dialog with drag-and-drop, validation, and upload
    progress
-   Conversational interface with Markdown-formatted answers
-   Source references displayed beneath generated answers
-   Loading and error states for backend operations

## How it works

### 1. Document ingestion

A user uploads a PDF through the frontend or the upload API:

``` http
POST /api/documents/upload
Content-Type: multipart/form-data
```

The backend validates the file, extracts text with PDFBox, divides the
text into overlapping chunks, generates an embedding for each chunk, and
stores the document data and embeddings in PostgreSQL.

### 2. Retrieval

When a user asks a question, KnowledgeMesh retrieves relevant chunks
using:

-   **Vector search:** embeds the question and compares it with stored
    chunk embeddings using cosine similarity.
-   **Keyword search:** uses PostgreSQL full-text search to identify
    chunks matching query terms.
-   **Hybrid search:** combines the retrieval approaches to improve the
    set of relevant results.

### 3. Answer generation

The retrieved chunks are assembled into context and passed to the
locally hosted language model through Ollama. The model generates an
answer grounded in the supplied context.

The API response includes source metadata so users can identify the
documents and pages that informed the answer.

## Architecture

``` text
                         KNOWLEDGEMESH

       React + TypeScript Frontend
       ----------------------------
       Document Library | PDF Upload | Chat
                    |
                    v
             Spring Boot REST API
                    |
          +---------+----------+
          |                    |
          v                    v
    Document Ingestion    Question Answering
          |                    |
          v                    v
      PDFBox              Query Embedding
          |                    |
          v                    v
    Text Chunking       Hybrid Retrieval
          |              /           \
          v        Vector Search   Keyword Search
    Ollama Embeddings      \           /
          |                 \         /
          v                   Context
    PostgreSQL +                 |
      pgvector                   v
                              Ollama LLM
                                  |
                                  v
                         Answer + Sources
```

## Technology stack

  Area                   Technology
  ---------------------- -------------------------------
  Language               Java 21, TypeScript
  Backend                Spring Boot
  Frontend               React, Vite, Tailwind CSS
  API communication      Axios, REST APIs
  Database               PostgreSQL
  Vector search          pgvector
  Keyword search         PostgreSQL Full-Text Search
  Database migrations    Flyway
  PDF processing         Apache PDFBox
  Embeddings             Ollama --- `nomic-embed-text`
  Language model         Ollama --- Qwen
  AI integration         LangChain4j
  Local infrastructure   Docker, Docker Compose

## API endpoints

  ----------------------------------------------------------------------------------------
  Purpose                 Method                  Endpoint
  ----------------------- ----------------------- ----------------------------------------
  Upload a PDF            `POST`                  `/api/documents/upload`

  List uploaded documents `GET`                   `/api/documents`

  Search document chunks  `GET`                   `/api/search?query=<question>&limit=5`

  Ask a question          `GET`                   `/api/chat?question=<question>`
  ----------------------------------------------------------------------------------------

The upload endpoint accepts the multipart field `file` and returns the
document ID and chunk count. The document listing endpoint returns
document metadata, including filename, size, content type, status, and
upload time. Chat returns an answer and source metadata.

Example upload:

``` bash
curl -X POST http://localhost:8080/api/documents/upload \
  -F "file=@resume.pdf"
```

Example question:

``` text
GET http://localhost:8080/api/chat?question=What technologies are mentioned in the document?
```

## Local development

### Prerequisites

-   Java 21
-   Maven (or the included Maven wrapper)
-   Node.js and npm
-   Docker and Docker Compose
-   Ollama

### 1. Start PostgreSQL

From the project root:

``` bash
docker compose up -d
```

The database connection settings are defined in the backend application
configuration. Ensure they match the PostgreSQL service exposed by
Docker Compose.

### 2. Download the Ollama models

``` bash
ollama pull nomic-embed-text
ollama pull qwen3:8b
```

Ollama should be running locally at its default address:

``` text
http://localhost:11434
```

Check that the models are available:

``` bash
ollama list
```

The Qwen model can be changed to a smaller compatible model in the
application configuration if local hardware resources are limited.

### 3. Run the backend

From the project root:

**Windows**

``` bat
cd backend
mvnw.cmd spring-boot:run
```

**Linux / macOS**

``` bash
cd backend
./mvnw spring-boot:run
```

The backend is available at:

``` text
http://localhost:8080
```

Flyway migrations are configured to run when the application starts.

### 4. Run the frontend

In a separate terminal:

``` bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:

``` env
VITE_API_BASE_URL=http://localhost:8080
```

Start the Vite development server:

``` bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Retrieval evaluation

The project includes an evaluation dataset and tests for comparing
vector, keyword, and hybrid retrieval.

Retrieval quality is assessed using:

-   **Recall@K:** whether relevant chunks appear among the top K
    retrieved results.
-   **MRR@K (Mean Reciprocal Rank):** how highly the first relevant
    result appears, averaged across queries.
-   **Latency:** the time taken by each retrieval strategy.

Evaluation results depend on the documents, queries, and configuration.
Rerun the evaluation when retrieval logic or its configuration changes.

## Project status and scope

The core application is implemented: PDF ingestion, embedding
generation, PostgreSQL persistence, vector and keyword retrieval, hybrid
retrieval, local LLM answer generation, and the React frontend are
integrated into an end-to-end workflow.

KnowledgeMesh is intentionally focused on document-based question
answering. Advanced features such as reranking, knowledge graphs,
external enterprise connectors, and agentic workflows are outside the
project's scope.

## Repository

[GitHub ---
KnowledgeMesh](https://github.com/souvick-mukherjee/KnowledgeMesh)

## License

This project is intended as a personal learning and portfolio project.
