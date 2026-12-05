package com.knowledgemesh.document.dto;

import com.knowledgemesh.document.entity.DocumentStatus;

import java.time.LocalDateTime;

public record DocumentSummaryResponse(
        Long id,
        String fileName,
        Long fileSize,
        String contentType,
        DocumentStatus status,
        LocalDateTime uploadedAt
) {
}
