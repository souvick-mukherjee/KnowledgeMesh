package com.knowledgemesh.retrieval.evaluation;

import com.knowledgemesh.retrieval.model.SearchResult;
import com.knowledgemesh.retrieval.service.HybridSearchService;
import com.knowledgemesh.retrieval.service.KeywordSearchService;
import com.knowledgemesh.retrieval.service.SemanticSearchService;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import com.knowledgemesh.retrieval.evaluation.model.*;
import com.knowledgemesh.retrieval.evaluation.service.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;

import java.io.InputStream;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@SpringBootTest
class RetrievalEvaluationTest {

    @Autowired
    private RetrievalEvaluationService evaluationService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SemanticSearchService semanticSearchService;

    @Autowired
    private KeywordSearchService keywordSearchService;

    @Autowired
    private HybridSearchService hybridSearchService;

    private void inspectRankings(
            String query,
            Set<String> relevantChunkKeys) {

        List<SearchResult> vectorResults =
                semanticSearchService.search(query, 5);

        List<SearchResult> keywordResults =
                keywordSearchService.search(query, 5);

        List<SearchResult> hybridResults =
                hybridSearchService.search(query, 5);

        printResults("VECTOR", vectorResults, relevantChunkKeys);
        printResults("KEYWORD", keywordResults, relevantChunkKeys);
        printResults("HYBRID", hybridResults, relevantChunkKeys);
    }

    private void printResults(
            String strategy,
            List<SearchResult> results,
            Set<String> relevantChunkKeys) {

        System.out.println("\n========== " + strategy + " ==========");

        for (int i = 0; i < results.size(); i++) {

            SearchResult result = results.get(i);

            String chunkKey = result.documentName()
                    + "|" + result.pageNumber()
                    + "|" + result.chunkIndex();

            boolean relevant = relevantChunkKeys.contains(chunkKey);

            System.out.printf(
                    "Rank: %d | Chunk: %s | Score: %.6f | Relevant: %s%n",
                    i + 1,
                    chunkKey,
                    result.score(),
                    relevant
            );
        }
    }

    private void diagnoseKeywordFailures(
            EvaluationCase testCase,
            List<SearchResult> retrieved,
            int k
    ) {
        Set<String> expected = testCase.relevantChunkKeys();

        List<SearchResult> topK = retrieved.stream()
                .limit(k)
                .toList();

        Set<String> retrievedKeys = topK.stream()
                .map(this::getChunkKey)
                .collect(Collectors.toSet());

        Set<String> relevantFound = new HashSet<>(expected);
        relevantFound.retainAll(retrievedKeys);

        double recall = expected.isEmpty()
                ? 0.0
                : (double) relevantFound.size() / expected.size();

        // Only print cases where keyword retrieval missed something.
        if (recall >= 1.0) {
            return;
        }

        System.out.println("\n========== KEYWORD FAILURE ==========");
        System.out.println("Query ID: " + testCase.id());
        System.out.println("Query: " + testCase.query());

        System.out.println("\nExpected relevant chunks:");
        expected.forEach(key -> System.out.println("  - " + key));

        System.out.println("\nRetrieved chunks:");
        for (int i = 0; i < topK.size(); i++) {
            SearchResult result = topK.get(i);

            System.out.printf(
                    "  Rank %d | %s | Score: %.4f%n",
                    i + 1,
                    getChunkKey(result),
                    result.score()
            );

            System.out.println("  Content: " + abbreviate(result.content(), 250));
        }

        System.out.println("\nRelevant chunks found: "
                + relevantFound.size() + "/" + expected.size());
        System.out.printf("Recall@%d: %.4f%n", k, recall);
        System.out.println("=====================================\n");
    }

    private String getChunkKey(SearchResult result) {
        return String.format(
                "%s|%d|%d",
                result.documentName(),
                result.pageNumber(),
                result.chunkIndex()
        );
    }

    private String abbreviate(String content, int maxLength) {
        if (content == null || content.length() <= maxLength) {
            return content;
        }

        return content.substring(0, maxLength) + "...";
    }

    @Test
    void inspectRetrievalRankings() throws Exception {

        ClassPathResource resource =
                new ClassPathResource(
                        "evaluation/retrieval-dataset.json"
                );

        List<EvaluationCase> cases;

        try (InputStream input = resource.getInputStream()) {
            cases = objectMapper.readValue(
                    input,
                    new TypeReference<List<EvaluationCase>>() {}
            );
        }

        EvaluationCase testCase = cases.stream()
                .filter(c -> c.id().equals("Q015"))
                .findFirst()
                .orElseThrow();

        inspectRankings(
                testCase.query(),
                testCase.relevantChunkKeys()
        );
    }

    @Test
    void evaluateRetrievalStrategies() throws Exception {

        ClassPathResource resource =
                new ClassPathResource(
                        "evaluation/retrieval-dataset.json"
                );

        List<EvaluationCase> cases;

        try (InputStream input =
                     resource.getInputStream()) {

            cases = objectMapper.readValue(
                    input,
                    new TypeReference<List<EvaluationCase>>() {}
            );
        }

        // Diagnose keyword retrieval failures before calculating metrics.
        int k = 5;

        for (EvaluationCase testCase : cases) {

            List<SearchResult> keywordResults =
                    keywordSearchService.search(testCase.query(), k);

            diagnoseKeywordFailures(testCase, keywordResults, k);
        }

        List<StrategyEvaluation> results =
                evaluationService.evaluate(cases);

        System.out.println("\n========== RETRIEVAL EVALUATION ==========");

        System.out.printf(
                "%-12s %-15s %-15s %-15s%n",
                "Strategy",
                "Recall@5",
                "MRR@5",
                "Latency(ms)"
        );

        for (StrategyEvaluation result : results) {

            System.out.printf(
                    "%-12s %-15.4f %-15.4f %-15.2f%n",
                    result.strategy(),
                    result.averageRecallAtK(),
                    result.meanReciprocalRankAtK(),
                    result.averageLatencyMs()
            );
        }

        System.out.println("===========================================\n");
    }
}