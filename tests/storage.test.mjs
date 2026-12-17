import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { after, beforeEach, test } from 'node:test';

const output = mkdtempSync(join(tmpdir(), 'tool-storage-test-'));
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc',
  'src/utils/storage.ts', '--outDir', output, '--module', 'commonjs',
  '--target', 'es2022', '--skipLibCheck']);
const require = createRequire(import.meta.url);
const storage = require(join(output, 'utils/storage.js'));
const store = require(join(output, 'utils/documentStore.js'));
const { getTodayString } = require(join(output, 'utils/date.js'));
const adapter = storage.documentAdapter;
after(() => { delete globalThis.localStorage; rmSync(output, { recursive: true, force: true }); });

let values;
function memoryStorage() {
  values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}
beforeEach(memoryStorage);

const KEY = 'dong-tools:scope:v2';
const LEGACY = 'simple-scope-confirmation-generator.scope-data';

function doc(patch = {}) {
  return { ...adapter.createBlank(), id: store.createId(), sent: false, ...patch };
}
function envelope(documents, patch = {}) {
  const first = documents[0]?.id;
  return { format: 'dong-tools-scope', version: 2, revision: 'r1', activeId: typeof first === 'string' ? first : '',
    documents, ...patch };
}

// ---- 遷移 ----
test('the old single-document key migrates into documents[0] and stays in place', () => {
  const blank = adapter.createBlank();
  const legacy = { ...blank, projectName: '品牌網站改版', provider: { ...blank.provider, company: '小工作室' },
    client: { name: '陳小姐' }, issueDate: '2026-11-20', includedScopes: [] };
  delete legacy.notes;
  const raw = JSON.stringify(legacy);
  values.set(LEGACY, raw);
  const persistence = store.createPersistence(adapter);
  const loaded = persistence.load();
  assert.equal(loaded.status, 'migrated');
  assert.equal(loaded.store.format, 'dong-tools-scope');
  assert.equal(loaded.store.version, 2);
  assert.equal(loaded.store.documents.length, 1);
  const [first] = loaded.store.documents;
  assert.equal(first.projectName, '品牌網站改版');
  assert.equal(first.provider.company, '小工作室');
  assert.equal(first.client.name, '陳小姐');
  assert.equal(first.client.company, '');
  assert.equal(first.notes, '');
  assert.equal(first.includedScopes.length, 1, 'empty legacy lists get one blank row as before');
  assert.equal(first.sent, false);
  assert.equal(loaded.store.activeId, first.id);
  assert.equal(persistence.save(loaded.store), 'saved');
  assert.equal(JSON.parse(values.get(KEY)).documents[0].projectName, '品牌網站改版');
  assert.equal(values.get(LEGACY), raw, 'old key is left untouched');
  assert.equal(store.createPersistence(adapter).load().status, 'loaded');
});

test('a legacy draft with odd values is repaired, and an unreadable one is left alone', () => {
  values.set(LEGACY, JSON.stringify({ title: '舊稿', provider: { logoImage: 'javascript:alert(1)', name: '林' },
    revisionRules: { includedRevisionCount: '3' }, deliverables: [{ name: '首頁設計' }] }));
  const migrated = store.createPersistence(adapter).load().store.documents[0];
  assert.equal(migrated.provider.logoImage, '');
  assert.equal(migrated.provider.name, '林');
  assert.equal(migrated.revisionRules.includedRevisionCount, 3);
  assert.equal(migrated.deliverables[0].name, '首頁設計');
  assert.equal(typeof migrated.deliverables[0].id, 'string');
  assert.equal(migrated.deliverables[0].format, '');
  memoryStorage();
  values.set(LEGACY, '{broken');
  const loaded = store.createPersistence(adapter).load();
  assert.equal(loaded.status, 'legacy-unreadable');
  assert.equal(loaded.store.documents.length, 0);
  assert.equal(values.get(LEGACY), '{broken');
});

test('the v2 key wins over the old key', () => {
  values.set(LEGACY, JSON.stringify({ title: '舊的' }));
  values.set(KEY, JSON.stringify(envelope([doc({ title: '新的' })])));
  const loaded = store.createPersistence(adapter).load();
  assert.equal(loaded.status, 'loaded');
  assert.equal(loaded.store.documents[0].title, '新的');
});

// ---- 驗證 ----
test('validation rejects the wrong format, version and size', () => {
  const good = envelope([doc()]);
  assert.throws(() => store.parseStore(adapter, { ...good, format: 'dong-tools-quote' }), /不是服務範圍確認單的備份檔/);
  assert.throws(() => store.parseStore(adapter, { ...good, version: 1 }), /版本不符/);
  assert.throws(() => store.parseStore(adapter, null), store.StoreError);
  const text = JSON.stringify(good);
  assert.throws(() => store.parseBackupText(adapter, text, 5 * 1024 * 1024 + 1), /5 MB/);
  assert.throws(() => store.parseBackupText(adapter, '{not json', 9), /無法讀取/);
  assert.equal(store.parseBackupText(adapter, text, text.length).documents.length, 1);
});

