package com.example.workflow.Repository;

import com.example.workflow.Entity.DocumentSoumis;
import com.example.workflow.Entity.EtatDocument;
import com.example.workflow.Entity.SubmissionLink;
import com.example.workflow.Entity.Workflow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentSoumisRepository extends JpaRepository<DocumentSoumis, Long> {

    // CORRECTION : Méthodes pour gérer les documents avec suppression logique
    @Query("SELECT d FROM DocumentSoumis d WHERE d.submissionLink = :submissionLink AND d.deleted = false")
    List<DocumentSoumis> findBySubmissionLinkAndDeletedFalse(@Param("submissionLink") SubmissionLink submissionLink);

    @Query("SELECT d FROM DocumentSoumis d WHERE d.workflow = :workflow AND d.deleted = false")
    List<DocumentSoumis> findByWorkflowAndDeletedFalse(@Param("workflow") Workflow workflow);

    // Récupérer tous les documents (y compris supprimés) pour l'historique
    @Query("SELECT d FROM DocumentSoumis d WHERE d.submissionLink = :submissionLink ORDER BY d.dateUpload DESC")
    List<DocumentSoumis> findBySubmissionLinkOrderByDateUploadDesc(@Param("submissionLink") SubmissionLink submissionLink);

    // NOUVELLE : Méthode pour récupérer tous les documents d'un lien (même supprimés logiquement)
    @Query("SELECT d FROM DocumentSoumis d WHERE d.submissionLink = :submissionLink")
    List<DocumentSoumis> findAllBySubmissionLink(@Param("submissionLink") SubmissionLink submissionLink);

    // Méthodes par défaut qui utilisent les versions avec deleted = false
    default List<DocumentSoumis> findBySubmissionLink(SubmissionLink submissionLink) {
        return findAllBySubmissionLink(submissionLink); // Utiliser la version qui récupère tous
    }

    default List<DocumentSoumis> findByWorkflow(Workflow workflow) {
        return findByWorkflowAndDeletedFalse(workflow);
    }
}