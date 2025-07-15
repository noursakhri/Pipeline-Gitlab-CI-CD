package com.example.workflow.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Contact", catalog ="docify-back")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
public class Contact {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nom ;
    private String prenom ;
    private String email ;
    private LocalDateTime datecreation;
    private LocalDateTime derniereconnexion;
    @Enumerated(EnumType.STRING)
    private UserStatus status ;
    private String code ;
    private String libelle ;
    private String numerotelephone;
    private String siteweb ;
    private String entreprise ;
    private String positionEntreprise;
    private String adresse;


    @ManyToOne
    @JsonIgnoreProperties({"contacts", "documentParametres", "creePar", "resetToken", "password", "tokenExpiration"})
    private User user;

    @ManyToMany(mappedBy = "contacts")
    @JsonIgnore // pour éviter la récursion infinie à la sérialisation JSON
    private List<Workflow> workflows = new ArrayList<>();

    @OneToMany(mappedBy = "contact", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore // pour éviter la récursion infinie JSON
    private List<DocumentSoumis> documentsSoumis = new ArrayList<>();

}
