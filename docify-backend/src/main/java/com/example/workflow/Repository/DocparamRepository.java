package com.example.workflow.Repository;

import com.example.workflow.Entity.Contact;
import com.example.workflow.Entity.Document_parametre;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository

public interface DocparamRepository extends CrudRepository<Document_parametre,Long> {
    List<Document_parametre> findByDeletedFalse();

}
