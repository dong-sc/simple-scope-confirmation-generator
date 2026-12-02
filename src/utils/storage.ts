import type { ScopeConfirmationData } from '../types/scopeConfirmation';
import { getTodayString } from './date';
import { createDefaultScopeConfirmationData } from './defaultScopeConfirmation';
import { createId, createPersistence, type DocumentAdapter } from './documentStore';

// 服務範圍確認單的文件清單設定（docs/casework-design.md §7）。共用邏輯在 documentStore.ts。
export const STORAGE_KEY = 'dong-tools:scope:v2';
export const LEGACY_STORAGE_KEY = 'simple-scope-confirmation-generator.scope-data';

export type ToolDocument = ScopeConfirmationData;

/** 第一階段的單份草稿：補齊欄位，並沿用當時的舊資料規則。 */
function migrateLegacy(value: unknown): ScopeConfirmationData {
  const fallback = createDefaultScopeConfirmationData();

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid stored draft');
  }

  if ('title' in value && typeof value.title !== 'string') {
    throw new Error('Invalid stored draft title');
  }

  const data = value as Partial<ScopeConfirmationData>;

  return {
    ...fallback,
    ...data,
    provider: { ...fallback.provider, ...data.provider },
    client: { ...fallback.client, ...data.client },
    revisionRules: { ...fallback.revisionRules, ...data.revisionRules },
    timelinePaymentNote: {
      ...fallback.timelinePaymentNote,
      ...data.timelinePaymentNote,
    },
    includedScopes:
      Array.isArray(data.includedScopes) && data.includedScopes.length > 0
        ? data.includedScopes
        : fallback.includedScopes,
    excludedScopes:
      Array.isArray(data.excludedScopes) && data.excludedScopes.length > 0
        ? data.excludedScopes
        : fallback.excludedScopes,
    deliverables:
      Array.isArray(data.deliverables) && data.deliverables.length > 0
        ? data.deliverables
        : fallback.deliverables,
    clientMaterials:
      Array.isArray(data.clientMaterials) && data.clientMaterials.length > 0
        ? data.clientMaterials
        : fallback.clientMaterials,
  };
}

const withNewIds = <T extends { id: string }>(items: T[]): T[] =>
  items.map((item) => ({ ...item, id: createId() }));

export const documentAdapter: DocumentAdapter<ScopeConfirmationData> = {
  format: 'dong-tools-scope',
  storageKey: STORAGE_KEY,
  legacyStorageKey: LEGACY_STORAGE_KEY,
  noun: '服務範圍確認單',
  counterpartyFallback: '未填客戶',
  ownParty: '服務提供者',
  createBlank: createDefaultScopeConfirmationData,
  migrateLegacy,
  rules: {
    images: ['provider.logoImage'],
  },
  dateOf: (doc) => doc.issueDate,
  counterpartyOf: (doc) => doc.client.company.trim() || doc.client.name.trim(),
  // 我方資料：服務提供者的名稱、聯絡資訊與 Logo。
  carryOver: (from, blank) => ({ ...blank, provider: { ...from.provider } }),
  prepareDuplicate: (doc) => ({
    ...doc,
    issueDate: getTodayString(),
    confirmationNumber: '',
    includedScopes: withNewIds(doc.includedScopes),
    excludedScopes: withNewIds(doc.excludedScopes),
    deliverables: withNewIds(doc.deliverables),
    clientMaterials: withNewIds(doc.clientMaterials),
  }),
  // 沒有簽名影像或帳號，匯出前不需要另外提醒。
  sensitiveNotice: () => '',
};

export const documentPersistence = createPersistence(documentAdapter);
