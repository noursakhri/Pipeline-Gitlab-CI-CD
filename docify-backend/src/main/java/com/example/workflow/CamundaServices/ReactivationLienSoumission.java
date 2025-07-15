package com.example.workflow.CamundaServices;

import com.example.workflow.Entity.SubmissionLink;
import com.example.workflow.Repository.SubmissionLinkRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ReactivationLienSoumission implements JavaDelegate {

    private final SubmissionLinkRepository submissionLinkRepository;

    @Override
    @Transactional
    public void execute(DelegateExecution execution) throws Exception {
        // Récupération du workflowId
        Object workflowIdObj = execution.getVariable("workflowId");
        Long workflowId = parseId(workflowIdObj, "workflowId");

        // Récupération du contactId
        Object contactIdObj = execution.getVariable("contactId");
        Long contactId = parseId(contactIdObj, "contactId");

        // Récupération du lien de soumission
        SubmissionLink submissionLink = submissionLinkRepository.findByWorkflowIdAndContactId(workflowId, contactId)
                .orElseThrow(() -> new RuntimeException("Aucun lien de soumission trouvé pour ce workflow et ce contact"));

        // Réactivation du lien
        submissionLink.setUsed(false);
        submissionLink.setUsedDate(null);
        submissionLink.setExpirationDate(LocalDateTime.now().plusDays(7)); // Optionnel : prolonge la date de validité

        submissionLinkRepository.save(submissionLink);

        System.out.println("Lien de soumission réactivé pour le contact " + contactId + " et workflow " + workflowId);
    }

    private Long parseId(Object idObj, String name) {
        if (idObj instanceof Long) {
            return (Long) idObj;
        } else if (idObj instanceof String) {
            return Long.parseLong((String) idObj);
        } else {
            throw new RuntimeException("Type inattendu pour " + name + ": " + idObj);
        }
    }
}
