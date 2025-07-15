package com.example.workflow.ServiceImpl;

import com.example.workflow.Configuration.JwtUtil;
import com.example.workflow.DTO.UserDTO;
import com.example.workflow.Entity.ActionHistorique;
import com.example.workflow.Entity.Role;
import com.example.workflow.Entity.User;
import com.example.workflow.Entity.UserStatus;
import com.example.workflow.Exception.EmailAlreadyUsedException;
import com.example.workflow.Repository.UserRepository;
import com.example.workflow.Service.ActionHistoriqueService;
import com.example.workflow.Service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.workflow.DTO.LoginDTORequest;
import com.example.workflow.DTO.LoginDTOResponse;
import com.example.workflow.Exception.InvalidCredentialsException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {
    private final ActionHistoriqueService actionHistoriqueService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final MailService mailService; // Assurez-vous d'injecter le MailService

    
    @Override
    public LoginDTOResponse login(LoginDTORequest request) {
        System.out.println("login");
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new InvalidCredentialsException("Email invalide"));

        if (!Boolean.TRUE.equals(user.isIsactive())) {
            throw new InvalidCredentialsException("Ce compte est inactif");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Mot de passe incorrect");
        }

        // Met à jour la date de dernière connexion
        user.setDerniereconnexion(LocalDateTime.now());
        userRepository.save(user);

        ActionHistorique action = ActionHistorique.builder()
                .userId(user.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Connexion")
                .details("L'utilisateur s'est connecté avec succès.")
                .build();
        actionHistoriqueService.createActionHistorique(action);

        String token = jwtUtil.generateToken(user);
        return new LoginDTOResponse(token, user.getEmail(), user.getRole().name());
    }




    @Override
    public List<UserDTO> retrieveAllUsers() {
        return ((List<User>) userRepository.findAll())
                .stream()
                .filter(user -> user.getId() != 1) // exclure l'utilisateur avec l'ID 1
                .map(UserDTO::fromEntity)
                .collect(Collectors.toList());
    }


    @Override
    public UserDTO RetrieveUser(long idUser) {
        return userRepository.findById(idUser)
                .map(UserDTO::fromEntity)
                .orElse(null);
    }

    @Override
    public void RemoveUser(long idUser) {
        userRepository.deleteById(idUser);


    }

    @Override
    public void desactiverUser(Long idUser, Long currentUserId) {
        User user = userRepository.findById(idUser)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id : " + idUser));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));
        user.setStatus(UserStatus.INACTIF);
        user.setIsactive(false);
        userRepository.save(user);
        // Enregistrement dans l'historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Désactivation")
                .details("L'utilisateur " + currentUser.getNom() + " a désactivé l'utilisateur "
                        + user.getNom() + " " + user.getPrenom())
                .build();
        actionHistoriqueService.createActionHistorique(action);
        log.info("Utilisateur avec ID {} a été désactivé.", idUser);
    }
    @Override
    public void activerUser(Long idUser, Long currentUserId) {
        User user = userRepository.findById(idUser)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id : " + idUser));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));
        user.setStatus(UserStatus.ACTIF);
        user.setIsactive(true);
        userRepository.save(user);
        // Enregistrement dans l'historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Désactivation")
                .details("L'utilisateur " + currentUser.getNom() + " a désactivé l'utilisateur "
                        + user.getNom() + " " + user.getPrenom())
                .build();
        actionHistoriqueService.createActionHistorique(action);
        log.info("Utilisateur avec ID {} a été activé.", idUser);
    }

    @Override
    public User updateUser(long idUser, User newUser, Long idCreateur) {
        User existingUser = userRepository.findById(idUser).orElse(null);

        if (existingUser != null) {
            // Récupérer l'utilisateur qui effectue la modification
            User currentuser = userRepository.findById(idCreateur).orElse(null);

            newUser.setId(idUser);
            newUser.setDatecreation(existingUser.getDatecreation());
            newUser.setDerniereconnexion(existingUser.getDerniereconnexion());
            newUser.setCreePar(existingUser.getCreePar());
            User updatedUser = userRepository.save(newUser);

            // ✅ Enregistrement dans l'historique
            if (currentuser != null) {
                ActionHistorique action = ActionHistorique.builder()
                        .userId(currentuser.getId()) // ID du modificateur
                        .dateAction(LocalDateTime.now())
                        .typeAction("Modification")
                        .details("L'utilisateur " + currentuser.getNom() + " a modifié l'utilisateur : "
                                + newUser.getNom() + " " + newUser.getPrenom())
                        .build();
                actionHistoriqueService.createActionHistorique(action);
            }

            return updatedUser;
        }

        return null;
    }


    @Override
    public User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }


    @Override
    public User creeruser1(User user, Long idCreateur) {
        userRepository.findByEmail(user.getEmail())
                .ifPresent(existingUser -> {
                    throw new EmailAlreadyUsedException("Cet email est déjà utilisé");
                });

        String plainPassword = user.getPassword();
        user.setPassword(passwordEncoder.encode(plainPassword));
        user.setStatus(user.getStatus() != null ? user.getStatus() : UserStatus.ACTIF);
        user.setIsactive(true);

        // Associer l'utilisateur créateur
        User createur = userRepository.findById(idCreateur)
                .orElseThrow(() -> new RuntimeException("Créateur introuvable"));
        user.setCreePar(createur);

        User newUser = userRepository.save(user);

        // Envoi de l'e-mail avec mot de passe en clair
        mailService.sendEmail(newUser.getEmail(), plainPassword);

        // Enregistrement dans l'historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(createur.getId()) // on utilise l'id du créateur
                .dateAction(LocalDateTime.now())
                .typeAction("Création")
                .details("L'utilisateur " + createur.getNom() + " a créé un nouvel utilisateur : "
                        + newUser.getNom() + " " + newUser.getPrenom())
                .build();
        actionHistoriqueService.createActionHistorique(action);

        return newUser;
    }


    @Override
    public User signup1(User user, Long idCreateur) {
        // Vérification de l'email
        userRepository.findByEmail(user.getEmail())
                .ifPresent(existingUser -> {
                    throw new EmailAlreadyUsedException("Cet email est déjà utilisé");
                });

        // Hachage du mot de passe
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Valeurs par défaut
        user.setRole(user.getRole() != null ? user.getRole() : Role.USER);
        user.setStatus(user.getStatus() != null ? user.getStatus() : UserStatus.ACTIF);

        user.setIsactive(true);
        // Associer l'utilisateur créateur
        User createur = userRepository.findById(idCreateur)
                .orElseThrow(() -> new RuntimeException("Créateur introuvable"));
        user.setCreePar(createur);

        return userRepository.save(user);
    }

    

    public boolean changePassword(Long userId, String oldPassword, String newPassword) {
        // Vérifier si l'utilisateur existe
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

        // Vérifier si l'ancien mot de passe correspond
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Old password is incorrect");
        }

        // Mettre à jour le mot de passe
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return true;
    }
    @Override
    public long countUsers() {
        return userRepository.count();
    }



}