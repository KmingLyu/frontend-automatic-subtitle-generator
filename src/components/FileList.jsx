import FileItemRow from "./FileItemRow";

export default function FileList({ items }) {
  if (!items || items.length === 0) return null;
  return (
    <section id="fileList" style={{ marginTop: 20 }}>
      {items.map((it) => (
        <FileItemRow key={it.id} item={it} />
      ))}
    </section>
  );
}
