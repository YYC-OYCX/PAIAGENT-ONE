package com.paione.llm;

import org.springframework.stereotype.Component;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * LLM 提供商工厂
 * 根据厂商类型分发到对应实现
 */
@Component
public class LLMProviderFactory {

    private final Map<String, LLMProvider> providerMap = new HashMap<>();

    public LLMProviderFactory(List<LLMProvider> providers) {
        for (LLMProvider provider : providers) {
            providerMap.put(provider.getProviderName(), provider);
        }
    }

    public LLMProvider getProvider(String providerName) {
        LLMProvider provider = providerMap.get(providerName);
        if (provider == null) {
            throw new IllegalArgumentException("不支持的 LLM 提供商: " + providerName
                    + "。支持的: " + providerMap.keySet());
        }
        return provider;
    }
}
