package com.example.workflow.Controller;

import com.example.workflow.Entity.Contact;
import com.example.workflow.Service.ContactService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collections;
import java.util.List;

@RestController
@AllArgsConstructor
@Slf4j
@RequestMapping("api/contacts")
public class ContactController {
    @Autowired
    private ContactService contactService;

    @PostMapping("/creerContact/{userId}")
    public Contact creerContact(@PathVariable("userId") Long userId, @RequestBody Contact contact) {
        return contactService.creerContact(userId, contact);
    }

    @PostMapping("/importerContacts/{userId}")
    public ResponseEntity<List<Contact>> importerContacts(
            @PathVariable("userId") Long userId,
            @RequestParam("file") MultipartFile file) {

        try {
            // Appel du service pour importer les contacts depuis le fichier
            List<Contact> contacts = contactService.importerContactsDepuisFichier(userId, file);
            return new ResponseEntity<>(contacts, HttpStatus.OK);

        } catch (Exception e) {
            log.error("Erreur lors de l'importation des contacts", e);
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    @PostMapping("/importerContacts2/{userId}")
    public ResponseEntity<List<Contact>> importerContacts2(
            @PathVariable("userId") Long userId,
            @RequestParam("file") MultipartFile file) {

        try {
            // Appel du service pour importer les contacts depuis le fichier
            List<Contact> contacts = contactService.importerContactsDepuisFichier2(userId, file);
            return new ResponseEntity<>(contacts, HttpStatus.OK);

        } catch (Exception e) {
            log.error("Erreur lors de l'importation des contacts", e);
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }







    @GetMapping("/all")
    public ResponseEntity<List<Contact>> getAllContacts() {
        try {
            List<Contact> contacts = contactService.retrieveAllContacts();
            return new ResponseEntity<>(contacts, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des contacts", e);
            return new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    @GetMapping("getContactById/{contactId}")
    public ResponseEntity<Contact> getContactById(@PathVariable("contactId") Long contactId) {
        try {
            Contact contact = contactService.retrieveContact(contactId);
            return new ResponseEntity<>(contact, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération du contact avec l'ID " + contactId, e);
            return new ResponseEntity<>(null, HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/updateContact/{idContact}")
    public Contact updateContact(@PathVariable("idContact") long idContact, @RequestBody Contact contact,@RequestParam("userId") Long userId) {
        return contactService.updateContact(idContact,contact, userId);
    }
    @PutMapping("/desactiver/{idContact}")
    public ResponseEntity<String> desactiverContact(@PathVariable("idContact") long idContact,@RequestParam("userId") Long userId) {
        contactService.desactiverContact(idContact, userId);
        return ResponseEntity.ok("Contact désactivé avec succès");
    }
    @PutMapping("/activer/{idContact}")
    public ResponseEntity<String> activerContact(@PathVariable("idContact") long idContact,@RequestParam("userId") Long userId) {
        contactService.activerContact(idContact, userId);
        return ResponseEntity.ok("Utilisateur activé avec succès");
    }
    @GetMapping("/count")
    public ResponseEntity<Long> countContacts() {
        long count = contactService.countContacts();
        return ResponseEntity.ok(count);
    }



}
