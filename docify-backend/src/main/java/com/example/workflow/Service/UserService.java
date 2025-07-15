package com.example.workflow.Service;

import com.example.workflow.DTO.ChangePasswordDTO;
import com.example.workflow.DTO.LoginDTORequest;
import com.example.workflow.DTO.LoginDTOResponse;
import com.example.workflow.DTO.UserDTO;
import com.example.workflow.Entity.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.List;

public interface UserService {

    LoginDTOResponse login(LoginDTORequest request);  // ✅ Ajouter cette méthode

    List<UserDTO> retrieveAllUsers();
     UserDTO RetrieveUser(long idUser);
    void RemoveUser(long idUser);
    void desactiverUser(Long idUser, Long currentUserId);
    void activerUser(Long idUser, Long currentUserId);
    User updateUser(long idUser, User user,Long idCreateur);

    User getCurrentUser(String email);
    User creeruser1(User user, Long idCreateur);

    User signup1(User user, Long idCreateur);
    boolean changePassword(Long userId, String oldPassword, String newPassword);
    long countUsers();

}
