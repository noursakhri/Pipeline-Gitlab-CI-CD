package com.example.workflow.ServiceImpl;

import com.example.workflow.DTO.WorkflowRequestDTO;
import com.example.workflow.Entity.*;
import com.example.workflow.Repository.*;
import com.example.workflow.Service.HistoriqueContactService;
import com.example.workflow.Service.WorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.MismatchingMessageCorrelationException;
import org.camunda.bpm.engine.ProcessEngine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;
import com.example.workflow.Service.ActionHistoriqueService;
import com.example.workflow.Entity.ActionHistorique;


@Service
@RequiredArgsConstructor
@Slf4j
public class WorkflowServiceImpl implements WorkflowService {
    @Autowired
    private WorkflowRepository workflowRepository;
    @Autowired
    private ContactRepository contactRepository;
    @Autowired
    private DocparamRepository docparamRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private DocumentSoumisRepository documentSoumisRepository;
    private final HistoriqueContactService historiqueContactService;


    @Value("${file.upload-dir}")
    private String uploadDir;
    @Autowired
    private SubmissionLinkRepository submissionLinkRepository;

    @Autowired
    private ProcessEngine processEngine;
    private final ActionHistoriqueService actionHistoriqueService;

    public Workflow creerWorkflow(Workflow workflowInput, Long createdById, List<Long> contactIds,
                                  List<Long> documentIds, List<Long> assignedUserIds) {
        // Associer le créateur
        User createdBy = userRepository.findById(createdById)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        workflowInput.setCreatedBy(createdBy);

        // Associer les utilisateurs assignés
        if (assignedUserIds != null && !assignedUserIds.isEmpty()) {
            List<User> assignedUsers = new ArrayList<>();
            userRepository.findAllById(assignedUserIds).forEach(assignedUsers::add);
            workflowInput.setUsersAssignes(assignedUsers);
        }

        // Associer les contacts
        if (contactIds != null && !contactIds.isEmpty()) {
            List<Contact> contacts = new ArrayList<>();
            contactRepository.findAllById(contactIds).forEach(contacts::add);
            workflowInput.setContacts(contacts);
        }

        // Associer les documents
        if (documentIds != null && !documentIds.isEmpty()) {
            List<Document_parametre> documents = new ArrayList<>();
            docparamRepository.findAllById(documentIds).forEach(documents::add);
            workflowInput.setDocumentsParametres(documents);
        }

        // Initialiser les dates
        workflowInput.setDateCreation(LocalDateTime.now());
        workflowInput.setDerniereModification(null);

        // Enregistrer le document paramètre
        Workflow savedworkflow = workflowRepository.save(workflowInput);

        // Enregistrer l'action historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(createdBy.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Création")  // Changé de "Suppression" à "Création" car c'est une création
                .details("L'utilisateur " + createdBy.getNom() + " a créé le workflow : " +
                        savedworkflow.getNom())
                .build();
        actionHistoriqueService.createActionHistorique(action);

        return savedworkflow;
    }



    @Override
    public List<Workflow> retrieveAllworkflows() {
        try {
            // CORRECTION : Récupération sécurisée avec gestion d'erreur
            List<Workflow> workflows = StreamSupport.stream(workflowRepository.findAll().spliterator(), false)
                    .filter(workflow -> !workflow.isDeleted())
                    .collect(Collectors.toList());

            log.info("Récupération de {} workflows", workflows.size());
            return workflows;

        } catch (Exception e) {
            log.error("Erreur lors de la récupération des workflows: {}", e.getMessage(), e);

            // Si l'erreur est liée aux SubmissionLinks, essayer une récupération alternative
            if (e.getMessage().contains("SubmissionLink")) {
                log.warn("Problème avec les SubmissionLinks détecté, récupération alternative...");
                return retrieveWorkflowsWithoutSubmissionLinks();
            }

            throw new RuntimeException("Erreur lors de la récupération des workflows: " + e.getMessage(), e);
        }
    }

    private List<Workflow> retrieveWorkflowsWithoutSubmissionLinks() {
        try {
            // Utiliser une requête JPQL pour éviter le chargement automatique des relations problématiques
            return workflowRepository.findAllWithoutSubmissionLinks();
        } catch (Exception e) {
            log.error("Erreur même avec la récupération alternative: {}", e.getMessage());
            // En dernier recours, retourner une liste vide
            return new ArrayList<>();
        }
    }

