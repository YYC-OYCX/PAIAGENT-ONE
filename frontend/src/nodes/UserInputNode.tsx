import { Handle, Position, type NodeProps } from '@xyflow/react';
import { UserOutlined } from '@ant-design/icons';
import type { UserInputNodeData } from '../types/workflow';

export default function UserInputNode({ data }: NodeProps & { data: UserInputNodeData }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: 12,
      padding: '16px 24px',
      color: '#fff',
      minWidth: 200,
      boxShadow: '0 4px 12px rgba(102,126,234,0.4)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <UserOutlined style={{ fontSize: 18 }} />
        <span style={{ fontWeight: 600, fontSize: 14 }}>{data.label || '用户输入'}</span>
      </div>
      <div style={{ fontSize: 12, opacity: 0.85 }}>
        {data.placeholder || '接收用户输入文本'}
      </div>
      <Handle type="source" position={Position.Bottom} style={{
        background: '#fff', width: 10, height: 10, border: '2px solid #667eea',
      }} />
    </div>
  );
}
