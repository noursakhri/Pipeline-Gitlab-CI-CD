package com.example.workflow.Repository;

import com.example.workflow.Entity.User;
import com.example.workflow.Entity.Workflow;
import com.example.workflow.Entity.WorkflowStatus;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkflowRepository extends CrudRepository<Workflow,Long> {
    //  Récupération sans charger les SubmissionLinks
    @Query("SELECT w FROM Workflow w WHERE w.deleted = false")
    List<Workflow> findAllWithoutSubmissionLinks();

    // Nouvelle méthode pour trouver le dernier workflow temporaire d'un utilisateur
    Workflow findTopByCreatedByAndStatusOrderByDerniereModificationDesc(User createdBy, WorkflowStatus status);

    // Méthode pour trouver les workflows par statut
    List<Workflow> findByStatus(WorkflowStatus status);

    // Méthode pour trouver les workflows par utilisateur et statut
    List<Workflow> findByCreatedByAndStatus(User createdBy, WorkflowStatus status);
    long countByDeletedFalse();
}
