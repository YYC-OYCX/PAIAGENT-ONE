package com.paione.engine;

import java.util.*;

/**
 * Kahn 算法拓扑排序
 * 用于 DAG 的执行顺序计算和环检测
 */
public class TopologicalSorter {

    /**
     * 对 DAG 进行拓扑排序
     * @return 按拓扑序排列的节点 ID 列表
     * @throws IllegalStateException 如果图中存在环
     */
    public static List<String> sort(DAGBuilder dag) {
        Map<String, DAGBuilder.DAGNode> nodes = dag.getNodes();
        int totalNodes = nodes.size();

        // 计算入度
        Map<String, Integer> inDegree = new HashMap<>();
        for (String nodeId : nodes.keySet()) {
            inDegree.put(nodeId, 0);
        }
        for (DAGBuilder.DAGEdge edge : dag.getEdges()) {
            inDegree.merge(edge.target, 1, Integer::sum);
        }

        // 将所有入度为 0 的节点加入队列
        Queue<String> queue = new LinkedList<>();
        for (Map.Entry<String, Integer> entry : inDegree.entrySet()) {
            if (entry.getValue() == 0) {
                queue.add(entry.getKey());
            }
        }

        List<String> sorted = new ArrayList<>();
        while (!queue.isEmpty()) {
            String current = queue.poll();
            sorted.add(current);

            // 遍历后继节点，减少入度
            for (String successor : dag.getSuccessors(current)) {
                int newDegree = inDegree.get(successor) - 1;
                inDegree.put(successor, newDegree);
                if (newDegree == 0) {
                    queue.add(successor);
                }
            }
        }

        if (sorted.size() != totalNodes) {
            throw new IllegalStateException("工作流中存在循环依赖，无法执行。已排序 "
                    + sorted.size() + " 个节点，共 " + totalNodes + " 个节点");
        }

        return sorted;
    }
}
