# PAI Agent - AI 工作流平台

基于 DAG 有向无环图的 AI Agent 工作流编排平台，支持可视化拖拽构建工作流，通过大模型生成内容并合成音频播客。

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | React 18 + TypeScript + Vite | SPA 单页应用 |
| 流图编辑器 | @xyflow/react (ReactFlow v12) | 节点拖拽、连线、缩放 |
| 状态管理 | Zustand | 轻量级状态管理 |
| UI 组件库 | Ant Design 5 | 表单、面板、消息提示 |
| 后端 | Spring Boot 3.3 + Java 17 | RESTful API + SSE |
| 工作流引擎 | 自研轻量级 DAG 引擎 | Kahn 算法拓扑排序 + 顺序执行 |
| 数据库 | H2 (开发) / MySQL (生产) | JPA 持久化 |
| HTTP 客户端 | Spring WebClient | 非阻塞调用大模型 API |

## 项目结构

```
PAIAGENT-ONE/
├── frontend/                         # 前端项目
│   ├── src/
│   │   ├── components/
│   │   │   ├── WorkflowCanvas.tsx    # ReactFlow 画布容器
│   │   │   ├── NodePanel.tsx         # 左侧节点拖拽面板
│   │   │   ├── PropertyPanel.tsx     # 右侧属性配置面板
│   │   │   └── DebugDrawer.tsx       # 底部调试抽屉
│   │   ├── nodes/
│   │   │   ├── UserInputNode.tsx     # 用户输入节点
│   │   │   ├── LLMNode.tsx           # 大模型节点
│   │   │   ├── TTSNode.tsx           # TTS 音频合成节点
│   │   │   └── EndNode.tsx           # 结束节点
│   │   ├── stores/
│   │   │   └── workflowStore.ts      # Zustand 全局状态
│   │   ├── services/
│   │   │   └── api.ts                # Axios + SSE API 层
│   │   ├── types/
│   │   │   └── workflow.ts           # TypeScript 类型定义
│   │   ├── App.tsx                   # 主布局（三栏 + 调试抽屉）
│   │   ├── main.tsx                  # 入口文件
│   │   └── index.css                 # 全局样式
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── backend/                          # 后端项目
│   ├── src/main/java/com/paione/
│   │   ├── PaiAgentApplication.java  # Spring Boot 启动类
│   │   ├── config/
│   │   │   ├── WebConfig.java        # CORS 跨域配置
│   │   │   └── HttpClientConfig.java # WebClient 配置
│   │   ├── model/
│   │   │   ├── Workflow.java         # 工作流实体 (JPA)
│   │   │   ├── ExecutionRecord.java  # 执行记录实体 (JPA)
│   │   │   ├── NodeExecutionResult.java # 节点执行结果 DTO
│   │   │   └── SSEEvent.java         # SSE 事件 DTO
│   │   ├── repository/
│   │   │   ├── WorkflowRepository.java
│   │   │   └── ExecutionRecordRepository.java
│   │   ├── engine/                   # DAG 工作流引擎（核心）
│   │   │   ├── DAGBuilder.java       # DAG 图构建
│   │   │   ├── TopologicalSorter.java # Kahn 算法拓扑排序
│   │   │   ├── ExecutionContext.java  # 执行上下文（节点间数据传递）
│   │   │   └── WorkflowEngine.java    # 引擎主类（编排执行）
│   │   ├── node/                     # 节点执行器
│   │   │   ├── NodeExecutor.java      # 执行器接口
│   │   │   ├── UserInputExecutor.java # 用户输入节点执行器
│   │   │   ├── LLMExecutor.java       # 大模型节点执行器
│   │   │   ├── TTSExecutor.java       # TTS 音频合成执行器
│   │   │   └── EndExecutor.java       # 结束节点执行器
│   │   ├── llm/                      # 大模型适配层
│   │   │   ├── LLMProvider.java       # 提供商接口
│   │   │   ├── LLMProviderFactory.java # 工厂（按厂商分发）
│   │   │   ├── OpenAIProvider.java    # OpenAI 适配
│   │   │   ├── DeepSeekProvider.java  # DeepSeek 适配
│   │   │   └── QwenProvider.java      # 通义千问适配
│   │   ├── tts/                      # TTS 音频合成
│   │   │   ├── TTSProvider.java       # TTS 接口
│   │   │   └── MockTTSProvider.java   # Mock 实现（占位）
│   │   ├── service/
│   │   │   └── WorkflowService.java   # 业务逻辑层
│   │   └── controller/
│   │       └── WorkflowController.java # REST API
│   ├── src/main/resources/
│   │   └── application.yml           # 应用配置
│   └── pom.xml
```

## 快速启动

### 前置条件

- **Node.js** >= 18
- **Java** >= 17
- **Maven** >= 3.6

### 1. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端启动在 http://localhost:5173

### 2. 启动后端

```bash
cd backend
mvn spring-boot:run
```

后端启动在 http://localhost:8080

> 前端已配置 Vite 代理，`/api` 请求会自动转发到后端 8080 端口。

### 3. 配置大模型 API Key

