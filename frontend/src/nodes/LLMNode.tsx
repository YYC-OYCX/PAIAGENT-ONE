import { Handle, Position, type NodeProps } from '@xyflow/react';
import { RobotOutlined } from '@ant-design/icons';
import type { LLMNodeData } from '../types/workflow';

const providerLabels: Record<string, string> = {
  openai: 'OpenAI',
  deepseek: 'DeepSeek',
  qwen: '通义千问',
};

const providerColors: Record<string, string> = {
  openai: 'linear-gradient(135deg, #0f9d58 0%, #34a853 100%)',
  deepseek: 'linear-gradient(135deg, #1a73e8 0%, #4285f4 100%)',
  qwen: 'linear-gradient(135deg, #e8710a 0%, #f59e0b 100%)',
};

export default function LLMNode({ data }: NodeProps & { data: LLMNodeData }) {
  return (
    <div style={{
      background: providerColors[data.provider] || providerColors.openai,
      borderRadius: 12,
      padding: '16px 24px',
      color: '#fff',
      minWidth: 220,
      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    }}>
      <Handle type="target" position={Position.Top} style={{
        background: '#fff', width: 10, height: 10, border: '2px solid #0f9d58',
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <RobotOutlined style={{ fontSize: 18 }} />
        <span style={{ fontWeight: 600, fontSize: 14 }}>{data.label || '大模型'}</span>
      </div>
      <div style={{ fontSize: 12, opacity: 0.85, lineHeight: 1.6 }}>
        <div>{providerLabels[data.provider] || 'OpenAI'} / {data.model}</div>
        <div>Temperature: {data.temperature}</div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{
        background: '#fff', width: 10, height: 10, border: '2px solid #0f9d58',
      }} />
    </div>
  );
}
