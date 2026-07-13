import { Handle, Position, type NodeProps } from '@xyflow/react';
import { SoundOutlined } from '@ant-design/icons';
import type { TTSNodeData } from '../types/workflow';

export default function TTSNode({ data }: NodeProps & { data: TTSNodeData }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
      borderRadius: 12,
      padding: '16px 24px',
      color: '#fff',
      minWidth: 220,
      boxShadow: '0 4px 12px rgba(236,72,153,0.4)',
    }}>
      <Handle type="target" position={Position.Top} style={{
        background: '#fff', width: 10, height: 10, border: '2px solid #ec4899',
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <SoundOutlined style={{ fontSize: 18 }} />
        <span style={{ fontWeight: 600, fontSize: 14 }}>{data.label || '超拟人音频合成'}</span>
      </div>
      <div style={{ fontSize: 12, opacity: 0.85, lineHeight: 1.6 }}>
        <div>声音: {data.voice}</div>
        <div>语速: {data.speed}x</div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{
        background: '#fff', width: 10, height: 10, border: '2px solid #ec4899',
      }} />
    </div>
  );
}