    @Override
    public Workflow retrieveWorkflow(Long workflowId) {
        return workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("workflow non trouvé avec l'ID " + workflowId));
    }

    @Override
    public void softDeleteWorkflow(Long id, Long currentUserId) {
        Workflow workflow = workflowRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("workflow non trouvé avec l'ID " + id));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));
        workflow.setDeleted(true);
        workflowRepository.save(workflow);
        // Enregistrement dans l'historique des actions avec l'utilisateur courant
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Suppression")
                .details("L'utilisateur " + currentUser.getNom() + " a supprimé le workflow " +
                        workflow.getNom() )
                .build();
        actionHistoriqueService.createActionHistorique(action);
    }

    public Workflow updateWorkflow(Long workflowId, WorkflowRequestDTO dto, Long currentUserId) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé avec l'ID " + workflowId));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));
        // ⚠️ Ne pas modifier le status ni le progrès
        // workflow.setStatus(dto.getStatus());
        // workflow.setProgres(dto.getProgres());

        // Mise à jour des autres champs
        workflow.setNom(dto.getNom());
        workflow.setDescription(dto.getDescription());
        workflow.setDuree(dto.getDuree());
        workflow.setNotificationsActives(dto.isNotificationsActives());

        // Notifications - Initiation
        workflow.setSmsInitiation(dto.getSmsInitiation());
        workflow.setEmailInitiation(dto.getEmailInitiation());

        // Notifications - Validation
        workflow.setSmsValidation(dto.getSmsValidation());
        workflow.setEmailValidation(dto.getEmailValidation());

        // Notifications - Relance
        workflow.setNombreDeRelance(dto.getNombreDeRelance());
        workflow.setSmsRelance(dto.getSmsRelance());
        workflow.setEmailRelance(dto.getEmailRelance());

        // Notifications - Clôture
        workflow.setSmsCloture(dto.getSmsCloture());
        workflow.setEmailCloture(dto.getEmailCloture());
        workflow.setArchivageAutomatiqueDesDocuments(dto.isArchivageAutomatiqueDesDocuments());

        // Associations
        if (dto.getCreatedById() != null) {
            User createdBy = userRepository.findById(dto.getCreatedById())
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + dto.getCreatedById()));
            workflow.setCreatedBy(createdBy);
        }

        if (dto.getUserAssignesIds() != null) {
            List<User> users = StreamSupport.stream(
                            userRepository.findAllById(dto.getUserAssignesIds()).spliterator(), false)
                    .collect(Collectors.toList());

            workflow.setUsersAssignes(users);

        }

        if (dto.getContactIds() != null) {
            List<Contact> contacts = StreamSupport.stream(
                            contactRepository.findAllById(dto.getContactIds()).spliterator(), false)
                    .collect(Collectors.toList());

            workflow.setContacts(contacts);

        }

        if (dto.getDocumentIds() != null) {
            List<Document_parametre> documents = StreamSupport.stream(
                            docparamRepository.findAllById(dto.getDocumentIds()).spliterator(), false)
                    .collect(Collectors.toList());

            workflow.setDocumentsParametres(documents);

        }

        // Mise à jour de la date de modification
        workflow.setDerniereModification(LocalDateTime.now());


        Workflow updatedWorkflow = workflowRepository.save(workflow);

        // Enregistrement dans l'historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Modification")
                .details("L'utilisateur " + currentUser.getNom() + " a modifié le workflow   " + updatedWorkflow.getNom()  )
                .build();
        actionHistoriqueService.createActionHistorique(action);

        return updatedWorkflow;
    }
    @Override
    public void updateWorkflowStatus(Long workflowId, WorkflowStatus status) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé"));
        workflow.setStatus(status); // Utilisation directe de l'enum
        workflowRepository.save(workflow);
    }
    @Override
    public void toggleNotifications(Long workflowId) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé"));
        workflow.setNotificationsActives(!workflow.isNotificationsActives()); // inverse l'état actuel
        workflowRepository.save(workflow);
    }



    @Override
    @Transactional
    public SubmissionLink generateSubmissionLink(Long workflowId, Long contactId, int expirationDays) {
        log.info("Génération d'un lien de soumission pour le workflow ID: {} et contact ID: {}", workflowId, contactId);

        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow non trouvé avec l'ID " + workflowId));

        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec l'ID " + contactId));

        // CORRECTION : Vérifier s'il existe déjà un lien pour cette combinaison workflow + contact
        Optional<SubmissionLink> existingLinkOpt = submissionLinkRepository.findByWorkflowIdAndContactId(workflowId, contactId);

        if (existingLinkOpt.isPresent()) {
            SubmissionLink existingLink = existingLinkOpt.get();
            log.info("Lien existant trouvé pour le workflow {} et contact {}: {}", workflowId, contactId, existingLink.getToken());

            // Vérifier si le lien est encore valide
            if (!existingLink.isExpired() && !existingLink.isUsed()) {
                log.info("Le lien existant est encore valide. Retour du lien existant.");
                return existingLink;
            } else {
                // CORRECTION : Le lien est expiré ou utilisé, gestion sécurisée
                log.info("Le lien existant est expiré ou utilisé. Gestion des documents associés et création d'un nouveau lien.");

                try {
                    // ÉTAPE 1 : Récupérer tous les documents associés à ce lien
                    List<DocumentSoumis> documentsAssocies = documentSoumisRepository.findBySubmissionLink(existingLink);

                    if (!documentsAssocies.isEmpty()) {
                        log.info("Trouvé {} documents associés au lien. Gestion des documents...", documentsAssocies.size());

                        if (existingLink.isExpired()) {
                            // OPTION 1 : Lien expiré - Suppression logique des documents
                            log.info("Suppression logique des documents associés au lien expiré");
                            for (DocumentSoumis doc : documentsAssocies) {
                                doc.setDeleted(true);
                                doc.setDateSuppression(LocalDateTime.now());
                                doc.setSubmissionLink(null); // Détacher du lien
                                documentSoumisRepository.save(doc);
                            }
                        } else if (existingLink.isUsed()) {
                            // OPTION 2 : Lien utilisé - Détacher seulement
                            log.info("Détachement des documents du lien utilisé");
                            for (DocumentSoumis doc : documentsAssocies) {
                                doc.setSubmissionLink(null); // Détacher du lien
                                documentSoumisRepository.save(doc);
                            }
                        }

                        // ÉTAPE 2 : Forcer la synchronisation avec la base de données
                        documentSoumisRepository.flush();
                        log.info("Documents traités et synchronisés avec la base de données");
                    }

                    // ÉTAPE 3 : Maintenant supprimer le lien en toute sécurité
                    submissionLinkRepository.delete(existingLink);
                    submissionLinkRepository.flush();
                    log.info("Lien existant supprimé avec succès");

                } catch (Exception e) {
                    log.error("Erreur lors de la gestion du lien existant: {}", e.getMessage(), e);
                    throw new RuntimeException("Erreur lors de la gestion du lien existant: " + e.getMessage(), e);
                }
            }
        }

        // ÉTAPE 4 : Créer un nouveau lien pour cette combinaison workflow + contact
        try {
            SubmissionLink newLink = SubmissionLink.createNew(workflow, contact, expirationDays);
            SubmissionLink savedLink = submissionLinkRepository.save(newLink);

            // CORRECTION : Vérifier que l'ID a été assigné
            if (savedLink.getId() == null) {
                log.error("Erreur: SubmissionLink sauvegardé sans ID!");
                throw new RuntimeException("Erreur lors de la sauvegarde du SubmissionLink");
            }

            log.info("Nouveau lien de soumission créé avec succès - ID: {}, Token: {}, Workflow: {}, Contact: {}",
                    savedLink.getId(), savedLink.getToken(), workflowId, contactId);
            return savedLink;

        } catch (Exception e) {
            log.error("Erreur lors de la création du lien de soumission: {}", e.getMessage());

            // Si erreur de contrainte d'unicité, récupérer le lien existant
            if (e.getMessage().contains("Duplicate entry") || e.getMessage().contains("unique constraint")) {
                log.warn("Contrainte d'unicité violée. Récupération du lien existant.");
                return submissionLinkRepository.findByWorkflowIdAndContactId(workflowId, contactId)
                        .orElseThrow(() -> new RuntimeException("Impossible de récupérer le lien existant"));
            }

            throw new RuntimeException("Erreur lors de la génération du lien de soumission: " + e.getMessage(), e);
        }
    }


    // NOUVELLE MÉTHODE : Supprimer un lien de soumission avec gestion des documents
    @Transactional
    public void deleteSubmissionLinkSafely(SubmissionLink submissionLink) {
        log.info("Suppression sécurisée du SubmissionLink ID: {}", submissionLink.getId());

        try {
            // Récupérer les documents associés
            List<DocumentSoumis> documentsAssocies = documentSoumisRepository.findBySubmissionLink(submissionLink);

            if (!documentsAssocies.isEmpty()) {
                log.info("Gestion de {} documents associés", documentsAssocies.size());

                for (DocumentSoumis doc : documentsAssocies) {
                    // Supprimer le fichier physique
                    if (doc.getFilePath() != null && !doc.getFilePath().isEmpty()) {
                        try {
                            Path filePath = Paths.get(doc.getFilePath());
                            Files.deleteIfExists(filePath);
                            log.info("Fichier supprimé: {}", filePath);
                        } catch (IOException e) {
                            log.warn("Impossible de supprimer le fichier: {}", e.getMessage());
                        }
                    }
                }

                // Supprimer les documents de la base
                documentSoumisRepository.deleteAll(documentsAssocies);
                log.info("Documents supprimés de la base de données");
            }

            // Supprimer le lien
            submissionLinkRepository.delete(submissionLink);
            submissionLinkRepository.flush();
            log.info("SubmissionLink supprimé avec succès");

        } catch (Exception e) {
            log.error("Erreur lors de la suppression sécurisée du SubmissionLink: {}", e.getMessage(), e);
            throw new RuntimeException("Erreur lors de la suppression du lien: " + e.getMessage(), e);
        }
    }

    // NOUVELLE MÉTHODE : Révoquer un lien de soumission spécifique avec gestion des documents
    @Transactional
    public void revokeSubmissionLinkForContact(Long workflowId, Long contactId) {
        try {
            Optional<SubmissionLink> link = submissionLinkRepository.findByWorkflowIdAndContactId(workflowId, contactId);

            if (link.isPresent()) {
                deleteSubmissionLinkSafely(link.get());
                log.info("Lien de soumission révoqué pour le workflow {} et contact {}", workflowId, contactId);
            } else {
                log.info("Aucun lien à révoquer pour le workflow {} et contact {}", workflowId, contactId);
            }
        } catch (Exception e) {
            log.error("Erreur lors de la révocation du lien: {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la révocation du lien: " + e.getMessage(), e);
        }
    }

    // NOUVELLE MÉTHODE : Révoquer tous les liens d'un workflow avec gestion des documents
    @Transactional
    public void revokeAllSubmissionLinksForWorkflow(Long workflowId) {
        try {
            List<SubmissionLink> links = submissionLinkRepository.findByWorkflowId(workflowId);

            if (!links.isEmpty()) {
                for (SubmissionLink link : links) {
                    deleteSubmissionLinkSafely(link);
                }
                log.info("Tous les liens de soumission révoqués pour le workflow {} ({} liens)", workflowId, links.size());
            } else {
                log.info("Aucun lien à révoquer pour le workflow {}", workflowId);
            }
        } catch (Exception e) {
            log.error("Erreur lors de la révocation des liens: {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la révocation des liens: " + e.getMessage(), e);
        }
    }

    // NOUVELLE MÉTHODE : Nettoyer les liens expirés avec leurs documents
    @Transactional
    public void cleanupExpiredSubmissionLinks() {
        log.info("Nettoyage des liens de soumission expirés");

        try {
            List<SubmissionLink> expiredLinks = submissionLinkRepository.findAll().stream()
                    .filter(SubmissionLink::isExpired)
                    .collect(Collectors.toList());

            log.info("Trouvé {} liens expirés à nettoyer", expiredLinks.size());

            for (SubmissionLink expiredLink : expiredLinks) {
                deleteSubmissionLinkSafely(expiredLink);
            }

            log.info("Nettoyage terminé: {} liens expirés supprimés", expiredLinks.size());

        } catch (Exception e) {
            log.error("Erreur lors du nettoyage des liens expirés: {}", e.getMessage(), e);
        }
    }

    // NOUVELLE MÉTHODE : Vérifier si un workflow a un lien actif pour un contact spécifique
    public boolean hasActiveSubmissionLinkForContact(Long workflowId, Long contactId) {
        try {
            return submissionLinkRepository.existsActiveByWorkflowIdAndContactId(workflowId, contactId);
        } catch (Exception e) {
            log.error("Erreur lors de la vérification du lien actif pour le workflow {} et contact {}: {}",
                    workflowId, contactId, e.getMessage());
            return false;
        }
    }

    // NOUVELLE MÉTHODE : Récupérer le lien actif d'un workflow pour un contact spécifique
    public Optional<SubmissionLink> getActiveSubmissionLinkForContact(Long workflowId, Long contactId) {
        try {
            Optional<SubmissionLink> link = submissionLinkRepository.findByWorkflowIdAndContactId(workflowId, contactId);

            if (link.isPresent()) {
                SubmissionLink submissionLink = link.get();
                if (!submissionLink.isExpired() && !submissionLink.isUsed()) {
                    return link;
                }
            }

            return Optional.empty();
        } catch (Exception e) {
            log.error("Erreur lors de la récupération du lien actif: {}", e.getMessage());
            return Optional.empty();
        }
    }

    // NOUVELLE MÉTHODE : Récupérer tous les liens actifs d'un workflow
    public List<SubmissionLink> getActiveSubmissionLinksForWorkflow(Long workflowId) {
        try {
            return submissionLinkRepository.findActiveByWorkflowId(workflowId);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des liens actifs pour le workflow {}: {}", workflowId, e.getMessage());
            return new ArrayList<>();
        }
    }

    @Override
    public DocumentSoumis uploadDocument(MultipartFile file, String documentId, String token) throws IOException {
        log.info("Début de l'upload du document {} avec le token {}", documentId, token);

        // CORRECTION : Récupérer et vérifier le SubmissionLink
        SubmissionLink link = submissionLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Lien de soumission non trouvé pour le token: " + token));

        log.info("SubmissionLink trouvé: ID={}, Token={}", link.getId(), link.getToken());

        if (link.isExpired()) {
            throw new RuntimeException("Le lien de soumission a expiré");
        }

        if (link.isUsed()) {
            throw new RuntimeException("Le lien de soumission a déjà été utilisé");
        }

        Workflow workflow = link.getWorkflow();
        Contact contact = link.getContact(); // Récupérer le contact associé au token

        log.info("Workflow associé: ID={}, Nom={}", workflow.getId(), workflow.getNom());

        // Normaliser le nom du fichier
        String fileName = StringUtils.cleanPath(file.getOriginalFilename());

        // Vérifier si le nom du fichier contient des caractères invalides
        if (fileName.contains("..")) {
            throw new IOException("Nom de fichier invalide: " + fileName);
        }

        // Générer un nom de fichier unique pour éviter les écrasements
        String uniqueFileName = UUID.randomUUID().toString() + "_" + fileName;

        // Créer le répertoire de téléchargement s'il n'existe pas
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Copier le fichier dans le répertoire de téléchargement
        Path filePath = uploadPath.resolve(uniqueFileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        log.info("Fichier sauvegardé: {}", filePath);

        // Trouver le document paramètre correspondant
        Document_parametre documentParametre = null;
        for (Document_parametre dp : workflow.getDocumentsParametres()) {
            System.out.println("dp id: " + dp.getId());
            System.out.println("document id: " + documentId);
            if (dp.getId().equals(Long.parseLong(documentId))) {
                documentParametre = dp;
                break;
            }
        }

        // CORRECTION : Créer l'entité DocumentSoumis avec vérifications
        DocumentSoumis document = new DocumentSoumis();
        document.setType(documentId);
        document.setFileName(fileName);
        document.setFormat(file.getContentType());
        document.setFileSize(formatFileSize(file.getSize()));
        document.setFilePath(filePath.toString());
        document.setUploaded(true);
        document.setDateUpload(LocalDateTime.now());

        // IMPORTANT : Assigner le workflow ET le submissionLink
        document.setWorkflow(workflow);

        document.setContact(contact); // Associer le contact au document
        document.setSubmissionLink(link); // Associer également le lien de soumission
        document.setDocumentStatus(DocumentStatus.EN_ATTENTE);
        document.setEtatDocument(EtatDocument.TEMPORAIRE);

        // CORRECTION : Vérifier que le SubmissionLink a un ID valide
        if (link.getId() == null) {
            log.error("SubmissionLink ID est null! Rechargement depuis la base...");
            link = submissionLinkRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Impossible de recharger le SubmissionLink"));
        }
        System.out.println("documentParametre : " +documentParametre);
        // Stocker les informations du paramètre
        if (documentParametre != null) {
            document.setDocumentParametreId(documentParametre);
            document.setDocumentParametreNom(documentParametre.getNom());

            if (documentParametre.getFormatsAcceptes() != null) {
                document.setFormats(new ArrayList<>(documentParametre.getFormatsAcceptes()));
            }
        }


        try {
            // CORRECTION : Sauvegarder le document avec gestion d'erreur
            log.info("Sauvegarde du document en base de données...");
            DocumentSoumis savedDocument = documentSoumisRepository.save(document);
            log.info("Document sauvegardé avec succès: ID={}", savedDocument.getId());

            // Mettre à jour la progression du workflow
            //updateWorkflowProgress(workflow);

            return savedDocument;

        } catch (Exception e) {
            log.error("Erreur lors de la sauvegarde du document: {}", e.getMessage(), e);

            // Supprimer le fichier en cas d'erreur de sauvegarde
            try {
                Files.deleteIfExists(filePath);
                log.info("Fichier supprimé après erreur: {}", filePath);
            } catch (IOException ioException) {
                log.warn("Impossible de supprimer le fichier après erreur: {}", ioException.getMessage());
            }

            throw new RuntimeException("Erreur lors de la sauvegarde du document: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional
    public DocumentSoumis replaceDocument(Long documentId, MultipartFile newFile, String token) throws IOException {
        log.info("Remplacement du document ID: {} avec le token {}", documentId, token);

        // Vérifier le token
        SubmissionLink link = submissionLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Lien de soumission non trouvé"));

        if (link.isExpired()) {
            throw new RuntimeException("Le lien de soumission a expiré");
        }

        if (link.isUsed()) {
            throw new RuntimeException("Le lien de soumission a déjà été utilisé");
        }

        // Récupérer le document existant
        DocumentSoumis documentExistant = documentSoumisRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID: " + documentId));

        // Vérifier que le document appartient bien à ce lien de soumission
        if (!documentExistant.getSubmissionLink().getId().equals(link.getId())) {
            throw new RuntimeException("Ce document n'appartient pas à ce lien de soumission");
        }

        // SUPPRESSION LOGIQUE : Marquer l'ancien document comme supprimé
        documentExistant.setDeleted(true);
        documentExistant.setDateSuppression(LocalDateTime.now());

        // Sauvegarder l'ancien document avec le flag deleted
        documentSoumisRepository.save(documentExistant);
        log.info("Ancien document marqué comme supprimé: ID={}", documentExistant.getId());

        // CRÉER UN NOUVEAU DOCUMENT pour le nouveau fichier
        String fileName = StringUtils.cleanPath(newFile.getOriginalFilename());
        if (fileName.contains("..")) {
            throw new IOException("Nom de fichier invalide: " + fileName);
        }

        String uniqueFileName = UUID.randomUUID().toString() + "_" + fileName;
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        Path filePath = uploadPath.resolve(uniqueFileName);
        Files.copy(newFile.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Créer le nouveau document
        DocumentSoumis nouveauDocument = new DocumentSoumis();
        nouveauDocument.setType(documentExistant.getType()); // Même type que l'ancien
        nouveauDocument.setFileName(fileName);
        nouveauDocument.setFormat(newFile.getContentType());
        nouveauDocument.setFileSize(formatFileSize(newFile.getSize()));
        nouveauDocument.setFilePath(filePath.toString());
        nouveauDocument.setUploaded(true);
        nouveauDocument.setDateUpload(LocalDateTime.now());
        nouveauDocument.setWorkflow(documentExistant.getWorkflow());
        nouveauDocument.setContact(documentExistant.getContact());
        nouveauDocument.setSubmissionLink(link);
        nouveauDocument.setDocumentStatus(DocumentStatus.EN_ATTENTE);
        nouveauDocument.setEtatDocument(EtatDocument.TEMPORAIRE);
        nouveauDocument.setDeleted(false); // Nouveau document actif

        // Copier les informations du paramètre
        nouveauDocument.setDocumentParametreId(documentExistant.getDocumentParametreId());
        nouveauDocument.setDocumentParametreNom(documentExistant.getDocumentParametreNom());
        if (documentExistant.getFormats() != null) {
            nouveauDocument.setFormats(new ArrayList<>(documentExistant.getFormats()));
        }

        // Sauvegarder le nouveau document
        DocumentSoumis savedDocument = documentSoumisRepository.save(nouveauDocument);

        // Mettre à jour la référence dans l'ancien document
        documentExistant.setRemplacePar(savedDocument.getId());
        documentSoumisRepository.save(documentExistant);

        log.info("Nouveau document créé avec succès: ID={}, remplace l'ancien ID={}",
                savedDocument.getId(), documentExistant.getId());

        return savedDocument;
    }

    @Override
    public List<DocumentSoumis> getDocumentsBySubmissionToken(String token) {
        log.info("Récupération des documents pour le token: {}", token);

        SubmissionLink link = submissionLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Lien de soumission non trouvé"));

        if (link.isExpired()) {
            throw new RuntimeException("Le lien de soumission a expiré");
        }

        log.info("Récupération des documents actifs pour le SubmissionLink ID: {}", link.getId());

        // CORRECTION : Récupérer seulement les documents actifs (non supprimés)
        List<DocumentSoumis> documents = documentSoumisRepository.findBySubmissionLinkAndDeletedFalse(link);
        log.info("Nombre de documents actifs trouvés: {}", documents.size());

        return documents;
    }

    @Override
    public Workflow getWorkflowBySubmissionToken(String token) {
        SubmissionLink link = submissionLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Lien de soumission non trouvé"));

        if (link.isExpired()) {
            throw new RuntimeException("Le lien de soumission a expiré");
        }

        return link.getWorkflow();
    }

    @Override
    public boolean validateSubmissionToken(String token) {
        try {
            SubmissionLink link = submissionLinkRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Lien de soumission non trouvé"));

            return !link.isExpired() && !link.isUsed();
        } catch (Exception e) {
            return false;
        }
    }

    // Méthode utilitaire pour mettre à jour la progression du workflow
    private void updateWorkflowProgress(Workflow workflow) {
        // Calculer le nombre de documents requis
        int requiredDocuments = workflow.getDocumentsParametres().size();

        // Si aucun document n'est requis, la progression est à 100%
        if (requiredDocuments == 0) {
            workflow.setProgres(100);
            return;
        }

        // Compter les documents soumis pour ce workflow
        int submittedDocuments = (int) documentSoumisRepository.findByWorkflow(workflow).stream()
                .filter(DocumentSoumis::isUploaded)
                .count();

        // Calculer la progression en pourcentage
        float progress = ((float) submittedDocuments / requiredDocuments) * 100;
        workflow.setProgres(progress);
        workflowRepository.save(workflow);
    }

    private String formatFileSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        int exp = (int) (Math.log(bytes) / Math.log(1024));
        String pre = "KMGTPE".charAt(exp-1) + "";
        return String.format("%.1f %sB", bytes / Math.pow(1024, exp), pre);
    }

    @Override
    public void deleteDocument(Long documentId) throws IOException {
        // Récupérer le document à supprimer
        DocumentSoumis document = documentSoumisRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'ID: " + documentId));

        // Supprimer le fichier physique
        if (document.getFilePath() != null && !document.getFilePath().isEmpty()) {
            Path filePath = Paths.get(document.getFilePath());
            try {
                Files.deleteIfExists(filePath);
                log.info("Fichier supprimé: {}", filePath);
            } catch (IOException e) {
                log.error("Erreur lors de la suppression du fichier: {}", e.getMessage());
                throw new IOException("Erreur lors de la suppression du fichier: " + e.getMessage());
            }
        }


        Workflow workflow = document.getWorkflow();
        if (workflow != null) {
            // Supprimer le document de la liste des documents soumis du workflow
            workflow.getDocumentsSoumis().remove(document);

            // Sauvegarder le workflow mis à jour
            workflowRepository.save(workflow);
        }

        // Supprimer le document de la base de données
        documentSoumisRepository.delete(document);
        log.info("Document supprimé avec succès: ID {}", documentId);
    }

    @Override
    public Workflow finalizeSubmission(String token, List<Map<String, Object>> documentInfo, String note) {
        SubmissionLink submissionLink = null;
        Workflow workflow = null;

        try {
            log.info("Début de la finalisation de la soumission pour le token: {}", token);

            submissionLink = submissionLinkRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Lien de soumission non trouvé"));

            if (submissionLink.isExpired()) {
                throw new RuntimeException("Le lien de soumission a expiré");
            }

            if (submissionLink.isUsed()) {
                throw new RuntimeException("Ce lien de soumission a déjà été utilisé");
            }

            workflow = submissionLink.getWorkflow();
            LocalDateTime now = LocalDateTime.now();

            // CORRECTION : Récupérer seulement les documents actifs (non supprimés)
            List<DocumentSoumis> documentsExistants = documentSoumisRepository.findBySubmissionLinkAndDeletedFalse(submissionLink);
            List<Document_parametre> documentsRequis = workflow.getDocumentsParametres();

            log.info("Documents existants trouvés: {}", documentsExistants.size());
            log.info("Documents requis: {}", documentsRequis.size());

            // CORRECTION : Vérifier le nombre de documents actifs au lieu du total
            if (documentInfo.size() != documentsRequis.size()) {
                log.error("Nombre de documents fournis: {}, Nombre de documents requis: {}",
                        documentInfo.size(), documentsRequis.size());
                throw new RuntimeException("Tous les documents requis ne sont pas fournis");
            }

            for (Map<String, Object> docInfo : documentInfo) {
                String documentName = (String) docInfo.get("name");
                String fileName = (String) docInfo.get("fileName");

                log.info("Traitement du document: name={}, fileName={}", documentName, fileName);

                if (documentName == null || fileName == null) {
                    throw new RuntimeException("Informations manquantes pour le document: " + documentName);
                }

                // CORRECTION : Recherche améliorée avec plusieurs critères
                Optional<DocumentSoumis> documentOpt = documentsExistants.stream()
                        .filter(doc -> {
                            boolean typeMatch = false;
                            boolean fileNameMatch = doc.getFileName().equals(fileName);
                            boolean isUploaded = doc.isUploaded();

                            // Vérifier la correspondance par nom de type de document
                            if (doc.getDocumentParametreNom() != null) {
                                typeMatch = doc.getDocumentParametreNom().equals(documentName);
                            }

                            // Si pas de correspondance par nom, essayer par ID du paramètre
                            if (!typeMatch && doc.getDocumentParametreId() != null) {
                                Document_parametre param = doc.getDocumentParametreId();
                                if (param.getTypeDocument() != null) {
                                    typeMatch = param.getTypeDocument().equals(documentName);
                                }
                            }

                            // Fallback : vérifier si le type correspond directement
                            if (!typeMatch) {
                                typeMatch = doc.getType().equals(documentName);
                            }

                            log.debug("Document ID={}: typeMatch={}, fileNameMatch={}, isUploaded={}",
                                    doc.getId(), typeMatch, fileNameMatch, isUploaded);

                            return typeMatch && fileNameMatch && isUploaded;
                        })
                        .findFirst();

                if (!documentOpt.isPresent()) {
                    // AMÉLIORATION : Diagnostic détaillé en cas d'échec
                    log.error("Document non trouvé pour: name={}, fileName={}", documentName, fileName);
                    log.error("Documents disponibles:");
                    for (DocumentSoumis doc : documentsExistants) {
                        log.error("  - ID={}, Type={}, ParametreNom={}, FileName={}, Uploaded={}",
                                doc.getId(), doc.getType(), doc.getDocumentParametreNom(),
                                doc.getFileName(), doc.isUploaded());
                    }
                    throw new RuntimeException("Document non trouvé ou non uploadé: " + documentName + " (fichier: " + fileName + ")");
                }

                DocumentSoumis document = documentOpt.get();
                document.setEtatDocument(EtatDocument.SOUMIS);
                document.setNote(note);
                document.setDatesoumission(now);
                documentSoumisRepository.save(document);

                log.info("Document finalisé: ID={}, Type={}, FileName={}",
                        document.getId(), document.getType(), document.getFileName());
            }

            submissionLink.setUsed(true);
            submissionLink.setUsedDate(now);
            submissionLinkRepository.save(submissionLink);
            // --- Ajout HistoriqueContact ---
            HistoriqueContact action = HistoriqueContact.builder()
                    .contactId(submissionLink.getContact().getId())
                    .dateAction(LocalDateTime.now())
                    .typeAction("Soumission des documents")
                    .details("Le contact a soumis ses documents avec succès")
                    .build();
            historiqueContactService.createActionHistorique(action);

            log.info("Soumission finalisée avec succès pour le workflow ID: {} par le contact ID: {}",
                    workflow.getId(), submissionLink.getContact().getId());

            // Création de copies finales des variables pour l'expression lambda
            final Long contactId = submissionLink.getContact().getId();
            final Long workflowId = workflow.getId();
            final String finalBusinessKey = "workflow_" + workflowId + "_contact_" + contactId;
            final List<Map<String, Object>> finalDocumentsSubmisVars = documentsExistants.stream()
                    .filter(doc -> doc.getEtatDocument() == EtatDocument.SOUMIS && !doc.isDeleted())
                    .map(doc -> {
                        Map<String, Object> docMap = new HashMap<>();
                        docMap.put("id", doc.getId());
                        docMap.put("type", doc.getDocumentParametreId().getTypeDocument());
                        docMap.put("file_path", doc.getFilePath());
                        docMap.put("document_name", doc.getDocumentParametreNom());
                        return docMap;
                    })
                    .collect(Collectors.toList());

            // DÉCLENCHEMENT ASYNCHRONE DE LA VALIDATION
            CompletableFuture.runAsync(() -> {
                try {
                    Thread.sleep(1000);

                    Map<String, Object> variables = new HashMap<>();
                    variables.put("contactId", contactId);
                    variables.put("workflowId", workflowId);
                    variables.put("documentsSoumis", finalDocumentsSubmisVars);

                    processEngine.getRuntimeService()
                            .createMessageCorrelation("soumission")
                            .processInstanceBusinessKey(finalBusinessKey)
                            .setVariables(variables)
                            .correlateAll();

                    log.info("Message boundary event 'soumission' déclenché avec succès (asynchrone)");
                } catch (MismatchingMessageCorrelationException e) {
                    log.error("Aucune instance de processus en attente du message 'soumission' pour le workflow ID: {}", workflowId);
                } catch (Exception e) {
                    log.error("Erreur asynchrone lors du déclenchement de la validation", e);
                }
            });

            return workflowRepository.save(workflow);

        } catch (Exception e) {
            log.error("Erreur lors de la finalisation de la soumission pour le token: {}", token, e);
            throw new RuntimeException("Erreur lors de la finalisation de la soumission: " + e.getMessage(), e);
        }
    }





    @Override
    public Workflow saveDocuments(String token, MultipartFile[] files,
                                  List<Map<String, String>> documentInfo,
                                  String note) throws IOException {
        SubmissionLink link = submissionLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Lien de soumission non trouvé"));

        if (link.isExpired()) {
            throw new RuntimeException("Le lien de soumission a expiré");
        }

        Workflow workflow = link.getWorkflow();



        if (files != null) {
            for (int i = 0; i < files.length; i++) {
                MultipartFile file = files[i];
                Map<String, String> info = documentInfo.get(i);

                String fileName = StringUtils.cleanPath(file.getOriginalFilename());
                String uniqueFileName = UUID.randomUUID().toString() + "_" + fileName;

                Path uploadPath = Paths.get(uploadDir);
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }

                Path filePath = uploadPath.resolve(uniqueFileName);
                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

                // CORRECTION : Même logique que dans uploadDocument
                Document_parametre documentParametre = null;
                System.out.println("workflow documentParametre: " + workflow.getDocumentsParametres());
                for (Document_parametre dp : workflow.getDocumentsParametres()) {
                    if (dp.getNom().equals(info.get("name"))) {
                        documentParametre = dp;
                        break;
                    }
                }

                DocumentSoumis document = new DocumentSoumis();
                document.setType(info.get("name"));
                document.setFileName(info.get("fileName"));
                document.setFormat(file.getContentType());
                document.setFileSize(formatFileSize(file.getSize()));
                document.setFilePath(filePath.toString());
                document.setUploaded(true);
                document.setDateUpload(LocalDateTime.now());
                document.setWorkflow(workflow);
                document.setEtatDocument(EtatDocument.SOUMIS);
                document.setNote(note);

                System.out.println("documentParametre : " + documentParametre);
                // CORRECTION : Stocker seulement l'ID et le nom
                if (documentParametre != null) {
                    document.setDocumentParametreId(documentParametre);
                    document.setDocumentParametreNom(documentParametre.getNom());

                    if (documentParametre.getFormatsAcceptes() != null) {
                        document.setFormats(new ArrayList<>(documentParametre.getFormatsAcceptes()));
                    }
                }

                documentSoumisRepository.save(document);
            }
        }

        link.setUsed(true);
        submissionLinkRepository.save(link);

        updateWorkflowProgress(workflow);
        return workflowRepository.save(workflow);
    }

    @Override
    public Map<String, Long> getWorkflowStatsByStatus() {
        return StreamSupport.stream(workflowRepository.findAll().spliterator(), false)
                .collect(Collectors.groupingBy(
                        workflow -> workflow.getStatus().name(), // ou `getStatus().toString()` si c’est un enum
                        Collectors.counting()
                ));
    }
    @Override
    public long countWorkflows() {
        return workflowRepository.countByDeletedFalse();
    }

}
