package com.example.workflow.ServiceImpl;

import com.example.workflow.Repository.UserRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Service
public class MailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private TemplateEngine templateEngine;

    @Autowired
    private UserRepository userRepository;

    public void sendEmail(String to, String password) {
        var userOpt = userRepository.findByEmail(to);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("Email address not found in our records.");
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            Context context = new Context();
            context.setVariable("username", userOpt.get().getNom());
            context.setVariable("email", to);
            context.setVariable("password", password); // mot de passe non haché
            context.setVariable("message", "Voici vos informations de connexion.");
            context.setVariable("footer", "Ceci est un message automatique. Merci de ne pas répondre.");

            String htmlContent = templateEngine.process("AdduserTemplate", context);

            helper.setFrom("hadilriabi123@gmail.com");
            helper.setTo(to);
            helper.setSubject("Bienvenue chez nous !");
            helper.setText(htmlContent, true);

            mailSender.send(mimeMessage);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }

}
