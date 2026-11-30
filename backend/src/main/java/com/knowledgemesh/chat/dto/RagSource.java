package com.knowledgemesh.chat.dto;

public record RagSource(
        Integer sourceNumber,
        Long documentId,
        String documentName,
        Integer pageNumber,
        Integer chunkIndex,
        Double score
) {
}