package com.example.workflow.ServiceImpl;

import com.example.workflow.Entity.Document_parametre;
import com.example.workflow.Entity.User;
import com.example.workflow.Repository.DocparamRepository;
import com.example.workflow.Repository.UserRepository;
import com.example.workflow.Service.ActionHistoriqueService;
import com.example.workflow.Entity.ActionHistorique;

import com.example.workflow.Service.DocparamService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

@Service
@RequiredArgsConstructor
@Slf4j
public class DocparamServiceImpl implements DocparamService {
    @Autowired
    private DocparamRepository docparamRepository;

    @Autowired
    private UserRepository userRepository;
    private final ActionHistoriqueService actionHistoriqueService;


    @Override
    public Document_parametre creerdocparam(Long userId, Document_parametre documentParametre) {
        // Récupérer l'utilisateur en fonction de l'ID
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + userId));

        // Associer l'utilisateur au document paramètre
        documentParametre.setUser(user);

        // Enregistrer le document paramètre
        Document_parametre savedDocument = docparamRepository.save(documentParametre);

        // Enregistrer l'action historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(user.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Création")  // Changé de "Suppression" à "Création" car c'est une création
                .details("L'utilisateur " + user.getNom() + " a créé le document paramétré : " +
                        documentParametre.getNom() + " " + documentParametre.getTypeDocument())
                .build();
        actionHistoriqueService.createActionHistorique(action);

        return savedDocument;
    }
    @Override
    public List<Document_parametre> retrieveAllDocParams() {
        return StreamSupport.stream(docparamRepository.findAll().spliterator(), false)
                .filter(doc -> !doc.isDeleted()) // ⚠️ Ne garde que ceux non supprimés
                .collect(Collectors.toList());
    }


    @Override
    public Document_parametre retrieveDocParam(Long docaramId) {
        return docparamRepository.findById(docaramId)
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec l'ID " + docaramId));
    }


    @Override
    public Document_parametre updateDocParam(long idContact, Document_parametre documentParametre, Long currentUserId) {
        Document_parametre existingDocparametre = docparamRepository.findById(idContact)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID " + idContact));

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));

        // Copie des champs modifiables
        existingDocparametre.setNom(documentParametre.getNom());
        existingDocparametre.setDescription(documentParametre.getDescription());
        existingDocparametre.setFormat(documentParametre.getFormat());
        existingDocparametre.setTypeDocument(documentParametre.getTypeDocument());

        // Mise à jour de la date de modification
        existingDocparametre.setDernieremodification(LocalDateTime.now());

        Document_parametre updatedDoc = docparamRepository.save(existingDocparametre);

        // Enregistrement dans l'historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Modification")
                .details("L'utilisateur " + currentUser.getNom() + " a modifié le document paramètre  " + updatedDoc.getNom()  + " " + documentParametre.getTypeDocument())
                .build();
        actionHistoriqueService.createActionHistorique(action);

        return updatedDoc;
    }



    @Override
    public void softDeleteDocParam(Long docId, Long currentUserId) {
        Document_parametre doc = docparamRepository.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID " + docId));

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));

        doc.setDeleted(true);
        doc.setDernieremodification(LocalDateTime.now());
        docparamRepository.save(doc);

        // Enregistrement dans l'historique des actions avec l'utilisateur courant
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Suppression")
                .details("L'utilisateur " + currentUser.getNom() + " a supprimé le document paramètre " +
                        doc.getNom() + " " + doc.getTypeDocument())
                .build();
        actionHistoriqueService.createActionHistorique(action);
    }

}
