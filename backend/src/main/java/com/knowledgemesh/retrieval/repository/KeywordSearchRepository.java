package com.knowledgemesh.retrieval.repository;

import com.knowledgemesh.retrieval.model.SearchResult;

import java.util.List;

public interface KeywordSearchRepository {
    List<SearchResult> search(String query, int limit);
}
