package com.example.workflow.Controller;

import com.example.workflow.Entity.HistoriqueContact;
import com.example.workflow.Service.HistoriqueContactService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@AllArgsConstructor
@Slf4j
@RequestMapping("api/HistoriqueContact")
public class HistoriqueContactController {
    @Autowired
    private HistoriqueContactService historiqueContactService;



    // (Optionnel) Récupérer toutes les actions pour un utilisateur spécifique
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<HistoriqueContact>> getActionsByUserId(@PathVariable("userId") Long userId) {
        List<HistoriqueContact> historiqueContacts = historiqueContactService.getActionsByUserId(userId);
        return ResponseEntity.ok(historiqueContacts);
    }
}


