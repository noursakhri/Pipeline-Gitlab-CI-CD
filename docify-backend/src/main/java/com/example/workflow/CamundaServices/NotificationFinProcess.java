package com.example.workflow.CamundaServices;

import com.example.workflow.Controller.NotificationController;
import com.example.workflow.Entity.*;
import com.example.workflow.Repository.NotificationRepository;
import com.example.workflow.Repository.WorkflowProgressHistoryRepository;
import com.example.workflow.Repository.WorkflowRepository;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class NotificationFinProcess implements JavaDelegate {
    @Autowired
    private WorkflowRepository workflowRepository;
    @Autowired
    private NotificationRepository notificationRepository;
    @Autowired
    private NotificationController notificationWebSocketController;
    @Autowired
    private WorkflowProgressHistoryRepository workflowProgressHistoryRepository;

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        // Récupération du workflowId
        Object workflowIdObj = execution.getVariable("workflowId");
        Long workflowId;

        if (workflowIdObj instanceof Long) {
            workflowId = (Long) workflowIdObj;
        } else if (workflowIdObj instanceof String) {
            workflowId = Long.parseLong((String) workflowIdObj);
        } else {
            throw new RuntimeException("Type inattendu pour workflowId : " + workflowIdObj);
        }

        // Récupération du contactId
        Object contactIdObj = execution.getVariable("contactId");
        Long contactId;

        if (contactIdObj instanceof Long) {
            contactId = (Long) contactIdObj;
        } else if (contactIdObj instanceof String) {
            contactId = Long.parseLong((String) contactIdObj);
        } else {
            throw new RuntimeException("Type inattendu pour contactId : " + contactIdObj);
        }

        // Récupération du workflow et du contact
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé avec ID: " + workflowId));
        // ✅ Incrémenter le nombreTermines
        int actuels = workflow.getNombreTermines(); // nombre déjà terminés
        workflow.setNombreTermines(actuels + 1); // on incrémente

// calcul du pourcentage de progression
        int totalContacts = workflow.getContacts().size();  // nombre total de contacts dans le workflow

        if (totalContacts > 0) {
            float progression = ((float)(actuels + 1) / totalContacts) * 100; // en pourcentage
            workflow.setProgres(progression);
        } else {
            workflow.setProgres(0); // pas de contacts, progression à 0%
        }

        workflowRepository.save(workflow);
        System.out.println("Nombre terminés : " + workflow.getNombreTermines());
        System.out.println("Progression (%) : " + workflow.getProgres());
        // Vérifie si tous les contacts ont terminé
        if (workflow.getNombreTermines() >= totalContacts) {
            workflow.setStatus(WorkflowStatus.TERMINE); // ou TERMINÉ selon ton enum
        }
        workflowRepository.save(workflow);
        // Enregistrer dans l’historique de progression
        WorkflowProgressHistory historyEntry = WorkflowProgressHistory.builder()
                .workflow(workflow)
                .progress(workflow.getProgres())
                .timestamp(LocalDateTime.now())
                .build();

        workflowProgressHistoryRepository.save(historyEntry);


        // ✅ Ne rien faire si notificationActive est false
        if (!Boolean.TRUE.equals(workflow.isNotificationsActives())) {
            System.out.println("Notifications désactivées pour ce workflow.");
            return;
        }

        Contact contact = workflow.getContacts().stream()
                .filter(c -> c.getId().equals(contactId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec ID: " + contactId));

        // Message personnalisé
        String titre = "Fin du process";
        String description = contact.getPrenom() + " " + contact.getNom() + " a terminé le workflow : " + workflow.getNom();

        for (User user : workflow.getUsersAssignes()) {
            Notification notification = Notification.builder()
                    .title(titre)
                    .description(description)
                    .isread(false)
                    .createdAt(LocalDateTime.now())
                    .user(user)
                    .workflow(workflow)
                    .build();

            notificationRepository.save(notification);
            System.out.println("Notification enregistrée pour l'utilisateur : " + user.getEmail());
        }

        System.out.println("Notification envoyée : " + description);
    }
}
