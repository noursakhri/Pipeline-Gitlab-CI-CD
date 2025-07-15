package com.example.workflow.Entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Table(name = "workflow_progress_history", catalog = "docify-back")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class WorkflowProgressHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    float progress; // pourcentage de progression

    LocalDateTime timestamp; // date et heure de l'enregistrement

    @ManyToOne
    @JoinColumn(name = "workflow_id")
    Workflow workflow;
}
