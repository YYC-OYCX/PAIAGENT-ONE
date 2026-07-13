package com.paione.node;

import com.paione.engine.DAGBuilder;
import com.paione.engine.ExecutionContext;
import com.paione.model.NodeExecutionResult;
import org.springframework.stereotype.Component;

/**
 * 结束节点执行器
 * 汇总所有前驱节点的输出
 */
@Component
public class EndExecutor implements NodeExecutor {

    @Override
    public String getNodeType() {
        return "end";
    }

    @Override
    public NodeExecutionResult execute(DAGBuilder.DAGNode node, ExecutionContext context, DAGBuilder dag) {
        long start = System.currentTimeMillis();
        NodeExecutionResult result = new NodeExecutionResult(node.id, "end", "SUCCESS");

        // 汇总所有前驱节点的输出
        String aggregated = context.getAggregatedInput(dag, node.id);
        result.setOutput(aggregated);
        result.setDurationMs(System.currentTimeMillis() - start);

        context.setNodeOutput(node.id, aggregated);
        context.setNodeResult(node.id, result);
        return result;
    }
}
