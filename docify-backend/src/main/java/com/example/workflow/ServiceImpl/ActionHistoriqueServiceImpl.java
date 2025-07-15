package com.example.workflow.ServiceImpl;

import com.example.workflow.Entity.ActionHistorique;
import com.example.workflow.Repository.ActionHistoriqueRepository;
import com.example.workflow.Repository.ContactRepository;
import com.example.workflow.Service.ActionHistoriqueService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActionHistoriqueServiceImpl implements ActionHistoriqueService {

    @Autowired
    private ActionHistoriqueRepository actionHistoriqueRepository;

    @Override
    public ActionHistorique getActionHistoriqueById(Long id) {
        return actionHistoriqueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Action Historique non trouvée pour l'id: " + id));
    }

    @Override
    public ActionHistorique createActionHistorique(ActionHistorique actionHistorique) {
        return actionHistoriqueRepository.save(actionHistorique);
    }

    @Override
    public List<ActionHistorique> getActionsByUserId(Long userId) {
        return actionHistoriqueRepository.findByUserId(userId);
    }

}
