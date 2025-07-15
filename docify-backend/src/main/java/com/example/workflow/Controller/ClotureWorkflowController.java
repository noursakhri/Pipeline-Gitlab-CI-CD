package com.example.workflow.Controller;

import com.example.workflow.ServiceImpl.ClotureWorkflowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/workflows")
@RequiredArgsConstructor
public class ClotureWorkflowController {

    private final ClotureWorkflowService clotureWorkflowService;

    @PostMapping("/{workflowId}/cloturer")
    public ResponseEntity<Void> cloturerWorkflow(@PathVariable("workflowId") Long workflowId,@RequestParam("userId") Long userId) {
        clotureWorkflowService.cloturerWorkflowPourTousLesContacts(workflowId, userId);
        return ResponseEntity.ok().build();
    }

}