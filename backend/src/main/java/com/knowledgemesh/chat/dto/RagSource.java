package com.knowledgemesh.chat.dto;

public record RagSource(
        Long documentId,
        String documentName,
        Integer pageNumber,
        Integer chunkIndex,
        Double similarity
) {
}