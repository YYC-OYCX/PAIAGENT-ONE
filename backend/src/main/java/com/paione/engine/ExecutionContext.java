package com.paione.engine;

import com.paione.model.NodeExecutionResult;
import java.util.HashMap;
import java.util.Map;

/**
 * 工作流执行上下文
 * 在节点之间传递数据
 */
public class ExecutionContext {

    private final String userInput;
    private final Map<String, NodeExecutionResult> nodeResults = new HashMap<>();
    private final Map<String, Object> nodeOutputs = new HashMap<>();

    public ExecutionContext(String userInput) {
        this.userInput = userInput;
    }

    public String getUserInput() {
        return userInput;
    }

    /**
     * 获取节点输出
     */
    public Object getNodeOutput(String nodeId) {
        return nodeOutputs.get(nodeId);
    }

    /**
     * 设置节点输出
     */
    public void setNodeOutput(String nodeId, Object output) {
        nodeOutputs.put(nodeId, output);
    }

    /**
     * 获取节点执行结果
     */
    public NodeExecutionResult getNodeResult(String nodeId) {
        return nodeResults.get(nodeId);
    }

    /**
     * 设置节点执行结果
     */
    public void setNodeResult(String nodeId, NodeExecutionResult result) {
        nodeResults.put(nodeId, result);
    }

    /**
     * 获取所有前驱节点的输出并拼接为字符串输入
     */
    public String getAggregatedInput(DAGBuilder dag, String nodeId) {
        StringBuilder sb = new StringBuilder();
        for (String predId : dag.getPredecessors(nodeId)) {
            Object output = nodeOutputs.get(predId);
            if (output != null) {
                if (sb.length() > 0) sb.append("\n");
                sb.append(output.toString());
            }
        }
        return sb.toString();
    }

    public Map<String, NodeExecutionResult> getAllNodeResults() {
        return new HashMap<>(nodeResults);
    }
}
