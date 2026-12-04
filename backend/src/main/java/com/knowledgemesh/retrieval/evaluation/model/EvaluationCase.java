package com.knowledgemesh.retrieval.evaluation.model;

import java.util.Set;

public record EvaluationCase(
    String id,
    String query,
    Set<String> relevantChunkKeys
) {
}
