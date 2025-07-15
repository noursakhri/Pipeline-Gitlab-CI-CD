package com.example.workflow.Entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "document_soumis", catalog ="docify-back")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class DocumentSoumis {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type; // Nom du document (ex: "CIN", "Passeport")

    private String fileName; // Nom du fichier téléchargé

    private String format; // Type MIME du fichier

    private String fileSize; // Taille du fichier formatée

    private String filePath; // Chemin du fichier sur le serveur

    private boolean uploaded; // Si le document a été téléchargé


    private LocalDateTime dateUpload; // Date de téléchargement

    @Enumerated(EnumType.STRING)
    private EtatDocument etatDocument ;
    @Enumerated(EnumType.STRING)
    private DocumentStatus documentStatus;

    private String note;
    private LocalDateTime datesoumission;
    private LocalDateTime datevalidation;

    @Column(name = "deleted", nullable = false)
    private boolean deleted = false;

    @Column(name = "date_suppression")
    private LocalDateTime dateSuppression;

    @Column(name = "remplace_par_id")
    private Long remplacePar; // ID du document qui remplace celui-ci

    // Liste des formats acceptés pour ce document
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "document_soumis_formats")
    @JsonIgnore // Évite les problèmes de sérialisation
    private List<String> formats = new ArrayList<>();

    // CORRECTION : Stocker seulement l'ID du paramètre au lieu de la relation directe
    @ManyToOne
    @JoinColumn(name = "document_parametre_id")
    @JsonIgnoreProperties({"workflows", "user"})
    private Document_parametre documentParametreId;

    // CORRECTION : Stocker le nom du type de document pour référence
    private String documentParametreNom;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submission_link_id", nullable = true)
    @JsonIgnoreProperties({"workflow", "contact"})
    private SubmissionLink submissionLink;

    // Référence au workflow - CETTE RELATION RESTE
    @ManyToOne
    @JoinColumn(name = "workflow_id")
    @JsonIgnoreProperties({"documentsSoumis", "usersAssignes", "createdBy", "documentsParametres", "contacts"})
    private Workflow workflow;

    @Override
    public String toString() {
        return "DocumentSoumis{id=" + id + ", nom='" + type + "'}"; // adapte selon les champs que tu veux afficher
    }


    @ManyToOne
    @JoinColumn(name = "contact_id")
    @JsonIgnoreProperties({"documentsSoumis", "workflows", "user"})
    private Contact contact;


    private boolean archive = false; // suppression logique


}
