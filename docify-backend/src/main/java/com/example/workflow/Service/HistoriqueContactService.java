package com.example.workflow.Service;

import com.example.workflow.Entity.HistoriqueContact;

import java.util.List;

public interface HistoriqueContactService {
    public HistoriqueContact getActionHistoriqueById(Long id) ;
    public HistoriqueContact createActionHistorique(HistoriqueContact historiqueContact) ;
    public List<HistoriqueContact> getActionsByUserId(Long userId) ;
}
