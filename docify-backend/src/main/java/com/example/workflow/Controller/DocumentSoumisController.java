package com.example.workflow.Controller;


import com.example.workflow.Entity.DocumentSoumis;
import com.example.workflow.Service.DocumentSoumisService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@AllArgsConstructor
@Slf4j
@RequestMapping("api/documents")
@CrossOrigin(origins = "http://localhost:4200")
public class DocumentSoumisController {

    private final DocumentSoumisService documentSoumisService;

    @GetMapping("/all")
    public ResponseEntity<List<DocumentSoumis>> getAllDocs() {
        try {
            List<DocumentSoumis> documentSoumis = documentSoumisService.retrieveAllDocSoumis();
            return new ResponseEntity<>(documentSoumis, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des documents", e);
            return new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<DocumentSoumis> getDocumentById(@PathVariable("id") Long id) {
        try {
            DocumentSoumis document = documentSoumisService.getDocumentById(id);
            System.out.println("Document: " + document);
            return ResponseEntity.ok(document);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/view/{id}")
    public ResponseEntity<Resource> viewDocument(@PathVariable("id") Long id) {
        try {
            log.info("Affichage du document avec l'ID: {}", id);
            DocumentSoumis document = documentSoumisService.getDocumentById(id);

            if (document.getFilePath() == null || document.getFilePath().isEmpty()) {
                log.error("Chemin du fichier vide pour le document ID: {}", id);
                return ResponseEntity.notFound().build();
            }

            Path filePath = Paths.get(document.getFilePath());
            log.info("Tentative d'accès au fichier: {}", filePath.toAbsolutePath());

            if (!Files.exists(filePath)) {
                log.error("Fichier non trouvé: {}", filePath.toAbsolutePath());
                return ResponseEntity.notFound().build();
            }

            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                String contentType = document.getFormat();
                if (contentType == null || contentType.isEmpty()) {
                    contentType = Files.probeContentType(filePath);
                    if (contentType == null) {
                        // Déterminer le type de contenu basé sur l'extension
                        String fileName = document.getFileName().toLowerCase();
                        if (fileName.endsWith(".pdf")) {
                            contentType = "application/pdf";
                        } else if (fileName.endsWith(".docx")) {
                            contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                        } else {
                            contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
                        }
                    }
                }

                log.info("Fichier trouvé et lisible. Type de contenu: {}", contentType);

                return ResponseEntity.ok()
                        // Headers essentiels pour l'affichage des PDFs
                        .header(HttpHeaders.CONTENT_TYPE, contentType)
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + document.getFileName() + "\"")
                        // Headers CORS pour ngx-doc-viewer
                        .header(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:4200")
                        .header(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, "GET, POST, PUT, DELETE, OPTIONS")
                        .header(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS, "*")
                        // Headers pour éviter la mise en cache
                        .header(HttpHeaders.CACHE_CONTROL, "no-cache, no-store, must-revalidate")
                        .header(HttpHeaders.PRAGMA, "no-cache")
                        .header(HttpHeaders.EXPIRES, "0")
                        // Header pour permettre l'embedding
                        .header("X-Frame-Options", "SAMEORIGIN")
                        .header("Content-Security-Policy", "frame-ancestors 'self' http://localhost:4200")
                        .body(resource);
            } else {
                log.error("Fichier non lisible: {}", filePath.toAbsolutePath());
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
        } catch (Exception e) {
            log.error("Erreur lors de l'affichage du document ID {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Endpoint spécifique pour les PDFs avec headers optimisés
    @GetMapping("/pdf/{id}")
    public ResponseEntity<Resource> viewPdf(@PathVariable("id") Long id) {
        try {
            DocumentSoumis document = documentSoumisService.getDocumentById(id);
            Path filePath = Paths.get(document.getFilePath());

            if (!Files.exists(filePath)) {
                return ResponseEntity.notFound().build();
            }

            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_TYPE, "application/pdf")
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + document.getFileName() + "\"")
                        .header(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "*")
                        .header(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, "GET")
                        .header(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS, "*")
                        .header("X-Frame-Options", "ALLOWALL")
                        .body(resource);
            }

            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Erreur lors de l'affichage du PDF: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadDocument(@PathVariable("id") Long id) {
        try {
            DocumentSoumis document = documentSoumisService.getDocumentById(id);
            Path filePath = Paths.get(document.getFilePath());
            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + document.getFileName() + "\"")
                        .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_OCTET_STREAM_VALUE)
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/softDelete/{docId}")
    public ResponseEntity<Void> softDeleteDocParam(@PathVariable("docId") Long docId ,@RequestParam("userId") Long userId) {
        try {
            documentSoumisService.softDeleteDocSoumis(docId, userId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT); // 204
        } catch (Exception e) {
            log.error("Erreur lors de la suppression logique du document avec l'ID " + docId, e);
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
    @GetMapping("/archives")
    public ResponseEntity<List<DocumentSoumis>> getArchivedDocs() {
        try {
            List<DocumentSoumis> archivedDocs = documentSoumisService.retrieveAllDocArchives();
            return new ResponseEntity<>(archivedDocs, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des documents archivés", e);
            return new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    @PutMapping("/archive/{docId}")
    public ResponseEntity<Void> archiveDoc(@PathVariable("docId") Long docId ,@RequestParam("userId") Long userId) {
        try {
            documentSoumisService.archiveDocSoumis(docId, userId);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de l'archivage du document avec l'ID " + docId, e);
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
    @PutMapping("/restaurer/{docId}")
    public ResponseEntity<?> restaurerDocument(@PathVariable("docId") Long docId ,@RequestParam("userId") Long userId) {
        try {
            documentSoumisService.restaurerDocSoumis(docId, userId);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la restauration du document avec l'ID " + docId, e);
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
    @GetMapping("/stats/status")
    public ResponseEntity<Map<String, Long>> getStatsByStatus() {
        return ResponseEntity.ok(documentSoumisService.getDocStatsByStatus());
    }
    @GetMapping("/count")
    public ResponseEntity<Long> countDocs() {
        long count = documentSoumisService.countDocs();
        return ResponseEntity.ok(count);
    }


}
