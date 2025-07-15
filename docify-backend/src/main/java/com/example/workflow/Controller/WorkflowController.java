package com.example.workflow.Controller;

import com.example.workflow.DTO.WorkflowRequestDTO;

import com.example.workflow.Entity.*;
import com.example.workflow.Service.EmailService;

import com.example.workflow.Service.WorkflowService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@AllArgsConstructor
@Slf4j
@RequestMapping("api/workflows")
public class WorkflowController {
    private final WorkflowService workflowService;
    private final EmailService emailService;

    @PostMapping("/create")
    public ResponseEntity<Workflow> createWorkflow(@RequestBody WorkflowRequestDTO dto) {
        log.info("Requête reçue pour création de workflow : {}", dto);

        Workflow workflow = Workflow.builder()
                .nom(dto.getNom())
                .description(dto.getDescription())
                .status(dto.getStatus())
                .progres(dto.getProgres())
                .duree(dto.getDuree())
                .notificationsActives(dto.isNotificationsActives())
                .smsInitiation(dto.getSmsInitiation())
                .emailInitiation(dto.getEmailInitiation())
                .smsValidation(dto.getSmsValidation())
                .emailValidation(dto.getEmailValidation())
                .nombreDeRelance(dto.getNombreDeRelance())
                .smsRelance(dto.getSmsRelance())
                .emailRelance(dto.getEmailRelance())
                .smsCloture(dto.getSmsCloture())
                .emailCloture(dto.getEmailCloture())
                .archivageAutomatiqueDesDocuments(dto.isArchivageAutomatiqueDesDocuments())
                .build();

        Workflow saved = workflowService.creerWorkflow(
                workflow,
                dto.getCreatedById(),
                dto.getContactIds(),
                dto.getDocumentIds(),
                dto.getUserAssignesIds() // Ajout des IDs des utilisateurs assignés
        );
        return ResponseEntity.ok(saved);
    }
    @GetMapping("/all")
    public ResponseEntity<List<Workflow>> getAllWorkflows() {
        try {
            List<Workflow> contacts = workflowService.retrieveAllworkflows();
            System.out.println("contacts : " + contacts);
            return new ResponseEntity<>(contacts, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des workflows", e);
            return new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    @GetMapping("getWorkflowById/{workflowId}")
    public ResponseEntity<Workflow> getWorkflowById(@PathVariable("workflowId") Long workflowId) {
        try {
            Workflow workflow = workflowService.retrieveWorkflow(workflowId);
            return new ResponseEntity<>(workflow, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération du workflow avec l'ID " + workflowId, e);
            return new ResponseEntity<>(null, HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/softDelete/{workflowId}")
    public ResponseEntity<Void> softDeleteWorkflow(@PathVariable("workflowId") Long workflowId,@RequestParam("userId") Long userId) {
        try {
            workflowService.softDeleteWorkflow(workflowId, userId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT); // 204
        } catch (Exception e) {
            log.error("Erreur lors de la suppression logique du workflow avec l'ID " + workflowId, e);
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/update/{workflowId}")
    public ResponseEntity<?> updateWorkflow(@PathVariable("workflowId") Long workflowId,
                                            @RequestBody WorkflowRequestDTO dto,@RequestParam("userId") Long userId) {
        try {
            Workflow updated = workflowService.updateWorkflow(workflowId, dto, userId);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            // Log l'erreur côté serveur
            log.error("Erreur lors de la mise à jour du workflow avec ID {} : {}", workflowId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Erreur : " + e.getMessage());
        } catch (Exception e) {
            log.error("Erreur inattendue lors de la mise à jour du workflow", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Une erreur inattendue est survenue.");
        }
    }
    @PatchMapping("/updatestatus/{id}")
    public ResponseEntity<Void> updateStatus(
            @PathVariable("id") Long workflowId,
            @RequestParam("status") WorkflowStatus status) {
        workflowService.updateWorkflowStatus(workflowId, status);
        return ResponseEntity.ok().build();
    }
    @PatchMapping("/togglenotifworkflow/{id}")
    public ResponseEntity<Void> togglenotifworkflow(
            @PathVariable("id") Long workflowId) {
        workflowService.toggleNotifications(workflowId);
        return ResponseEntity.ok().build();
    }





    @PostMapping("/generate-link")
    public ResponseEntity<?> generateSubmissionLink(@RequestBody Map<String, Object> request,
                                                    @RequestHeader("Origin") String origin) {
        try {
            Long workflowId = Long.valueOf(request.get("workflowId").toString());
            Long contactId = Long.valueOf(request.get("contactId").toString());
            int expirationDays = Integer.parseInt(request.get("expirationDays").toString());

            log.info("Demande de génération de lien pour le workflow {} et contact {}", workflowId, contactId);

            // CORRECTION : Vérification pour la combinaison workflow + contact
            if (workflowService.hasActiveSubmissionLinkForContact(workflowId, contactId)) {
                Optional<SubmissionLink> existingLink = workflowService.getActiveSubmissionLinkForContact(workflowId, contactId);

                if (existingLink.isPresent()) {
                    log.info("Lien actif existant trouvé pour le workflow {} et contact {}. Aucun nouveau lien généré.",
                            workflowId, contactId);

                    return ResponseEntity.ok(Map.of(
                            "message", "Ce workflow a déjà un lien de soumission actif pour ce contact",
                            "token", existingLink.get().getToken(),
                            "isExisting", true,
                            "expirationDate", existingLink.get().getExpirationDate(),
                            "contactId", contactId,
                            "used", existingLink.get().isUsed()
                    ));
                }
            }

            // Générer un nouveau lien pour cette combinaison workflow + contact
            SubmissionLink link = workflowService.generateSubmissionLink(workflowId, contactId, expirationDays);

            // Envoyer l'email avec le lien
            String baseUrl = origin;
            emailService.sendSubmissionLink(link, baseUrl);

            return ResponseEntity.ok(Map.of(
                    "message", "Nouveau lien de soumission généré et envoyé avec succès",
                    "token", link.getToken(),
                    "isExisting", false,
                    "expirationDate", link.getExpirationDate(),
                    "contactId", contactId,
                    "used", link.isUsed()
            ));

        } catch (Exception e) {
            log.error("Erreur lors de la génération du lien de soumission", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la génération du lien de soumission: " + e.getMessage()));
        }
    }

    // NOUVEAU : Endpoint pour vérifier si un workflow a un lien actif pour un contact
    @GetMapping("/{workflowId}/contacts/{contactId}/submission-link/status")
    public ResponseEntity<?> getSubmissionLinkStatusForContact(@PathVariable("workflowId") Long workflowId,
                                                               @PathVariable("contactId") Long contactId) {
        try {
            Optional<SubmissionLink> activeLink = workflowService.getActiveSubmissionLinkForContact(workflowId, contactId);

            if (activeLink.isPresent()) {
                SubmissionLink link = activeLink.get();
                return ResponseEntity.ok(Map.of(
                        "hasActiveLink", true,
                        "token", link.getToken(),
                        "expirationDate", link.getExpirationDate(),
                        "createdDate", link.getCreatedDate(),
                        "contactId", contactId,
                        "used", link.isUsed(),
                        "expired", link.isExpired()
                ));
            } else {
                return ResponseEntity.ok(Map.of(
                        "hasActiveLink", false,
                        "contactId", contactId
                ));
            }
        } catch (Exception e) {
            log.error("Erreur lors de la vérification du statut du lien", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la vérification: " + e.getMessage()));
        }
    }

    // NOUVEAU : Endpoint pour récupérer tous les liens actifs d'un workflow
    @GetMapping("/{workflowId}/submission-links")
    public ResponseEntity<?> getActiveSubmissionLinksForWorkflow(@PathVariable("workflowId") Long workflowId) {
        try {
            List<SubmissionLink> activeLinks = workflowService.getActiveSubmissionLinksForWorkflow(workflowId);

            return ResponseEntity.ok(Map.of(
                    "workflowId", workflowId,
                    "activeLinksCount", activeLinks.size(),
                    "activeLinks", activeLinks
            ));
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des liens actifs", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la récupération: " + e.getMessage()));
        }
    }

    // NOUVEAU : Endpoint pour révoquer un lien de soumission spécifique
    @DeleteMapping("/{workflowId}/contacts/{contactId}/submission-link")
    public ResponseEntity<?> revokeSubmissionLinkForContact(@PathVariable("workflowId") Long workflowId,
                                                            @PathVariable("contactId") Long contactId) {
        try {
            workflowService.revokeSubmissionLinkForContact(workflowId, contactId);
            return ResponseEntity.ok(Map.of("message", "Lien de soumission révoqué avec succès pour ce contact"));
        } catch (Exception e) {
            log.error("Erreur lors de la révocation du lien", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la révocation: " + e.getMessage()));
        }
    }

    // NOUVEAU : Endpoint pour révoquer tous les liens d'un workflow
    @DeleteMapping("/{workflowId}/submission-links")
    public ResponseEntity<?> revokeAllSubmissionLinksForWorkflow(@PathVariable("workflowId") Long workflowId) {
        try {
            workflowService.revokeAllSubmissionLinksForWorkflow(workflowId);
            return ResponseEntity.ok(Map.of("message", "Tous les liens de soumission révoqués avec succès"));
        } catch (Exception e) {
            log.error("Erreur lors de la révocation des liens", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la révocation: " + e.getMessage()));
        }
    }

    @GetMapping("/submission/{token}/validate")
    public ResponseEntity<?> validateSubmissionToken(@PathVariable("token") String token) {
        try {
            boolean isValid = workflowService.validateSubmissionToken(token);
            return ResponseEntity.ok(Map.of("valid", isValid));
        } catch (Exception e) {
            log.error("Erreur lors de la validation du token", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la validation du token: " + e.getMessage()));
        }
    }

    @GetMapping("/submission/{token}")
    public ResponseEntity<Workflow> getWorkflowBySubmissionToken(@PathVariable("token") String token) {
        try {
            Workflow workflow = workflowService.getWorkflowBySubmissionToken(token);
            return ResponseEntity.ok(workflow);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération du workflow", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @PostMapping("/submission/{token}/documents/upload")
    public ResponseEntity<?> uploadDocument(@RequestParam("file") MultipartFile file,
                                            @RequestParam("documentId") String documentId,
                                            @PathVariable("token") String token) {
        try {
            DocumentSoumis document = workflowService.uploadDocument(file, documentId, token);
            return ResponseEntity.ok(document);
        } catch (Exception e) {
            log.error("Erreur lors du téléchargement du document", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors du téléchargement du document: " + e.getMessage()));
        }
    }

    // NOUVEAU : Endpoint pour remplacer un document
    @PostMapping("/submission/{token}/documents/{documentId}/replace")
    public ResponseEntity<?> replaceDocument(@PathVariable("token") String token,
                                             @PathVariable("documentId") Long documentId,
                                             @RequestParam("file") MultipartFile file) {
        try {
            log.info("Demande de remplacement du document ID: {} avec le token: {}", documentId, token);

            DocumentSoumis replacedDocument = workflowService.replaceDocument(documentId, file, token);

            return ResponseEntity.ok(Map.of(
                    "message", "Document remplacé avec succès",
                    "document", replacedDocument
            ));

        } catch (Exception e) {
            log.error("Erreur lors du remplacement du document", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors du remplacement du document: " + e.getMessage()));
        }
    }

    @PostMapping("/submission/{token}/documents/finalize")
    public ResponseEntity<?> finalizeSubmission(@PathVariable("token") String token,
                                                @RequestBody Map<String, Object> request) {
        try {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> documentInfo = (List<Map<String, Object>>) request.get("documentInfo");
            String note = (String) request.get("note");

            Workflow workflow = workflowService.finalizeSubmission(token, documentInfo, note);
            return ResponseEntity.ok(workflow);
        } catch (Exception e) {
            log.error("Erreur lors de la finalisation de la soumission", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la finalisation de la soumission: " + e.getMessage()));
        }
    }

    @PostMapping("/submission/{token}/documents/save")
    public ResponseEntity<?> saveDocuments(@PathVariable("token") String token,
                                           @RequestParam(value = "files", required = false) MultipartFile[] files,
                                           @RequestParam("documentInfo") List<Map<String, String>> documentInfo,
                                           @RequestParam("note") String note) {
        try {
            Workflow workflow = workflowService.saveDocuments(token, files, documentInfo, note);
            return ResponseEntity.ok(workflow);
        } catch (Exception e) {
            log.error("Erreur lors de l'enregistrement des documents", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de l'enregistrement des documents: " + e.getMessage()));
        }
    }

    @GetMapping("/submission/{token}/documents")
    public ResponseEntity<List<DocumentSoumis>> getDocumentsBySubmissionToken(@PathVariable("token") String token) {
        try {
            List<DocumentSoumis> documents = workflowService.getDocumentsBySubmissionToken(token);
            System.out.println("token: " + token);
            System.out.println("documents: " + documents.toString());
            return ResponseEntity.ok(documents);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des documents", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @DeleteMapping("/documents/{documentId}")
    public ResponseEntity<?> deleteDocument(@PathVariable("documentId") Long documentId) {
        try {
            workflowService.deleteDocument(documentId);
            return ResponseEntity.ok(Map.of("message", "Document supprimé avec succès"));
        } catch (Exception e) {
            log.error("Erreur lors de la suppression du document", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la suppression du document: " + e.getMessage()));
        }
    }
    @GetMapping("/stats/status")
    public ResponseEntity<Map<String, Long>> getStatsByStatus() {
        return ResponseEntity.ok(workflowService.getWorkflowStatsByStatus());
    }
    @GetMapping("/count")
    public ResponseEntity<Long> countWorkflows() {
        long count = workflowService.countWorkflows();
        return ResponseEntity.ok(count);
    }


}