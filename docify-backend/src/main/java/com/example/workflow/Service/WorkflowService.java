package com.example.workflow.Service;

import com.example.workflow.DTO.WorkflowRequestDTO;
import com.example.workflow.Entity.DocumentSoumis;
import com.example.workflow.Entity.SubmissionLink;
import com.example.workflow.Entity.Workflow;
import org.springframework.web.multipart.MultipartFile;
import com.example.workflow.Entity.WorkflowStatus;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface WorkflowService {
    Workflow creerWorkflow(Workflow workflowInput, Long createdById, List<Long> contactIds, List<Long> documentIds, List<Long> assignedUserIds);
     List<Workflow> retrieveAllworkflows();
    Workflow retrieveWorkflow(Long workflowId);
    void softDeleteWorkflow(Long id, Long currentUserId);
    Workflow updateWorkflow(Long workflowId, WorkflowRequestDTO dto, Long currentUserId);

    SubmissionLink generateSubmissionLink(Long workflowId, Long contactId, int expirationDays);

    Workflow getWorkflowBySubmissionToken(String token);

    boolean validateSubmissionToken(String token);

    // Méthodes pour la soumission de documents
    DocumentSoumis uploadDocument(MultipartFile file, String documentName, String token) throws IOException;

    Workflow saveDocuments(String token, MultipartFile[] files,
                           List<Map<String, String>> documentInfo,
                           String note) throws IOException;

    List<DocumentSoumis> getDocumentsBySubmissionToken(String token);

    void deleteDocument(Long documentId) throws IOException;

    // Dans WorkflowService.java
    void updateWorkflowStatus(Long workflowId, WorkflowStatus status);
    public void toggleNotifications(Long workflowId);
    Workflow finalizeSubmission(String token, List<Map<String, Object>> documentInfo, String note);


    boolean hasActiveSubmissionLinkForContact(Long workflowId, Long contactId);

    Optional<SubmissionLink> getActiveSubmissionLinkForContact(Long workflowId, Long contactId);

    void revokeSubmissionLinkForContact(Long workflowId, Long contactId);

    void revokeAllSubmissionLinksForWorkflow(Long workflowId);

    List<SubmissionLink> getActiveSubmissionLinksForWorkflow(Long workflowId);

    DocumentSoumis replaceDocument(Long documentId, MultipartFile file, String token) throws IOException;

    Map<String, Long> getWorkflowStatsByStatus();
    public long countWorkflows();
}
