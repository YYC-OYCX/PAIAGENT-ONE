package com.paione.model;

/**
 * SSE 事件 DTO
 */
public class SSEEvent {

    private String type; // node_start, node_complete, node_error, workflow_complete, workflow_error
    private String nodeId;
    private NodeExecutionResult data;
    private String message;

    public SSEEvent() {}

    public static SSEEvent nodeStart(String nodeId, NodeExecutionResult data) {
        SSEEvent e = new SSEEvent();
        e.type = "node_start";
        e.nodeId = nodeId;
        e.data = data;
        return e;
    }

    public static SSEEvent nodeComplete(String nodeId, NodeExecutionResult data) {
        SSEEvent e = new SSEEvent();
        e.type = "node_complete";
        e.nodeId = nodeId;
        e.data = data;
        return e;
    }

    public static SSEEvent nodeError(String nodeId, NodeExecutionResult data) {
        SSEEvent e = new SSEEvent();
        e.type = "node_error";
        e.nodeId = nodeId;
        e.data = data;
        return e;
    }

    public static SSEEvent workflowComplete(String message) {
        SSEEvent e = new SSEEvent();
        e.type = "workflow_complete";
        e.message = message;
        return e;
    }

    public static SSEEvent workflowError(String message) {
        SSEEvent e = new SSEEvent();
        e.type = "workflow_error";
        e.message = message;
        return e;
    }

    // Getters and Setters
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getNodeId() { return nodeId; }
    public void setNodeId(String nodeId) { this.nodeId = nodeId; }

    public NodeExecutionResult getData() { return data; }
    public void setData(NodeExecutionResult data) { this.data = data; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
