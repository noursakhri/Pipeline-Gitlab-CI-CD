package com.example.workflow.ServiceImpl;

import com.example.workflow.Entity.Contact;
import com.example.workflow.Entity.SubmissionLink;
import com.example.workflow.Entity.Workflow;
import com.example.workflow.Service.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {
    @Autowired
    private JavaMailSender mailSender;

    // Définir une adresse d'expéditeur par défaut
    private static final String DEFAULT_SENDER = "akram.thabet10@gmail.com";

    @Override
    public void sendSubmissionLink(SubmissionLink submissionLink, String baseUrl) {
        try {
            Workflow workflow = submissionLink.getWorkflow();
            Contact contact = submissionLink.getContact();

            String submissionUrl = baseUrl + "/soumission-documents/" + submissionLink.getToken();

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            // Définir explicitement l'adresse de l'expéditeur
            helper.setFrom(DEFAULT_SENDER);
            helper.setTo(contact.getEmail());
            helper.setSubject("Demande de soumission de documents - " + workflow.getNom());

            // Reste du code inchangé...
        } catch (MessagingException e) {
            log.error("Erreur lors de l'envoi de l'email de soumission", e);
            throw new RuntimeException("Erreur lors de l'envoi de l'email de soumission", e);
        }
    }
}