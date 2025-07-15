package com.example.workflow.CamundaServices;

import com.example.workflow.Entity.DocumentSoumis;
import com.example.workflow.Service.DocumentSoumisService;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ArchivageAutomatiqueService implements JavaDelegate {

    private final DocumentSoumisService documentSoumisService;

    @Override
    @Transactional
    public void execute(DelegateExecution execution) throws Exception {
        // Récupération des documents soumis dans cette relance
        List<Map<String, Object>> documentsSoumis = (List<Map<String, Object>>) execution.getVariable("documentsSoumis");

        if (documentsSoumis == null || documentsSoumis.isEmpty()) {
            throw new RuntimeException("Aucun document soumis trouvé dans les variables du processus");
        }

        // Archivage de chaque document de cette relance
        for (Map<String, Object> doc : documentsSoumis) {
            Long docId = Long.parseLong(doc.get("id").toString());
            documentSoumisService.archiveCamunda(docId);

            // Mise à jour du statut dans la variable du processus si nécessaire
            doc.put("archived", true);
        }

        // Mettre à jour la variable du processus
        execution.setVariable("documentsSoumis", documentsSoumis);
    }
}