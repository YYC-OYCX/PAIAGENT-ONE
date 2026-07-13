import { Node, Edge } from '@xyflow/react';

// ---- 节点数据类型 ----

export interface UserInputNodeData extends Record<string, unknown> {
  label: string;
  placeholder: string;
}

export interface LLMNodeData extends Record<string, unknown> {
  label: string;
  provider: 'openai' | 'deepseek' | 'qwen';
  model: string;
  temperature: number;
  systemPrompt: string;
}

export interface TTSNodeData extends Record<string, unknown> {
  label: string;
  voice: string;
  speed: number;
}

export interface EndNodeData extends Record<string, unknown> {
  label: string;
}

export type WorkflowNodeData = UserInputNodeData | LLMNodeData | TTSNodeData | EndNodeData;

export type WorkflowNode = Node<WorkflowNodeData>;
export type WorkflowEdge = Edge;

// ---- 工作流 ----

export interface Workflow {
  id?: number;
  name: string;
  description: string;
  graphJson: string;  // JSON.stringify({ nodes, edges })
  createdAt?: string;
  updatedAt?: string;
}

export interface GraphData {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

// ---- 执行相关 ----

export type ExecutionStatus = 'RUNNING' | 'SUCCESS' | 'FAILED';

export interface NodeExecutionResult {
  nodeId: string;
  nodeType: string;
  status: ExecutionStatus;
  output?: string;
  audioUrl?: string;
  error?: string;
  durationMs?: number;
}

export interface ExecutionRecord {
  id?: number;
  workflowId: number;
  status: ExecutionStatus;
  inputData: string;
  outputData?: string;
  nodeResults?: string;
  errorMsg?: string;
  durationMs?: number;
  createdAt?: string;
}

export interface SSEEvent {
  type: 'node_start' | 'node_complete' | 'node_error' | 'workflow_complete' | 'workflow_error';
  nodeId?: string;
  data?: NodeExecutionResult;
  message?: string;
}

// ---- 节点面板拖拽类型 ----

export interface NodeTypeConfig {
  type: string;
  label: string;
  category: 'input' | 'llm' | 'tool' | 'output';
  icon: string;
  defaultData: WorkflowNodeData;
}
