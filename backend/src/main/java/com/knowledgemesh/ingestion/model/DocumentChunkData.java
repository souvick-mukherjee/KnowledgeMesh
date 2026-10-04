package com.knowledgemesh.ingestion.model;

public record DocumentChunkData(
        String content,
        int pageNumber
) {
}
