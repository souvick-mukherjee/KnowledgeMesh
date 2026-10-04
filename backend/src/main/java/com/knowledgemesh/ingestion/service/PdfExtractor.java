package com.knowledgemesh.ingestion.service;

import com.knowledgemesh.ingestion.model.ExtractedPage;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Service
public class PdfExtractor {

    public List<ExtractedPage> extractPages(MultipartFile file) {
        try (
                InputStream inputStream = file.getInputStream();
                PDDocument document = Loader.loadPDF(
                        inputStream.readAllBytes()
                )
        ) {
            PDFTextStripper stripper = new PDFTextStripper();
            List<ExtractedPage> pages = new ArrayList<>();

            for (int pageNumber = 1;
                 pageNumber <= document.getNumberOfPages();
                 pageNumber++) {

                stripper.setStartPage(pageNumber);
                stripper.setEndPage(pageNumber);

                String text = stripper.getText(document).trim();

                if (!text.isBlank()) {
                    pages.add(
                            new ExtractedPage(pageNumber, text)
                    );
                }
            }

            return pages;

        } catch (IOException e) {
            throw new RuntimeException(
                    "Failed to extract PDF text",
                    e
            );
        }
    }
}