package com.paione.engine;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.paione.model.NodeExecutionResult;
import com.paione.model.SSEEvent;
import com.paione.node.NodeExecutor;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.*;
import java.util.function.Consumer;

/**
 * 工作流引擎
 * 核心编排：解析 graphJson -> 构建 DAG -> 拓扑排序 -> 逐节点执行
 */
@Component
public class WorkflowEngine {

    private final Map<String, NodeExecutor> executorMap;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public WorkflowEngine(List<NodeExecutor> executors) {
        this.executorMap = new HashMap<>();
        for (NodeExecutor executor : executors) {
            executorMap.put(executor.getNodeType(), executor);
        }
    }

    /**
     * 执行工作流
     * @param graphJson ReactFlow 的 JSON (包含 nodes 和 edges)
     * @param userInput 用户输入
     * @param eventConsumer SSE 事件消费者
     * @return 执行上下文
     */
    public ExecutionContext execute(String graphJson, String userInput, Consumer<SSEEvent> eventConsumer) throws Exception {
        // 1. 解析 graphJson 构建 DAG
        DAGBuilder dag = parseGraphJson(graphJson);

        // 2. 拓扑排序
        List<String> sortedNodeIds = TopologicalSorter.sort(dag);

        // 3. 创建执行上下文
        ExecutionContext context = new ExecutionContext(userInput);

        // 4. 按拓扑序逐节点执行
        for (String nodeId : sortedNodeIds) {
            DAGBuilder.DAGNode dagNode = dag.getNodes().get(nodeId);
            NodeExecutor executor = executorMap.get(dagNode.type);

            if (executor == null) {
                throw new RuntimeException("未找到节点类型 [" + dagNode.type + "] 的执行器");
            }

            // 发送 node_start 事件
            NodeExecutionResult startResult = new NodeExecutionResult(nodeId, dagNode.type, "RUNNING");
            eventConsumer.accept(SSEEvent.nodeStart(nodeId, startResult));

            // 执行节点
            NodeExecutionResult result = executor.execute(dagNode, context, dag);

            // 发送执行结果事件
            if ("SUCCESS".equals(result.getStatus())) {
                eventConsumer.accept(SSEEvent.nodeComplete(nodeId, result));
            } else {
                eventConsumer.accept(SSEEvent.nodeError(nodeId, result));
                eventConsumer.accept(SSEEvent.workflowError("节点 [" + nodeId + "] 执行失败: " + result.getError()));
                return context;
            }
        }

        // 5. 全部完成
        eventConsumer.accept(SSEEvent.workflowComplete("工作流执行完成"));
        return context;
    }

    /**
     * 解析 ReactFlow 的 graphJson
     */
    private DAGBuilder parseGraphJson(String graphJson) throws Exception {
        DAGBuilder dag = new DAGBuilder();

        JsonNode root = objectMapper.readTree(graphJson);
        JsonNode nodesArray = root.get("nodes");
        JsonNode edgesArray = root.get("edges");

        if (nodesArray != null) {
            for (JsonNode node : nodesArray) {
                String id = node.get("id").asText();
                String type = node.get("type").asText();
                Map<String, Object> data = objectMapper.convertValue(
                        node.get("data"), new TypeReference<Map<String, Object>>() {});
                dag.addNode(id, type, data);
            }
        }

        if (edgesArray != null) {
            for (JsonNode edge : edgesArray) {
                String source = edge.get("source").asText();
                String target = edge.get("target").asText();
                dag.addEdge(source, target);
            }
        }

        return dag;
    }
}
