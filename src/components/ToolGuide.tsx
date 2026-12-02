// 使用說明與常見問題。放在 React 裡，讓頁尾能排在最後；建置時會一起預先輸出成靜態 HTML。
export function ToolGuide() {
  return (
    <section className="tool-guide-content" aria-label="服務範圍確認使用說明">
      <h2>服務範圍確認可以做什麼？</h2>
      <p>開始工作前，把服務範圍、交付項目、修改規則與客戶需提供的資料整理成一份確認單。</p>
      <h2>三步使用方法</h2>
      <ol>
        <li>填寫專案、服務提供者與客戶資訊。</li>
        <li>列出包含、不包含與交付項目，補上修改規則及時程。</li>
        <li>核對預覽，複製文字版或列印／另存 PDF，供雙方溝通確認。</li>
      </ol>
      <h2>常見問題</h2>
      <details>
        <summary>確認單可以當正式合約嗎？</summary>
        <p>本工具用於溝通與專案範圍確認，不提供正式合約製作或法律建議。</p>
      </details>
      <details>
        <summary>可以記錄額外需求嗎？</summary>
        <p>可在修改次數、變更規則及不包含項目中，寫明額外需求如何另行確認。</p>
      </details>
      <details>
        <summary>日期為什麼是民國年？</summary>
        <p>確認單上的日期統一用民國年，例如「115 年 12 月 2 日」，和報價單、請款單一致。</p>
      </details>
      <p>
        <a href="https://tools.donglinphoto.com/" target="_blank" rel="noopener">
          查看 Dong Tools 的照片排版、報價與文件工具
          <span className="sr-only">（另開新分頁）</span>
        </a>
      </p>
    </section>
  );
}
