package com.example.workflow.DTO;

import com.example.workflow.Entity.Document_parametre;
import com.example.workflow.Entity.WorkflowStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
public class WorkflowRequestDTO {
    private String nom;
    private String description;
    private WorkflowStatus status;
    private float progres;

    private int duree;
    private boolean notificationsActives;

    // Notifications - Initiation
    private String smsInitiation;
    private String emailInitiation;

    // Notifications - Validation
    private String smsValidation;
    private String emailValidation;

    // Notifications - Relance
    private Integer nombreDeRelance;
    private Integer dureeEntreRelances;
    private String smsRelance;
    private String emailRelance;

    // Notifications - Clôture
    private String smsCloture;
    private String emailCloture;
    private boolean archivageAutomatiqueDesDocuments;

    // Associations via IDs
    // Informations sur les documents
    private List<Document_parametre> documentsParametres;
    private int nombreDocumentsRequis;
    private int nombreDocumentsSoumis;

    // Informations sur les contacts
    private int nombreContacts;
    private int nombreContactsAyantSoumis;

    // Informations sur les utilisateurs assignés
    private List<UserDTO> usersAssignes;

    // Informations sur le créateur
    private UserDTO createdBy;
    private List<Long> contactIds;
    private List<Long> documentIds;
    private List<Long> userAssignesIds;
    private Long createdById;

}
