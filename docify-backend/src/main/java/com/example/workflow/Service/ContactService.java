package com.example.workflow.Service;

import com.example.workflow.Entity.Contact;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;


public interface ContactService {
    Contact creerContact(Long userId, Contact contact);
     List<Contact> importerContactsDepuisFichier(Long userId, MultipartFile file);
    List<Contact> retrieveAllContacts();
    Contact retrieveContact(Long contactId);
    Contact updateContact(long idContact, Contact contact, Long currentUserId);
    void desactiverContact(Long idContact, Long currentUserId);
    void activerContact(Long idContact, Long currentUserId);
    List<Contact> importerContactsDepuisFichier2(Long userId, MultipartFile file);
    long countContacts();
}
