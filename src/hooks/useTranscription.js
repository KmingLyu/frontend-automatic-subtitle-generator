// import OpenCC from 'opencc-js'
import { Converter } from "opencc-js";
import {
  audioBufferToWavBlob,
  decodeToAudioBuffer,
  sliceAudioBuffer,
} from "../utils/audio";
import { mergeTranscripts } from "../utils/srt";
import { transcribeRequest } from "../services/openai";

const MAX_DIRECT_BYTES = 25 * 1024 * 1024; // 25MB
const CHUNK_SECONDS = 120; // 大檔切片秒數

export function useTranscription({ apiKey, prompt, items, setItems }) {
  const processing = items.some((it) => it.status === "處理中…");

  async function startProcessing() {
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      await processOne(item);
    }
    alert("所有檔案已處理完畢！");
  }

  async function processOne(item) {
    setItems((prev) =>
      prev.map((p) =>
        p.id === item.id ? { ...p, status: "處理中…", progress: 0 } : p,
      ),
    );

    try {
      const file = item.file;
      let srtText = "";

      if (file.size <= MAX_DIRECT_BYTES) {
        // 直接上傳轉文字（SRT）
        const { text } = await transcribeRequest({
          fileOrBlob: file,
          apiKey,
          prompt,
        });
        srtText = text;
        setItems((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, progress: 100 } : p)),
        );
      } else {
        // 大檔切片流程
        const audioBuffer = await decodeToAudioBuffer(file);
        const duration = audioBuffer.duration;
        const total = Math.ceil(duration / CHUNK_SECONDS);

        const parts = [];
        for (let idx = 0; idx < total; idx++) {
          const startTime = idx * CHUNK_SECONDS;
          const endTime = Math.min((idx + 1) * CHUNK_SECONDS, duration);

          const chunk = sliceAudioBuffer(audioBuffer, startTime, endTime);
          const wavBlob = audioBufferToWavBlob(chunk);
          const { text } = await transcribeRequest({
            fileOrBlob: wavBlob,
            apiKey,
            prompt,
          });
          parts.push({ index: idx, startTime, text });

          const pct = Math.floor(((idx + 1) / total) * 100);
          setItems((prev) =>
            prev.map((p) => (p.id === item.id ? { ...p, progress: pct } : p)),
          );
        }
        srtText = mergeTranscripts(parts);
      }

      // 繁體轉換
      const converter = Converter({ from: "cn", to: "tw" });
      const converted = await converter(srtText);

      // 下載 SRT
      const blob = new Blob([converted], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.file.name.replace(/\.[^/.]+$/, "") + ".srt";
      document.body.appendChild(a);
      a.click();
      a.remove();

      setItems((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, status: "完成！" } : p)),
      );
    } catch (err) {
      setItems((prev) =>
        prev.map((p) =>
          p.id === item.id ? { ...p, status: `發生錯誤：${err.message}` } : p,
        ),
      );
    }
  }

  return { processing, startProcessing };
}
