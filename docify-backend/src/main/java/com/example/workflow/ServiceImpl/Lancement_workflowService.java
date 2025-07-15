package com.example.workflow.ServiceImpl;

import com.example.workflow.Entity.*;
import com.example.workflow.Repository.NotificationRepository;
import com.example.workflow.Repository.UserRepository;
import com.example.workflow.Repository.WorkflowProgressHistoryRepository;
import com.example.workflow.Repository.WorkflowRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.RuntimeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import com.example.workflow.Service.ActionHistoriqueService;
import com.example.workflow.Entity.ActionHistorique;

@Service
@RequiredArgsConstructor
@Slf4j
public class Lancement_workflowService {

    @Autowired
    private RuntimeService runtimeService;

    @Autowired
    private WorkflowRepository workflowRepository;

    @Autowired
    private WorkflowProgressHistoryRepository workflowProgressHistoryRepository;

    @Autowired
    private NotificationRepository notificationRepository;
    @Autowired
    private UserRepository userRepository;
    private final ActionHistoriqueService actionHistoriqueService;

    public void lancerWorkflowPourTousLesContacts(Long workflowId, Long currentUserId) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow introuvable"));

        // Vérification et conversion de la durée (jours vers minutes)
        if (workflow.getDuree() <= 0) {
            throw new IllegalArgumentException("La durée du workflow doit être positive");
        }
        // Convertir les jours en minutes pour Camunda (1 jour = 1440 minutes)
        int dureeEnMinutes = workflow.getDuree() * 1440;
        String dureeISO = convertDaysToISODuration(workflow.getDuree());

        // Calcul de la date de fin initiale (en ajoutant des jours)
        LocalDateTime dateFin = LocalDateTime.now().plusDays(workflow.getDuree());
        String dateFinISO = dateFin.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);

        // Initialisation des statistiques
        workflow.setNombreTermines(0);
        workflow.setProgres(0);
        workflow.setDateLancement(LocalDateTime.now());
        workflow.setStatus(WorkflowStatus.LANCE);

        // Sauvegarde de l'état initial
        WorkflowProgressHistory historyEntry = WorkflowProgressHistory.builder()
                .workflow(workflow)
                .progress(0)
                .timestamp(LocalDateTime.now())
                .build();
        workflowProgressHistoryRepository.save(historyEntry);
        workflowRepository.save(workflow);

        // Lancement des instances pour chaque contact
        for (Contact contact : workflow.getContacts()) {
            String businessKey = "workflow_" + workflowId + "_contact_" + contact.getId();

            Map<String, Object> variables = new HashMap<>();
            variables.put("workflowId", workflowId);
            variables.put("contactId", contact.getId());
            variables.put("workflow_duree", dureeISO); // Durée au format ISO (en jours)
            variables.put("date_fin_workflow", dateFinISO); // Date de fin fixe au format ISO
            // Pour Camunda, on utilise la durée en minutes
            variables.put("duree_en_minutes", dureeEnMinutes);

            runtimeService.startProcessInstanceByKey("Process_0o0lmwf", businessKey, variables);
        }

        log.info("Workflow {} lancé avec durée {} ({} jours), se terminant le {}",
                workflowId, dureeISO, workflow.getDuree(), dateFinISO);

        // Envoi des notifications si activées
        if (Boolean.TRUE.equals(workflow.isNotificationsActives())) {
            createNotificationsForAssignedUsers(workflow);
        }

        // Enregistrement dans l'historique
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));

        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Lancement")
                .details("L'utilisateur " + currentUser.getNom() + " a lancé le workflow " + workflow.getNom())
                .build();

        actionHistoriqueService.createActionHistorique(action);
        log.info("Utilisateur avec ID {} a lancé le workflow {}", currentUserId, workflow.getNom());
    }

    // Modification pour convertir des jours en format ISO Duration
    private String convertDaysToISODuration(int days) {
        return Duration.ofDays(days).toString();
    }

    private void createNotificationsForAssignedUsers(Workflow workflow) {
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
            log.info("Notification envoyée à {}", user.getEmail());
        }
    }
}