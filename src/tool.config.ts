/**
 * 這個工具自己的設定。共用元件（品牌列、系列列、頁尾計數、分享）都從這裡讀，
 * 所以共用檔案在三個工具裡可以保持一模一樣。
 * 識別色在 src/styles/tool.css。
 */
import { legalDisclaimer } from './utils/defaultScopeConfirmation';

export const toolConfig = {
  /** 與 Dong Tools 總站 src/data/tools.ts 的 id 相同 */
  id: 'scope',
  /** 頁首標題 */
  title: '服務範圍確認',
  /** 隱私說明「詳情」裡這個工具自己的條目；共通的條目在 PrivacyNote.tsx */
  privacy: [
    legalDisclaimer,
    '每份確認單都會自動保存在這個瀏覽器，列在「我的服務範圍確認單」；只有這台裝置、這個瀏覽器讀得到。',
    '上傳的 Logo 會先縮小，再和確認單內容一起保存在瀏覽器，不會傳到任何伺服器。',
    '「匯出備份」會下載一個 .json 檔，包含所有確認單與 Logo；換電腦時用「匯入備份」接回來。',
  ],
  /** 品牌列顯示的英文工具名 */
  name: 'Scope',
  url: 'https://scope.donglinphoto.com/',
  shareTitle: '服務範圍確認單製作工具｜Dong Tools',
  shareText: '不用登入、不需安裝，打開就能快速整理服務範圍、交付項目、修改規則與不包含項目。',
  /** Abacus 計數 namespace，與 tools.ts 的 counterNamespace 相同 */
  counterNamespace: 'donglinphoto-scope',
  counterText: (count: string) => `已擋下 ${count} 次「這個順便幫我用一下」`,
};
