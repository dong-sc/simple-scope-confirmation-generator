const flow = ['填寫專案與雙方資料', '列出包含、不包含與交付', '確認修改規則、列印'];

export function Header() {
  return (
    <header className="cw-hero cw-shell">
      <p className="cw-tool">
        <img src="/identity/logo.svg" alt="" width="28" height="28" />
        <span>Scope</span>
      </p>
      <h1>服務範圍確認</h1>
      <p className="cw-lead">
        開工前把服務內容、交付項目、修改次數與不包含的範圍寫清楚，列印或另存 PDF 請客戶確認。
      </p>
      <ol className="cw-flow" aria-label="使用步驟">
        {flow.map((step, index) => (
          <li key={step}>
            <b>{String(index + 1).padStart(2, '0')}</b>
            {step}
          </li>
        ))}
      </ol>
    </header>
  );
}
