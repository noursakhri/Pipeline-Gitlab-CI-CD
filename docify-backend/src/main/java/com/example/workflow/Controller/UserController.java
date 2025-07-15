package com.example.workflow.Controller;

import com.example.workflow.Configuration.JwtUtil;
import com.example.workflow.DTO.*;
import com.example.workflow.Entity.User;
import com.example.workflow.Exception.InvalidCredentialsException;
import com.example.workflow.Service.UserService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@AllArgsConstructor
@Slf4j
@RequestMapping("api/users")
public class UserController {
    private final UserService userService;
    private final JwtUtil jwtUtil;


    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTORequest loginDTORequest) {
        try {
            LoginDTOResponse response = userService.login(loginDTORequest);
            return ResponseEntity.ok(response);
        } catch (InvalidCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Erreur serveur");
        }
    }

    @GetMapping("/RetrieveAllUsers")
    public List<UserDTO> retrieveAllUsers() {
        return userService.retrieveAllUsers();
    }

    @GetMapping("/RetrieveUser/{idUser}")
    public UserDTO RetrieveUser(@PathVariable("idUser") long idUser) {
        return userService.RetrieveUser(idUser);
    }



    @DeleteMapping("/RemoveUser/{idUser}")
    public void RemoveUser(@PathVariable("idUser") long idUser) {
        userService.RemoveUser(idUser);
    }

    @PutMapping("/desactiver/{idUser}")
    public ResponseEntity<String> desactiverUser(@PathVariable("idUser") long idUser,@RequestParam("currentuserId") Long currentuserId) {
        userService.desactiverUser(idUser,currentuserId);
        return ResponseEntity.ok("Utilisateur désactivé avec succès");
    }
    @PutMapping("/activer/{idUser}")
    public ResponseEntity<String> activerUser(@PathVariable("idUser") long idUser,@RequestParam("currentuserId") Long currentuserId) {
        userService.activerUser(idUser,currentuserId);
        return ResponseEntity.ok("Utilisateur activé avec succès");
    }

    @PutMapping("/updateUser/{idUser}")
    public User updateUser(@PathVariable("idUser") long idUser,@RequestBody User user,@RequestParam("currentuserId") Long currentuserId) {
        return userService.updateUser(idUser,user,currentuserId);
    }
    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        try {
            // Extraire le token du header (enlever "Bearer ")
            String jwtToken = authHeader.substring(7);
            String email = jwtUtil.extractUsername(jwtToken);

            User user = userService.getCurrentUser(email);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }


    @PostMapping("/creeruser1")
    public Boolean creeruser1(@RequestBody SignUpDTOResquest signUpDTOResquest) {
        try {
            User user = new User();
            user.setNom(signUpDTOResquest.getNom());
            user.setPrenom(signUpDTOResquest.getPrenom());
            user.setEmail(signUpDTOResquest.getEmail());
            user.setPassword(signUpDTOResquest.getPassword());
            user.setDatecreation(LocalDateTime.now());
            user.setRole(signUpDTOResquest.getRole());

            // Appeler le service avec l'id du créateur
            userService.creeruser1(user, signUpDTOResquest.getIdCreateur());

            return true;

        } catch (Exception e) {
            return false;
        }
    }


    @PostMapping("/signup1")
    public ResponseEntity<SignUpDTOResponse<?>> signup1(@RequestBody SignUpDTOResquest signUpDTOResquest) {
        try {
            User user = new User();
            user.setNom(signUpDTOResquest.getNom());
            user.setPrenom(signUpDTOResquest.getPrenom());
            user.setEmail(signUpDTOResquest.getEmail());
            user.setPassword(signUpDTOResquest.getPassword());
            user.setDatecreation(LocalDateTime.now());
            user.setRole(signUpDTOResquest.getRole());

            // Appeler le service avec l'id du créateur
            User newUser =userService.signup1(user, signUpDTOResquest.getIdCreateur());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(SignUpDTOResponse.success(newUser));

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(SignUpDTOResponse.error("Email déjà utilisé"));        }
    }


    @PutMapping("/change-password/{userId}")
    public ResponseEntity<String> changePassword(
            @PathVariable("userId") Long userId,
            @RequestBody ChangePasswordDTO changePasswordRequest){
        try {
            boolean result = userService.changePassword(userId, changePasswordRequest.getOldPassword(), changePasswordRequest.getNewPassword());
            if (result) {
                return ResponseEntity.ok("Password changed successfully");
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to change password");
            }
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    @GetMapping("/count")
    public ResponseEntity<Long> countUsers() {
        long count = userService.countUsers();
        return ResponseEntity.ok(count);
    }


}