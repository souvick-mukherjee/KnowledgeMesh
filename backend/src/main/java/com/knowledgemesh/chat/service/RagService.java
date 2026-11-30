package com.knowledgemesh.chat.service;

import com.knowledgemesh.chat.dto.RagResponse;
import com.knowledgemesh.chat.dto.RagSource;
import com.knowledgemesh.llm.service.LlmService;
import com.knowledgemesh.retrieval.model.SearchResult;
import com.knowledgemesh.retrieval.service.ContextBuilder;
import com.knowledgemesh.retrieval.service.SemanticSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RagService {
    private final SemanticSearchService searchService;
    private final ContextBuilder contextBuilder;
    private final LlmService llmService;

    public RagResponse answer(String question) {
        // 1. Retrieve relevant chunks
        List<SearchResult> results =
                searchService.search(question, 5);

        // 2. Build context
        String context =
                contextBuilder.build(results);

        // 3. Construct prompt
        String prompt = buildPrompt(question, context);

        // 4. Ask the LLM
        String answer = llmService.generate(prompt);

        List<RagSource> sources = new ArrayList<>();

        for (int i = 0; i < results.size(); i++) {

            SearchResult result = results.get(i);

            sources.add(
                    new RagSource(
                            i + 1,
                            result.documentId(),
                            result.documentName(),
                            result.pageNumber(),
                            result.chunkIndex(),
                            result.score()
                    )
            );
        }
        return new RagResponse(answer, sources);
    }

    private String buildPrompt(String question, String context) {
        return """
                You are an enterprise knowledge assistant.
                
                      Answer the user's question using ONLY the information
                      provided in the retrieved context.
            
                      CITATION RULES:
                      1. Every factual claim must have a citation.
                      2. Cite the source using the exact format [Source N].
                      3. Only cite sources that actually support the claim.
                      4. You may cite multiple sources, for example [Source 1][Source 3].
                      5. Do not invent source numbers.
                      6. Do not cite information that is not present in the context.
                      7. If the answer cannot be found in the context, say:
                         "I do not have enough information to answer that."
                      8. Do not use your general knowledge to fill gaps.
            
                      Retrieved Context:
                      %s
            
                      User Question:
                      %s

                Answer:
                """.formatted(context, question);
    }
}
