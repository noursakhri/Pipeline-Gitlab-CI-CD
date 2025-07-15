package com.example.workflow.Controller;

import com.example.workflow.Entity.WorkflowProgressHistory;
import com.example.workflow.Repository.WorkflowProgressHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/workflow-history")
@RequiredArgsConstructor
public class WorkflowProgressHistoryController {

    private final WorkflowProgressHistoryRepository repository;

    @GetMapping("/{workflowId}")
    public List<WorkflowProgressHistory> getProgressByWorkflowId(@PathVariable("workflowId") Long workflowId) {
        return repository.findByWorkflowIdOrderByTimestampAsc(workflowId);
    }
}
