ALTER TABLE document_chunk
ADD COLUMN content_search tsvector
GENERATED ALWAYS AS (
    to_tsvector('english', content)
) STORED;

CREATE INDEX idx_document_chunk_content_search
ON document_chunk
USING GIN (content_search);