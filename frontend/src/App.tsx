import { Layout, Button, Typography, Space, Divider } from 'antd';
import { SaveOutlined, BugOutlined, RocketOutlined } from '@ant-design/icons';
import { useWorkflowStore } from './stores/workflowStore';
import { workflowApi } from './services/api';
import NodePanel from './components/NodePanel';
import WorkflowCanvas from './components/WorkflowCanvas';
import PropertyPanel from './components/PropertyPanel';
import DebugDrawer from './components/DebugDrawer';
import { message } from 'antd';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

export default function App() {
  const { nodes, edges, setDebugDrawerOpen, debugDrawerOpen } = useWorkflowStore();
  const [messageApi, contextHolder] = message.useMessage();

  const handleSave = async () => {
    try {
      const graphJson = JSON.stringify({ nodes, edges });
      await workflowApi.create({
        name: 'AI 播客工作流',
        description: '用户输入 -> 大模型生成脚本 -> TTS 音频合成',
        graphJson,
      });
      messageApi.success('工作流保存成功');
    } catch {
      messageApi.info('后端未连接，工作流仅在本地保存');
    }
  };

  return (
    <Layout style={{ height: '100vh', overflow: 'hidden' }}>
      {contextHolder}
      <Header style={{
        background: '#1a1a2e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        height: 56,
        lineHeight: '56px',
      }}>
        <Space>
          <RocketOutlined style={{ color: '#818cf8', fontSize: 22 }} />
          <Title level={4} style={{ margin: 0, color: '#fff', fontSize: 18 }}>
            PAI Agent
          </Title>
          <Text style={{ color: '#94a3b8', fontSize: 12, marginLeft: 8 }}>
            AI 工作流平台
          </Text>
        </Space>
        <Space>
          <Button
            icon={<SaveOutlined />}
            onClick={handleSave}
            ghost
            size="small"
          >
            保存
          </Button>
          <Button
            icon={<BugOutlined />}
            onClick={() => setDebugDrawerOpen(!debugDrawerOpen)}
            type={debugDrawerOpen ? 'primary' : 'default'}
            ghost={!debugDrawerOpen}
            size="small"
          >
            调试
          </Button>
        </Space>
      </Header>

      <Content style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        <NodePanel />
        <WorkflowCanvas />
        <PropertyPanel />
      </Content>

      <DebugDrawer />
    </Layout>
  );
}
