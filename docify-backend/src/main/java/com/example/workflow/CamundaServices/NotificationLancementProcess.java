package com.example.workflow.CamundaServices;


import com.example.workflow.Controller.NotificationController;
import com.example.workflow.Entity.Notification;
import com.example.workflow.Entity.User;
import com.example.workflow.Entity.Workflow;
import com.example.workflow.Repository.NotificationRepository;
import com.example.workflow.Repository.WorkflowRepository;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class NotificationLancementProcess implements JavaDelegate {
    @Autowired
    private WorkflowRepository workflowRepository;
    @Autowired
    private NotificationRepository notificationRepository;
    @Autowired
    private NotificationController notificationWebSocketController;

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        Object workflowIdObj = execution.getVariable("workflowId");
        Long workflowId;

        if (workflowIdObj instanceof Long) {
            workflowId = (Long) workflowIdObj;
        } else if (workflowIdObj instanceof String) {
            try {
                workflowId = Long.parseLong((String) workflowIdObj);
            } catch (NumberFormatException e) {
                throw new RuntimeException("workflowId ne peut pas être converti en Long : " + workflowIdObj);
            }
        } else {
            throw new RuntimeException("Type inattendu pour workflowId : " + workflowIdObj);
        }

        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé avec ID: " + workflowId));

        // ✅ Ne rien faire si notificationActive est false
        if (!Boolean.TRUE.equals(workflow.isNotificationsActives())) {
            System.out.println("Notifications désactivées pour ce workflow.");
            return;
        }

        String titre = "Lancement du process";
        String description = "Vous êtes assigné au workflow : " + workflow.getNom();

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
    }

}