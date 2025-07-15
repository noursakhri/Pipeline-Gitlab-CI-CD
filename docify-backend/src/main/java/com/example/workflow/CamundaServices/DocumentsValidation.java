package com.example.workflow.CamundaServices;

import com.example.workflow.Entity.DocumentSoumis;
import com.example.workflow.Entity.DocumentStatus;
import com.example.workflow.Repository.DocumentSoumisRepository;
import com.example.workflow.ServiceImpl.TypeDocumentServiceImpl;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class DocumentsValidation implements JavaDelegate {

    @Autowired
    private TypeDocumentServiceImpl typeDocumentService;

    @Autowired
    private DocumentSoumisRepository documentSoumisRepository;

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        // Récupérer les variables du processus
        Long contactId = (Long) execution.getVariable("contactId");
        Long workflowId = (Long) execution.getVariable("workflowId");
        System.out.println("Workflow ID: " + workflowId);
        System.out.println("Validation pour le contact ID: " + contactId);

        // Initialiser la validation globale
        execution.setVariableLocal("valide", false);

        // Récupérer les documents soumis
        List<Map<String, Object>> documentsSoumis = (List<Map<String, Object>>) execution.getVariable("documentsSoumis");

        if (documentsSoumis != null) {
            System.out.println("Documents soumis :");
            int countValid = 0;
            LocalDateTime now = LocalDateTime.now();

            for (Map<String, Object> doc : documentsSoumis) {
                Long docId = Long.parseLong(doc.get("id").toString());
                System.out.println(" - ID: " + docId);
                System.out.println(" - Type du document paramétré: " + doc.get("type"));
                System.out.println(" - File Path: " + doc.get("file_path"));

                // Récupérer le document depuis la base de données
                DocumentSoumis document = documentSoumisRepository.findById(docId)
                        .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID: " + docId));

                try {
                    // Classification du document
                    String filePath = (String) doc.get("file_path");
                    File file = new File(filePath);

                    MultipartFile multipartFile = new MockMultipartFile(
                            file.getName(),
                            file.getName(),
                            Files.probeContentType(file.toPath()),
                            Files.readAllBytes(file.toPath())
                    );

                    String predictedClass = typeDocumentService.extractAndClassify(multipartFile);
                    System.out.println("   Classifié par l'ai  comme: " + predictedClass);
                    doc.put("classified_type", predictedClass);

                    // Vérification de la conformité
                    String expectedType = (String) doc.get("type");
                    boolean isValid = expectedType != null && expectedType.equalsIgnoreCase(predictedClass);

                    // Mise à jour du statut du document
                    if (isValid) {
                        document.setDocumentStatus(DocumentStatus.VALIDE);
                        countValid++;
                    } else {
                        document.setDocumentStatus(DocumentStatus.REJETE);
                    }

                    // Mettre à jour la date de validation et sauvegarder
                    document.setDatevalidation(now);
                    documentSoumisRepository.save(document);

                    // Mettre à jour la variable du processus
                    doc.put("documentStatus", document.getDocumentStatus().toString());

                } catch (Exception e) {
                    System.err.println("Erreur lors de la classification du document: " + e.getMessage());

                    // En cas d'erreur, marquer le document comme REJETÉ
                    document.setDocumentStatus(DocumentStatus.REJETE);
                    document.setDatevalidation(now);
                    documentSoumisRepository.save(document);

                    doc.put("classification_error", e.getMessage());
                    doc.put("documentStatus", "REJETE");
                }
            }

            // Mettre à jour les variables du processus
            execution.setVariable("documentsSoumis", documentsSoumis);
            boolean allValid = (countValid == documentsSoumis.size());
            execution.setVariableLocal("valide", allValid);
            System.out.println("Tous les documents valides ? " + allValid);

        } else {
            System.out.println("Aucun document soumis trouvé dans les variables du processus.");
        }
    }

    // Implémentation complète de MultipartFile
    private static class MockMultipartFile implements MultipartFile {
        private final String name;
        private final String originalFilename;
        private final String contentType;
        private final byte[] content;

        public MockMultipartFile(String name, String originalFilename, String contentType, byte[] content) {
            this.name = name;
            this.originalFilename = originalFilename;
            this.contentType = contentType;
            this.content = content;
        }

        @Override public String getName() { return name; }
        @Override public String getOriginalFilename() { return originalFilename; }
        @Override public String getContentType() { return contentType; }
        @Override public boolean isEmpty() { return content == null || content.length == 0; }
        @Override public long getSize() { return content.length; }
        @Override public byte[] getBytes() throws IOException { return content; }

        @Override
        public InputStream getInputStream() throws IOException {
            return new ByteArrayInputStream(content);
        }

        @Override
        public Resource getResource() {
            return new ByteArrayResource(content) {
                @Override
                public String getFilename() {
                    return originalFilename;
                }
            };
        }

        @Override
        public void transferTo(File dest) throws IOException, IllegalStateException {
            try (FileOutputStream fos = new FileOutputStream(dest)) {
                fos.write(content);
            }
        }

        @Override
        public void transferTo(Path dest) throws IOException, IllegalStateException {
            Files.write(dest, content);
        }
    }
}
