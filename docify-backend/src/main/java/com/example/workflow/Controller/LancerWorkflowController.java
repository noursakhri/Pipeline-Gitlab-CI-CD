package com.example.workflow.Controller;


import com.example.workflow.ServiceImpl.Lancement_workflowService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@AllArgsConstructor
@Slf4j
public class LancerWorkflowController {
    @Autowired
    private Lancement_workflowService lancementWorkflowService;
    @PostMapping("/workflow/{id}/start-multi")
    public ResponseEntity<Void> startWorkflowForAllContacts(@PathVariable("id") Long id,@RequestParam("userId") Long userId) {
        lancementWorkflowService.lancerWorkflowPourTousLesContacts(id, userId);
        return ResponseEntity.ok().build();
    }

}
