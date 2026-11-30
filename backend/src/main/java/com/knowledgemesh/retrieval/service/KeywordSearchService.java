package com.knowledgemesh.retrieval.service;

import com.knowledgemesh.retrieval.model.SearchResult;
import com.knowledgemesh.retrieval.repository.KeywordSearchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class KeywordSearchService {

    private final KeywordSearchRepository keywordSearchRepository;

    public List<SearchResult> search(String query, int limit) {
        return keywordSearchRepository.search(query, limit);
    }
}
