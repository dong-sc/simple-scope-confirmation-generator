interface ActionBarProps {
  statusMessage: string;
  onCopyText: () => void;
  onPrint: () => void;
}

export function ActionBar({ statusMessage, onCopyText, onPrint }: ActionBarProps) {
  return (
    <div className="cw-toolbar" role="toolbar" aria-label="服務範圍確認單操作">
      <span className="cw-toolbar-status" role="status" aria-live="polite">
        {statusMessage}
      </span>
      <div className="cw-toolbar-group">
        <button className="button" type="button" onClick={onCopyText}>
          複製文字版
        </button>
        <button className="button primary" type="button" onClick={onPrint}>
          列印／另存 PDF
        </button>
      </div>
    </div>
  );
}
