// 計算檔案時長（以 <video> 讀 metadata）
export function computeFileDuration(file) {
  return new Promise((resolve, reject) => {
    const el = document.createElement("video");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      URL.revokeObjectURL(el.src);
      resolve(el.duration);
    };
    el.onerror = () => reject(new Error("無法讀取檔案時長"));
    el.src = URL.createObjectURL(file);
  });
}

export async function decodeToAudioBuffer(file) {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ac = new AudioCtx();
  return await ac.decodeAudioData(arrayBuffer);
}

export function sliceAudioBuffer(audioBuffer, startTime, endTime) {
  const startSample = Math.floor(startTime * audioBuffer.sampleRate);
  const endSample = Math.floor(endTime * audioBuffer.sampleRate);
  const length = endSample - startSample;
  const channels = audioBuffer.numberOfChannels;
  const ctx = getOfflineCtx(audioBuffer.sampleRate, length);
  const out = ctx.createBuffer(channels, length, audioBuffer.sampleRate);
  for (let ch = 0; ch < channels; ch++) {
    const data = audioBuffer.getChannelData(ch);
    out.getChannelData(ch).set(data.subarray(startSample, endSample));
  }
  return out;
}

function getOfflineCtx(sampleRate, length) {
  // 這裡只用來建立空 buffer；某些瀏覽器不需要真正的 OfflineAudioContext
  return {
    createBuffer: (channels, len, rate) =>
      new AudioBuffer({
        length: len,
        numberOfChannels: channels,
        sampleRate: rate,
      }),
  };
}

export function audioBufferToWavBlob(buffer) {
  const numCh = buffer.numberOfChannels;
  const length = buffer.length * numCh * 2 + 44;
  const ab = new ArrayBuffer(length);
  const view = new DataView(ab);
  let offset = 0;

  const writeString = (s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset++, s.charCodeAt(i));
  };
  const writeUint32 = (d) => {
    view.setUint32(offset, d, true);
    offset += 4;
  };
  const writeUint16 = (d) => {
    view.setUint16(offset, d, true);
    offset += 2;
  };

  // RIFF header
  writeString("RIFF");
  writeUint32(length - 8);
  writeString("WAVE");

  writeString("fmt ");
  writeUint32(16);
  writeUint16(1);
  writeUint16(numCh);
  writeUint32(buffer.sampleRate);
  writeUint32(buffer.sampleRate * numCh * 2);
  writeUint16(numCh * 2);
  writeUint16(16);

  writeString("data");
  writeUint32(length - offset - 4);

  // PCM data
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      let sample = buffer.getChannelData(ch)[i];
      sample = Math.max(-1, Math.min(1, sample));
      sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      view.setInt16(offset, sample, true);
      offset += 2;
    }
  }

  return new Blob([view], { type: "audio/wav" });
}
