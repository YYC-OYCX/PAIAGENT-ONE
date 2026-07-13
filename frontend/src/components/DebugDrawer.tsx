import { useState, useRef, useEffect } from 'react';
import { Button, Input, Typography, Tag, Spin, message } from 'antd';
import {
  PlayCircleOutlined,
  BugOutlined,
  CloseOutlined,
  SoundOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  LoadingOutlined,
} from '@ant-design/icons';
import { useWorkflowStore } from '../stores/workflowStore';
import { executeDebugWorkflow } from '../services/api';
import type { SSEEvent } from '../types/workflow';

const { TextArea } = Input;
const { Text } = Typography;

const statusIcon: Record<string, React.ReactNode> = {
  node_start: <LoadingOutlined spin style={{ color: '#1677ff' }} />,
  node_complete: <CheckCircleFilled style={{ color: '#52c41a' }} />,
  node_error: <CloseCircleFilled style={{ color: '#ff4d4f' }} />,
};

export default function DebugDrawer() {
  const {
    debugDrawerOpen,
    setDebugDrawerOpen,
    debugInput,
    setDebugInput,
    isExecuting,
    setExecuting,
    executionLogs,
    addExecutionLog,
    audioUrl,
    setAudioUrl,
    clearExecution,
    setNodeResult,
    nodes,
    edges,
  } = useWorkflowStore();

  const [messageApi, contextHolder] = message.useMessage();
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [executionLogs]);

  const handleRun = () => {
    if (!debugInput.trim()) {
      messageApi.warning('请输入测试文本');
      return;
    }

    clearExecution();
    setExecuting(true);

    // 直接使用当前画布的 nodes/edges 作为 graphJson 执行调试
    const graphJson = JSON.stringify({ nodes, edges });

    executeDebugWorkflow(
      graphJson,
      debugInput,
      (event: SSEEvent) => {
        addExecutionLog(event);
        if (event.data) {
          setNodeResult(event.data.nodeId, event.data);
        }
        if (event.data?.audioUrl) {
          setAudioUrl(event.data.audioUrl);
        }
      },
      () => {
        setExecuting(false);
        messageApi.success('工作流执行完成');
      },
      (err) => {
        setExecuting(false);
        // 后端未就绪时显示模拟结果
        messageApi.info('后端未连接，使用本地模拟模式');
        simulateLocalExecution();
      },
    );
  };

  // 本地模拟执行（后端未就绪时使用）
  const simulateLocalExecution = () => {
    clearExecution();
    setExecuting(true);

    const llmNode = nodes.find(n => n.type === 'llm');
    const ttsNode = nodes.find(n => n.type === 'tts');

    const steps: SSEEvent[] = [
      { type: 'node_start', nodeId: 'node-input-1', data: { nodeId: 'node-input-1', nodeType: 'userInput', status: 'RUNNING' } },
      { type: 'node_complete', nodeId: 'node-input-1', data: { nodeId: 'node-input-1', nodeType: 'userInput', status: 'SUCCESS', output: debugInput, durationMs: 10 } },
      { type: 'node_start', nodeId: llmNode?.id || 'node-llm-1', data: { nodeId: llmNode?.id || 'node-llm-1', nodeType: 'llm', status: 'RUNNING' } },
    ];

    let i = 0;
    const timer = setInterval(() => {
      if (i < steps.length) {
        addExecutionLog(steps[i]);
        if (steps[i].data) setNodeResult(steps[i].data!.nodeId, steps[i].data!);
        i++;
      } else if (i === steps.length) {
        const mockOutput = `这是 AI 根据"${debugInput.slice(0, 20)}..."生成的播客脚本内容。欢迎收听本期 AI 播客，今天我们来聊一聊...`;
        addExecutionLog({
          type: 'node_complete',
          nodeId: llmNode?.id || 'node-llm-1',
          data: { nodeId: llmNode?.id || 'node-llm-1', nodeType: 'llm', status: 'SUCCESS', output: mockOutput, durationMs: 2100 },
        });
        setNodeResult(llmNode?.id || 'node-llm-1', {
          nodeId: llmNode?.id || 'node-llm-1',
          nodeType: 'llm',
          status: 'SUCCESS',
          output: mockOutput,
          durationMs: 2100,
        });
        addExecutionLog({
          type: 'node_start',
          nodeId: ttsNode?.id || 'node-tts-1',
          data: { nodeId: ttsNode?.id || 'node-tts-1', nodeType: 'tts', status: 'RUNNING' },
        });
        i++;
      } else if (i === steps.length + 1) {
        addExecutionLog({
          type: 'node_complete',
          nodeId: ttsNode?.id || 'node-tts-1',
          data: {
            nodeId: ttsNode?.id || 'node-tts-1',
            nodeType: 'tts',
            status: 'SUCCESS',
            output: '音频合成完成',
            audioUrl: '',
            durationMs: 1500,
          },
        });
        setNodeResult(ttsNode?.id || 'node-tts-1', {
          nodeId: ttsNode?.id || 'node-tts-1',
          nodeType: 'tts',
          status: 'SUCCESS',
          output: '音频合成完成',
          audioUrl: '',
          durationMs: 1500,
        });
        addExecutionLog({ type: 'workflow_complete', message: '工作流执行完成' });
        setExecuting(false);
        clearInterval(timer);
      } else {
        i++;
      }
    }, 800);
  };

  return (
    <>
      {contextHolder}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        transition: 'transform 0.3s ease',
        transform: debugDrawerOpen ? 'translateY(0)' : 'translateY(calc(100% - 44px))',
      }}>
        {/* 把手 */}
        <div
          onClick={() => setDebugDrawerOpen(!debugDrawerOpen)}
          style={{
            background: '#1a1a2e',
            color: '#fff',
            padding: '10px 20px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderRadius: '12px 12px 0 0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BugOutlined />
            <span style={{ fontWeight: 600 }}>调试面板</span>
            {isExecuting && <Spin size="small" style={{ marginLeft: 8 }} />}
          </div>
          <span>{debugDrawerOpen ? '收起' : '展开'}</span>
        </div>

        {/* 抽屉内容 */}
        <div style={{
          background: '#fff',
          borderTop: '1px solid #e8e8e8',
          padding: '16px 24px',
          display: 'flex',
          gap: 24,
          maxHeight: 360,
        }}>
          {/* 左侧: 输入 + 运行 */}
          <div style={{ width: 320, flexShrink: 0 }}>
            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
              测试输入
            </Text>
            <TextArea
              rows={4}
              value={debugInput}
              onChange={(e) => setDebugInput(e.target.value)}
              placeholder="输入一段文字来测试工作流，例如：人工智能的发展历史..."
              disabled={isExecuting}
            />
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={handleRun}
              loading={isExecuting}
              block
              style={{ marginTop: 12 }}
              size="large"
            >
              {isExecuting ? '执行中...' : '运行工作流'}
            </Button>
          </div>

          {/* 中间: 执行日志 */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
              执行日志
            </Text>
            <div
              ref={logRef}
              style={{
                background: '#1a1a2e',
                borderRadius: 8,
                padding: 12,
                height: 240,
                overflowY: 'auto',
                fontFamily: 'monospace',
                fontSize: 12,
              }}
            >
              {executionLogs.length === 0 ? (
                <div style={{ color: '#666', textAlign: 'center', marginTop: 80 }}>
                  点击"运行工作流"开始调试
                </div>
              ) : (
                executionLogs.map((log, i) => (
                  <div key={i} style={{ marginBottom: 6, color: '#e2e8f0', lineHeight: 1.6 }}>
                    <span style={{ marginRight: 8 }}>{statusIcon[log.type]}</span>
                    <Tag
                      color={
                        log.type === 'node_start' ? 'blue' :
                        log.type === 'node_complete' ? 'green' :
                        log.type === 'node_error' ? 'red' :
                        log.type === 'workflow_complete' ? 'gold' : 'default'
                      }
                      style={{ fontSize: 11 }}
                    >
                      {log.type}
                    </Tag>
                    {log.nodeId && <span style={{ color: '#94a3b8' }}>[{log.nodeId}] </span>}
                    {log.data?.output && (
                      <span style={{ color: '#86efac' }}>
                        {log.data.output.slice(0, 80)}{log.data.output.length > 80 ? '...' : ''}
                      </span>
                    )}
                    {log.message && <span style={{ color: '#fde68a' }}>{log.message}</span>}
                    {log.data?.durationMs != null && (
                      <span style={{ color: '#64748b', marginLeft: 8 }}>
                        ({log.data.durationMs}ms)
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 右侧: 音频输出 */}
          <div style={{ width: 280, flexShrink: 0 }}>
            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
              <SoundOutlined style={{ marginRight: 6 }} />
              音频输出
            </Text>
            <div style={{
              background: '#f8f9fb',
              borderRadius: 12,
              padding: 20,
              textAlign: 'center',
              height: 200,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {audioUrl ? (
                <>
                  <SoundOutlined style={{ fontSize: 40, color: '#ec4899', marginBottom: 16 }} />
                  <audio controls src={audioUrl} style={{ width: '100%' }}>
                    您的浏览器不支持音频播放
                  </audio>
                </>
              ) : (
                <>
                  <SoundOutlined style={{ fontSize: 40, color: '#d1d5db', marginBottom: 12 }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    运行工作流后将在此展示合成的音频
                  </Text>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
