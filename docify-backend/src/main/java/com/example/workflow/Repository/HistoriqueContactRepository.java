package com.example.workflow.Repository;

import com.example.workflow.Entity.ActionHistorique;
import com.example.workflow.Entity.HistoriqueContact;
import org.springframework.data.repository.CrudRepository;

import java.util.List;

public interface HistoriqueContactRepository extends CrudRepository<HistoriqueContact,Long> {
    List<HistoriqueContact> findByContactId(Long contactId);
}