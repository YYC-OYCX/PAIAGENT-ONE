# PAI Agent 数据库设计文档

## 1. 概述

PAI Agent 采用极简持久化设计，数据库仅承担两项职责：

1. **保存工作流配置**（画布的节点与连线，序列化为 JSON）
2. **保存执行记录**（每次调试/运行的输入、输出与节点结果）

| 项 | 说明 |
|----|------|
| 开发数据库 | H2（文件模式，`jdbc:h2:file:./data/paiagent`） |
| 生产数据库 | MySQL 8.x（可选） |
| ORM | Spring Data JPA + Hibernate |
| 建表方式 | `ddl-auto: update`，后端首次启动时自动创建表 |
| 表数量 | 2 张（`workflow`、`execution_record`） |

> 表结构由实体类 `Workflow.java` 与 `ExecutionRecord.java` 定义。若需在生产环境手动初始化，可使用 [`backend/src/main/resources/schema.sql`](backend/src/main/resources/schema.sql)。

---

## 2. 表结构

### 2.1 workflow（工作流配置表）

保存用户在画布上编排的工作流。核心字段 `graph_json` 存储 ReactFlow 导出的完整图结构（节点 + 连线）。

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | BIGINT | PK, AUTO_INCREMENT | 主键 |
| `name` | VARCHAR(255) | NOT NULL | 工作流名称 |
| `description` | VARCHAR(500) | NULL | 工作流描述 |
| `graph_json` | TEXT / LONGTEXT | NULL | 图结构 JSON（nodes + edges） |
| `created_at` | DATETIME | NULL | 创建时间（@PrePersist 自动写入） |
| `updated_at` | DATETIME | NULL | 更新时间（@PreUpdate 自动写入） |

**`graph_json` 内容示例：**

```json
{
  "nodes": [
    { "id": "node-input-1", "type": "userInput", "position": {"x":100,"y":100}, "data": {"label":"用户输入"} },
    { "id": "node-llm-1",   "type": "llm",       "position": {"x":100,"y":250}, "data": {"provider":"deepseek","model":"deepseek-chat","temperature":0.7} },
    { "id": "node-tts-1",   "type": "tts",       "position": {"x":100,"y":400}, "data": {"voice":"onyx","speed":1.0} },
    { "id": "node-end-1",   "type": "end",       "position": {"x":100,"y":550}, "data": {"label":"结束"} }
  ],
  "edges": [
    { "id": "e1", "source": "node-input-1", "target": "node-llm-1" },
    { "id": "e2", "source": "node-llm-1",   "target": "node-tts-1" },
    { "id": "e3", "source": "node-tts-1",   "target": "node-end-1" }
  ]
}
```

### 2.2 execution_record（执行记录表）

每次运行（含调试）工作流后生成一条记录，用于追踪执行历史与结果。

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | BIGINT | PK, AUTO_INCREMENT | 主键 |
| `workflow_id` | BIGINT | NULL | 关联的工作流 ID（调试模式可为空） |
| `status` | VARCHAR(20) | NOT NULL | 执行状态：`RUNNING` / `SUCCESS` / `FAILED` |
| `input_data` | TEXT / LONGTEXT | NULL | 用户输入文本 |
| `output_data` | TEXT / LONGTEXT | NULL | 最终输出（结束节点汇总结果） |
| `node_results` | TEXT / LONGTEXT | NULL | 各节点执行结果 JSON（含耗时、输出） |
| `error_msg` | TEXT / LONGTEXT | NULL | 执行失败时的错误信息 |
| `duration_ms` | BIGINT | NULL | 整体执行耗时（毫秒） |
| `created_at` | DATETIME | NULL | 记录创建时间（@PrePersist 自动写入） |

---

## 3. ER 关系

```
┌─────────────────────────┐          ┌──────────────────────────────┐
│        workflow         │          │      execution_record        │
├─────────────────────────┤          ├──────────────────────────────┤
│ PK  id                  │  1     N │ PK  id                       │
│     name                │──────────│     workflow_id  (逻辑外键)   │
│     description         │          │     status                   │
│     graph_json          │          │     input_data               │
│     created_at          │          │     output_data              │
│     updated_at          │          │     node_results             │
└─────────────────────────┘          │     error_msg                │
                                      │     duration_ms              │
                                      │     created_at               │
                                      └──────────────────────────────┘
```

- 一个 `workflow` 可对应多条 `execution_record`（一对多）。
- `execution_record.workflow_id` 为**逻辑外键**，代码中未强制建立数据库级外键约束，以便调试模式（未保存的临时工作流）也能记录执行历史（此时 `workflow_id` 为 NULL）。

---

## 4. 索引建议

默认仅主键索引。数据量增大后建议为常用查询字段补充索引：

| 表 | 字段 | 用途 |
|----|------|------|
| `execution_record` | `workflow_id` | 按工作流查询执行记录 |
| `execution_record` | `created_at` | 按时间倒序展示执行历史 |
| `workflow` | `name` | 按名称检索工作流 |

对应 SQL 已包含在 [`schema.sql`](backend/src/main/resources/schema.sql) 中。

---

## 5. 访问 H2 控制台

后端启动后可在浏览器查看/操作数据库：

- 地址：<http://localhost:8080/h2-console>
- JDBC URL：`jdbc:h2:file:./data/paiagent;AUTO_SERVER=TRUE`
- 用户名：`sa`
- 密码：（留空）

---

## 6. 切换到 MySQL

1. 在 `backend/pom.xml` 添加 MySQL 驱动依赖：

```xml
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
</dependency>
```

2. 修改 `backend/src/main/resources/application.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/paiagent?useSSL=false&serverTimezone=UTC&characterEncoding=utf8
    driver-class-name: com.mysql.cj.jdbc.Driver
    username: root
    password: your-password
  jpa:
    hibernate:
      ddl-auto: update
    database-platform: org.hibernate.dialect.MySQLDialect
```

3. 先执行 `schema.sql` 中的 MySQL 建表脚本创建库表（或依赖 `ddl-auto: update` 自动创建）。
