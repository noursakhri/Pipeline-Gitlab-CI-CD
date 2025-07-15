package com.example.workflow.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Workflow", catalog ="docify-back")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Workflow {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nom;
    private String description;
    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 50)
    private WorkflowStatus status;
    private float progres;

    private LocalDateTime dateCreation;
    private LocalDateTime derniereModification;
    private LocalDateTime derniereSoumission;
    private LocalDateTime dateLancement;
    private int duree;
    private boolean notificationsActives;

    // Notifications - Initiation
    @Column(length = 100000)
    private String smsInitiation;
    @Column(length = 100000)
    private String emailInitiation;

    // Notifications - Validation
    @Column(length = 100000)
    private String smsValidation;
    @Column(length = 100000)
    private String emailValidation;

    // Notifications - Relance
    private Integer nombreDeRelance;
    @Column(length = 100000)
    private String smsRelance;
    @Column(length = 100000)
    private String emailRelance;

    // Notifications - Clôture
    @Column(length = 100000)
    private String smsCloture;
    @Column(length = 100000)
    private String emailCloture;
    private boolean archivageAutomatiqueDesDocuments;
    private boolean deleted = false;
    private int nombreTermines;


    // --- Utilisateurs assignés à ce workflow ---
    @ManyToMany
    @JoinTable(
            name = "user_workflow_association",
            catalog = "docify-back",
            joinColumns = @JoinColumn(name = "workflow_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    @JsonIgnoreProperties({"workflowsAssignes", "workflowsCrees", "contacts", "documentParametres", "creePar", "resetToken", "password", "tokenExpiration"})
    private List<User> usersAssignes = new ArrayList<>();

    // --- Créateur du workflow ---
    @ManyToOne
    @JoinColumn(name = "created_by")
    @JsonIgnoreProperties({"workflowsAssignes", "workflowsCrees", "contacts", "documentParametres", "creePar", "resetToken", "password", "tokenExpiration"})
    private User createdBy;

    @ManyToMany
    @JoinTable(
            name = "workflow_document_association",
            catalog = "docify-back",
            joinColumns = @JoinColumn(name = "workflow_id"),
            inverseJoinColumns = @JoinColumn(name = "document_id")
    )
    @JsonIgnoreProperties({"workflowsAssignes", "workflowsCrees", "contacts", "documentParametres", "creePar", "resetToken", "password", "tokenExpiration"})
    private List<Document_parametre> documentsParametres = new ArrayList<>();

    @ManyToMany
    @JoinTable(
            name = "workflow_contact_association",
            catalog = "docify-back",
            joinColumns = @JoinColumn(name = "workflow_id"),
            inverseJoinColumns = @JoinColumn(name = "contact_id")
    )
    @JsonIgnoreProperties({"workflowsAssignes", "workflowsCrees", "contacts", "documentParametres", "creePar", "resetToken", "password", "tokenExpiration"})
    private List<Contact> contacts = new ArrayList<>();

    // Nouveaux attributs pour la soumission de documents
    private boolean temporarySave;


    // Relation avec les documents soumis
    @OneToMany(mappedBy = "workflow", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DocumentSoumis> documentsSoumis = new ArrayList<>();

    // CORRECTION : Relation One-to-Many avec SubmissionLink (un workflow peut avoir plusieurs liens)
    @OneToMany(mappedBy = "workflow", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties({"workflow"})
    private List<SubmissionLink> submissionLinks = new ArrayList<>();

    @OneToMany(mappedBy = "workflow", cascade = CascadeType.ALL)
    @JsonIgnoreProperties({"workflowsAssignes", "workflowsCrees", "contacts", "documentParametres", "creePar", "resetToken", "password", "tokenExpiration"})
    private List<Notification> notifications = new ArrayList<>();

    // NOUVELLE MÉTHODE : Récupérer le lien de soumission pour un contact spécifique
    @JsonIgnore
    public SubmissionLink getSubmissionLinkForContact(Long contactId) {
        return submissionLinks.stream()
                .filter(link -> link.getContact().getId().equals(contactId))
                .findFirst()
                .orElse(null);
    }

    // NOUVELLE MÉTHODE : Vérifier s'il y a un lien actif pour un contact
    @JsonIgnore
    public boolean hasActiveSubmissionLinkForContact(Long contactId) {
        return submissionLinks.stream()
                .anyMatch(link -> link.getContact().getId().equals(contactId)
                        && !link.isExpired() && !link.isUsed());
    }

    @Override
    public String toString() {
        return "Workflow{id=" + id + ", nom='" + nom + "'}"; // adapte selon les champs que tu veux afficher
    }

}
