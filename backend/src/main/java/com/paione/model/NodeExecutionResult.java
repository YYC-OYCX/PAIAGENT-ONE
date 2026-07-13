package com.paione.model;

/**
 * 节点执行结果 DTO
 */
public class NodeExecutionResult {

    private String nodeId;
    private String nodeType;
    private String status; // RUNNING, SUCCESS, FAILED
    private String output;
    private String audioUrl;
    private String error;
    private Long durationMs;

    public NodeExecutionResult() {}

    public NodeExecutionResult(String nodeId, String nodeType, String status) {
        this.nodeId = nodeId;
        this.nodeType = nodeType;
        this.status = status;
    }

    // Getters and Setters
    public String getNodeId() { return nodeId; }
    public void setNodeId(String nodeId) { this.nodeId = nodeId; }

    public String getNodeType() { return nodeType; }
    public void setNodeType(String nodeType) { this.nodeType = nodeType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getOutput() { return output; }
    public void setOutput(String output) { this.output = output; }

    public String getAudioUrl() { return audioUrl; }
    public void setAudioUrl(String audioUrl) { this.audioUrl = audioUrl; }

    public String getError() { return error; }
    public void setError(String error) { this.error = error; }

    public Long getDurationMs() { return durationMs; }
    public void setDurationMs(Long durationMs) { this.durationMs = durationMs; }
}
