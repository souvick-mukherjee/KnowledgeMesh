package com.knowledgemesh.document.repository;

import com.knowledgemesh.document.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DocumentRepository extends JpaRepository<Document, Long> {

    Optional<Document> findByContentHash(String contentHash);

    List<Document> findAllByOrderByUploadedAtDescIdDesc();
}
