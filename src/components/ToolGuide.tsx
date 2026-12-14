import { ToolGuideFrame } from './ToolGuideFrame';

// 使用說明與常見問題。放在 React 裡，讓頁尾能排在最後；建置時會一起預先輸出成靜態 HTML。
export function ToolGuide() {
  return (
    <ToolGuideFrame label="服務範圍確認使用說明">
      <h2>服務範圍確認可以做什麼？</h2>
      <p>開始工作前，把服務範圍、交付項目、修改規則與客戶需提供的資料整理成一份確認單。</p>
      <h2>三步使用方法</h2>
      <ol>
        <li>
          按「新增服務範圍確認單」，填寫專案、服務提供者與客戶資訊。服務提供者資料之後新增時會自動沿用。
        </li>
        <li>列出包含、不包含與交付項目，補上修改規則及時程。</li>
        <li>
          核對預覽，複製文字版或列印／另存 PDF，供雙方溝通確認。送出後按「標記已送出」，內容就會鎖定。
        </li>
      </ol>
      <h2>常見問題</h2>
      <details>
        <summary>確認單可以當正式合約嗎？</summary>
        <p>本工具用於溝通與專案範圍確認，不提供正式合約製作或法律建議。</p>
      </details>
      <details>
        <summary>可以保存好幾份確認單嗎？</summary>
        <p>
          可以。每份確認單都列在「我的服務範圍確認單」，依日期新到舊排列，點一下就能切換。「複製成新服務範圍確認單」會整份複製，日期改為今天、編號清空；新增時只沿用最近一份的服務提供者資料。
        </p>
      </details>
      <details>
        <summary>怎麼備份，或換一台電腦繼續用？</summary>
        <p>
          按「匯出備份」下載 .json 檔，到另一台電腦或瀏覽器按「匯入備份」。已經存在的確認單會略過，不會被覆蓋。資料只存在瀏覽器，清除瀏覽器資料前請先匯出備份。
        </p>
      </details>
      <details>
        <summary>「標記已送出」有什麼用？</summary>
        <p>
          標記後表單會鎖定，避免改到已經給客戶確認的內容，仍然可以列印。之後要修改，按「恢復編輯」即可。
        </p>
      </details>
      <details>
        <summary>可以記錄額外需求嗎？</summary>
        <p>可在修改次數、變更規則及不包含項目中，寫明額外需求如何另行確認。</p>
      </details>
      <details>
        <summary>日期為什麼是民國年？</summary>
        <p>確認單上的日期統一用民國年，例如「115 年 12 月 2 日」，和報價單、請款單一致。</p>
      </details>
      <details>
        <summary>這個工具是誰做的？要付費嗎？</summary>
        <p>
          由 Dong Lin Photo（楊東霖攝影）製作，免費使用，不需註冊。平常主要拍活動、舞台與記者會，接案的報價、請款這些事重複久了，就寫成工具分享出來。需要活動攝影時，可以到{' '}
          <a href="https://donglinphoto.com" target="_blank" rel="noopener">
            donglinphoto.com
            <span className="sr-only">（另開新分頁）</span>
          </a>{' '}
          看作品與預約。
        </p>
      </details>
      <p>
        <a href="https://tools.donglinphoto.com/" target="_blank" rel="noopener">
          查看 Dong Tools 的照片排版、報價與文件工具
          <span className="sr-only">（另開新分頁）</span>
        </a>
      </p>
    </ToolGuideFrame>
  );
}
