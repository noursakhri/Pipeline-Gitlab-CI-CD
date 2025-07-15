package com.example.workflow.Repository;

import com.example.workflow.Entity.Contact;
import com.example.workflow.Entity.User;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContactRepository extends CrudRepository<Contact,Long> {
    List<Contact> findByUserId(Long userId);


}
