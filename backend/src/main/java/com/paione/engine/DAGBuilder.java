package com.paione.engine;

import java.util.*;

/**
 * DAG 有向无环图构建器
 * 从 ReactFlow 的 JSON 配置构建内存中的 DAG 结构
 */
public class DAGBuilder {

    private final Map<String, DAGNode> nodes = new LinkedHashMap<>();
    private final List<DAGEdge> edges = new ArrayList<>();

    public void addNode(String id, String type, Map<String, Object> data) {
        nodes.put(id, new DAGNode(id, type, data));
    }

    public void addEdge(String source, String target) {
        edges.add(new DAGEdge(source, target));
    }

    public Map<String, DAGNode> getNodes() {
        return Collections.unmodifiableMap(nodes);
    }

    public List<DAGEdge> getEdges() {
        return Collections.unmodifiableList(edges);
    }

    /**
     * 获取某个节点的所有前驱节点 ID
     */
    public List<String> getPredecessors(String nodeId) {
        List<String> preds = new ArrayList<>();
        for (DAGEdge edge : edges) {
            if (edge.target.equals(nodeId)) {
                preds.add(edge.source);
            }
        }
        return preds;
    }

    /**
     * 获取某个节点的所有后继节点 ID
     */
    public List<String> getSuccessors(String nodeId) {
        List<String> succs = new ArrayList<>();
        for (DAGEdge edge : edges) {
            if (edge.source.equals(nodeId)) {
                succs.add(edge.target);
            }
        }
        return succs;
    }

    /**
     * DAG 节点
     */
    public static class DAGNode {
        public final String id;
        public final String type;
        public final Map<String, Object> data;

        public DAGNode(String id, String type, Map<String, Object> data) {
            this.id = id;
            this.type = type;
            this.data = data != null ? data : new HashMap<>();
        }
    }

    /**
     * DAG 边
     */
    public static class DAGEdge {
        public final String source;
        public final String target;

        public DAGEdge(String source, String target) {
            this.source = source;
            this.target = target;
        }
    }
}
