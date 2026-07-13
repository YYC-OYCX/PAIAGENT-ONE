package com.paione.node;

import com.paione.engine.DAGBuilder;
import com.paione.engine.ExecutionContext;
import com.paione.model.NodeExecutionResult;
import com.paione.tts.TTSProvider;
import org.springframework.stereotype.Component;

/**
 * TTS 音频合成节点执行器
 */
@Component
public class TTSExecutor implements NodeExecutor {

    private final TTSProvider ttsProvider;

    public TTSExecutor(TTSProvider ttsProvider) {
        this.ttsProvider = ttsProvider;
    }

    @Override
    public String getNodeType() {
        return "tts";
    }

    @Override
    public NodeExecutionResult execute(DAGBuilder.DAGNode node, ExecutionContext context, DAGBuilder dag) {
        long start = System.currentTimeMillis();
        NodeExecutionResult result = new NodeExecutionResult(node.id, "tts", "RUNNING");

        try {
            // 获取前驱节点的文本输出
            String textInput = context.getAggregatedInput(dag, node.id);
            if (textInput.isEmpty()) {
                textInput = context.getUserInput();
            }

            // 从节点数据获取 TTS 配置
            String voice = (String) node.data.getOrDefault("voice", "alloy");
            double speed = node.data.containsKey("speed")
                    ? ((Number) node.data.get("speed")).doubleValue() : 1.0;

            // 调用 TTS 合成
            String audioUrl = ttsProvider.synthesize(textInput, voice, speed);

            result.setStatus("SUCCESS");
            result.setOutput("音频合成完成");
            result.setAudioUrl(audioUrl);
            result.setDurationMs(System.currentTimeMillis() - start);

            // 将音频 URL 传递给下游
            context.setNodeOutput(node.id, audioUrl);
            context.setNodeResult(node.id, result);
        } catch (Exception e) {
            result.setStatus("FAILED");
            result.setError(e.getMessage());
            result.setDurationMs(System.currentTimeMillis() - start);
            context.setNodeResult(node.id, result);
        }

        return result;
    }
}
