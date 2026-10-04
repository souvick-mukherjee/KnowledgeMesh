package com.knowledgemesh.retrieval.model;

public record SearchResult(
        Long chunkId,
        Long documentId,
        String documentName,
        String content,
        Integer chunkIndex,
        Integer pageNumber,
        double similarity
) {
}