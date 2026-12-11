import type { CourseGradeProfile } from '../types/harfNotu';
import { HARF_NOTU_ACTIVE_ID_KEY, HARF_NOTU_STORAGE_KEY } from './harfNotuUtils';

interface HarfNotuBackup {
  courses: CourseGradeProfile[];
  active_id: string | null;
}

type GradeStorage = Pick<Storage, 'getItem' | 'setItem'>;

function isCourseProfile(value: unknown): value is CourseGradeProfile {
  if (!value || typeof value !== 'object') return false;
  const profile = value as Partial<CourseGradeProfile>;
  return typeof profile.id === 'string' && profile.id.length > 0 &&
    typeof profile.code === 'string' && typeof profile.name === 'string' &&
    !!profile.catalog && Array.isArray(profile.items) && Array.isArray(profile.savedScenarios);
}

export function readHarfNotuBackup(storage: GradeStorage): HarfNotuBackup | null {
  try {
    const courses: unknown = JSON.parse(storage.getItem(HARF_NOTU_STORAGE_KEY) ?? 'null');
    if (!Array.isArray(courses) || !courses.length || !courses.every(isCourseProfile)) return null;
    const rawActive = storage.getItem(HARF_NOTU_ACTIVE_ID_KEY);
    const activeId = courses.find(({ id }) => id === rawActive || JSON.stringify(id) === rawActive)?.id;
    return { courses, active_id: activeId ?? null };
  } catch {
    return null;
  }
}

export function restoreHarfNotuBackup(storage: GradeStorage, incoming: unknown): void {
  if (!incoming || typeof incoming !== 'object') return;
  const { courses, active_id } = incoming as Partial<HarfNotuBackup>;
  if (!Array.isArray(courses) || !courses.length || !courses.every(isCourseProfile)) return;

  const local = readHarfNotuBackup(storage);
  const merged = new Map(local?.courses.map((course) => [course.id, course]));
  for (const course of courses) merged.set(course.id, course);

  const activeId = active_id && courses.some((course) => course.id === active_id)
    ? active_id
    : local?.active_id || courses[0].id;
  storage.setItem(HARF_NOTU_STORAGE_KEY, JSON.stringify([...merged.values()]));
  storage.setItem(HARF_NOTU_ACTIVE_ID_KEY, activeId);
}
