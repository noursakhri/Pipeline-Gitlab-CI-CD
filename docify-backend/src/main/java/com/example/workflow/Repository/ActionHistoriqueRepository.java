package com.example.workflow.Repository;

import com.example.workflow.Entity.ActionHistorique;
import org.springframework.data.repository.CrudRepository;

import java.util.List;

public interface ActionHistoriqueRepository extends CrudRepository<ActionHistorique,Long> {
    List<ActionHistorique> findByUserId(Long userId);
}
