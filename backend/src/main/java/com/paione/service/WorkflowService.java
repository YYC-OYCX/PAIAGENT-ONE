package com.paione.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.paione.engine.ExecutionContext;
import com.paione.engine.WorkflowEngine;
import com.paione.model.ExecutionRecord;
import com.paione.model.SSEEvent;
import com.paione.model.Workflow;
import com.paione.repository.ExecutionRecordRepository;
import com.paione.repository.WorkflowRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.function.Consumer;

@Service
public class WorkflowService {

    private final WorkflowRepository workflowRepository;
    private final ExecutionRecordRepository executionRecordRepository;
    private final WorkflowEngine workflowEngine;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public WorkflowService(WorkflowRepository workflowRepository,
                           ExecutionRecordRepository executionRecordRepository,
                           WorkflowEngine workflowEngine) {
        this.workflowRepository = workflowRepository;
        this.executionRecordRepository = executionRecordRepository;
        this.workflowEngine = workflowEngine;
    }

    // ---- 工作流 CRUD ----

    public List<Workflow> listWorkflows() {
        return workflowRepository.findAll();
    }

    public Optional<Workflow> getWorkflow(Long id) {
        return workflowRepository.findById(id);
    }

    public Workflow createWorkflow(Workflow workflow) {
        return workflowRepository.save(workflow);
    }

    public Workflow updateWorkflow(Long id, Workflow workflow) {
        Workflow existing = workflowRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("工作流不存在: " + id));
        existing.setName(workflow.getName());
        existing.setDescription(workflow.getDescription());
        existing.setGraphJson(workflow.getGraphJson());
        return workflowRepository.save(existing);
    }

    public void deleteWorkflow(Long id) {
        workflowRepository.deleteById(id);
    }

    // ---- 工作流执行 ----

    /**
     * 执行工作流，通过 SSE 实时推送事件
     */
    public SseEmitter executeWorkflow(Long workflowId, String userInput) {
        SseEmitter emitter = new SseEmitter(300_000L); // 5分钟超时

        // 异步执行
        new Thread(() -> {
            try {
                // 获取工作流
                Workflow workflow = workflowRepository.findById(workflowId)
                        .orElseThrow(() -> new RuntimeException("工作流不存在: " + workflowId));

                long startTime = System.currentTimeMillis();

                // 创建执行记录
                ExecutionRecord record = new ExecutionRecord();
                record.setWorkflowId(workflowId);
                record.setStatus("RUNNING");
                record.setInputData(userInput);
                executionRecordRepository.save(record);

                // SSE 事件消费者
                Consumer<SSEEvent> eventConsumer = (event) -> {
                    try {
                        emitter.send(SseEmitter.event().data(event));
                    } catch (IOException e) {
                        // 客户端断开
                    }
                };

                // 执行工作流
                ExecutionContext context = workflowEngine.execute(
                        workflow.getGraphJson(), userInput, eventConsumer);

                // 更新执行记录
                record.setStatus("SUCCESS");
                record.setNodeResults(objectMapper.writeValueAsString(context.getAllNodeResults()));
                record.setDurationMs(System.currentTimeMillis() - startTime);
                executionRecordRepository.save(record);

                emitter.complete();
            } catch (Exception e) {
                try {
                    emitter.send(SseEmitter.event().data(SSEEvent.workflowError(e.getMessage())));
                } catch (IOException ignored) {}
                emitter.complete();
            }
        }).start();

        return emitter;
    }

    /**
     * 调试模式执行 - 直接使用传入的 graphJson（不依赖已保存的工作流）
     */
    public SseEmitter executeDebugWorkflow(String graphJson, String userInput) {
        SseEmitter emitter = new SseEmitter(300_000L);

        new Thread(() -> {
            try {
                Consumer<SSEEvent> eventConsumer = (event) -> {
                    try {
                        emitter.send(SseEmitter.event().data(event));
                    } catch (IOException e) {
                        // 客户端断开
                    }
                };

                workflowEngine.execute(graphJson, userInput, eventConsumer);
                emitter.complete();
            } catch (Exception e) {
                try {
                    emitter.send(SseEmitter.event().data(SSEEvent.workflowError(e.getMessage())));
                } catch (IOException ignored) {}
                emitter.complete();
            }
        }).start();

        return emitter;
    }

    // ---- 执行记录 ----

    public List<ExecutionRecord> getExecutionRecords(Long workflowId) {
        return executionRecordRepository.findByWorkflowIdOrderByCreatedAtDesc(workflowId);
    }
}
