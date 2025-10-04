export default function FilePicker({
  accept,
  multiple,
  onFilesSelected,
  disabled,
}) {
  return (
    <label style={{ display: "block" }}>
      <div style={{ marginBottom: 6 }}>
        上傳音訊(.mp3)或影片(.mp4)（可多選）：
      </div>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => onFilesSelected?.(e.target.files || [])}
        style={{ display: "block" }}
      />
    </label>
  );
}
