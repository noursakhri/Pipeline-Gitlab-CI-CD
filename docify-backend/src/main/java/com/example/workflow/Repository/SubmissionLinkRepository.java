package com.example.workflow.Repository;

import com.example.workflow.Entity.SubmissionLink;
import com.example.workflow.Entity.Workflow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubmissionLinkRepository extends JpaRepository<SubmissionLink, Long> {

    Optional<SubmissionLink> findByToken(String token);

    // CORRECTION : Méthodes pour gérer les liens par workflow ET contact
    Optional<SubmissionLink> findByWorkflowIdAndContactId(Long workflowId, Long contactId);

    // Récupérer tous les liens d'un workflow
    List<SubmissionLink> findByWorkflowId(Long workflowId);

    // Récupérer tous les liens d'un contact
    List<SubmissionLink> findByContactId(Long contactId);

    // Vérifier l'existence d'un lien actif pour une combinaison workflow + contact
    @Query("SELECT COUNT(sl) > 0 FROM SubmissionLink sl WHERE sl.workflow.id = :workflowId AND sl.contact.id = :contactId AND sl.used = false")
    boolean existsActiveByWorkflowIdAndContactId(@Param("workflowId") Long workflowId, @Param("contactId") Long contactId);

    // Récupérer les liens actifs d'un workflow
    @Query("SELECT sl FROM SubmissionLink sl WHERE sl.workflow.id = :workflowId AND sl.used = false AND sl.expirationDate > CURRENT_TIMESTAMP")
    List<SubmissionLink> findActiveByWorkflowId(@Param("workflowId") Long workflowId);

    // Compter les liens par combinaison workflow + contact
    @Query("SELECT sl.workflow.id, sl.contact.id, COUNT(sl) FROM SubmissionLink sl GROUP BY sl.workflow.id, sl.contact.id HAVING COUNT(sl) > 1")
    List<Object[]> findDuplicateWorkflowContactCombinations();
}
