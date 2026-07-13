import { Input, Select, Slider, Typography, Divider, Empty } from 'antd';
import { useWorkflowStore } from '../stores/workflowStore';
import type { LLMNodeData, TTSNodeData, UserInputNodeData } from '../types/workflow';

const { TextArea } = Input;
const { Text } = Typography;

export default function PropertyPanel() {
  const { nodes, selectedNodeId, updateNodeData } = useWorkflowStore();
  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!selectedNode) {
    return (
      <div style={{
        width: 280,
        borderLeft: '1px solid #f0f0f0',
        background: '#fafafa',
        padding: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
      }}>
        <Empty description="选择一个节点以编辑属性" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </div>
    );
  }

  const renderFields = () => {
    switch (selectedNode.type) {
      case 'userInput': {
        const data = selectedNode.data as UserInputNodeData;
        return (
          <>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>节点名称</Text>
              <Input
                value={data.label}
                onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
                style={{ marginTop: 4 }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>提示文本</Text>
              <Input
                value={data.placeholder}
                onChange={(e) => updateNodeData(selectedNode.id, { placeholder: e.target.value })}
                style={{ marginTop: 4 }}
              />
            </div>
          </>
        );
      }
      case 'llm': {
        const data = selectedNode.data as LLMNodeData;
        return (
          <>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>节点名称</Text>
              <Input
                value={data.label}
                onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
                style={{ marginTop: 4 }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>模型厂商</Text>
              <Select
                value={data.provider}
                onChange={(val) => updateNodeData(selectedNode.id, { provider: val })}
                style={{ width: '100%', marginTop: 4 }}
                options={[
                  { label: 'OpenAI', value: 'openai' },
                  { label: 'DeepSeek', value: 'deepseek' },
                  { label: '通义千问', value: 'qwen' },
                ]}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>模型</Text>
              <Select
                value={data.model}
                onChange={(val) => updateNodeData(selectedNode.id, { model: val })}
                style={{ width: '100%', marginTop: 4 }}
                options={
                  data.provider === 'openai'
                    ? [
                        { label: 'GPT-4o', value: 'gpt-4o' },
                        { label: 'GPT-4o-mini', value: 'gpt-4o-mini' },
                        { label: 'GPT-3.5-turbo', value: 'gpt-3.5-turbo' },
                      ]
                    : data.provider === 'deepseek'
                    ? [
                        { label: 'DeepSeek-Chat', value: 'deepseek-chat' },
                        { label: 'DeepSeek-Reasoner', value: 'deepseek-reasoner' },
                      ]
                    : [
                        { label: 'Qwen-Turbo', value: 'qwen-turbo' },
                        { label: 'Qwen-Plus', value: 'qwen-plus' },
                        { label: 'Qwen-Max', value: 'qwen-max' },
                      ]
                }
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>Temperature: {data.temperature}</Text>
              <Slider
                min={0}
                max={2}
                step={0.1}
                value={data.temperature}
                onChange={(val) => updateNodeData(selectedNode.id, { temperature: val })}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>System Prompt</Text>
              <TextArea
                rows={4}
                value={data.systemPrompt}
                onChange={(e) => updateNodeData(selectedNode.id, { systemPrompt: e.target.value })}
                style={{ marginTop: 4 }}
                placeholder="设定 AI 的角色和行为..."
              />
            </div>
          </>
        );
      }
      case 'tts': {
        const data = selectedNode.data as TTSNodeData;
        return (
          <>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>节点名称</Text>
              <Input
                value={data.label}
                onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
                style={{ marginTop: 4 }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>声音</Text>
              <Select
                value={data.voice}
                onChange={(val) => updateNodeData(selectedNode.id, { voice: val })}
                style={{ width: '100%', marginTop: 4 }}
                options={[
                  { label: 'Alloy (中性)', value: 'alloy' },
                  { label: 'Echo (男性)', value: 'echo' },
                  { label: 'Fable (叙事)', value: 'fable' },
                  { label: 'Onyx (深沉)', value: 'onyx' },
                  { label: 'Nova (女性)', value: 'nova' },
                  { label: 'Shimmer (明快)', value: 'shimmer' },
                ]}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 12 }}>语速: {data.speed}x</Text>
              <Slider
                min={0.5}
                max={2.0}
                step={0.1}
                value={data.speed}
                onChange={(val) => updateNodeData(selectedNode.id, { speed: val })}
              />
            </div>
          </>
        );
      }
      default:
        return <Empty description="该节点无可配置属性" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
    }
  };

  return (
    <div style={{
      width: 280,
      borderLeft: '1px solid #f0f0f0',
      background: '#fafafa',
      padding: '16px 16px',
      overflowY: 'auto',
      height: '100%',
    }}>
      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: '#1a1a2e' }}>
        属性配置
      </div>
      <Text type="secondary" style={{ fontSize: 11 }}>
        {selectedNode.type === 'userInput' ? '用户输入节点' :
         selectedNode.type === 'llm' ? '大模型节点' :
         selectedNode.type === 'tts' ? '工具节点' : '结束节点'}
      </Text>
      <Divider style={{ margin: '12px 0' }} />
      {renderFields()}
    </div>
  );
}
