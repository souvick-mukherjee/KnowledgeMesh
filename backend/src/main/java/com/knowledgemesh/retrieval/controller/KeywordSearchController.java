package com.knowledgemesh.retrieval.controller;

import com.knowledgemesh.retrieval.model.SearchResult;
import com.knowledgemesh.retrieval.service.KeywordSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/search/keyword")
@RequiredArgsConstructor
public class KeywordSearchController {
    private final KeywordSearchService searchService;

    @GetMapping
    public List<SearchResult> search(
            @RequestParam String query,
            @RequestParam(defaultValue = "5") int limit) {

        return searchService.search(query, limit);
    }
}
