package com.example.workflow.Service;

import com.example.workflow.Entity.DocumentSoumis;

import java.util.List;
import java.util.Map;

public interface DocumentSoumisService {
    public List<DocumentSoumis> retrieveAllDocSoumis();
    public void softDeleteDocSoumis(Long id, Long currentUserId);
    public List<DocumentSoumis> retrieveAllDocArchives();
    public void archiveDocSoumis(Long id, Long currentUserId);
    public void restaurerDocSoumis(Long id, Long currentUserId);
    public Map<String, Long> getDocStatsByStatus();
    public long countDocs();

    DocumentSoumis getDocumentById(Long id);
    public void archiveCamunda(Long id);
}