test('validation rejects bad field types', () => {
  for (const patch of [{ documents: 'x' }, { revision: 3 }, { activeId: null }]) {
    assert.throws(() => store.parseStore(adapter, envelope([doc()], patch)), store.StoreError);
  }
  const blank = adapter.createBlank();
  const badDocs = [
    { sent: 'no' },
    { id: '' },
    { id: 42 },
    { title: 7 },
    { provider: 'me' },
    { client: { name: 1 } },
    { includedScopes: {} },
    { deliverables: [{ name: 'a', quantity: 2 }] },
    { revisionRules: { ...blank.revisionRules, includedRevisionCount: '1' } },
    { timelinePaymentNote: { ...blank.timelinePaymentNote, requiresDepositBeforeStart: 'yes' } },
    { provider: { ...blank.provider, logoImage: 'https://example.com/a.png' } },
  ];
  for (const patch of badDocs) {
    assert.throws(
      () => store.parseStore(adapter, envelope([doc(patch)])),
      /第 1 份服務範圍確認單的格式不正確/,
      JSON.stringify(patch),
    );
  }
  const twin = doc();
  assert.throws(() => store.parseStore(adapter, envelope([twin, { ...twin }])), store.StoreError);
});

test('validation accepts empty lists, empty numbers and missing newer fields', () => {
  const blank = adapter.createBlank();
  const partial = doc({ excludedScopes: [], revisionRules: { ...blank.revisionRules, includedRevisionCount: '' } });
  delete partial.collaborationFocus;
  const parsed = store.parseStore(adapter, envelope([partial], { activeId: 'missing' }));
  const [first] = parsed.documents;
  assert.deepEqual(first.excludedScopes, []);
  assert.equal(first.revisionRules.includedRevisionCount, '');
  assert.equal(first.collaborationFocus, '');
  assert.equal(parsed.activeId, first.id);
});

// ---- 匯入合併 ----
test('import merge adds only new ids and keeps the current document', () => {
  const a = doc({ projectName: 'A' });
  const b = doc({ projectName: 'B' });
  const c = doc({ projectName: 'C' });
  const current = store.parseStore(adapter, envelope([a, b], { activeId: b.id }));
  const incoming = store.parseStore(adapter, envelope([{ ...a, projectName: 'A 改過' }, c]));
  const merged = store.mergeStores(adapter, current, incoming);
  assert.equal(merged.added, 1);
  assert.equal(merged.skipped, 1);
  assert.deepEqual(merged.store.documents.map((d) => d.projectName), ['A', 'B', 'C']);
  assert.equal(merged.store.activeId, b.id);
});

// ---- 新增與複製 ----
test('a new document copies the provider from the newest document and clears the rest', () => {
  const blank = adapter.createBlank();
  const provider = { name: '林東', company: '東林影像', taxId: '12345678', email: 'a@example.com', phone: '0912',
    address: '台北', website: 'example.com', logoImage: 'data:image/png;base64,TE9HTw==' };
  const older = doc({ issueDate: '2026-01-05', provider: { ...blank.provider, company: '舊名稱' } });
  const newest = doc({ issueDate: '2026-11-30', provider, client: { ...blank.client, company: '客戶甲' },
    confirmationNumber: 'S-1', projectName: '年會攝影',
    includedScopes: [{ ...blank.includedScopes[0], name: '活動攝影' }] });
  const created = store.createDocument(adapter, [older, newest]);
  assert.deepEqual(created.provider, provider);
  assert.notEqual(created.provider, newest.provider);
  assert.equal(created.client.company, '');
  assert.equal(created.confirmationNumber, '');
  assert.equal(created.projectName, '');
  assert.equal(created.includedScopes[0].name, '');
  assert.equal(created.issueDate, getTodayString());
  assert.equal(created.sent, false);
  assert.ok(![older.id, newest.id].includes(created.id));
  assert.equal(store.createDocument(adapter, []).provider.company, '');
});

test('duplicating copies everything but the date, number and sent state', () => {
  const blank = adapter.createBlank();
  const source = doc({ issueDate: '2026-03-01', confirmationNumber: 'S-9', sent: true,
    client: { ...blank.client, company: '客戶乙' },
    deliverables: [{ ...blank.deliverables[0], name: '精修照片' }] });
  const copy = store.duplicateDocument(adapter, source);
  assert.equal(copy.client.company, '客戶乙');
  assert.equal(copy.deliverables[0].name, '精修照片');
  assert.notEqual(copy.deliverables[0].id, source.deliverables[0].id);
  assert.notEqual(copy.includedScopes[0].id, source.includedScopes[0].id);
  assert.equal(copy.issueDate, getTodayString());
  assert.equal(copy.confirmationNumber, '');
  assert.equal(copy.sent, false);
  assert.notEqual(copy.id, source.id);
});

