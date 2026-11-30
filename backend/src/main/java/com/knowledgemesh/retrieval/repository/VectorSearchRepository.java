package com.knowledgemesh.retrieval.repository;

import com.knowledgemesh.retrieval.model.SearchResult;

import java.util.List;

public interface VectorSearchRepository {
    List<SearchResult> findSimilar(
            float[] embedding,
            int limit
    );
}
