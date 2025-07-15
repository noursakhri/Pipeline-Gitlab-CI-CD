package com.example.workflow.ServiceImpl;

import com.example.workflow.Entity.*;
import com.example.workflow.Repository.SubmissionLinkRepository;
import com.example.workflow.Repository.UserRepository;
import com.example.workflow.Repository.WorkflowRepository;
import com.example.workflow.Service.ActionHistoriqueService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.RuntimeService;
import org.camunda.bpm.engine.runtime.ProcessInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import com.example.workflow.Service.ActionHistoriqueService;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClotureWorkflowService {

    @Autowired
    private RuntimeService runtimeService;

    @Autowired
    private WorkflowRepository workflowRepository;

    @Autowired
    private SubmissionLinkRepository submissionLinkRepository; // 🔁 Injection du repository
    @Autowired
    private UserRepository userRepository;
    private final ActionHistoriqueService actionHistoriqueService;

    public void cloturerWorkflowPourTousLesContacts(Long workflowId, Long currentUserId) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow introuvable"));

        for (Contact contact : workflow.getContacts()) {
            String businessKey = "workflow_" + workflowId + "_contact_" + contact.getId();

            // 🔁 Clôture des instances Camunda
            List<ProcessInstance> instances = runtimeService.createProcessInstanceQuery()
                    .processInstanceBusinessKey(businessKey)
                    .active()
                    .list();

            if (!instances.isEmpty()) {
                for (ProcessInstance instance : instances) {
                    runtimeService.deleteProcessInstance(instance.getId(), "Clôture manuelle du workflow");
                    log.info("Processus avec businessKey {} et instanceId {} clôturé.", businessKey, instance.getId());
                }
            } else {
                log.info("Aucune instance active trouvée pour {}", businessKey);
            }

            // ✅ Désactivation du lien de soumission
            SubmissionLink submissionLink = submissionLinkRepository
                    .findByWorkflowIdAndContactId(workflowId, contact.getId())
                    .orElseThrow(() -> new RuntimeException("Aucun lien de soumission trouvé pour ce workflow et ce contact"));

            submissionLink.setUsed(true);
            submissionLink.setUsedDate(LocalDateTime.now());
            submissionLinkRepository.save(submissionLink);

            System.out.println("Lien de soumission désactivé pour le contact " + contact.getId() + " et workflow " + workflowId);
        }

        // ✅ Mise à jour du statut du workflow
        workflow.setStatus(WorkflowStatus.CLOTURE);
        workflowRepository.save(workflow);
        log.info("Le workflow {} a été marqué comme clôturé.", workflowId);
        // Enregistrement dans l'historique
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));

        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Clôture")
                .details("L'utilisateur " + currentUser.getNom() + " a clôturé le workflow " + workflow.getNom())
                .build();

        actionHistoriqueService.createActionHistorique(action);
        log.info("Utilisateur avec ID {} a lancé le workflow {}", currentUserId, workflow.getNom());
    }
}
