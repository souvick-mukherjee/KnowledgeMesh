package com.knowledgemesh.retrieval.repository.impl;

import com.knowledgemesh.retrieval.model.SearchResult;
import com.knowledgemesh.retrieval.repository.KeywordSearchRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class KeywordSearchRepositoryImpl implements KeywordSearchRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<SearchResult> search(String query, int limit) {
        String sql = """
            SELECT
                c.id,
                c.document_id,
                d.file_name,
                c.content,
                c.chunk_index,
                c.page_number,
                ts_rank_cd(
                    c.content_search,
                    websearch_to_tsquery('english', :query)
                ) AS score
            FROM document_chunk c
            JOIN document d
                ON d.id = c.document_id
            WHERE c.content_search @@
                  websearch_to_tsquery('english', :query)
            ORDER BY score DESC
            LIMIT :limit
            """;

        @SuppressWarnings("unchecked")
        List<Object[]> rows = entityManager
                .createNativeQuery(sql)
                .setParameter("query", query)
                .setParameter("limit", limit)
                .getResultList();

        return rows.stream()
                .map(row -> new SearchResult(
                        ((Number) row[0]).longValue(),
                        ((Number) row[1]).longValue(),
                        (String) row[2],
                        (String) row[3],
                        ((Number) row[4]).intValue(),
                        ((Number) row[5]).intValue(),
                        ((Number) row[6]).doubleValue()
                ))
                .toList();
    }
}
