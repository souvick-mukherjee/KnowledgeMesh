package com.knowledgemesh.ingestion.service;

import com.knowledgemesh.common.util.HashUtil;
import com.knowledgemesh.document.dto.UploadDocumentResponse;
import com.knowledgemesh.document.entity.Document;
import com.knowledgemesh.document.entity.DocumentChunk;
import com.knowledgemesh.document.entity.DocumentStatus;
import com.knowledgemesh.document.repository.DocumentChunkRepository;
import com.knowledgemesh.document.repository.DocumentRepository;
import com.knowledgemesh.embedding.service.EmbeddingService;
import com.knowledgemesh.ingestion.model.DocumentChunkData;
import com.knowledgemesh.ingestion.model.ExtractedPage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DocumentProcessor {
    private final PdfExtractor pdfExtractor;
    private final ChunkingService chunkingService;
    private final DocumentRepository documentRepository;
    private final DocumentChunkRepository chunkRepository;
    private final EmbeddingService embeddingService;


    public UploadDocumentResponse process(
            MultipartFile file
    ) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Uploaded file is empty"
            );
        }

        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new IllegalArgumentException(
                    "Only PDF files are supported"
            );
        }

        try {
            byte[] fileBytes = file.getBytes();
            String contentHash = HashUtil.sha256(fileBytes);
            Optional<Document> existingDocument =
                    documentRepository.findByContentHash(contentHash);

            if (existingDocument.isPresent()) {
                Document document = existingDocument.get();
                int chunkCount =
                        chunkRepository.findByDocumentId(document.getId()).size();
                return new UploadDocumentResponse(
                        document.getId(),
                        chunkCount
                );
            }

            List<ExtractedPage> pages = pdfExtractor.extractPages(file);
            List<DocumentChunkData> chunks = chunkingService.chunk(pages);
            Document document = createDocument(file, contentHash);
            saveChunks(document, chunks);
            document.setStatus(DocumentStatus.READY);

            return new UploadDocumentResponse(
                    document.getId(),
                    chunks.size()
            );

        } catch (IOException e) {
            throw new RuntimeException("Failed to process uploaded file", e);
        }
    }

    private Document createDocument(MultipartFile file, String contentHash) {
        return documentRepository.save(
                Document.builder()
                        .fileName(file.getOriginalFilename())
                        .fileSize(file.getSize())
                        .contentType(file.getContentType())
                        .status(DocumentStatus.PROCESSING)
                        .uploadedAt(LocalDateTime.now())
                        .contentHash(contentHash)
                        .build()
        );
    }

    private List<DocumentChunk> saveChunks(Document document, List<DocumentChunkData> chunks) {
        List<DocumentChunk> chunkEntities = new ArrayList<>();
        for (int i = 0; i < chunks.size(); i++) {

            DocumentChunkData chunk = chunks.get(i);
            log.debug("Generating embedding for chunk {}", i);
            float[] embedding =
                    embeddingService.generateEmbedding(chunk.content());
            chunkEntities.add(
                    DocumentChunk.builder()
                            .document(document)
                            .chunkIndex(i)
                            .pageNumber(chunk.pageNumber())
                            .content(chunk.content())
                            .embedding(embedding)
                            .build()
            );
        }
        return chunkRepository.saveAll(chunkEntities);
    }
}
