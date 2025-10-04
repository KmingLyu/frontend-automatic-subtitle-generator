export default function ApiKeyInput({ value, onChange, disabled }) {
  return (
    <label style={{ display: "block" }}>
      <div style={{ marginBottom: 6 }}>請輸入您的 OpenAI API Key：</div>
      <input
        type="password"
        placeholder="sk-..."
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", padding: 8 }}
      />
    </label>
  );
}
