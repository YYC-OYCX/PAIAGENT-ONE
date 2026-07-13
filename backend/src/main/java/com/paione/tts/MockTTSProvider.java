package com.paione.tts;

import org.springframework.stereotype.Component;
import java.util.Base64;
import java.nio.charset.StandardCharsets;

/**
 * Mock TTS 提供商
 * 返回一个模拟的音频数据 URL，保证流程可以跑通
 */
@Component
public class MockTTSProvider implements TTSProvider {

    @Override
    public String synthesize(String text, String voice, double speed) {
        // 生成一个简短的模拟音频 (WAV 格式的 Base64)
        // 实际项目中替换为真实的 TTS API 调用
        byte[] mockWavHeader = createMockWavHeader();
        String base64Audio = Base64.getEncoder().encodeToString(mockWavHeader);
        return "data:audio/wav;base64," + base64Audio;
    }

    /**
     * 创建一个最简单的 WAV 文件头 (44 bytes)
     * 产生一段静音的 WAV
     */
    private byte[] createMockWavHeader() {
        int sampleRate = 24000;
        int bitsPerSample = 16;
        int channels = 1;
        int dataSize = sampleRate * channels * (bitsPerSample / 8) * 2; // 2 seconds of silence
        int totalSize = 36 + dataSize;

        byte[] header = new byte[44 + dataSize];

        // RIFF header
        header[0] = 'R'; header[1] = 'I'; header[2] = 'F'; header[3] = 'F';
        writeInt(header, 4, totalSize);
        header[8] = 'W'; header[9] = 'A'; header[10] = 'V'; header[11] = 'E';

        // fmt chunk
        header[12] = 'f'; header[13] = 'm'; header[14] = 't'; header[15] = ' ';
        writeInt(header, 16, 16);
        writeShort(header, 20, (short) 1); // PCM
        writeShort(header, 22, (short) channels);
        writeInt(header, 24, sampleRate);
        writeInt(header, 28, sampleRate * channels * (bitsPerSample / 8));
        writeShort(header, 32, (short) (channels * (bitsPerSample / 8)));
        writeShort(header, 34, (short) bitsPerSample);

        // data chunk
        header[36] = 'd'; header[37] = 'a'; header[38] = 't'; header[39] = 'a';
        writeInt(header, 40, dataSize);

        // Rest is silence (zeros)
        return header;
    }

    private void writeInt(byte[] buffer, int offset, int value) {
        buffer[offset] = (byte) (value & 0xFF);
        buffer[offset + 1] = (byte) ((value >> 8) & 0xFF);
        buffer[offset + 2] = (byte) ((value >> 16) & 0xFF);
        buffer[offset + 3] = (byte) ((value >> 24) & 0xFF);
    }

    private void writeShort(byte[] buffer, int offset, short value) {
        buffer[offset] = (byte) (value & 0xFF);
        buffer[offset + 1] = (byte) ((value >> 8) & 0xFF);
    }
}
