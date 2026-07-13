import { Handle, Position, type NodeProps } from '@xyflow/react';
import { CheckCircleOutlined } from '@ant-design/icons';
import type { EndNodeData } from '../types/workflow';

export default function EndNode({ data }: NodeProps & { data: EndNodeData }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #64748b 0%, #475569 100%)',
      borderRadius: 12,
      padding: '16px 24px',
      color: '#fff',
      minWidth: 160,
      boxShadow: '0 4px 12px rgba(100,116,139,0.4)',
    }}>
      <Handle type="target" position={Position.Top} style={{
        background: '#fff', width: 10, height: 10, border: '2px solid #64748b',
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <CheckCircleOutlined style={{ fontSize: 18 }} />
        <span style={{ fontWeight: 600, fontSize: 14 }}>{data.label || '结束'}</span>
      </div>
    </div>
  );
}
