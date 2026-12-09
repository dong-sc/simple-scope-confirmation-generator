/**
 * 這個工具自己的設定。共用元件（品牌列、系列列、頁尾計數、分享）都從這裡讀，
 * 所以共用檔案在三個工具裡可以保持一模一樣。
 * 識別色在 src/styles/tool.css。
 */
export const toolConfig = {
  /** 與 Dong Tools 總站 src/data/tools.ts 的 id 相同 */
  id: 'scope',
  /** 品牌列顯示的英文工具名 */
  name: 'Scope',
  url: 'https://scope.donglinphoto.com/',
  shareTitle: '服務範圍確認單製作工具｜Dong Tools',
  shareText: '不用登入、不需安裝，打開就能快速整理服務範圍、交付項目、修改規則與不包含項目。',
  /** Abacus 計數 namespace，與 tools.ts 的 counterNamespace 相同 */
  counterNamespace: 'donglinphoto-scope',
  counterText: (count: string) => `已擋下 ${count} 次「這個順便幫我用一下」`,
};
