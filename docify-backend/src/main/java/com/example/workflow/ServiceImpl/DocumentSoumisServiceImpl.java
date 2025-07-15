package com.example.workflow.ServiceImpl;


import com.example.workflow.Entity.ActionHistorique;
import com.example.workflow.Entity.DocumentSoumis;
import com.example.workflow.Entity.User;
import com.example.workflow.Repository.ContactRepository;
import com.example.workflow.Repository.DocumentSoumisRepository;
import com.example.workflow.Repository.UserRepository;
import com.example.workflow.Service.ActionHistoriqueService;
import com.example.workflow.Service.DocumentSoumisService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

@Service
@RequiredArgsConstructor
@Slf4j
public class DocumentSoumisServiceImpl implements DocumentSoumisService {
    @Autowired
    private DocumentSoumisRepository documentSoumisRepository;

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private ContactRepository contactRepository;
    private final ActionHistoriqueService actionHistoriqueService;


    @Override
    public List<DocumentSoumis> retrieveAllDocSoumis() {
        return StreamSupport.stream(documentSoumisRepository.findAll().spliterator(), false)
                .filter(doc -> !doc.isDeleted() && !doc.isArchive()) // ✅ Non supprimés ET non archivés
                .collect(Collectors.toList());
    }


    @Override
    public List<DocumentSoumis> retrieveAllDocArchives() {
        return StreamSupport.stream(documentSoumisRepository.findAll().spliterator(), false)
                .filter(doc -> doc.isArchive() && !doc.isDeleted()) // ⚠️ Seulement les archivés non supprimés
                .collect(Collectors.toList());
    }


    @Override
    public void archiveDocSoumis(Long id, Long currentUserId) {
        DocumentSoumis doc = documentSoumisRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID " + id));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));
        doc.setArchive(true);
        documentSoumisRepository.save(doc);

        // Enregistrement dans l'historique des actions avec l'utilisateur courant
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Archivage")
                .details("L'utilisateur " + currentUser.getNom() + " a archivé le document soumis "+ doc.getFileName())
                .build();
        actionHistoriqueService.createActionHistorique(action);
    }

    @Override
    public void archiveCamunda(Long id) {
        DocumentSoumis doc = documentSoumisRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID " + id));

        doc.setArchive(true);
        documentSoumisRepository.save(doc);

    }

    @Override
    public void restaurerDocSoumis(Long id, Long currentUserId) {
        DocumentSoumis doc = documentSoumisRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID " + id));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));
        doc.setArchive(false);
        documentSoumisRepository.save(doc);

        // Enregistrement dans l'historique des actions avec l'utilisateur courant
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Restauration")
                .details("L'utilisateur " + currentUser.getNom() + " a restauré le document soumis "+ doc.getFileName())
                .build();
        actionHistoriqueService.createActionHistorique(action);
    }





    @Override
    public void softDeleteDocSoumis(Long id, Long currentUserId) {
        DocumentSoumis doc = documentSoumisRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID " + id));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));
        doc.setDeleted(true);
        documentSoumisRepository.save(doc);

        // Enregistrement dans l'historique des actions avec l'utilisateur courant
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Suppression")
                .details("L'utilisateur " + currentUser.getNom() + " a supprimé le document soumis " + doc.getFileName())
                .build();
        actionHistoriqueService.createActionHistorique(action);
    }
    @Override
    public Map<String, Long> getDocStatsByStatus() {
        return StreamSupport.stream(documentSoumisRepository.findAll().spliterator(), false)
                .collect(Collectors.groupingBy(
                        documentSoumis -> documentSoumis.getDocumentStatus().name(), // ou `getStatus().toString()` si c’est un enum
                        Collectors.counting()
                ));
    }
    @Override
    public long countDocs() {
        return StreamSupport.stream(documentSoumisRepository.findAll().spliterator(), false)
                .filter(doc -> !doc.isDeleted() && !doc.isArchive()) // Ne compter que les non supprimés et non archivés
                .count();
    }

    @Override
    public DocumentSoumis getDocumentById(Long id) {
        log.info("Récupération du document avec l'ID: {}", id);

        if (id == null) {
            log.error("ID du document est null");
            throw new IllegalArgumentException("L'ID du document ne peut pas être null");
        }

        return documentSoumisRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Document non trouvé avec l'ID: {}", id);
                    return new RuntimeException("Document non trouvé avec l'ID: " + id);
                });
    }

}
