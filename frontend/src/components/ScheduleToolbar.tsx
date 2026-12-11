"use client";

import React, { useId, useState } from 'react';
import Link from 'next/link';
import {
  Calendar, Building2, Upload, Download, LayoutGrid, BookOpen, Clock,
  Palette, Pencil, Trash2, StickyNote, GraduationCap, Layers,
  RotateCcw, Calculator, FileText, Compass, ChevronDown, SlidersHorizontal
} from 'lucide-react';

interface ScheduleToolbarProps {
  visualizerData: any;
  handleTransferToAbsence: () => void;
  handleTransferToAgno: () => void;
  handleExportVisualizerPNG: () => void;
  handleVisualizerPdfUpload: (file: File) => void;
  visualizerPdfUploading: boolean;
  visualizerError: string | null;
  setVisualizerData: (val: any) => void;
  setOriginalVisualizerData: (val: any) => void;
  visualizerViewMode: 'table' | 'cards' | 'summary';
  setVisualizerViewMode: (val: 'table' | 'cards' | 'summary') => void;
  visualizerColorMode: 'colored' | 'monochrome';
  setVisualizerColorMode: (val: 'colored' | 'monochrome') => void;
  showInstructor: boolean;
  handleToggleShowInstructor: (val: boolean) => void;
  showSection: boolean;
  handleToggleShowSection: (val: boolean) => void;
  showNotes: boolean;
  handleToggleShowNotes: (val: boolean) => void;
  isEditMode: boolean;
  setIsEditMode: (val: boolean) => void;
  scheduleFontFamily: 'default' | 'inter' | 'lora' | 'mono';
  handleChangeFontFamily: (family: 'default' | 'inter' | 'lora' | 'mono') => void;
  scheduleFontScale: number;
  handleChangeFontScale: (scale: number) => void;
  handleResetChanges: () => void;
  getTotalWeeklyHours: (summary?: any[]) => number;
}

