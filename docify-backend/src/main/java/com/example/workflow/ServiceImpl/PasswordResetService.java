package com.example.workflow.ServiceImpl;

import com.example.workflow.Entity.User;
import com.example.workflow.Repository.UserRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Calendar;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;

@Service
public class PasswordResetService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private TemplateEngine templateEngine;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public void createPasswordResetTokenForUser(User user, String token) {
        user.setResetToken(token);
        // Token valide pour 24 heures
        Calendar cal = Calendar.getInstance();
        cal.add(Calendar.HOUR, 1);
        user.setTokenExpiration(cal.getTime());
        userRepository.save(user);
    }

    public String generateResetToken() {
        return UUID.randomUUID().toString();
    }

    public void sendPasswordResetEmail(String email, String token) throws MessagingException {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

        Context context = new Context();
        context.setVariable("token", token);
        // Modifiez cette ligne pour pointer vers votre frontend Angular
        context.setVariable("resetUrl", "http://localhost:4200/reinitialisermdp?token=" + token);
        String htmlContent = templateEngine.process("password-reset-email", context);

        helper.setFrom("hadilriabi123@gmail.com");
        helper.setTo(email);
        helper.setSubject("Réinitialisation de votre mot de passe");
        helper.setText(htmlContent, true);

        mailSender.send(mimeMessage);
    }

    public boolean validatePasswordResetToken(String token) {
        Optional<User> userOptional = userRepository.findByResetToken(token);
        if (userOptional.isEmpty()) {
            return false;
        }

        User user = userOptional.get();
        return !isTokenExpired(user.getTokenExpiration());
    }

    private boolean isTokenExpired(Date tokenExpiration) {
        return tokenExpiration.before(new Date());
    }

    public void resetPassword(String token, String newPassword) {
        User user = userRepository.findByResetToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid token"));

        if (isTokenExpired(user.getTokenExpiration())) {
            throw new RuntimeException("Token expired");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setTokenExpiration(null);
        userRepository.save(user);
    }
    public boolean changePassword(Long userId, String oldPassword, String newPassword) {
        // Récupérer l'utilisateur de la base de données
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        // Vérifier que l'ancien mot de passe correspond
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Ancien mot de passe incorrect");
        }

        // Hacher le nouveau mot de passe
        String encodedNewPassword = passwordEncoder.encode(newPassword);

        // Mettre à jour le mot de passe dans la base de données
        user.setPassword(encodedNewPassword);
        userRepository.save(user);

        return true;
    }
}