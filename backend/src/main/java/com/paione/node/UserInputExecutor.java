package com.paione.node;

import com.paione.engine.DAGBuilder;
import com.paione.engine.ExecutionContext;
import com.paione.model.NodeExecutionResult;
import org.springframework.stereotype.Component;

/**
 * 用户输入节点执行器
 * 透传用户输入文本
 */
@Component
public class UserInputExecutor implements NodeExecutor {

    @Override
    public String getNodeType() {
        return "userInput";
    }

    @Override
    public NodeExecutionResult execute(DAGBuilder.DAGNode node, ExecutionContext context, DAGBuilder dag) {
        long start = System.currentTimeMillis();
        String userInput = context.getUserInput();

        NodeExecutionResult result = new NodeExecutionResult(node.id, "userInput", "SUCCESS");
        result.setOutput(userInput);
        result.setDurationMs(System.currentTimeMillis() - start);

        context.setNodeOutput(node.id, userInput);
        context.setNodeResult(node.id, result);
        return result;
    }
}
