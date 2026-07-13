package com.paione.controller;

import com.paione.model.ExecutionRecord;
import com.paione.model.Workflow;
import com.paione.service.WorkflowService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

@RestController
@RequestMapping("/api")
public class WorkflowController {

    private final WorkflowService workflowService;

    public WorkflowController(WorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    // ---- 工作流 CRUD ----

    @GetMapping("/workflows")
    public List<Workflow> listWorkflows() {
        return workflowService.listWorkflows();
    }

    @GetMapping("/workflows/{id}")
    public ResponseEntity<Workflow> getWorkflow(@PathVariable Long id) {
        return workflowService.getWorkflow(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/workflows")
    public Workflow createWorkflow(@RequestBody Workflow workflow) {
        return workflowService.createWorkflow(workflow);
    }

    @PutMapping("/workflows/{id}")
    public ResponseEntity<Workflow> updateWorkflow(@PathVariable Long id, @RequestBody Workflow workflow) {
        return ResponseEntity.ok(workflowService.updateWorkflow(id, workflow));
    }

    @DeleteMapping("/workflows/{id}")
    public ResponseEntity<Void> deleteWorkflow(@PathVariable Long id) {
        workflowService.deleteWorkflow(id);
        return ResponseEntity.noContent().build();
    }

    // ---- 工作流执行 (SSE) ----

    @PostMapping("/workflows/{id}/execute")
    public SseEmitter executeWorkflow(
            @PathVariable Long id,
            @RequestParam String userInput) {
        return workflowService.executeWorkflow(id, userInput);
    }

    /**
     * 调试模式 - 直接用前端传来的 graphJson 执行，不需要先保存
     */
    @PostMapping("/workflows/debug")
    public SseEmitter debugWorkflow(
            @RequestParam String graphJson,
            @RequestParam String userInput) {
        return workflowService.executeDebugWorkflow(graphJson, userInput);
    }

    // ---- 执行记录 ----

    @GetMapping("/executions")
    public List<ExecutionRecord> getExecutionRecords(@RequestParam Long workflowId) {
        return workflowService.getExecutionRecords(workflowId);
    }
}
