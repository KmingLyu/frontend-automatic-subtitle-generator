export function mergeTranscripts(transcripts) {
  let merged = "";
  let index = 1;
  const sorted = [...transcripts].sort((a, b) => a.startTime - b.startTime);

  for (const part of sorted) {
    const lines = part.text.trim().split("\n\n");
    for (const block of lines) {
      const rows = block.split("\n");
      if (rows.length >= 3) {
        const timeLine = rows[1];
        const textLines = rows.slice(2);
        const [startStr, endStr] = timeLine.split(" --> ");
        const start = timeStringToSeconds(startStr) + part.startTime;
        const end = timeStringToSeconds(endStr) + part.startTime;
        const newStart = secondsToTimeString(start);
        const newEnd = secondsToTimeString(end);
        merged += `${index}\n${newStart} --> ${newEnd}\n${textLines.join("\n")}\n\n`;
        index++;
      }
    }
  }
  return merged;
}

export function timeStringToSeconds(s) {
  const [hh, mm, ssms] = s.split(":");
  const [ss, ms] = ssms.split(",");
  return (
    parseInt(hh) * 3600 + parseInt(mm) * 60 + parseInt(ss) + parseInt(ms) / 1000
  );
}

export function secondsToTimeString(sec) {
  const hh = Math.floor(sec / 3600)
    .toString()
    .padStart(2, "0");
  sec = sec % 3600;
  const mm = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  sec = sec % 60;
  const ss = Math.floor(sec).toString().padStart(2, "0");
  const ms = Math.floor((sec - Math.floor(sec)) * 1000)
    .toString()
    .padStart(3, "0");
  return `${hh}:${mm}:${ss},${ms}`;
}
