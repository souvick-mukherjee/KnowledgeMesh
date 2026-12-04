package com.knowledgemesh.retrieval.evaluation.model;

public record RetrievalMetrics (
    double recallAtK,
    double reciprocalRankAtK,
    long latencyMs
) {
}
