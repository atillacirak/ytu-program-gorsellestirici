import { Award, BookOpen, ChevronDown, Plus, Trash2, Upload } from 'lucide-react';

export interface ScenarioCourse {
  id: string;
  code: string;
  name: string;
  credits: number | string;
  expectedGrade: string;
  term?: string;
}

export type ScenarioCourseField = 'code' | 'name' | 'credits' | 'expectedGrade';

export const FIRST_COURSE_DRAFT: ScenarioCourse = {
  id: 'manual-first-course',
  code: '',
  name: '',
  credits: '',
  expectedGrade: '',
};

interface AgnoMobileSemesterProps {
  courses: ScenarioCourse[];
  gradeWeights: Record<string, number | null>;
  termGpa: number | null;
  newCgpa: number | null;
  isUploadingSchedule: boolean;
  onAddCourse: () => void;
  onImportSchedule: () => void;
  onEditCourse: (id: string, field: ScenarioCourseField, value: string) => void;
  onRemoveCourse: (id: string) => void;
  onClearCourses: () => void;
  onOpenGradeSimulator: (course: ScenarioCourse) => void;
}

const formatGpa = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function AgnoMobileSemester({
  courses,
  gradeWeights,
  termGpa,
  newCgpa,
  isUploadingSchedule,
  onAddCourse,
  onImportSchedule,
  onEditCourse,
  onRemoveCourse,
  onClearCourses,
  onOpenGradeSimulator,
}: AgnoMobileSemesterProps) {
  const visibleCourses = courses.length ? courses : [FIRST_COURSE_DRAFT];

  return (
    <section aria-labelledby="mobile-agno-semester-title" className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xs md:hidden">
      <div className="mobile-grade-result grid grid-cols-2 gap-2 p-2.5" role="status" aria-atomic="true" aria-label="AGNO sonuçları">
        <div className="px-1">
          <p className="text-xs font-semibold">Dönem ortalaması</p>
          <p className="font-mono text-lg leading-snug font-bold">{termGpa === null ? '—' : formatGpa.format(termGpa)}</p>
        </div>
        <div className="mobile-grade-result-highlight px-2">
          <p className="text-xs font-semibold">Tahmini AGNO</p>
          <p className="font-mono text-lg leading-snug font-bold">{newCgpa === null ? '—' : formatGpa.format(newCgpa)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <h2 id="mobile-agno-semester-title" className="flex min-h-9 items-center gap-1.5 text-sm font-bold text-slate-900">
          <BookOpen aria-hidden="true" className="size-4 shrink-0 text-[color:var(--accent-primary)]" />
          Dönem dersleri
        </h2>
        <button
          type="button"
          onClick={onImportSchedule}
          disabled={isUploadingSchedule}
          className="flex min-h-11 items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-semibold text-amber-900 disabled:opacity-60"
        >
          <Upload aria-hidden="true" className="size-4" />
          {isUploadingSchedule ? 'Okunuyor…' : 'Programdan al'}
        </button>
      </div>

      {visibleCourses.map((course, index) => {
        const title = course.name || course.code || `Ders ${index + 1}`;
        return (
          <div key={course.id} className="min-w-0 space-y-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1fr)] gap-2">
              <label className="min-w-0 text-[11px] font-semibold text-slate-700">
                Ders kodu
                <input
                  aria-label={`Ders kodu, ${title}`}
                  value={course.code}
                  onChange={(event) => onEditCourse(course.id, 'code', event.target.value)}
                  placeholder="MAT101"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  className="mobile-grade-input block min-h-11 w-full min-w-0 border px-2 text-base uppercase"
                />
              </label>
              <label className="min-w-0 text-[11px] font-semibold text-slate-700">
                Kredi
                <input
                  aria-label={`Kredi, ${title}`}
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  min="0"
                  value={course.credits}
                  onChange={(event) => onEditCourse(course.id, 'credits', event.target.value)}
                  placeholder="3"
                  className="mobile-grade-input block min-h-11 w-full min-w-0 border px-2 text-base"
                />
              </label>
              <label className="relative min-w-0 text-[11px] font-semibold text-slate-700">
                Harf notu
                <select
                  aria-label={`Harf notu, ${title}`}
                  value={course.expectedGrade}
                  onChange={(event) => onEditCourse(course.id, 'expectedGrade', event.target.value)}
                  className="mobile-grade-input block min-h-11 w-full min-w-0 appearance-none border px-2 pr-6 text-base font-semibold"
                >
                  <option value="">Seç</option>
                  {Object.keys(gradeWeights).filter((grade) => !['G', 'K', 'İ'].includes(grade) || grade === course.expectedGrade).map((grade) => (
                    <option key={grade} value={grade}>{grade}{gradeWeights[grade] === null ? ' (Katılmaz)' : ''}</option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2 bottom-3.5 size-3.5 text-[color:var(--accent-primary)]" />
              </label>
            </div>

            <div className="flex min-w-0 items-start gap-1">
              <details className="group min-w-0 flex-1">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-slate-700 focus-visible:outline-2">
                  <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 group-open:rotate-180" />
                  <span className="truncate">{course.name || 'Ders adı'}</span>
                </summary>
                <input
                  aria-label={`Ders adı, ${title}`}
                  value={course.name}
                  onChange={(event) => onEditCourse(course.id, 'name', event.target.value)}
                  placeholder="Matematik 1"
                  className="mobile-grade-input min-h-11 w-full border px-2 text-base"
                />
              </details>
              {courses.length > 0 && (
                <>
                  <button type="button" onClick={() => onOpenGradeSimulator(course)} aria-label={`${title} için harf notu hesapla`} className="mobile-grade-secondary flex size-11 shrink-0 items-center justify-center border">
                    <Award aria-hidden="true" className="size-4" />
                  </button>
                  <button type="button" onClick={() => onRemoveCourse(course.id)} aria-label={`${title} dersini sil`} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-rose-700 hover:bg-rose-50">
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}

      {courses.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={onAddCourse} className="flex min-h-11 items-center gap-1.5 rounded-lg bg-[#0c3f79] px-3 text-xs font-bold text-white hover:bg-[#00306a]">
            <Plus aria-hidden="true" className="size-4" />
            Ders ekle
          </button>
          {courses.length > 1 && (
            <button type="button" onClick={onClearCourses} className="min-h-11 rounded-lg px-2 text-xs font-semibold text-rose-700 hover:bg-rose-50">
              Dönemi temizle
            </button>
          )}
        </div>
      )}
    </section>
  );
}
