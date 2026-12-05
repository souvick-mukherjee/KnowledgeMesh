package com.knowledgemesh.document.controller;

import com.knowledgemesh.document.dto.DocumentSummaryResponse;
import com.knowledgemesh.document.dto.UploadDocumentResponse;
import com.knowledgemesh.document.entity.Document;
import com.knowledgemesh.document.repository.DocumentRepository;
import com.knowledgemesh.ingestion.service.DocumentProcessor;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {
    private final DocumentProcessor documentProcessor;
    private final DocumentRepository documentRepository;

    @GetMapping
    public List<DocumentSummaryResponse> list() {
        return documentRepository.findAllByOrderByUploadedAtDescIdDesc()
                .stream()
                .map(DocumentController::toSummary)
                .toList();
    }

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public UploadDocumentResponse upload(
            @RequestParam("file")
            MultipartFile file
    ) {
        return documentProcessor.process(file);
    }

    private static DocumentSummaryResponse toSummary(Document document) {
        return new DocumentSummaryResponse(
                document.getId(),
                document.getFileName(),
                document.getFileSize(),
                document.getContentType(),
                document.getStatus(),
                document.getUploadedAt()
        );
    }
}
