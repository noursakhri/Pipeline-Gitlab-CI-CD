package com.example.workflow.Entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Table(name = "Notification", catalog ="docify-back")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;
    private boolean isread;
    private LocalDateTime readAt; // Nouveau champ
    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({"notifications", "password", "roles"}) // adapte selon User
    private User user;

    // Notification liée à un workflow (facultatif mais utile pour tracer)
    // Dans Notification.java
    @ManyToOne
    @JoinColumn(name = "workflow_id")
    @JsonBackReference
    private Workflow workflow;


}
