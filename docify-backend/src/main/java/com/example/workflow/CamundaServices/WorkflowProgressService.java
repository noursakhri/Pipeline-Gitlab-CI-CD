package com.example.workflow.CamundaServices;

import org.springframework.stereotype.Component;

import java.util.Map;

@Component

public class WorkflowProgressService {
    private static final Map<String, Float> PROGRESS_MAP = Map.of(
            "StartEvent_1", 0f,
            "Activity_09dlnsr", 20f,
            "Activity_076ey0q", 40f,
            "Activity_1h7jt74", 60f,
            "EndEvent_1", 100f
    );

    public float getProgressForTask(String taskId) {
        return PROGRESS_MAP.getOrDefault(taskId, 0f);
    }
}
