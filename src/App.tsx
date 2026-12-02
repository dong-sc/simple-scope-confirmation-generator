import { useEffect, useState } from 'react';
import { ActionBar } from './components/ActionBar';
import { AuthorPromoSection } from './components/AuthorPromoSection';
import { CaseworkBar } from './components/CaseworkBar';
import { DongToolsBar } from './components/DongToolsBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PrivacyNote } from './components/PrivacyNote';
import { ScopeConfirmationForm } from './components/ScopeConfirmationForm';
import { ScopeConfirmationPreview } from './components/ScopeConfirmationPreview';
import { SupportSection } from './components/SupportSection';
import { ToolGuide } from './components/ToolGuide';
import type { ScopeConfirmationData } from './types/scopeConfirmation';
import {
  clearScopeConfirmationData,
  loadScopeConfirmationData,
  saveScopeConfirmationData,
} from './utils/storage';
import { generateScopeConfirmationPlainText } from './utils/scopeText';
import { showCaseworkNext } from './utils/casework';

const clearConfirmMessage =
  '要清除這個瀏覽器裡保存的服務範圍確認單資料嗎？\n\n目前填寫的內容與 Logo 都會刪除，並恢復成預設內容；清除後無法復原。\n不會影響 Dong Tools 其他工具的資料。';

function getPrintableTitle(title: string): string {
  const normalizedTitle = title.trim() || '服務範圍確認單';
  const safeTitle = normalizedTitle.replace(/[\\/:*?"<>|]/g, '-');

  return `${safeTitle}_服務範圍確認單`;
}

export default function App() {
  const [scopeData, setScopeData] = useState<ScopeConfirmationData>(() =>
    loadScopeConfirmationData(),
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [draftSaved, setDraftSaved] = useState(true);
  // 建置時預先輸出的靜態表單在讀回本機草稿前不能操作。
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    setDraftSaved(saveScopeConfirmationData(scopeData));
  }, [scopeData]);

  function showStatus(message: string) {
    setStatusMessage(message);
    window.setTimeout(() => setStatusMessage(''), 2200);
  }

  function handleClearStorage() {
    if (!window.confirm(clearConfirmMessage)) {
      return;
    }
    setScopeData(clearScopeConfirmationData());
    showStatus('已清除本機紀錄');
  }

  async function handleCopyText() {
    try {
      await navigator.clipboard.writeText(generateScopeConfirmationPlainText(scopeData));
      showStatus('已複製文字版確認內容');
    } catch {
      showStatus('無法複製，請改用列印／另存 PDF');
    }
  }

  function handlePrint() {
    const originalTitle = document.title;
    document.title = getPrintableTitle(scopeData.title);

    const restoreTitle = () => {
      document.title = originalTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    window.addEventListener('afterprint', restoreTitle);
    window.print();
    showCaseworkNext();
    window.setTimeout(restoreTitle, 1000);
  }

  return (
    <>
      <DongToolsBar />
      <CaseworkBar />
      <Header />
      <main className="app-shell cw-shell">
        <PrivacyNote />
        <section className="workspace" aria-label="服務範圍確認單製作工作區" inert={!ready}>
          <ActionBar
            statusMessage={statusMessage}
            onCopyText={handleCopyText}
            onPrint={handlePrint}
          />
          <div className="form-pane">
            {!draftSaved && (
              <p className="cw-note" role="alert">
                <b>這次的修改沒有保存。</b>
                草稿未能讀取或儲存，或已在其他分頁變更；此頁不會覆寫原有儲存內容。目前仍可編輯與輸出，但關閉頁面後本次變更可能遺失，請先列印或複製文字版。若要捨棄原草稿並重新保存，請按頁尾的「清除此工具的本機紀錄」。
              </p>
            )}
            <ScopeConfirmationForm data={scopeData} onChange={setScopeData} />
          </div>
          <ScopeConfirmationPreview data={scopeData} />
        </section>
        <div data-casework-next />
        <ToolGuide />
        <SupportSection />
        <AuthorPromoSection />
      </main>
      <Footer saved={draftSaved} onClearStorage={handleClearStorage} />
    </>
  );
}
