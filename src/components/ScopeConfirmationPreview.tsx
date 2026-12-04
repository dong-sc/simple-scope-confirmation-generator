import type { CSSProperties, ReactNode } from 'react';
import type { ScopeConfirmationData } from '../types/scopeConfirmation';
import { rocDate } from '../utils/date';
import { PreviewScaler } from './PreviewScaler';
import { legalDisclaimer } from '../utils/defaultScopeConfirmation';
import {
  isClientMaterialItemEmpty,
  isDeliverableItemEmpty,
  isExcludedScopeItemEmpty,
  isScopeItemEmpty,
} from '../utils/list';

/* 文件標題寬度：中日韓字算 1、英數與符號算 0.6，CSS 依此縮小字級（global.css .doc-head h2）。 */
const titleUnits = (title: string) =>
  [...title].reduce((n, ch) => n + (/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch) ? 1 : 0.6), 0);
const titleClass = (title: string) => {
  const units = titleUnits(title);
  return units <= 2 ? 'is-short' : units > 9 ? 'is-long' : undefined;
};
const titleStyle = (title: string) =>
  ({ '--title-units': Math.max(titleUnits(title), 1).toFixed(1) }) as CSSProperties;

interface ScopeConfirmationPreviewProps {
  data: ScopeConfirmationData;
}

type PartyRow = { label: string; provider: string; client: string; always?: boolean };

function NoteRow({ label, value }: { label: string; value: string }) {
  if (!value.trim()) {
    return null;
  }

  return (
    <div>
      <dt>{label}</dt>
      <dd>{value.trim()}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="doc-section">
      <h3 className="doc-section-title">{title}</h3>
      {children}
    </section>
  );
}

