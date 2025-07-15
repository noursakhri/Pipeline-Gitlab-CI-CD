package com.example.workflow.Service;

import com.example.workflow.Entity.ActionHistorique;

import java.util.List;

public interface ActionHistoriqueService {
    ActionHistorique getActionHistoriqueById(Long id);
    ActionHistorique createActionHistorique(ActionHistorique actionHistorique);
    List<ActionHistorique> getActionsByUserId(Long userId);
}
