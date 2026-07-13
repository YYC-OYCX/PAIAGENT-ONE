import { RobotOutlined, SoundOutlined, UserOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { NodeTypeConfig } from '../types/workflow';

const nodeTypes: NodeTypeConfig[] = [
  {
    type: 'userInput',
    label: '用户输入',
    category: 'input',
    icon: 'user',
    defaultData: { label: '用户输入', placeholder: '请输入文本...' },
  },
  {
    type: 'llm',
    label: '大模型节点',
    category: 'llm',
    icon: 'robot',
    defaultData: {
      label: '大模型',
      provider: 'openai',
      model: 'gpt-4o-mini',
      temperature: 0.7,
      systemPrompt: '',
    },
  },
  {
    type: 'tts',
    label: '超拟人音频合成',
    category: 'tool',
    icon: 'sound',
    defaultData: { label: '超拟人音频合成', voice: 'alloy', speed: 1.0 },
  },
  {
    type: 'end',
    label: '结束节点',
    category: 'output',
    icon: 'check',
    defaultData: { label: '结束' },
  },
];

const categoryLabels: Record<string, string> = {
  input: '输入节点',
  llm: '大模型节点',
  tool: '工具节点',
  output: '输出节点',
};

const iconMap: Record<string, React.ReactNode> = {
  user: <UserOutlined />,
  robot: <RobotOutlined />,
  sound: <SoundOutlined />,
  check: <CheckCircleOutlined />,
};

const colorMap: Record<string, string> = {
  input: '#667eea',
  llm: '#0f9d58',
  tool: '#ec4899',
  output: '#64748b',
};

export default function NodePanel() {
  const onDragStart = (event: React.DragEvent, nodeType: NodeTypeConfig) => {
    event.dataTransfer.setData('application/reactflow-type', nodeType.type);
    event.dataTransfer.setData('application/reactflow-data', JSON.stringify(nodeType.defaultData));
    event.dataTransfer.effectAllowed = 'move';
  };

  const grouped = nodeTypes.reduce((acc, n) => {
    if (!acc[n.category]) acc[n.category] = [];
    acc[n.category].push(n);
    return acc;
  }, {} as Record<string, NodeTypeConfig[]>);

  return (
    <div style={{
      width: 240,
      borderRight: '1px solid #f0f0f0',
      background: '#fafafa',
      padding: '16px 12px',
      overflowY: 'auto',
      height: '100%',
    }}>
      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16, color: '#1a1a2e' }}>
        节点列表
      </div>
      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat} style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: '#999', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>
            {categoryLabels[cat]}
          </div>
          {items.map((item) => (
            <div
              key={item.type}
              draggable
              onDragStart={(e) => onDragStart(e, item)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                marginBottom: 6,
                borderRadius: 8,
                background: '#fff',
                border: `1px solid ${colorMap[item.category]}30`,
                cursor: 'grab',
                transition: 'all 0.2s',
                fontSize: 13,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = `0 2px 8px ${colorMap[item.category]}40`;
                (e.currentTarget as HTMLDivElement).style.borderColor = colorMap[item.category];
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                (e.currentTarget as HTMLDivElement).style.borderColor = `${colorMap[item.category]}30`;
              }}
            >
              <span style={{ color: colorMap[item.category], fontSize: 18 }}>
                {iconMap[item.icon]}
              </span>
              <span style={{ color: '#333' }}>{item.label}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
