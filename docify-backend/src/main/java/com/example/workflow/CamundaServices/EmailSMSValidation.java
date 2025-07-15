package com.example.workflow.CamundaServices;

import com.example.workflow.Entity.Contact;
import com.example.workflow.Entity.SubmissionLink;
import com.example.workflow.Entity.Workflow;
import com.example.workflow.Repository.WorkflowRepository;
import com.example.workflow.Service.WorkflowService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.jsoup.Jsoup;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Service
public class EmailSMSValidation  implements JavaDelegate {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private TemplateEngine templateEngine;

    @Autowired
    private WorkflowRepository workflowRepository;
    @Autowired
    private SmsService smsService;
    @Autowired
    private WorkflowService workflowService;


    @Override
    public void execute(DelegateExecution execution) {
        System.out.println("Email et SMS de validation");
        Object workflowIdObj = execution.getVariable("workflowId");
        Long workflowId;
        if (workflowIdObj instanceof String) {
            workflowId = Long.parseLong((String) workflowIdObj);
        } else if (workflowIdObj instanceof Long) {
            workflowId = (Long) workflowIdObj;
        } else {
            throw new RuntimeException("Type inattendu pour workflowId: " + workflowIdObj.getClass());
        }

        Object contactIdObj = execution.getVariable("contactId");
        Long contactId;
        if (contactIdObj instanceof String) {
            contactId = Long.parseLong((String) contactIdObj);
        } else if (contactIdObj instanceof Long) {
            contactId = (Long) contactIdObj;
        } else {
            throw new RuntimeException("Type inattendu pour contactId: " + contactIdObj.getClass());
        }



        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé avec ID: " + workflowId));

        // Récupère le contact ciblé uniquement
        Contact contact = workflow.getContacts().stream()
                .filter(c -> c.getId().equals(contactId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec ID: " + contactId));



        // ✅ Envoi de l'e-mail si activé
        if (workflow.getEmailValidation() != null && !workflow.getEmailValidation().trim().isEmpty()) {
            try {
                MimeMessage mimeMessage = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

                Context context = new Context();
                context.setVariable("username", contact.getNom());
                context.setVariable("message", workflow.getEmailValidation());
                context.setVariable("footer", "Ceci est un message automatique. Merci de ne pas répondre.");

                String htmlContent = templateEngine.process("email-validation", context);

                helper.setFrom("hadilriabi123@gmail.com");
                helper.setTo(contact.getEmail());
                helper.setSubject("Validation des documents");
                helper.setText(htmlContent, true);

                mailSender.send(mimeMessage);
            } catch (MessagingException e) {
                throw new RuntimeException("Échec d'envoi à " + contact.getEmail(), e);
            }
        }

        // ✅ Envoi du SMS si activé
        if (workflow.getSmsValidation() != null && !workflow.getSmsValidation().trim().isEmpty()) {
            String plainText = Jsoup.parse(workflow.getSmsValidation()).text(); // Supprime les balises HTML

            try {
                String message = "Bonjour " + contact.getNom() + ", " + plainText +
                        " Nous vous informons que vos documents ont été validés avec succès.";

                smsService.sendSms(contact.getNumerotelephone(), message);
                System.out.println("SMS envoyé à " + contact.getNumerotelephone());
            } catch (Exception e) {
                throw new RuntimeException("Échec d'envoi SMS à " + contact.getNumerotelephone(), e);
            }
        }
    }



}
