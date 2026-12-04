package com.knowledgemesh.retrieval.evaluation.service;

import com.knowledgemesh.retrieval.evaluation.model.*;
import com.knowledgemesh.retrieval.model.SearchResult;
import com.knowledgemesh.retrieval.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RetrievalEvaluationService {

    private static final int K = 5;

    private final SemanticSearchService semanticSearchService;
    private final KeywordSearchService keywordSearchService;
    private final HybridSearchService hybridSearchService;
    private final RetrievalMetricsCalculator metricsCalculator;

    public List<StrategyEvaluation> evaluate(
            List<EvaluationCase> cases) {

        List<StrategyEvaluation> evaluations =
                new ArrayList<>();

        evaluations.add(evaluateStrategy(
                "VECTOR",
                cases,
                semanticSearchService::search
        ));

        evaluations.add(evaluateStrategy(
                "KEYWORD",
                cases,
                keywordSearchService::search
        ));

        evaluations.add(evaluateStrategy(
                "HYBRID",
                cases,
                hybridSearchService::search
        ));

        return evaluations;
    }

    private StrategyEvaluation evaluateStrategy(
            String strategy,
            List<EvaluationCase> cases,
            SearchFunction searchFunction) {

        double totalRecall = 0;
        double totalReciprocalRank = 0;
        long totalLatency = 0;

        for (EvaluationCase testCase : cases) {

            long start = System.nanoTime();

            List<SearchResult> results =
                    searchFunction.search(testCase.query(), K);

            long latency =
                    (System.nanoTime() - start) / 1_000_000;

            RetrievalMetrics metrics =
                    metricsCalculator.calculate(
                            results,
                            testCase.relevantChunkKeys(),
                            K,
                            latency
                    );

            totalRecall += metrics.recallAtK();
            totalReciprocalRank +=
                    metrics.reciprocalRankAtK();
            totalLatency += metrics.latencyMs();
        }

        int count = cases.size();

        return new StrategyEvaluation(
                strategy,
                totalRecall / count,
                totalReciprocalRank / count,
                (double) totalLatency / count
        );
    }

    @FunctionalInterface
    private interface SearchFunction {
        List<SearchResult> search(String query, int limit);
    }
}