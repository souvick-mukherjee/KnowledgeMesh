package com.knowledgemesh.retrieval.service;

import com.knowledgemesh.retrieval.model.SearchResult;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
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

        Map<Long, Integer> vectorRanks = new HashMap<>();
        Map<Long, Double> scores = new HashMap<>();
        Map<Long, SearchResult> results = new HashMap<>();

        for (int i = 0; i < semanticResults.size(); i++) {
            vectorRanks.put(semanticResults.get(i).chunkId(), i + 1);
        }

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
                .sorted(
                    Comparator
                    .<Long, Double>comparing(scores::get)
                    .reversed()
                    .thenComparingInt(id ->
                            vectorRanks.getOrDefault(id, Integer.MAX_VALUE)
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