package com.knowledgemesh.retrieval.evaluation.service;

import com.knowledgemesh.retrieval.evaluation.model.RetrievalMetrics;
import com.knowledgemesh.retrieval.model.SearchResult;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
public class RetrievalMetricsCalculator {

    public RetrievalMetrics calculate(
            List<SearchResult> results,
            Set<String> relevantChunkKeys,
            int k,
            long latencyMs) {

        if (relevantChunkKeys.isEmpty()) {
            throw new IllegalArgumentException(
                    "Relevant chunks cannot be empty"
            );
        }

        List<SearchResult> topResults =
                results.stream().limit(k).toList();

        Set<String> retrievedKeys = new HashSet<>();

        int firstRelevantRank = 0;

        for (int i = 0; i < topResults.size(); i++) {

            SearchResult result = topResults.get(i);

            String key = chunkKey(result);

            retrievedKeys.add(key);

            if (firstRelevantRank == 0
                    && relevantChunkKeys.contains(key)) {
                firstRelevantRank = i + 1;
            }
        }

        long relevantRetrieved = retrievedKeys.stream()
                .filter(relevantChunkKeys::contains)
                .count();

        double recall =
                (double) relevantRetrieved / relevantChunkKeys.size();

        double reciprocalRank =
                firstRelevantRank == 0
                        ? 0.0
                        : 1.0 / firstRelevantRank;

        return new RetrievalMetrics(
                recall,
                reciprocalRank,
                latencyMs
        );
    }

    private String chunkKey(SearchResult result) {

        return result.documentName()
                + "|" + result.pageNumber()
                + "|" + result.chunkIndex();
    }
}