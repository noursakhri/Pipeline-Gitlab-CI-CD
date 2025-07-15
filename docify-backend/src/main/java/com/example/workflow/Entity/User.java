package com.example.workflow.Entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;


import jakarta.persistence.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@Table(name = "User", catalog ="docify-back")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@JsonIgnoreProperties({"notifications", "contacts", "documentParametres", "workflowsCrees", "workflowsAssignes"})

public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nom ;
    private String prenom ;
    private String email ;
    private String password ;
    private LocalDateTime datecreation;
    private LocalDateTime derniereconnexion;
    @Enumerated(EnumType.STRING)
    private UserStatus status ;
    @Enumerated(EnumType.STRING)
    private Role role ;



    private String resetToken;
    @Temporal(TemporalType.TIMESTAMP)
    private Date tokenExpiration;

    private boolean isactive;

    @ManyToOne
    @JsonIgnore
    private User creePar;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<Contact> contacts = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<Document_parametre> documentParametres = new ArrayList<>();


    @OneToMany(mappedBy = "createdBy", cascade = CascadeType.ALL)
    @JsonIgnore // ou utiliser DTO pour contrôler ce que tu retournes
    private List<Workflow> workflowsCrees = new ArrayList<>();

    @ManyToMany(mappedBy = "usersAssignes")
    @JsonIgnore
    private List<Workflow> workflowsAssignes = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<Notification> notifications = new ArrayList<>();

}
