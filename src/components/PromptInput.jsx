export default function PromptInput({ value, onChange, disabled }) {
  return (
    <label style={{ display: "block" }}>
      <div style={{ marginBottom: 6 }}>請輸入提示詞（Prompt）：</div>
      <input
        type="text"
        placeholder="可選，作為模型的引導"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", padding: 8 }}
      />
    </label>
  );
}
