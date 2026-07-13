-- =====================================================================
-- PAI Agent 数据库建表脚本
-- ---------------------------------------------------------------------
-- 说明：
--   1. 开发环境使用 H2（ddl-auto: update 会自动建表，本脚本仅作参考/生产初始化用）。
--   2. 生产环境如使用 MySQL，请执行下方【MySQL 版本】。
--   3. 两张表：workflow（工作流配置）、execution_record（执行记录）。
-- =====================================================================


-- =====================================================================
-- 【H2 版本】
-- =====================================================================

CREATE TABLE IF NOT EXISTS workflow (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    description VARCHAR(500),
    graph_json  TEXT,
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP
);

CREATE TABLE IF NOT EXISTS execution_record (
    id           BIGINT      AUTO_INCREMENT PRIMARY KEY,
    workflow_id  BIGINT,
    status       VARCHAR(20) NOT NULL,
    input_data   TEXT,
    output_data  TEXT,
    node_results TEXT,
    error_msg    TEXT,
    duration_ms  BIGINT,
    created_at   TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_exec_workflow_id ON execution_record (workflow_id);
CREATE INDEX IF NOT EXISTS idx_exec_created_at  ON execution_record (created_at);
CREATE INDEX IF NOT EXISTS idx_workflow_name    ON workflow (name);


-- =====================================================================
-- 【MySQL 版本】（使用时请注释掉上方 H2 版本）
-- =====================================================================

-- CREATE DATABASE IF NOT EXISTS paiagent DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE paiagent;
--
-- CREATE TABLE IF NOT EXISTS workflow (
--     id          BIGINT       NOT NULL AUTO_INCREMENT,
--     name        VARCHAR(255) NOT NULL              COMMENT '工作流名称',
--     description VARCHAR(500)                        COMMENT '工作流描述',
--     graph_json  LONGTEXT                            COMMENT '图结构 JSON（nodes + edges）',
--     created_at  DATETIME                            COMMENT '创建时间',
--     updated_at  DATETIME                            COMMENT '更新时间',
--     PRIMARY KEY (id),
--     KEY idx_workflow_name (name)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工作流配置表';
--
-- CREATE TABLE IF NOT EXISTS execution_record (
--     id           BIGINT      NOT NULL AUTO_INCREMENT,
--     workflow_id  BIGINT                             COMMENT '关联工作流 ID（调试模式可为空）',
--     status       VARCHAR(20) NOT NULL               COMMENT '执行状态：RUNNING/SUCCESS/FAILED',
--     input_data   LONGTEXT                           COMMENT '用户输入文本',
--     output_data  LONGTEXT                           COMMENT '最终输出',
--     node_results LONGTEXT                           COMMENT '各节点执行结果 JSON',
--     error_msg    LONGTEXT                           COMMENT '错误信息',
--     duration_ms  BIGINT                             COMMENT '执行耗时（毫秒）',
--     created_at   DATETIME                           COMMENT '记录创建时间',
--     PRIMARY KEY (id),
--     KEY idx_exec_workflow_id (workflow_id),
--     KEY idx_exec_created_at (created_at)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工作流执行记录表';
