package com.paione.tts;

/**
 * TTS 音频合成提供商接口
 */
public interface TTSProvider {

    /**
     * 合成语音
     * @param text 待合成的文本
     * @param voice 声音类型
     * @param speed 语速
     * @return 音频文件的 URL 或路径
     */
    String synthesize(String text, String voice, double speed);
}
