export default function ProgressBar({ value = 0 }) {
  return (
    <div
      style={{
        width: "100%",
        background: "#e0e0e0",
        height: 20,
        borderRadius: 5,
        overflow: "hidden",
        marginTop: 6,
      }}
    >
      <div
        style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
          height: "100%",
          background: "#76c7c0",
          transition: "width 0.5s",
        }}
      />
    </div>
  );
}
