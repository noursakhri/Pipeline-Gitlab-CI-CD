package com.example.workflow.Repository;

import com.example.workflow.Entity.WorkflowProgressHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository

public interface WorkflowProgressHistoryRepository extends JpaRepository<WorkflowProgressHistory, Long> {
    List<WorkflowProgressHistory> findByWorkflowIdOrderByTimestampAsc(Long workflowId);

}