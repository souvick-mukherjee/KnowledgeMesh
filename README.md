# KnowledgeMesh

> A document-based knowledge assistant built with Java, Spring Boot, PostgreSQL, pgvector and Ollama.

KnowledgeMesh is a Retrieval-Augmented Generation (RAG) application that lets users upload PDF documents and ask questions about their contents. It extracts and chunks document text, creates embeddings, retrieves relevant passages, and uses a locally hosted language model to generate answers grounded in those passages.

The goal of this project is to build a practical, end-to-end RAG application while keeping the architecture understandable and manageable.

## Features

- PDF upload and validation
- Text extraction with Apache PDFBox
- Overlapping text chunking
- Document and chunk persistence with PostgreSQL
- Database migrations with Flyway
- Embedding generation using Ollama and `nomic-embed-text`
- Vector storage and similarity search using pgvector
- Keyword retrieval using PostgreSQL full-text search
- Hybrid retrieval combining vector and keyword search
- Context construction and answer generation with Ollama
- Source metadata returned with answers

## How it works

### 1. Document ingestion

A PDF is uploaded through the backend:

```http
POST /api/documents/upload
Content-Type: multipart/form-data
```

The ingestion pipeline validates the file, extracts its text, splits the text into overlapping chunks, generates an embedding for each chunk, and stores the document data and embeddings in PostgreSQL.

### 2. Retrieval

When a user asks a question, KnowledgeMesh retrieves relevant document chunks using:

- **Vector search:** embeds the question and compares it with stored chunk embeddings using cosine similarity.
- **Keyword search:** uses PostgreSQL full-text search to find chunks containing matching terms.
- **Hybrid search:** combines the retrieval strategies to broaden the set of relevant results.

### 3. Answer generation

The retrieved chunks are assembled into context and passed to the local language model. The model is instructed to answer using the supplied context and to say when the available information is insufficient.

The response includes source metadata so users can see which document chunks informed the answer.

## Architecture

```text
                  DOCUMENT INGESTION

 PDF Upload
     |
     v
 PDF Text Extraction (PDFBox)
     |
     v
 Text Chunking
     |
     +--------------------------+
     |                          |
     v                          v
 PostgreSQL                 Ollama
 Documents & Chunks          Embeddings
                                |
                                v
                           pgvector


                    QUESTION ANSWERING

 User Question
     |
     +------------------------------+
     |                              |
     v                              v
 Vector Retrieval              Keyword Retrieval
     |                              |
     +--------------+---------------+
                    |
                    v
              Hybrid Results
                    |
                    v
              Context Builder
                    |
                    v
                Ollama LLM
                    |
                    v
           Answer + Source Metadata
```

## Technology stack

| Area | Technology |
|---|---|
| Language | Java 21 |
| Backend | Spring Boot |
| Persistence | Spring Data JPA / Hibernate |
| Database | PostgreSQL |
| Vector search | pgvector |
| Keyword search | PostgreSQL Full-Text Search |
| Database migrations | Flyway |
| PDF processing | Apache PDFBox |
| Embeddings | Ollama — `nomic-embed-text` |
| Language model | Ollama — Qwen |
| AI integration | LangChain4j |
| Local infrastructure | Docker / Docker Compose |

## API endpoints

| Purpose | Method | Endpoint |
|---|---|---|
| Upload a PDF | `POST` | `/api/documents/upload` |
| Search document chunks | `GET` | `/api/search?query=<question>&limit=5` |
| Ask a question | `GET` | `/api/chat?question=<question>` |

Example PDF upload:

```bash
curl -X POST http://localhost:8080/api/documents/upload \
  -F "file=@resume.pdf"
```

Example question:

```text
GET http://localhost:8080/api/chat?question=What technologies has Souvick used for backend development?
```

## Local development

### Prerequisites

- Java 21
- Maven (or the included Maven wrapper)
- Docker and Docker Compose
- Ollama

### 1. Start PostgreSQL

From the project root, run:

```bash
docker compose up -d
```

The database connection settings are defined in the project's application configuration. Make sure they match the PostgreSQL service exposed by Docker Compose.

### 2. Download the Ollama models

```bash
ollama pull nomic-embed-text
ollama pull qwen3:8b
```

Ollama should be running locally. Its default address is:

```text
http://localhost:11434
```

Check that the models are available:

```bash
ollama list
```

If `qwen3:8b` is too resource-intensive for your machine, configure a smaller compatible Qwen model and use the same model name in the application configuration.

### 3. Run the backend

From the project root:

**Windows**

```bat
cd backend
mvnw.cmd spring-boot:run
```

**Linux / macOS**

```bash
cd backend
./mvnw spring-boot:run
```

The backend is available at:

```text
http://localhost:8080
```

Flyway migrations are configured to run when the application starts.

## Retrieval evaluation

The project includes an evaluation dataset and tests for comparing vector, keyword and hybrid retrieval.

Retrieval quality is assessed using:

- **Recall@K:** whether relevant chunks appear among the top K retrieved results.
- **MRR@K (Mean Reciprocal Rank):** how highly the first relevant result appears, averaged across queries.
- **Latency:** the time taken by each retrieval strategy.

The evaluation is used to compare retrieval approaches and guide practical improvements. Results can vary with the documents, evaluation queries and configuration, so the tests should be rerun when retrieval logic changes.

## Project status

The core backend RAG workflow is implemented, including PDF ingestion, embeddings, vector and keyword retrieval, hybrid retrieval, and grounded answer generation.

The remaining milestone is the frontend: a straightforward interface for document management and asking questions, with answers and their source references displayed clearly.

The project is intentionally being kept focused. Advanced features such as reranking, knowledge graphs, external enterprise connectors and agentic workflows are outside the current scope.

## Repository

[GitHub — KnowledgeMesh](https://github.com/souvick-mukherjee/KnowledgeMesh)

## License

This project is currently intended as a personal learning and portfolio project.
