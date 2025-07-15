package com.example.workflow.Service;

import com.example.workflow.Entity.Document_parametre;

import java.util.List;

public interface DocparamService {
    Document_parametre creerdocparam(Long userId, Document_parametre documentParametre);
    List<Document_parametre> retrieveAllDocParams();
    Document_parametre retrieveDocParam(Long docaramId);
    Document_parametre updateDocParam(long idContact, Document_parametre documentParametre, Long currentUserId);
    void softDeleteDocParam(Long docId, Long currentUserId);
}
