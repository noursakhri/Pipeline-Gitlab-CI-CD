package com.example.workflow.Controller;


import com.example.workflow.ServiceImpl.TypeDocumentServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class TypeDocumentController {

    private final TypeDocumentServiceImpl typeDocumentService;



    @PostMapping("/extract-text")
    public ResponseEntity<String> extractText(@RequestParam("file") MultipartFile file) {
        try {
            String text = typeDocumentService.extractTextFromDocling(file);
            return ResponseEntity.ok(text);
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Erreur lors de l'extraction du texte : " + e.getMessage());
        }
    }
    @PostMapping("/classify")
    public ResponseEntity<String> extractAndClassifyDocument(@RequestParam("file") MultipartFile file) {
        try {
            String predictedClass = typeDocumentService.extractAndClassify(file);
            return ResponseEntity.ok(predictedClass);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur : " + e.getMessage());
        }
    }

}

