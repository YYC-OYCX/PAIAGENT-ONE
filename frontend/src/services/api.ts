import axios from 'axios';
import type { Workflow, SSEEvent } from '../types/workflow';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// 工作流 CRUD
export const workflowApi = {
  list: () => api.get<Workflow[]>('/workflows'),
  get: (id: number) => api.get<Workflow>(`/workflows/${id}`),
  create: (data: Workflow) => api.post<Workflow>('/workflows', data),
  update: (id: number, data: Workflow) => api.put<Workflow>(`/workflows/${id}`, data),
  delete: (id: number) => api.delete(`/workflows/${id}`),
};

// 执行工作流 (SSE) - 通过已保存的工作流 ID
export function executeWorkflow(
  workflowId: number,
  userInput: string,
  onEvent: (event: SSEEvent) => void,
  onComplete: () => void,
  onError: (err: any) => void,
): EventSource {
  const params = new URLSearchParams({ userInput });
  const url = `/api/workflows/${workflowId}/execute?${params.toString()}`;
  
  return createSSEConnection(url, onEvent, onComplete, onError);
}

// 调试模式执行 - 直接传 graphJson，不需要先保存
export function executeDebugWorkflow(
  graphJson: string,
  userInput: string,
  onEvent: (event: SSEEvent) => void,
  onComplete: () => void,
  onError: (err: any) => void,
): { close: () => void } {
  let aborted = false;
  
  const fetchSSE = async () => {
    try {
      const response = await fetch(
        `/api/workflows/debug?userInput=${encodeURIComponent(userInput)}&graphJson=${encodeURIComponent(graphJson)}`,
        { method: 'POST' }
      );

      if (aborted) return;

      if (!response.ok) {
        onError(new Error(`HTTP ${response.status}`));
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        onError(new Error('No readable stream'));
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done || aborted) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data:')) {
            try {
              const event: SSEEvent = JSON.parse(line.slice(5).trim());
              onEvent(event);
              if (event.type === 'workflow_complete' || event.type === 'workflow_error') {
                onComplete();
                return;
              }
            } catch (e) {
              console.error('SSE parse error', e);
            }
          }
        }
      }

      if (!aborted) onComplete();
    } catch (err) {
      if (!aborted) onError(err);
    }
  };

  fetchSSE();
  return { close: () => { aborted = true; } };
}

function createSSEConnection(
  url: string,
  onEvent: (event: SSEEvent) => void,
  onComplete: () => void,
  onError: (err: any) => void,
): EventSource {
  const eventSource = new EventSource(url);

  eventSource.onmessage = (msg) => {
    try {
      const event: SSEEvent = JSON.parse(msg.data);
      onEvent(event);
      if (event.type === 'workflow_complete' || event.type === 'workflow_error') {
        eventSource.close();
        onComplete();
      }
    } catch (e) {
      console.error('SSE parse error', e);
    }
  };

  eventSource.onerror = (err) => {
    eventSource.close();
    onError(err);
  };

  return eventSource;
}

export default api;
