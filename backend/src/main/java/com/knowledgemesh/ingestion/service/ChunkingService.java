package com.knowledgemesh.ingestion.service;

import com.knowledgemesh.ingestion.model.DocumentChunkData;
import com.knowledgemesh.ingestion.model.ExtractedPage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

import static com.knowledgemesh.common.constants.ChunkConstants.CHUNK_OVERLAP;
import static com.knowledgemesh.common.constants.ChunkConstants.CHUNK_SIZE;

@Service
public class ChunkingService {

//    private static final int CHUNK_SIZE = 1000;
//    private static final int OVERLAP = 200;

    public List<DocumentChunkData> chunk(List<ExtractedPage> pages) {
        List<DocumentChunkData> chunks = new ArrayList<>();
        for (ExtractedPage page : pages) {
            String text = page.content();
            int start = 0;
            while (start < text.length()) {
                int end = Math.min(
                        start + CHUNK_SIZE,
                        text.length()
                );
                if (end < text.length()) {
                    while (
                            end > start &&
                                    !Character.isWhitespace(text.charAt(end))
                    ) {
                        end--;
                    }
                }

                String chunk = text
                        .substring(start, end)
                        .trim();

                if (!chunk.isBlank()) {
                    chunks.add(
                            new DocumentChunkData(
                                    chunk,
                                    page.pageNumber()
                            )
                    );
                }

                start += CHUNK_SIZE - CHUNK_OVERLAP;
            }
        }
        return chunks;
    }
}