编辑 `backend/src/main/resources/application.yml`，填入你的 API Key：

```yaml
llm:
  openai:
    api-key: sk-your-openai-key
    base-url: https://api.openai.com/v1    # 可改为中转站地址
  deepseek:
    api-key: sk-your-deepseek-key
    base-url: https://api.deepseek.com/v1
  qwen:
    api-key: sk-your-qwen-key
    base-url: https://dashscope.aliyuncs.com/compatible-mode/v1
```

也支持通过环境变量注入：`OPENAI_API_KEY`、`DEEPSEEK_API_KEY`、`QWEN_API_KEY`。

## 功能说明

### 流图编辑器

| 操作 | 说明 |
|------|------|
| 添加节点 | 从左侧面板拖拽节点到画布 |
| 连线 | 从节点底部端口拖拽到目标节点顶部端口 |
| 删除 | 选中节点或边后按 Delete 键 |
| 编辑属性 | 点击节点，右侧面板显示可配置项 |
| 缩放/平移 | 鼠标滚轮缩放，拖拽画布平移 |

### 节点类型

| 节点 | 输入端口 | 输出端口 | 可配置项 |
|------|---------|---------|---------|
| 用户输入 | 无 | text | 提示文本 |
| 大模型 | text | text | 厂商、模型、Temperature、System Prompt |
| 超拟人音频合成 | text | audio | 声音类型、语速 |
| 结束 | any | 无 | - |

### 调试工作流

1. 点击右上角 **调试** 按钮展开调试抽屉
2. 在输入框中输入测试文本
3. 点击 **运行工作流**
4. 执行日志面板实时显示每个节点的执行状态
5. 执行完成后，音频播放器展示 TTS 合成结果

> 后端未连接时，调试抽屉会自动切换为本地模拟模式。

### 默认工作流

```
[用户输入] ──> [大模型] ──> [超拟人音频合成] ──> [结束]
```

用户输入一段文本 → 大模型生成播客脚本 → TTS 合成音频 → 结束输出

## REST API

| Method | Path | 说明 |
|--------|------|------|
| GET | `/api/workflows` | 获取工作流列表 |
| GET | `/api/workflows/{id}` | 获取工作流详情 |
| POST | `/api/workflows` | 创建工作流 |
| PUT | `/api/workflows/{id}` | 更新工作流 |
| DELETE | `/api/workflows/{id}` | 删除工作流 |
| POST | `/api/workflows/{id}/execute?userInput=xxx` | 执行工作流 (SSE) |
| POST | `/api/workflows/debug?userInput=xxx&graphJson=xxx` | 调试模式执行 (SSE) |
| GET | `/api/executions?workflowId=x` | 查询执行记录 |

### SSE 事件格式

```json
{
  "type": "node_start | node_complete | node_error | workflow_complete | workflow_error",
  "nodeId": "node-llm-1",
  "data": {
    "nodeId": "node-llm-1",
    "nodeType": "llm",
    "status": "SUCCESS",
    "output": "生成的文本内容",
    "audioUrl": "data:audio/wav;base64,...",
    "durationMs": 2100
  },
  "message": "工作流执行完成"
}
```

## 数据库

开发环境使用 H2 文件数据库，数据保存在 `backend/data/paiagent`。

访问 H2 控制台：http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:file:./data/paiagent;AUTO_SERVER=TRUE`
- 用户名: `sa`，密码为空

切换 MySQL 时修改 `application.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/paiagent?useSSL=false&serverTimezone=UTC
    driver-class-name: com.mysql.cj.jdbc.Driver
    username: root
    password: your-password
```

## DAG 引擎原理

1. **解析**：将前端 ReactFlow JSON 解析为内存中的 DAG 图结构
2. **拓扑排序**：使用 Kahn 算法计算节点执行顺序，同时检测是否存在环
3. **顺序执行**：按拓扑序逐节点执行，前驱节点输出自动作为后继节点输入
4. **事件推送**：每个节点执行完通过 SSE 推送状态给前端
5. **持久化**：全部完成后保存执行记录

## 扩展指南

### 添加新的节点类型

1. 后端：在 `node/` 包下新建 `XxxExecutor.java` 实现 `NodeExecutor` 接口
2. 前端：在 `nodes/` 目录下新建 `XxxNode.tsx` 自定义节点组件
3. 在 `types/workflow.ts` 中添加对应的 Data 类型
4. 在 `components/NodePanel.tsx` 的 `nodeTypes` 数组中注册

### 接入真实 TTS 服务

1. 在 `tts/` 包下新建实现类，实现 `TTSProvider` 接口
2. 在实现类上添加 `@Component` 注解（替换 `MockTTSProvider` 的 `@Component`）
3. 在 `application.yml` 中添加对应配置项

### 添加新的大模型厂商

1. 在 `llm/` 包下新建 `XxxProvider.java` 实现 `LLMProvider` 接口
2. 工厂会自动注册所有 `LLMProvider` 实现，无需额外配置
3. 前端 `PropertyPanel.tsx` 的厂商下拉选项中添加对应项
