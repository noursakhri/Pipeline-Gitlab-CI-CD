package com.example.workflow.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Entity
@Table(name = "Document_parametre", catalog ="docify-back")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Document_parametre {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nom;

    private String description;
    private LocalDateTime datecreation;
    private LocalDateTime dernieremodification;
    private boolean deleted = false; // suppression logique

    @ElementCollection(targetClass = FormatDoc.class)
    @Enumerated(EnumType.STRING)
    @CollectionTable(name = "document_formats", joinColumns = @JoinColumn(name = "document_id"), catalog = "docify-back")
    @Column(name = "format")
    private List<FormatDoc> format;

    private String typeDocument;

    @ManyToOne
    @JsonIgnoreProperties({"contacts", "documentParametres", "creePar", "resetToken", "password", "tokenExpiration", "workflowsAssignes", "workflowsCrees", "notifications"})
    private User user;

    @ManyToMany(mappedBy = "documentsParametres")
    @JsonIgnore // éviter récursion infinie lors de la sérialisation
    private List<Workflow> workflows = new ArrayList<>();

    /**
     * Méthode pour obtenir les formats acceptés sous forme de liste de chaînes de caractères
     * Cette méthode est ajoutée pour être compatible avec le code existant
     * @return Liste des formats acceptés sous forme de chaînes de caractères
     */
    public List<String> getFormatsAcceptes() {
        if (format == null) {
            return new ArrayList<>();
        }
        return format.stream()
                .map(FormatDoc::name)
                .map(String::toLowerCase)
                .collect(Collectors.toList());
    }

    @Override
    public String toString() {
        return " DocumentParametre{id=" + id + ", nom='" + nom + "'}"; // adapte selon les champs que tu veux afficher
    }
}