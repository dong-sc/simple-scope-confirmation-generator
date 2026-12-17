import { useEffect, useState } from 'react';
import { ActionBar } from './components/ActionBar';
import { AuthorPromoSection } from './components/AuthorPromoSection';
import { CaseworkBar } from './components/CaseworkBar';
import { DocumentEditorHead } from './components/DocumentEditorHead';
import { DocumentEmptyState } from './components/DocumentEmptyState';
import { DocumentList } from './components/DocumentList';
import { DongToolsBar } from './components/DongToolsBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PrivacyNote } from './components/PrivacyNote';
import { ScopeConfirmationForm } from './components/ScopeConfirmationForm';
import { ScopeConfirmationPreview } from './components/ScopeConfirmationPreview';
import { StartChecklist } from './components/StartChecklist';
import { StorageNote } from './components/StorageNote';
import { SupportSection } from './components/SupportSection';
import { ToolGuide } from './components/ToolGuide';
import { useDocumentStore } from './hooks/useDocumentStore';
import { showCaseworkNext } from './utils/casework';
import { generateScopeConfirmationPlainText } from './utils/scopeText';
import { documentFileName } from './utils/fileName';
import { hasOwnPartyData } from './utils/documentStore';
import { documentAdapter } from './utils/storage';

export default function App() {
  const documents = useDocumentStore();
  const { active, noun, showStatus } = documents;
  // 建置時預先輸出的靜態表單在讀回本機紀錄前不能操作。
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  async function handleCopyText() {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(generateScopeConfirmationPlainText(active));
      showStatus('已複製文字版確認內容');
    } catch {
      showStatus('無法複製，請改用列印／另存 PDF', 'error');
    }
  }

  function handlePrint() {
    if (!active) return;
    const originalTitle = document.title;

    document.title = documentFileName(active);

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
        <section
          className="workspace"
          aria-label="服務範圍確認單製作工作區"
          inert={!ready}
          data-empty={active ? undefined : ''}
        >
          <ActionBar
            noun={noun}
            hasDocument={Boolean(active)}
            hasAnyDocument={documents.store.documents.length > 0}
            status={documents.status}
            onNew={documents.newDocument}
            onDuplicate={documents.duplicateActive}
            onExportBackup={documents.exportBackup}
            onImportBackup={(file) => void documents.importBackup(file)}
            onCopyText={handleCopyText}
            onPrint={handlePrint}
          />
          <DocumentList
            noun={noun}
            counterpartyFallback={documentAdapter.counterpartyFallback}
            documents={documents.summaries}
            activeId={documents.store.activeId}
            onSelect={documents.selectDocument}
          />
          <div className="form-pane">
            <StorageNote
              noun={noun}
              saveState={documents.saveState}
              loadStatus={documents.loadStatus}
              onReload={documents.reloadFromStorage}
              onDownloadRaw={documents.downloadRawRecord}
            />
            {active ? (
              <>
                <StartChecklist
                  ownParty={documentAdapter.ownParty}
                  counterpartyFallback={documentAdapter.counterpartyFallback}
                  ownDone={hasOwnPartyData(documentAdapter, active)}
                  counterpartyDone={Boolean(documentAdapter.counterpartyOf(active))}
                  documentCount={documents.store.documents.length}
                  storageKey={documentAdapter.storageKey}
                />
                <DocumentEditorHead
                  noun={noun}
                  title={
                    documentAdapter.counterpartyOf(active) || documentAdapter.counterpartyFallback
                  }
                  date={documentAdapter.dateOf(active)}
                  sent={active.sent}
                  onToggleSent={documents.toggleSent}
                  onDelete={documents.deleteActive}
                />
                <ScopeConfirmationForm
                  key={active.id}
                  data={active}
                  onChange={documents.updateDocument}
                  disabled={active.sent}
                />
              </>
            ) : (
              <DocumentEmptyState
                noun={noun}
                ownParty={documentAdapter.ownParty}
                onCreate={documents.newDocument}
              />
            )}
          </div>
          {active ? <ScopeConfirmationPreview data={active} /> : null}
        </section>
        <div data-casework-next />
        <ToolGuide />
        <SupportSection />
        <AuthorPromoSection />
      </main>
      <Footer saved={documents.saveState === 'saved'} onClearStorage={documents.clearAll} />
    </>
  );
}
