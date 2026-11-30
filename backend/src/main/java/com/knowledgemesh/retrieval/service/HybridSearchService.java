package com.knowledgemesh.retrieval.service;

import com.knowledgemesh.retrieval.model.SearchResult;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class HybridSearchService {

    private static final int RRF_K = 60; // Reciprocal Rank Fusion constant

    private final SemanticSearchService semanticSearchService;
    private final KeywordSearchService keywordSearchService;

    public List<SearchResult> search(String query, int limit) {

        int candidateLimit = limit * 2;

        List<SearchResult> semanticResults =
                semanticSearchService.search(query, candidateLimit);

        List<SearchResult> keywordResults =
                keywordSearchService.search(query, candidateLimit);

        Map<Long, Double> scores = new HashMap<>();
        Map<Long, SearchResult> results = new HashMap<>();

        addResults(
                semanticResults,
                scores,
                results
        );

        addResults(
                keywordResults,
                scores,
                results
        );

        return results.keySet()
                .stream()
                .sorted((a, b) ->
                        Double.compare(
                                scores.get(b),
                                scores.get(a)
                        )
                )
                .limit(limit)
                .map(results::get)
                .toList();
    }

    private void addResults(
            List<SearchResult> searchResults,
            Map<Long, Double> scores,
            Map<Long, SearchResult> results) {

        for (int i = 0; i < searchResults.size(); i++) {

            SearchResult result = searchResults.get(i);

            int rank = i + 1;

            double rrfScore =
                    1.0 / (RRF_K + rank);

            scores.merge(
                    result.chunkId(),
                    rrfScore,
                    Double::sum
            );

            results.putIfAbsent(
                    result.chunkId(),
                    result
            );
        }
    }
}