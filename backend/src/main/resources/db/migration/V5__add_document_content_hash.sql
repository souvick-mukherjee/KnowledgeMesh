ALTER TABLE document
ADD COLUMN content_hash VARCHAR(64);

CREATE UNIQUE INDEX ux_document_content_hash
ON document(content_hash);