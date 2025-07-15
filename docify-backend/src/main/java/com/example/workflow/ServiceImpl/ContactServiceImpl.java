package com.example.workflow.ServiceImpl;


import com.example.workflow.Entity.*;
import com.example.workflow.Repository.ContactRepository;
import com.example.workflow.Repository.UserRepository;
import com.example.workflow.Repository.WorkflowRepository;
import com.example.workflow.Service.ContactService;
import com.opencsv.CSVReader;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStreamReader;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;
import com.example.workflow.Service.ActionHistoriqueService;


@Service
@RequiredArgsConstructor
@Slf4j
public class ContactServiceImpl implements ContactService {
    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private UserRepository userRepository;
    private final ActionHistoriqueService actionHistoriqueService;


    @Override
    public Contact creerContact(Long userId, Contact contact) {
        // Récupérer l'utilisateur en fonction de l'ID
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + userId));

        // Associer l'utilisateur au contact
        contact.setUser(user);

        Contact savedContact = contactRepository.save(contact);

        // Enregistrer l'action historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(user.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Création")  // Changé de "Suppression" à "Création" car c'est une création
                .details("L'utilisateur " + user.getNom() + " a créé un contact : " +
                        contact.getNom() + " " + contact.getPrenom())
                .build();
        actionHistoriqueService.createActionHistorique(action);
        // Enregistrer le contact
        return savedContact;
    }

    @Override
    public List<Contact> importerContactsDepuisFichier(Long userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + userId));

        String filename = file.getOriginalFilename();
        List<Contact> contacts = new ArrayList<>();

        // Set pour éliminer les doublons dans le fichier lui-même
        Set<String> uniquesDansFichier = new HashSet<>();

        try {
            if (filename != null && filename.endsWith(".csv")) {
                try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
                    String[] line;
                    boolean firstLine = true;

                    while ((line = reader.readNext()) != null) {
                        if (firstLine) {
                            firstLine = false;
                            continue;
                        }

                        if (estLigneValide(line)) {
                            Contact contact = creerContactDepuisTableau(line, user);
                            String key = buildUniqueKey(contact);
                            if (uniquesDansFichier.add(key)) { // n'ajoute que si la clé n'existe pas encore
                                contacts.add(contact);
                            }
                        }
                    }
                }
            } else if (filename != null && (filename.endsWith(".xlsx") || filename.endsWith(".xls"))) {
                Workbook workbook = WorkbookFactory.create(file.getInputStream());
                Sheet sheet = workbook.getSheetAt(0);
                boolean firstRow = true;

                for (Row row : sheet) {
                    if (firstRow) {
                        firstRow = false;
                        continue;
                    }

                    String[] values = new String[10];
                    for (int i = 0; i < 10; i++) {
                        Cell cell = row.getCell(i, Row.MissingCellPolicy.CREATE_NULL_AS_BLANK);
                        values[i] = cell.toString().trim();
                    }

                    if (estLigneValide(values)) {
                        Contact contact = creerContactDepuisTableau(values, user);
                        String key = buildUniqueKey(contact);
                        if (uniquesDansFichier.add(key)) {
                            contacts.add(contact);
                        }
                    }
                }

                workbook.close();
            } else {
                throw new RuntimeException("Format de fichier non supporté (seuls .csv, .xlsx, .xls sont acceptés)");
            }

            // Filtrage contre les contacts déjà en base
            List<Contact> existingContacts = contactRepository.findByUserId(userId);

            List<Contact> contactsSansDoublons = contacts.stream()
                    .filter(contact -> !existeDeja(contact, existingContacts))
                    .collect(Collectors.toList());

            List<Contact> savedContacts = StreamSupport
                    .stream(contactRepository.saveAll(contactsSansDoublons).spliterator(), false)
                    .collect(Collectors.toList());

            // ✅ Enregistrer l'action historique
            ActionHistorique action = ActionHistorique.builder()
                    .userId(user.getId())
                    .dateAction(LocalDateTime.now())
                    .typeAction("Importation")
                    .details("L'utilisateur " + user.getNom() + " a importé un fichier Excel de contacts")
                    .build();

            actionHistoriqueService.createActionHistorique(action);

            return savedContacts;

        } catch (Exception e) {
            log.error("Erreur lors de l'importation du fichier", e);
            throw new RuntimeException("Erreur d'importation", e);
        }
    }
    @Override
    public List<Contact> importerContactsDepuisFichier2(Long userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + userId));

        String filename = file.getOriginalFilename();
        List<Contact> contacts = new ArrayList<>();

        // Set pour éliminer les doublons dans le fichier lui-même
        Set<String> uniquesDansFichier = new HashSet<>();

        try {
            if (filename != null && filename.endsWith(".csv")) {
                try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
                    String[] line;
                    boolean firstLine = true;

                    while ((line = reader.readNext()) != null) {
                        if (firstLine) {
                            firstLine = false;
                            continue;
                        }

                        if (estLigneValide(line)) {
                            Contact contact = creerContactDepuisTableau(line, user);
                            String key = buildUniqueKey(contact);
                            if (uniquesDansFichier.add(key)) { // n'ajoute que si la clé n'existe pas encore
                                contacts.add(contact);
                            }
                        }
                    }
                }
            } else if (filename != null && (filename.endsWith(".xlsx") || filename.endsWith(".xls"))) {
                Workbook workbook = WorkbookFactory.create(file.getInputStream());
                Sheet sheet = workbook.getSheetAt(0);
                boolean firstRow = true;

                for (Row row : sheet) {
                    if (firstRow) {
                        firstRow = false;
                        continue;
                    }

                    String[] values = new String[10];
                    for (int i = 0; i < 10; i++) {
                        Cell cell = row.getCell(i, Row.MissingCellPolicy.CREATE_NULL_AS_BLANK);
                        values[i] = cell.toString().trim();
                    }

                    if (estLigneValide(values)) {
                        Contact contact = creerContactDepuisTableau(values, user);
                        String key = buildUniqueKey(contact);
                        if (uniquesDansFichier.add(key)) {
                            contacts.add(contact);
                        }
                    }
                }

                workbook.close();
            } else {
                throw new RuntimeException("Format de fichier non supporté (seuls .csv, .xlsx, .xls sont acceptés)");
            }

            // Filtrage contre les contacts déjà en base
            List<Contact> existingContacts = contactRepository.findByUserId(userId);

            List<Contact> contactsSansDoublons = contacts.stream()
                    .filter(contact -> !existeDeja(contact, existingContacts))
                    .collect(Collectors.toList());

            // Sauvegarder les nouveaux contacts
            List<Contact> savedContacts = StreamSupport
                    .stream(contactRepository.saveAll(contactsSansDoublons).spliterator(), false)
                    .collect(Collectors.toList());

            // ✅ Enregistrer l'action historique
            ActionHistorique action = ActionHistorique.builder()
                    .userId(user.getId())
                    .dateAction(LocalDateTime.now())
                    .typeAction("Importation")
                    .details("L'utilisateur " + user.getNom() + " a importé un fichier Excel de contacts")
                    .build();

            actionHistoriqueService.createActionHistorique(action);

            return savedContacts;

        } catch (Exception e) {
            log.error("Erreur lors de l'importation du fichier", e);
            throw new RuntimeException("Erreur d'importation", e);
        }
    }

    private boolean existeDeja(Contact contact, List<Contact> existingContacts) {
        return existingContacts.stream().anyMatch(c ->
                equalsIgnoreCaseAndNullSafe(c.getEmail(), contact.getEmail()) &&
                        equalsIgnoreCaseAndNullSafe(c.getNom(), contact.getNom()) &&
                        equalsIgnoreCaseAndNullSafe(c.getPrenom(), contact.getPrenom()) &&
                        equalsIgnoreCaseAndNullSafe(c.getNumerotelephone(), contact.getNumerotelephone())
        );
    }

    private boolean equalsIgnoreCaseAndNullSafe(String s1, String s2) {
        if (s1 == null && s2 == null) return true;
        if (s1 == null || s2 == null) return false;
        return s1.equalsIgnoreCase(s2);
    }

    // 🔑 Construction d'une clé unique
    private String buildUniqueKey(Contact contact) {
        return (normalize(contact.getEmail()) + "|" +
                normalize(contact.getNom()) + "|" +
                normalize(contact.getPrenom()) + "|" +
                normalize(contact.getNumerotelephone())).toLowerCase();
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim();
    }



    // Vérifie si au moins un des champs utiles est non vide
    private boolean estLigneValide(String[] values) {
        for (String value : values) {
            if (value != null && !value.trim().isEmpty()) {
                return true;
            }
        }
        return false;
    }


    private Contact creerContactDepuisTableau(String[] line, User user) {
        return Contact.builder()
                .nom(line[0])
                .prenom(line[1])
                .email(line[2])
                .datecreation(LocalDateTime.now())
                .derniereconnexion(null)
                .status(UserStatus.ACTIF)
                .code(line[3])
                .libelle(line[4])
                .numerotelephone(line[5])
                .siteweb(line[6])
                .entreprise(line[7])
                .positionEntreprise(line[8])
                .adresse(line[9])
                .user(user)
                .build();
    }




    @Override
    public List<Contact> retrieveAllContacts() {
        return StreamSupport.stream(contactRepository.findAll().spliterator(), false)
                .collect(Collectors.toList());
    }

    @Override
    public Contact retrieveContact(Long contactId) {
        return contactRepository.findById(contactId)
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec l'ID " + contactId));
    }


    @Override
    public Contact updateContact(long idContact, Contact contact, Long currentUserId) {
        Contact existingContact = contactRepository.findById(idContact)
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec l'ID " + idContact));

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));

        // Préserver les champs non modifiables
        contact.setId(idContact);
        contact.setDatecreation(existingContact.getDatecreation());
        contact.setDerniereconnexion(existingContact.getDerniereconnexion());
        contact.setUser(existingContact.getUser());

        Contact updatedContact = contactRepository.save(contact);

        // Enregistrement dans l'historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Modification")
                .details("L'utilisateur " + currentUser.getNom() + " a modifié le contact "
                        + updatedContact.getNom() + " " + updatedContact.getPrenom())
                .build();
        actionHistoriqueService.createActionHistorique(action);

        return updatedContact;
    }

    @Override
    public void desactiverContact(Long idContact, Long currentUserId) {
        Contact contact = contactRepository.findById(idContact)
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec l'id : " + idContact));

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));

        contact.setStatus(UserStatus.INACTIF);
        contactRepository.save(contact);

        // Enregistrement dans l'historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Désactivation")
                .details("L'utilisateur " + currentUser.getNom() + " a désactivé le contact "
                        + contact.getNom() + " " + contact.getPrenom())
                .build();
        actionHistoriqueService.createActionHistorique(action);

        log.info("Contact avec ID {} a été désactivé.", idContact);
    }

    @Override
    public void activerContact(Long idContact, Long currentUserId) {
        Contact contact = contactRepository.findById(idContact)
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec l'id : " + idContact));
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID " + currentUserId));
        contact.setStatus(UserStatus.ACTIF);
        contactRepository.save(contact);
        // Enregistrement dans l'historique
        ActionHistorique action = ActionHistorique.builder()
                .userId(currentUser.getId())
                .dateAction(LocalDateTime.now())
                .typeAction("Activation")
                .details("L'utilisateur " + currentUser.getNom() + " a activé le contact "
                        + contact.getNom() + " " + contact.getPrenom())
                .build();
        actionHistoriqueService.createActionHistorique(action);
        log.info("Contact avec ID {} a été activé.", idContact);
    }

    @Override
    public long countContacts() {
        return contactRepository.count();
    }

}
