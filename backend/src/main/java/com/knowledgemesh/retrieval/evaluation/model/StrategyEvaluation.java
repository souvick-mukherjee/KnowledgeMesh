package com.knowledgemesh.retrieval.evaluation.model;

public record StrategyEvaluation (
    String strategy,
    double averageRecallAtK,
    double meanReciprocalRankAtK,
    double averageLatencyMs
) {
}
