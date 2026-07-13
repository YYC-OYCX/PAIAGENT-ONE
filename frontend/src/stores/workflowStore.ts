import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
  type Node,
} from '@xyflow/react';
import type { WorkflowNode, WorkflowEdge, NodeExecutionResult, SSEEvent } from '../types/workflow';

// 初始节点：用户输入 -> LLM -> TTS -> 结束 (默认流)
const initialNodes: WorkflowNode[] = [
  {
    id: 'node-input-1',
    type: 'userInput',
    position: { x: 250, y: 50 },
    data: { label: '用户输入', placeholder: '请输入文本...' },
  },
  {
    id: 'node-llm-1',
    type: 'llm',
    position: { x: 250, y: 200 },
    data: {
      label: '大模型',
      provider: 'openai',
      model: 'gpt-4o-mini',
      temperature: 0.7,
      systemPrompt: '你是一个专业的AI播客主持人，请根据用户输入的内容，生成一段自然、生动的播客脚本。',
    },
  },
  {
    id: 'node-tts-1',
    type: 'tts',
    position: { x: 250, y: 380 },
    data: { label: '超拟人音频合成', voice: 'alloy', speed: 1.0 },
  },
  {
    id: 'node-end-1',
    type: 'end',
    position: { x: 250, y: 540 },
    data: { label: '结束' },
  },
];

const initialEdges: WorkflowEdge[] = [
  { id: 'e-input-llm', source: 'node-input-1', target: 'node-llm-1', animated: true },
  { id: 'e-llm-tts', source: 'node-llm-1', target: 'node-tts-1', animated: true },
  { id: 'e-tts-end', source: 'node-tts-1', target: 'node-end-1', animated: true },
];

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;

  // 执行状态
  isExecuting: boolean;
  executionLogs: SSEEvent[];
  nodeResults: Map<string, NodeExecutionResult>;
  audioUrl: string | null;

  // 调试抽屉
  debugDrawerOpen: boolean;
  debugInput: string;

  // Actions
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  setSelectedNode: (id: string | null) => void;
  updateNodeData: (nodeId: string, data: Partial<any>) => void;
  addNode: (node: WorkflowNode) => void;
  setDebugDrawerOpen: (open: boolean) => void;
  setDebugInput: (input: string) => void;
  setExecuting: (executing: boolean) => void;
  addExecutionLog: (event: SSEEvent) => void;
  setNodeResult: (nodeId: string, result: NodeExecutionResult) => void;
  setAudioUrl: (url: string | null) => void;
  clearExecution: () => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  selectedNodeId: null,
  isExecuting: false,
  executionLogs: [],
  nodeResults: new Map(),
  audioUrl: null,
  debugDrawerOpen: false,
  debugInput: '',

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes as Node[]) as unknown as WorkflowNode[] });
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges as any) as any });
  },

  onConnect: (connection: Connection) => {
    set({ edges: addEdge({ ...connection, animated: true }, get().edges as any) as any });
  },

  setSelectedNode: (id) => set({ selectedNodeId: id }),

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
      ),
    });
  },

  addNode: (node) => {
    set({ nodes: [...get().nodes, node] });
  },

  setDebugDrawerOpen: (open) => set({ debugDrawerOpen: open }),
  setDebugInput: (input) => set({ debugInput: input }),
  setExecuting: (executing) => set({ isExecuting: executing }),

  addExecutionLog: (event) => {
    set({ executionLogs: [...get().executionLogs, event] });
  },

  setNodeResult: (nodeId, result) => {
    const map = new Map(get().nodeResults);
    map.set(nodeId, result);
    set({ nodeResults: map });
  },

  setAudioUrl: (url) => set({ audioUrl: url }),

  clearExecution: () =>
    set({
      executionLogs: [],
      nodeResults: new Map(),
      audioUrl: null,
    }),
}));
