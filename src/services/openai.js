export async function transcribeRequest({ fileOrBlob, apiKey, prompt }) {
  const formData = new FormData();
  formData.append("file", fileOrBlob);
  formData.append("model", "whisper-1");
  formData.append("response_format", "srt");
  if (prompt && prompt.trim()) formData.append("prompt", prompt.trim());

  const resp = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formData,
  });
  if (!resp.ok) {
    const msg = await resp.text();
    throw new Error(`語音辨識失敗，請檢查 API Key 或配額。詳情：${msg}`);
  }
  const text = await resp.text();
  return { text };
}
