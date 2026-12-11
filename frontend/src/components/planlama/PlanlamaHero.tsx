"use client";

import React from 'react';
import {
  Compass,
  GraduationCap,
  Layers,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  Lock,
  Unlock,
  RotateCcw
} from 'lucide-react';
import { FacultyItem, PlanSummary } from '@/types/planlama';

interface PlanlamaHeroProps {
  faculties: FacultyItem[];
  selectedFaculty: string;
  selectedProgramId: string;
  currentFacultyPrograms: { id: string; name: string }[];
  loadingPrograms: boolean;
  loadingCurriculum: boolean;
  summary: PlanSummary;
  limitMetric: 'ects' | 'credits';
  enforceSeasonRule: boolean;
  enforcePrereqRule: boolean;
  enforceCreditLimit: boolean;
  activeScenarioName: string;
  onFacultyChange: (newFaculty: string) => void;
  onProgramChange: (newProgId: string) => void;
  onOpenExemptionModal: () => void;
  onMetricToggle: (newMetric: 'ects' | 'credits') => void;
  onToggleSeasonRule: () => void;
  onTogglePrereqRule: () => void;
  onToggleCreditLimit: () => void;
  onResetPlan: () => void;
}

export const PlanlamaHero = React.memo(function PlanlamaHero({
  faculties,
  selectedFaculty,
  selectedProgramId,
  currentFacultyPrograms,
  loadingPrograms,
  loadingCurriculum,
  summary,
  limitMetric,
  enforceSeasonRule,
  enforcePrereqRule,
  enforceCreditLimit,
  activeScenarioName,
  onFacultyChange,
  onProgramChange,
  onOpenExemptionModal,
  onMetricToggle,
  onToggleSeasonRule,
  onTogglePrereqRule,
  onToggleCreditLimit,
  onResetPlan
}: PlanlamaHeroProps) {
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const programName = currentFacultyPrograms.find((program) => program.id === selectedProgramId)?.name;

  return (
    <div className="bg-gradient-to-b from-[#0c3f79] to-[#092d58] text-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto space-y-2 px-3 py-3 md:space-y-5 md:px-4 md:py-6">
        <div className="flex flex-col justify-between gap-2 md:gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/30 text-amber-300 text-xs font-bold">
              <Compass className="w-3.5 h-3.5" />
              <span>YTÜ Bologna Müfredat & Mezuniyet Simülatörü</span>
            </div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold tracking-tight sm:text-2xl">
              <Compass aria-hidden="true" className="size-5 shrink-0 text-amber-300 md:hidden" />
              <span>Akademik Planlama<span className="hidden md:inline"> &amp; Erken Mezuniyet Senaryosu</span></span>
            </h1>
            <p className="hidden max-w-2xl text-sm text-blue-100/80 md:block">
              Bölüm müfredatınızı yarıyıllara göre dağıtın, araya <strong>Yaz Okulu</strong> ekleyerek{' '}
              <strong>3.5 yılda mezuniyet</strong> veya üstten ders alma senaryolarınızı kredi ve
              Güz/Bahar kurallarına göre test edin.
            </p>
          </div>

          <button
            type="button"
            aria-label={programName ? `Bölüm ve planlama ayarları, ${programName}` : 'Bölüm ve planlama ayarları'}
            aria-expanded={detailsOpen}
            aria-controls="plan-program-selectors plan-summary-details"
            onClick={() => setDetailsOpen(!detailsOpen)}
            className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-left text-sm font-semibold focus-visible:outline-2 md:hidden"
          >
            <span className="min-w-0 truncate">{programName || 'Bölüm ve planlama ayarları'}</span>
            <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-amber-300 ${detailsOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Faculty & Department Selectors */}
          <div
            id="plan-program-selectors"
            className={`${detailsOpen ? 'grid' : 'hidden'} min-w-0 w-full grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid lg:w-auto lg:min-w-[500px]`}
          >
            <div className="min-w-0 bg-white/10 border border-white/15 rounded-xl p-2.5">
              <label htmlFor="plan-faculty" className="block text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
                1. Fakülte Seçin
              </label>
              <select
                id="plan-faculty"
                value={selectedFaculty}
                onChange={(e) => onFacultyChange(e.target.value)}
                disabled={loadingPrograms}
                className="min-h-11 w-full bg-slate-900/70 text-white text-base font-semibold rounded-lg px-2.5 py-2 border border-white/15 focus:outline-none focus:border-amber-400 md:min-h-0 md:text-xs"
              >
                {faculties.map((f) => (
                  <option key={f.faculty} value={f.faculty} className="bg-slate-900 text-white">
                    {f.faculty}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0 bg-white/10 border border-white/15 rounded-xl p-2.5">
              <label htmlFor="plan-program" className="block text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                2. Bölüm / Program Seçin
              </label>
              <select
                id="plan-program"
                value={selectedProgramId}
                onChange={(e) => { onProgramChange(e.target.value); setDetailsOpen(false); }}
                disabled={loadingPrograms || loadingCurriculum}
                className="min-h-11 w-full bg-slate-900/70 text-white text-base font-semibold rounded-lg px-2.5 py-2 border border-white/15 focus:outline-none focus:border-amber-400 md:min-h-0 md:text-xs"
              >
                {currentFacultyPrograms.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    {p.name}
                  </option>
                ))}
              </select>
              {programName && <p className="mt-1.5 text-xs leading-snug text-blue-100 wrap-break-word lg:hidden">{programName}</p>}
            </div>
          </div>
        </div>

        {!loadingPrograms && !loadingCurriculum && programName && (
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-blue-100 md:hidden">
            <span title={activeScenarioName} className="max-w-full truncate rounded-md border border-white/20 bg-white/10 px-1.5 py-0.5 font-semibold text-white">
              {activeScenarioName}
            </span>
            <span className="font-medium">{summary.gradYears} yıl · {summary.totalPlacedEcts} AKTS · {summary.totalPlacedCredits} kredi</span>
          </div>
        )}

        {/* Live Graduation Summary Cards */}
        <div id="plan-summary-details" className={`${detailsOpen ? 'grid' : 'hidden'} gap-3 md:grid md:grid-cols-2 lg:grid-cols-4`}>
          {/* 1. Graduation Duration */}
          <div
            className={`hidden rounded-xl p-3.5 border transition-all md:block ${
              summary.isEarlyGraduation
                ? 'bg-emerald-500/20 border-emerald-400/50 shadow-sm'
                : 'bg-white/10 border-white/15'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-blue-200 font-medium">
              <span>Tahmini Mezuniyet Süresi</span>
              <GraduationCap className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-black text-white">
                {summary.gradYears} Yıl
              </span>
              <span className="text-xs font-semibold text-amber-300">
                ({summary.maxSem} Yarıyıl
                {summary.activeSummers > 0 ? ` + ${summary.activeSummers} Yaz` : ''})
              </span>
            </div>
            <p className="text-[11px] text-blue-100/80 mt-1">
              {summary.isEarlyGraduation
                ? '🎉 Erken mezuniyet! Son dönem derslerini başarıyla öne çektiniz.'
                : summary.maxSem > 8
                ? 'Uzatma yarıyılları aktif.'
                : 'Standart 4 yıllık lisans planı.'}
            </p>
          </div>

          {/* 2. Total Planned ECTS / Credits */}
          <div className="hidden rounded-xl p-3.5 bg-white/10 border border-white/15 md:block">
            <div className="flex items-center justify-between text-xs text-blue-200 font-medium">
              <span>Planlanan Toplam Yük</span>
              <Layers className="w-4 h-4 text-blue-300" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-black text-white">
                {summary.totalPlacedEcts} AKTS
              </span>
              <span className="text-xs font-semibold text-blue-200">
                · {summary.totalPlacedCredits} Kredi ({summary.totalPlacedCount} Ders)
              </span>
            </div>
            <p className="text-[11px] text-blue-100/80 mt-1">
              Geçilen / Muaf: <strong>{summary.completedEcts} AKTS</strong>
              {summary.exemptCount > 0 ? ` (${summary.exemptCount} ders muaf)` : ''}
            </p>
          </div>

          {/* 3. Exemption Pool Card (Clickable) */}
          <button
            onClick={onOpenExemptionModal}
            className="rounded-xl p-3.5 bg-white/10 hover:bg-white/15 border border-white/15 hover:border-amber-400/60 text-left transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-xs text-blue-200 font-medium">
              <span>Muafiyet Havuzu (Muaf Dersler)</span>
              <ShieldCheck className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-black text-white">
                {summary.exemptCount} Ders
              </span>
              <span className="text-xs font-semibold text-emerald-300">
                ({summary.exemptEcts} AKTS · {summary.exemptCredits} Kredi)
              </span>
            </div>
            <p className="text-[11px] text-amber-300 font-semibold mt-1 flex items-center gap-1">
              <span>Muaf olduğunuz dersleri seçmek için tıklayın</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </button>

          {/* 4. Rules & Credit Limit Quick Info */}
          <div className="rounded-xl p-3.5 bg-white/10 border border-white/15 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-blue-200 font-medium">
              <span>Planlama Kuralları & Birim</span>
              <SlidersHorizontal className="w-4 h-4 text-emerald-300" />
            </div>
            <div className="flex flex-wrap gap-1.5 my-1.5">
              <button
                onClick={() => onMetricToggle(limitMetric === 'credits' ? 'ects' : 'credits')}
                className="px-2 py-0.5 rounded bg-blue-500/30 hover:bg-blue-500/45 border border-blue-300/40 text-[11px] font-bold text-white transition-colors cursor-pointer"
                title="Sınır birimini Yerel Kredi veya AKTS arasında değiştirin"
              >
                Birim: {limitMetric === 'credits' ? 'Yerel Kredi' : 'AKTS'} ⇄
              </button>
              <button
                onClick={onToggleSeasonRule}
                className={`px-2 py-0.5 rounded border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  enforceSeasonRule
                    ? 'bg-emerald-500/30 border-emerald-300/40 text-emerald-100'
                    : 'bg-white/10 border-white/20 text-slate-300'
                }`}
              >
                {enforceSeasonRule ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>Güz/Bahar: {enforceSeasonRule ? 'Açık' : 'Esnek'}</span>
              </button>
              <button
                onClick={onTogglePrereqRule}
                className={`px-2 py-0.5 rounded border text-[11px] font-bold transition-colors cursor-pointer ${
                  enforcePrereqRule
                    ? 'bg-purple-500/35 border-purple-300/40 text-purple-100'
                    : 'bg-white/10 border-white/20 text-slate-300'
                }`}
                title="Bologna'da tanımlı ön koşul derslerinin kronolojik sırasını zorunlu tut"
              >
                Ön Koşul: {enforcePrereqRule ? 'Açık' : 'Esnek'}
              </button>
              <button
                onClick={onToggleCreditLimit}
                className={`px-2 py-0.5 rounded border text-[11px] font-bold transition-colors cursor-pointer ${
                  enforceCreditLimit
                    ? 'bg-amber-500/30 border-amber-300/40 text-amber-100'
                    : 'bg-white/10 border-white/20 text-slate-300'
                }`}
              >
                Kredi Sınırı: {enforceCreditLimit ? 'Açık' : 'Kapalı'}
              </button>
            </div>
            <div className="flex items-center justify-between gap-1.5 pt-1">
              <span className="text-[11px] text-blue-200">
                Aktif: <strong className="text-amber-300">{activeScenarioName}</strong>
              </span>
              <button
                onClick={onResetPlan}
                className="px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-[11px] font-bold text-rose-200 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                title="Muafiyetlerinizi koruyarak kalan dersleri standart 8 yarıyıllık düzene döndür"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Senaryoyu Sıfırla</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