test('documents sort newest first and summarize for the list without amounts', () => {
  const blank = adapter.createBlank();
  const a = doc({ issueDate: '2026-02-01', client: { ...blank.client, company: '甲' } });
  const b = doc({ issueDate: '2026-12-02', client: { ...blank.client, name: '乙先生' }, sent: true });
  const c = doc({ issueDate: '2026-02-01' });
  assert.deepEqual(store.sortDocuments(adapter, [a, b, c]).map((d) => d.id), [b.id, c.id, a.id]);
  assert.deepEqual(store.summarizeDocument(adapter, b),
    { id: b.id, date: '2026-12-02', sent: true, counterparty: '乙先生', amount: '', payment: '' });
  assert.equal(adapter.sensitiveNotice([b]), '');
});

// ---- 保存與衝突偵測（沿用第一階段） ----
test('saving round-trips, an empty first visit writes nothing, and clear removes both keys', () => {
  const persistence = store.createPersistence(adapter);
  const loaded = persistence.load();
  assert.equal(loaded.status, 'empty');
  assert.equal(persistence.save(loaded.store), 'skipped');
  assert.equal(values.size, 0);
  const next = { ...loaded.store, documents: [doc({ title: 'Synthetic check' })] };
  assert.equal(persistence.save(next), 'saved');
  assert.equal(store.createPersistence(adapter).load().store.documents[0].title, 'Synthetic check');
  values.set(LEGACY, '{}');
  assert.equal(persistence.clear(), true);
  assert.equal(values.size, 0);
});

test('blocked storage never prevents editing or resetting', () => {
  globalThis.localStorage = {
    getItem() { throw new Error('SecurityError'); },
    setItem() { throw new Error('QuotaExceededError'); },
    removeItem() { throw new Error('SecurityError'); },
  };
  const persistence = store.createPersistence(adapter);
  const loaded = persistence.load();
  assert.equal(loaded.status, 'unreadable');
  assert.equal(persistence.save({ ...loaded.store, documents: [doc()] }), 'blocked');
  assert.equal(persistence.clear(), false);
});

test('a failed write keeps the earlier record and a later write recovers', () => {
  let full = false;
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { if (full) throw new Error('QuotaExceededError'); values.set(key, value); },
    removeItem: (key) => values.delete(key),
  };
  const persistence = store.createPersistence(adapter);
  const base = persistence.load().store;
  assert.equal(persistence.save({ ...base, documents: [doc({ title: 'Earlier' })] }), 'saved');
  full = true;
  assert.equal(persistence.save({ ...base, documents: [doc({ title: 'Pending' })] }), 'failed');
  assert.equal(JSON.parse(values.get(KEY)).documents[0].title, 'Earlier');
  full = false;
  assert.equal(persistence.save({ ...base, documents: [doc({ title: 'Recovered' })] }), 'saved');
  assert.equal(JSON.parse(values.get(KEY)).documents[0].title, 'Recovered');
});

test('an unreadable record survives autosave until an explicit reset', () => {
  for (const original of ['{broken', 'null', '[]', '{"format":"dong-tools-scope","version":3}']) {
    memoryStorage();
    values.set(KEY, original);
    const persistence = store.createPersistence(adapter);
    const loaded = persistence.load();
    assert.equal(loaded.status, 'unreadable');
    assert.equal(loaded.raw, original);
    assert.equal(persistence.save({ ...loaded.store, documents: [doc()] }), 'blocked');
    assert.equal(values.get(KEY), original);
    persistence.clear();
    assert.equal(persistence.save({ ...loaded.store, documents: [doc({ title: 'Fresh start' })] }), 'saved');
  }
});

test('another tab update or deletion prevents stale autosave', () => {
  for (const externalValue of [JSON.stringify(envelope([doc({ title: 'Other tab' })])), null]) {
    memoryStorage();
    values.set(KEY, JSON.stringify(envelope([doc({ title: 'Shared' })])));
    const persistence = store.createPersistence(adapter);
    const loaded = persistence.load();
    if (externalValue === null) values.delete(KEY);
    else values.set(KEY, externalValue);
    const pending = { ...loaded.store, documents: [doc({ title: 'Unsaved local edits' })] };
    assert.equal(persistence.save(pending), 'conflict');
    assert.equal(values.get(KEY) ?? null, externalValue);
    assert.equal(persistence.save(pending), 'blocked');
    persistence.clear();
    assert.equal(persistence.save(pending), 'saved');
  }
});

test('the storage event marks changes from other tabs only', () => {
  const persistence = store.createPersistence(adapter);
  const loaded = persistence.load();
  const next = { ...loaded.store, documents: [doc()] };
  persistence.save(next);
  assert.equal(persistence.noteExternalChange(values.get(KEY)), false);
  assert.equal(persistence.noteExternalChange('{"changed":true}'), true);
  assert.equal(persistence.save(next), 'blocked');
});

