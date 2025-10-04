import { useEffect, useMemo, useState } from "react";
import "./index.css";
import "./App.css";

import ApiKeyInput from "./components/ApiKeyInput";
import PromptInput from "./components/PromptInput";
import FilePicker from "./components/FilePicker";
import FileList from "./components/FileList";
import { useTranscription } from "./hooks/useTranscription";
import { computeFileDuration } from "./utils/audio";

export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [prompt, setPrompt] = useState("");
  const [items, setItems] = useState([]); // { id, file, duration, cost, progress, status }

  const ready = useMemo(
    () => apiKey.trim() && items.length > 0,
    [apiKey, items],
  );

  const { processing, startProcessing } = useTranscription({
    apiKey,
    prompt,
    items,
    setItems,
  });

  const onFilesSelected = async (files) => {
    // 初始化檔案項目與基礎資訊
    const next = Array.from(files).map((f, idx) => ({
      id: `${Date.now()}-${idx}-${f.name}`,
      file: f,
      duration: null,
      cost: null,
      progress: 0,
      status: "等待中...",
    }));
    setItems(next);

    // 非阻塞地逐一計算時長與費用
    next.forEach(async (item) => {
      try {
        const duration = await computeFileDuration(item.file);
        const minutes = duration / 60;
        const cost = (minutes * 0.006).toFixed(4);
        setItems((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, duration, cost } : p)),
        );
      } catch {
        setItems((prev) =>
          prev.map((p) =>
            p.id === item.id ? { ...p, status: "無法讀取時長" } : p,
          ),
        );
      }
    });
  };

  return (
    <div
      style={{
        padding: 20,
        maxWidth: 900,
        margin: "0 auto",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <header style={{ marginBottom: 24 }}>
        <h1>線上語音辨識</h1>
        <small style={{ color: "#9b9a9a" }}>
          作者：呂可名 Ke-Ming Lyu · 信箱：
          <a href="mailto:keming0325@gmail.com">keming0325@gmail.com</a> ·
          專案：
          <a
            href="https://github.com/KmingLyu/frontend-automatic-subtitle-generator"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </small>
      </header>

      <section style={{ display: "grid", gap: 16, marginBottom: 16 }}>
        <ApiKeyInput
          value={apiKey}
          onChange={setApiKey}
          disabled={processing}
        />
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          disabled={processing}
        />
        <FilePicker
          accept="audio/*,video/*"
          multiple
          onFilesSelected={onFilesSelected}
          disabled={processing}
        />
      </section>

      <section style={{ marginTop: 16 }}>
        <button
          onClick={() => startProcessing()}
          disabled={!ready || processing}
          style={{ padding: "8px 14px" }}
        >
          {processing ? "處理中…" : "開始辨識"}
        </button>
      </section>

      <FileList items={items} />

      <footer style={{ marginTop: 40, fontSize: 12, color: "#9b9a9a" }}>
        本頁使用 Vite + React，客戶端直接呼叫 OpenAI Whisper API，並以 OpenCC
        進行繁體轉換。
      </footer>
    </div>
  );
}