export default function ScheduleToolbar({
  visualizerData,
  handleTransferToAbsence,
  handleTransferToAgno,
  handleExportVisualizerPNG,
  handleVisualizerPdfUpload,
  visualizerPdfUploading,
  visualizerError,
  setVisualizerData,
  setOriginalVisualizerData,
  visualizerViewMode,
  setVisualizerViewMode,
  visualizerColorMode,
  setVisualizerColorMode,
  showInstructor,
  handleToggleShowInstructor,
  showSection,
  handleToggleShowSection,
  showNotes,
  handleToggleShowNotes,
  isEditMode,
  setIsEditMode,
  scheduleFontFamily,
  handleChangeFontFamily,
  scheduleFontScale,
  handleChangeFontScale,
  handleResetChanges,
  getTotalWeeklyHours
}: ScheduleToolbarProps) {
  const [optionsOpen, setOptionsOpen] = useState(false);
  const optionsId = useId();
  const courseCount = visualizerData.courses_summary?.length || 0;
  const weeklyHours = getTotalWeeklyHours(visualizerData.courses_summary);

  return (
    <div className="flex flex-col gap-3 bg-white border border-slate-200 rounded-xl p-3 md:p-5 shadow-xs md:gap-4 no-print text-slate-900">
      {/* Satır 1: Başlık ve Ana Eylem Butonları */}
      <div className="flex flex-wrap items-center justify-between gap-3 md:gap-4">
        {/* Program Başlık Alanı */}
        <div className="flex min-w-0 items-center gap-2.5 md:gap-3.5">
          <div className="schedule-heading-icon flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-[#0c3f79] shadow-2xs md:size-10">
            <Calendar aria-hidden="true" className="size-[18px] md:size-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Haftalık Ders Programı
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {visualizerData.term || 'Görsel Çizelge'}
              <span className="hidden md:inline">{visualizerData.term ? ' Öğretim Yarıyılı' : ''}</span>
              <span className="md:hidden"> · {courseCount} ders · {weeklyHours} saat</span>
            </p>
          </div>
        </div>

        <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-2 md:hidden">
          <div className="relative min-w-0">
            <select
              aria-label="Program görünümü"
              value={visualizerViewMode}
              onChange={(event) => setVisualizerViewMode(event.currentTarget.value as ScheduleToolbarProps['visualizerViewMode'])}
              className="mobile-schedule-view min-h-11 w-full appearance-none border px-3 pr-8 text-base font-semibold focus-visible:outline-2"
            >
              <option value="table">Haftalık çizelge</option>
              <option value="cards">Günlük dağılım</option>
              <option value="summary">Ders listesi</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-[color:var(--accent-primary)]" />
          </div>
          <button
            type="button"
            aria-expanded={optionsOpen}
            aria-controls={`${optionsId}-actions ${optionsId}-display`}
            onClick={() => setOptionsOpen(!optionsOpen)}
            className="mobile-schedule-actions flex min-h-11 items-center gap-1.5 border px-3 text-sm font-semibold focus-visible:outline-2"
          >
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            İşlemler
          </button>
        </div>

        {/* Hızlı Eylemler (Aktar / Kaydet / Yazdır / Değiştir) */}
        <div id={`${optionsId}-actions`} className={`${optionsOpen ? 'flex' : 'hidden'} w-full flex-wrap items-center gap-2 border-t border-slate-200 pt-3 md:flex md:w-auto md:border-0 md:pt-0 [&>a]:min-h-11 [&>button]:min-h-11 [&>label]:min-h-11 md:[&>a]:min-h-0 md:[&>button]:min-h-0 md:[&>label]:min-h-0`}>
          <button
            onClick={handleTransferToAbsence}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-all cursor-pointer"
            title="Bu programdaki dersleri Devamsızlık Takibi sayfasına aktarır"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Devamsızlığa Gönder</span>
          </button>

          <button
            onClick={handleTransferToAgno}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-all cursor-pointer"
            title="Bu programdaki dersleri AGNO Hesaplama sayfasına aktarır"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>AGNO’ya Gönder</span>
          </button>

          <Link
            href="/planlama"
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold rounded-lg shadow-2xs transition-all cursor-pointer"
            title="Bölüm müfredatını ve mezuniyet simülasyonunu açar"
          >
            <Compass className="w-3.5 h-3.5 text-emerald-600" />
            <span>Akademik Planlama</span>
            <span className="hidden text-[8.5px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-extrabold uppercase leading-tight md:inline">Yeni</span>
          </Link>

          <button
            onClick={handleExportVisualizerPNG}
            className="order-first flex items-center space-x-1.5 px-3.5 py-1.5 bg-[#0c3f79] hover:bg-[#00306a] text-white text-xs font-semibold rounded-lg shadow-2xs transition-all cursor-pointer md:order-none"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG Kaydet</span>
          </button>

          <input
            id="replace-schedule-pdf"
            type="file"
            accept=".pdf,application/pdf"
            disabled={visualizerPdfUploading}
            className="sr-only peer"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (file) handleVisualizerPdfUpload(file);
            }}
          />
          <label
            htmlFor="replace-schedule-pdf"
            className="order-first flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:opacity-60 md:order-none"
          >
            <Upload aria-hidden="true" className="size-3.5" />
            Yeni Belge
          </label>

          <button
            onClick={() => { setVisualizerData(null); setOriginalVisualizerData(null); }}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-medium rounded-lg border border-rose-200 transition-all shadow-2xs cursor-pointer"
            title="Kayıtlı Programı Kaldır"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Kaldır</span>
          </button>
        </div>
      </div>

      <p role="status" className={visualizerPdfUploading ? 'text-sm text-slate-700' : 'sr-only'}>
        {visualizerPdfUploading ? 'Belge analiz ediliyor…' : ''}
      </p>
      {visualizerError && <p role="alert" className="text-sm text-rose-700">{visualizerError}</p>}

      {/* Satır 2: Görünüm Seçenekleri ve Filtreler */}
      <div id={`${optionsId}-display`} className={`${optionsOpen ? 'flex' : 'hidden'} flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 md:flex`}>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Görünüm Modu */}
          <div className="hidden bg-slate-100 p-1 rounded-lg border border-slate-200 md:flex items-center gap-1">
            <button
              onClick={() => setVisualizerViewMode('table')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                visualizerViewMode === 'table'
                  ? 'bg-[#0c3f79] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 inline mr-1" />
              Haftalık Çizelge
            </button>
            <button
              onClick={() => setVisualizerViewMode('cards')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                visualizerViewMode === 'cards'
                  ? 'bg-[#0c3f79] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 inline mr-1" />
              Günlük Dağılım
            </button>
            <button
              onClick={() => setVisualizerViewMode('summary')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                visualizerViewMode === 'summary'
                  ? 'bg-[#0c3f79] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 inline mr-1" />
              Ders Listesi & Derslikler
            </button>
          </div>

          {/* Renk Seçici (Renkli / Sade) */}
          <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex items-center gap-1 [&>button]:min-h-9 md:[&>button]:min-h-0">
            <button
              onClick={() => setVisualizerColorMode('colored')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                visualizerColorMode === 'colored'
                  ? 'bg-[#0c3f79] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Renkli Görünüm"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Renkli</span>
            </button>
            <button
              onClick={() => setVisualizerColorMode('monochrome')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                visualizerColorMode === 'monochrome'
                  ? 'bg-[#0c3f79] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Standart Renksiz / Sade Görünüm"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Sade</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap [&>button]:min-h-11 md:[&>button]:min-h-0">
          {/* Bilgi Göster / Gizle Seçenekleri */}
          <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex flex-wrap items-center gap-1 [&>label]:min-h-9 md:[&>label]:min-h-0">
            <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-slate-50 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer transition-all select-none shadow-2xs" title="Hoca kısaltmalarını göster/gizle">
              <input
                type="checkbox"
                checked={showInstructor}
                onChange={(e) => handleToggleShowInstructor(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-[#0c3f79] focus:ring-0 cursor-pointer accent-[#0c3f79]"
              />
              <GraduationCap className="w-3.5 h-3.5 text-[#0c3f79]" />
              <span>Hoca</span>
            </label>

            <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-slate-50 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer transition-all select-none shadow-2xs" title="Şube (grup) bilgisini göster/gizle">
              <input
                type="checkbox"
                checked={showSection}
                onChange={(e) => handleToggleShowSection(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-[#0c3f79] focus:ring-0 cursor-pointer accent-[#0c3f79]"
              />
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              <span>Şube</span>
            </label>

            <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-slate-50 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer transition-all select-none shadow-2xs" title="Ders notlarını göster/gizle">
              <input
                type="checkbox"
                checked={showNotes}
                onChange={(e) => handleToggleShowNotes(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-[#0c3f79] focus:ring-0 cursor-pointer accent-[#0c3f79]"
              />
              <StickyNote className="w-3.5 h-3.5 text-amber-500" />
              <span>Notlar</span>
            </label>
          </div>

          {/* Düzenle Modu Butonu */}
          <button
            onClick={() => { setIsEditMode(!isEditMode); setOptionsOpen(false); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border shadow-2xs ${
              isEditMode
                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 border-amber-600 font-bold'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
            }`}
            title="Derslere tıklayarak not ekleme / düzenleme modunu aç/kapat"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isEditMode ? 'Düzenleme Açık' : 'Not Ekle / Düzenle'}</span>
          </button>
        </div>
      </div>

      {/* Düzenle Modu Aktif Bilgilendirme ve Özelleştirme Çubuğu */}
      {isEditMode && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 shadow-2xs animate-fade-in no-print">
          <div className="flex items-center gap-2 font-medium">
            <Pencil className="w-4 h-4 text-[#d38e2c] shrink-0" />
            <span><strong>Düzenle Modu Aktif:</strong> Bilgileri veya notu değiştirmek için tablodaki derse tıklayın.</span>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Font Seçenekleri */}
            <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-amber-300 shadow-2xs">
              <span className="text-[11px] font-bold text-slate-600 mr-0.5">Yazı Tipi:</span>
              <button
                type="button"
                onClick={() => handleChangeFontFamily('default')}
                className={`px-2.5 py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  scheduleFontFamily === 'default' ? 'bg-[#0c3f79] text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Default (Orijinal düzen - Başlıklar sans, kod/saat mono)"
              >
                Default
              </button>
              <button
                type="button"
                onClick={() => handleChangeFontFamily('inter')}
                className={`px-2.5 py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  scheduleFontFamily === 'inter' ? 'bg-[#0c3f79] text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Modern (Inter Sans - Temiz ve kurumsal)"
              >
                Modern
              </button>
              <button
                type="button"
                onClick={() => handleChangeFontFamily('lora')}
                className={`px-2.5 py-0.5 rounded text-[11px] font-serif font-semibold transition-all cursor-pointer ${
                  scheduleFontFamily === 'lora' ? 'bg-[#0c3f79] text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Zarif (Lora Serif - Prestijli akademik tırnaklı)"
              >
                Zarif
              </button>
              <button
                type="button"
                onClick={() => handleChangeFontFamily('mono')}
                className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                  scheduleFontFamily === 'mono' ? 'bg-[#0c3f79] text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Kod (JetBrains Mono - Temiz teknik mono)"
              >
                Kod
              </button>
            </div>

            {/* Yazı Boyutu A- / A+ */}
            <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-amber-300 shadow-2xs">
              <span className="text-[11px] font-bold text-slate-600 mr-0.5">Boyut:</span>
              <button
                type="button"
                onClick={() => handleChangeFontScale(Math.max(0.8, Math.round((scheduleFontScale - 0.1) * 10) / 10))}
                disabled={scheduleFontScale <= 0.8}
                className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-bold rounded text-[11px] transition-all cursor-pointer"
                title="Yazıları Küçült"
              >
                A-
              </button>
              <span className="font-mono text-[11px] font-bold text-slate-800 px-1 min-w-[36px] text-center">
                %{Math.round(scheduleFontScale * 100)}
              </span>
              <button
                type="button"
                onClick={() => handleChangeFontScale(Math.min(1.4, Math.round((scheduleFontScale + 0.1) * 10) / 10))}
                disabled={scheduleFontScale >= 1.4}
                className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-bold rounded text-[11px] transition-all cursor-pointer"
                title="Yazıları Büyüt"
              >
                A+
              </button>
            </div>

            {/* Sıfırla Butonu */}
            <button
              type="button"
              onClick={handleResetChanges}
              className="px-2.5 py-1 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 hover:border-rose-300 font-semibold rounded-lg transition-all text-[11px] shrink-0 shadow-2xs cursor-pointer flex items-center gap-1.5"
              title="Tüm ders düzenlemelerini, notları ve yazı tipi ayarlarını orijinal PDF haline sıfırlar"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
              <span>Değişiklikleri Sıfırla</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditMode(false)}
              className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg transition-all text-[11px] shrink-0 shadow-2xs cursor-pointer"
            >
              Düzenlemeyi Bitir
            </button>
          </div>
        </div>
      )}

      {/* Özet Göstergeleri */}
      <div className="hidden items-center gap-3 pt-3 border-t border-slate-100 flex-wrap text-xs text-slate-600 md:flex">
        <span className="px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
          Kayıtlı Ders: <strong className="text-slate-900 font-mono">{courseCount}</strong>
        </span>

        <span className="px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          Haftalık Toplam: <strong className="text-slate-900 font-mono">
            {weeklyHours}
          </strong> Saat
        </span>

        <span className="px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-slate-500" />
          Derslikler: <strong className="text-slate-900 font-medium">
            {Array.from(new Set(visualizerData.courses_summary?.flatMap((c: any) => c.classrooms || []) || [])).join(', ') || 'Belirtilmedi'}
          </strong>
        </span>
      </div>
    </div>
  );
}
