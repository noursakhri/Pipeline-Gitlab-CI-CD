package com.example.workflow.Controller;

import com.example.workflow.Entity.ActionHistorique;
import com.example.workflow.Service.ActionHistoriqueService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@AllArgsConstructor
@Slf4j
@RequestMapping("api/actionHistorique")
public class ActionHistoriqueController {
    @Autowired
    private ActionHistoriqueService actionHistoriqueService;

    // Obtenir une action par son ID
    @GetMapping("/{id}")
    public ResponseEntity<ActionHistorique> getActionById(@PathVariable Long id) {
        ActionHistorique actionHistorique = actionHistoriqueService.getActionHistoriqueById(id);
        return ResponseEntity.ok(actionHistorique);
    }

    // Créer une nouvelle action
    @PostMapping
    public ResponseEntity<ActionHistorique> createAction(@RequestBody ActionHistorique actionHistorique) {
        ActionHistorique createdAction = actionHistoriqueService.createActionHistorique(actionHistorique);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdAction);
    }

    // (Optionnel) Récupérer toutes les actions pour un utilisateur spécifique
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ActionHistorique>> getActionsByUserId(@PathVariable("userId") Long userId) {
        List<ActionHistorique> actions = actionHistoriqueService.getActionsByUserId(userId);
        return ResponseEntity.ok(actions);
    }
}
