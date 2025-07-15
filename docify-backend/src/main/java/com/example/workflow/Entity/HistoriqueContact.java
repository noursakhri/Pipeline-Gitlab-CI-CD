package com.example.workflow.Entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Table(name = "HistoriqueContact", catalog ="docify-back")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
public class HistoriqueContact {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long contactId; // l'utilisateur concerné
    private LocalDateTime dateAction;
    private String typeAction; // Exemple : "Connexion", "Création de contact", "Création de document"
    private String details;
}
