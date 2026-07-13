package com.paione.node;

import com.paione.engine.DAGBuilder;
import com.paione.engine.ExecutionContext;
import com.paione.model.NodeExecutionResult;

/**
 * 节点执行器接口
 * 每种节点类型对应一个执行器实现
 */
public interface NodeExecutor {

    /**
     * 支持的节点类型
     */
    String getNodeType();

    /**
     * 执行节点
     * @param node DAG 节点
     * @param context 执行上下文
     * @return 节点执行结果
     */
    NodeExecutionResult execute(DAGBuilder.DAGNode node, ExecutionContext context, DAGBuilder dag);
}
