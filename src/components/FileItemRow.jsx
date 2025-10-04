import ProgressBar from "./ProgressBar";

export default function FileItemRow({ item }) {
  return (
    <div style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}>
      <div style={{ fontWeight: 600 }}>{item.file.name}</div>
      <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
        預計花費：{item.cost ? `$${item.cost}` : "計算中…"}
      </div>
      <ProgressBar value={item.progress} />
      <div id={`status-${item.id}`} style={{ fontSize: 12, marginTop: 6 }}>
        {item.status}
      </div>
    </div>
  );
}
