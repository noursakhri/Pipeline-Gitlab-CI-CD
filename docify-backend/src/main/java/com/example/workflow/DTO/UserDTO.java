package com.example.workflow.DTO;

import com.example.workflow.Entity.Role;
import com.example.workflow.Entity.User;
import com.example.workflow.Entity.UserStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {
    private Long id;
    private String nom;
    private String prenom;
    private String email;
    private LocalDateTime datecreation;
    private LocalDateTime derniereconnexion;
    private UserStatus status;
    private Role role;
    private boolean isactive;
    private String createurNomComplet; // Combined name

    public static UserDTO fromEntity(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setNom(user.getNom());
        dto.setPrenom(user.getPrenom());
        dto.setEmail(user.getEmail());
        dto.setDatecreation(user.getDatecreation());
        dto.setDerniereconnexion(user.getDerniereconnexion());
        dto.setStatus(user.getStatus());
        dto.setRole(user.getRole());
        dto.setIsactive(user.isIsactive());

        if (user.getCreePar() != null) {
            dto.setCreateurNomComplet(user.getCreePar().getNom() + " " + user.getCreePar().getPrenom());
        }

        return dto;
    }
}