function ItemTable({
  title,
  headers,
  rows,
}: {
  title: string;
  headers: string[];
  rows: { id: string; cells: string[] }[];
}) {
  if (!rows.length) {
    return null;
  }

  return (
    <Section title={title}>
      <div className="preview-table-wrap">
        <table className="doc-items">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, index) => (
                  <td key={headers[index]}>{cell.trim() || '-'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

export function ScopeConfirmationPreview({ data }: ScopeConfirmationPreviewProps) {
  const title = data.title.trim() || '服務範圍確認單';
  const { provider, client, revisionRules, timelinePaymentNote } = data;
  const projectRows = [
    ['專案名稱', data.projectName],
    ['專案類型', data.projectType],
    ['報價單號', data.relatedQuoteNumber],
    ['預計開始', rocDate(timelinePaymentNote.startDate)],
    ['預計完成', rocDate(timelinePaymentNote.endDate)],
  ].filter(([, value]) => value.trim());
  const projectCells: string[][][] = [];
  for (let index = 0; index < projectRows.length; index += 2) {
    projectCells.push(projectRows.slice(index, index + 2));
  }
  const partyRows: PartyRow[] = [
    { label: '公司名稱', provider: provider.company, client: client.company, always: true },
    { label: '聯絡人', provider: provider.name, client: client.name, always: true },
    { label: '統編', provider: provider.taxId, client: client.taxId },
    { label: 'Email', provider: provider.email, client: client.email },
    { label: '電話', provider: provider.phone, client: client.phone },
    { label: '地址', provider: provider.address, client: client.address },
    { label: '網站', provider: provider.website, client: client.website },
  ].filter((row) => row.always || row.provider.trim() || row.client.trim());
  const hasProjectNotes =
    data.projectBackground.trim() || data.projectGoal.trim() || data.collaborationFocus.trim();
  const issueDateText = rocDate(data.issueDate);

  return (
    <aside className="preview-pane cw-preview" aria-label="服務範圍確認單預覽">
      <PreviewScaler>
        <article className="scope-preview doc-sheet">
          <div className="doc-body">
            <header className="doc-head">
              {provider.logoImage ? (
                <div className="doc-logo">
                  <img src={provider.logoImage} alt="服務提供者 Logo" />
                </div>
              ) : null}
              <h2 className={titleClass(title)} style={titleStyle(title)}>
                {title}
              </h2>
              {data.confirmationNumber.trim() ? (
                <p className="doc-no">編號 {data.confirmationNumber.trim()}</p>
              ) : null}
            </header>

            <dl className="doc-dates">
              {issueDateText ? (
                <div>
                  <dt>確認日期</dt>
                  <dd>{issueDateText}</dd>
                </div>
              ) : null}
            </dl>

            {projectCells.length ? (
              <table className="doc-grid doc-project">
                <tbody>
                  {projectCells.map((pair) => (
                    <tr key={pair[0][0]}>
                      {pair.map(([label, value]) => [
                        <th className="doc-grid-label" scope="row" key={`${label}-label`}>
                          {label}
                        </th>,
                        <td key={`${label}-value`} colSpan={pair.length === 1 ? 3 : undefined}>
                          {value.trim()}
                        </td>,
                      ])}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}

            <table className="doc-grid doc-parties">
              <thead>
                <tr>
                  <th className="doc-grid-label" scope="col">
                    <span className="sr-only">欄位</span>
                  </th>
                  <th scope="col">服務提供者</th>
                  <th scope="col">客戶</th>
                </tr>
              </thead>
              <tbody>
                {partyRows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td>{row.provider.trim()}</td>
                    <td>{row.client.trim()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {hasProjectNotes ? (
              <Section title="專案說明">
                <dl className="doc-notes">
                  <NoteRow label="專案背景" value={data.projectBackground} />
                  <NoteRow label="專案目標" value={data.projectGoal} />
                  <NoteRow label="合作重點" value={data.collaborationFocus} />
                </dl>
              </Section>
            ) : null}

            <ItemTable
              title="包含服務項目"
              headers={['項目', '說明', '數量', '備註']}
              rows={data.includedScopes
                .filter((item) => !isScopeItemEmpty(item))
                .map((item) => ({
                  id: item.id,
                  cells: [item.name || '未命名項目', item.description, item.quantity, item.note],
                }))}
            />
            <ItemTable
              title="不包含服務項目"
              headers={['項目', '說明', '備註']}
              rows={data.excludedScopes
                .filter((item) => !isExcludedScopeItemEmpty(item))
                .map((item) => ({
                  id: item.id,
                  cells: [item.name || '未命名項目', item.description, item.note],
                }))}
            />
            <ItemTable
              title="交付項目"
              headers={['交付名稱', '格式', '數量', '交付時間', '備註']}
              rows={data.deliverables
                .filter((item) => !isDeliverableItemEmpty(item))
                .map((item) => ({
                  id: item.id,
                  cells: [item.name, item.format, item.quantity, item.deliveryTime, item.note],
                }))}
            />

            <Section title="修改與變更規則">
              <dl className="doc-notes">
                <NoteRow
                  label="包含修改"
                  value={`${revisionRules.includedRevisionCount || 0} 次`}
                />
                <NoteRow label="修改範圍" value={revisionRules.revisionScope} />
                <NoteRow label="額外修改" value={revisionRules.extraRevisionPolicy} />
                <NoteRow label="變更需求" value={revisionRules.changeRequestPolicy} />
              </dl>
            </Section>

            <ItemTable
              title="客戶需提供資料"
              headers={['資料名稱', '說明', '提供期限', '備註']}
              rows={data.clientMaterials
                .filter((item) => !isClientMaterialItemEmpty(item))
                .map((item) => ({
                  id: item.id,
                  cells: [item.name || '未命名資料', item.description, item.dueDate, item.note],
                }))}
            />

            <Section title="時程與付款提醒">
              <dl className="doc-notes">
                <NoteRow label="重要里程碑" value={timelinePaymentNote.milestones} />
                <NoteRow
                  label="先付訂金"
                  value={
                    timelinePaymentNote.requiresDepositBeforeStart
                      ? '是，付款或訂金確認後開始'
                      : '否'
                  }
                />
                <NoteRow label="付款提醒" value={timelinePaymentNote.paymentReminder} />
                <NoteRow label="補充備註" value={data.notes} />
              </dl>
            </Section>

            {data.confirmationText.trim() ? (
              <p className="doc-confirm">{data.confirmationText.trim()}</p>
            ) : null}
            {issueDateText ? <p className="doc-date">{rocDate(data.issueDate, true)}</p> : null}
          </div>

          <p className="doc-foot">{data.legalDisclaimer.trim() || legalDisclaimer}</p>
        </article>
      </PreviewScaler>
    </aside>
  );
}
