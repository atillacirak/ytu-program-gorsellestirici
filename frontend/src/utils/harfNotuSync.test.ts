import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultCourseProfile, HARF_NOTU_ACTIVE_ID_KEY, HARF_NOTU_STORAGE_KEY } from './harfNotuUtils';
import { readHarfNotuBackup, restoreHarfNotuBackup } from './harfNotuSync';

function createStorage() {
  const entries = new Map<string, string>();
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
  };
}

test('Harf Notu profilleri, seçili ders ve senaryolar aktarılır', () => {
  const source = createStorage();
  const target = createStorage();
  const course = createDefaultCourseProfile({ id: 'mat1011', name: 'Matematik 1' });
  course.items[0].score = 68;
  course.savedScenarios.push({
    id: 'scenario',
    name: 'İyimser',
    scores: { [course.items[0].id]: 86 },
    createdAt: '2026-12-11',
  });
  source.setItem(HARF_NOTU_STORAGE_KEY, JSON.stringify([course]));
  source.setItem(HARF_NOTU_ACTIVE_ID_KEY, JSON.stringify(course.id));

  const backup = readHarfNotuBackup(source);
  assert.deepEqual(backup, { courses: [course], active_id: course.id });
  restoreHarfNotuBackup(target, backup);
  assert.deepEqual(readHarfNotuBackup(target), backup);
});

test('Eski yedekler yerel dersleri korur; çakışan profiller aktarılan sürümle güncellenir', () => {
  const storage = createStorage();
  const local = createDefaultCourseProfile({ id: 'local' });
  const shared = createDefaultCourseProfile({ id: 'shared' });
  restoreHarfNotuBackup(storage, { courses: [local, shared], active_id: local.id });

  restoreHarfNotuBackup(storage, undefined);
  restoreHarfNotuBackup(storage, { courses: [{ id: 'broken' }] });
  assert.deepEqual(readHarfNotuBackup(storage), { courses: [local, shared], active_id: local.id });

  const updated = { ...shared, name: 'Güncellenen ders' };
  restoreHarfNotuBackup(storage, { courses: [updated], active_id: 'missing' });
  assert.deepEqual(readHarfNotuBackup(storage), { courses: [local, updated], active_id: local.id });
});
