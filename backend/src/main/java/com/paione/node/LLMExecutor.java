package com.paione.node;

import com.paione.engine.DAGBuilder;
import com.paione.engine.ExecutionContext;
import com.paione.llm.LLMProviderFactory;
import com.paione.llm.LLMProvider;
import com.paione.model.NodeExecutionResult;
import org.springframework.stereotype.Component;

/**
 * 大模型节点执行器
 * 调用配置的 LLM 厂商进行对话
 */
@Component
public class LLMExecutor implements NodeExecutor {

    private final LLMProviderFactory llmProviderFactory;

    public LLMExecutor(LLMProviderFactory llmProviderFactory) {
        this.llmProviderFactory = llmProviderFactory;
    }

    @Override
    public String getNodeType() {
        return "llm";
    }

    @Override
    public NodeExecutionResult execute(DAGBuilder.DAGNode node, ExecutionContext context, DAGBuilder dag) {
        long start = System.currentTimeMillis();
        NodeExecutionResult result = new NodeExecutionResult(node.id, "llm", "RUNNING");

        try {
            // 从节点数据获取配置
            String provider = (String) node.data.getOrDefault("provider", "openai");
            String model = (String) node.data.getOrDefault("model", "gpt-4o-mini");
            String systemPrompt = (String) node.data.getOrDefault("systemPrompt", "");
            double temperature = node.data.containsKey("temperature")
                    ? ((Number) node.data.get("temperature")).doubleValue() : 0.7;

            // 获取前驱节点的输出作为用户输入
            String input = context.getAggregatedInput(dag, node.id);
            if (input.isEmpty()) {
                input = context.getUserInput();
            }

            // 调用大模型
            LLMProvider llmProvider = llmProviderFactory.getProvider(provider);
            String output = llmProvider.chat(model, systemPrompt, input, temperature);

            result.setStatus("SUCCESS");
            result.setOutput(output);
            result.setDurationMs(System.currentTimeMillis() - start);

            context.setNodeOutput(node.id, output);
            context.setNodeResult(node.id, result);
        } catch (Exception e) {
            result.setStatus("FAILED");
            result.setError(e.getMessage());
            result.setDurationMs(System.currentTimeMillis() - start);
            context.setNodeResult(node.id, result);
        }

        return result;
    }
}
