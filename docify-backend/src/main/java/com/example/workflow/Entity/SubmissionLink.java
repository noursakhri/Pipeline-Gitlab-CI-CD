package com.example.workflow.Entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "submission_link", catalog = "docify-back",
        uniqueConstraints = @UniqueConstraint(columnNames = {"workflow_id", "contact_id"}))
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class SubmissionLink {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String token;

    // CORRECTION : Relation Many-to-One avec Workflow (un workflow peut avoir plusieurs liens)
    @ManyToOne
    @JoinColumn(name = "workflow_id", nullable = false)
    @JsonIgnoreProperties({"documentsSoumis", "usersAssignes", "createdBy", "documentsParametres", "contacts", "submissionLinks"})
    private Workflow workflow;

    @ManyToOne
    @JoinColumn(name = "contact_id", nullable = false)
    @JsonIgnoreProperties({"workflows"})
    private Contact contact;

    private LocalDateTime createdDate;
    private LocalDateTime expirationDate;
    private LocalDateTime usedDate;
    private boolean used = false;

    public static SubmissionLink createNew(Workflow workflow, Contact contact, int expirationDays) {
        return SubmissionLink.builder()
                .token(UUID.randomUUID().toString())
                .workflow(workflow)
                .contact(contact)
                .createdDate(LocalDateTime.now())
                .expirationDate(LocalDateTime.now().plusDays(expirationDays))
                .used(false)
                .build();
    }

    public boolean isExpired() {
        return expirationDate != null && LocalDateTime.now().isAfter(expirationDate);
    }
}
