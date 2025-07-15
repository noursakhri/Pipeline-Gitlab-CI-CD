package com.example.workflow.ServiceImpl;

import com.example.workflow.Entity.ActionHistorique;
import com.example.workflow.Entity.HistoriqueContact;
import com.example.workflow.Repository.ActionHistoriqueRepository;
import com.example.workflow.Repository.HistoriqueContactRepository;
import com.example.workflow.Service.HistoriqueContactService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class HistoriqueContactServiceImpl implements HistoriqueContactService {
    @Autowired
    private HistoriqueContactRepository historiqueContactRepository;

    @Override
    public HistoriqueContact getActionHistoriqueById(Long id) {
        return historiqueContactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Action Historique non trouvée pour l'id: " + id));
    }

    @Override
    public HistoriqueContact createActionHistorique(HistoriqueContact historiqueContact) {
        return historiqueContactRepository.save(historiqueContact);
    }

    @Override
    public List<HistoriqueContact> getActionsByUserId(Long userId) {
        return historiqueContactRepository.findByContactId(userId);
    }
}
