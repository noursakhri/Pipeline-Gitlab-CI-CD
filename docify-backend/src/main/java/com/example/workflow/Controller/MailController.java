package com.example.workflow.Controller;

import com.example.workflow.ServiceImpl.MailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/mail")
public class MailController {

    @Autowired
    private MailService mailService;

    @PostMapping("/send")
    public ResponseEntity<?> sendEmail(
            @RequestParam("to") String to,
            @RequestParam("password") String password) {

        try {
            mailService.sendEmail(to, password);
            return ResponseEntity.ok("Email envoyé avec succès à " + to);
        } catch (Exception e) {
            System.err.println("Erreur lors de l'envoi de l'email : " + e.getMessage());
            return ResponseEntity.status(500).body("Échec de l'envoi de l'email.");
        }
    }



}
