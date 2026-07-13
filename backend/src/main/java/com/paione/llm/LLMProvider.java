package com.paione.llm;

/**
 * 大模型提供商接口
 */
public interface LLMProvider {

    /**
     * 同步对话
     */
    String chat(String model, String systemPrompt, String userMessage, double temperature);

    /**
     * 提供商标识
     */
    String getProviderName();
}
