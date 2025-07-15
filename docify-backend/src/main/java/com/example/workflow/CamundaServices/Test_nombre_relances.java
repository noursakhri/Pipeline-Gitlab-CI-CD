package com.example.workflow.CamundaServices;

import com.example.workflow.Entity.Workflow;
import com.example.workflow.Repository.WorkflowRepository;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;

@Service
public class Test_nombre_relances implements JavaDelegate {

    @Autowired
    private WorkflowRepository workflowRepository;

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        System.out.println("Début du test de relance et de durée...");

        // 🔹 Récupérer les IDs depuis les variables de process
        Long contactId = (Long) execution.getVariable("contactId");
        Long workflowId = (Long) execution.getVariable("workflowId");

        if (workflowId == null || contactId == null) {
            throw new RuntimeException("Variables 'workflowId' ou 'contactId' manquantes dans le process.");
        }

        // 🔹 Charger le workflow associé
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé avec ID : " + workflowId));

        LocalDateTime dateLancement = workflow.getDateLancement();
        int duree = workflow.getDuree(); // en jours
        long joursEcoules = Duration.between(dateLancement, LocalDateTime.now()).toDays();

        // 🔹 Variable propre au contact (chaque process gère un contact séparé)
        Integer relancesRestantes = (Integer) execution.getVariable("relancesRestantes");

        // Si première exécution, initialiser le nombre de relances
        if (relancesRestantes == null) {
            relancesRestantes = workflow.getNombreDeRelance();
        }

        System.out.println("Contact ID : " + contactId);
        System.out.println("Relances restantes : " + relancesRestantes);
        System.out.println("Jours écoulés depuis lancement : " + joursEcoules + " / Durée max : " + duree);

        // 🔹 Vérifier les deux conditions
        boolean peutRelancer = relancesRestantes > 0 && joursEcoules < duree;

        if (peutRelancer) {
            relancesRestantes--;
            execution.setVariable("relancesRestantes", relancesRestantes);
            System.out.println("Relance autorisée ➜ décrémentation : " + relancesRestantes);
        } else {
            System.out.println("Relance non autorisée ➜ aucune décrémentation.");
        }

        // 🔹 Enregistrer le résultat dans une variable locale Camunda
        execution.setVariableLocal("peutrelance", peutRelancer);
    }
}
