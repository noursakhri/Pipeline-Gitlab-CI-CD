package com.example.workflow.Controller;

import com.example.workflow.Entity.User;
import com.example.workflow.Repository.UserRepository;
import com.example.workflow.ServiceImpl.PasswordResetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reset-password")
public class PasswordResetController {

    @Autowired
    private PasswordResetService passwordResetService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/forgot")
    public Boolean forgotPassword(@RequestParam("email") String email) {
        try {
            System.out.println(email);

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Email not found"));

            String token = passwordResetService.generateResetToken();
            passwordResetService.createPasswordResetTokenForUser(user, token);
            passwordResetService.sendPasswordResetEmail(email, token);

            return true ;
        } catch (Exception e) {
            return false ;
        }
    }

    @GetMapping("/validate-token")
    public ResponseEntity<?> validateToken(@RequestParam("token") String token) {
        try {
            boolean isValid = passwordResetService.validatePasswordResetToken(token);
            return ResponseEntity.ok(isValid);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/reset")
    public Boolean resetPassword(@RequestParam("token") String token,
                                           @RequestParam("newPassword") String newPassword) {
        try {
            passwordResetService.resetPassword(token, newPassword);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}