"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Calculator, 
  Plus, 
  Trash2, 
  GraduationCap, 
  BookOpen, 
  AlertCircle,
  Upload,
  RefreshCw,
  RotateCcw,
  Calendar,
  Users,
  Target,
  Trophy,
  ShieldCheck,
  Award,
  ChevronDown
} from 'lucide-react';
import AnimatedCounter from '../../components/AnimatedCounter';
import PrivacyModal from '../../components/PrivacyModal';
import AgnoMobileSemester, { FIRST_COURSE_DRAFT } from '../../components/AgnoMobileSemester';
import type { ScenarioCourse, ScenarioCourseField } from '../../components/AgnoMobileSemester';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

const GRADE_WEIGHTS: Record<string, number | null> = {
  'AA': 4.0,
  'BA': 3.5,
  'BB': 3.0,
  'CB': 2.5,
  'CC': 2.0,
  'DC': 1.5,
  'DD': 1.0,
  'FD': 0.5,
  'FF': 0.0,
  'F0': 0.0,
  'G': null, // Geçer (Ortalamaya katılmaz)
  'K': null, // Kalır (Ortalamaya katılmaz)
  'M': null, // Muaf (Ortalamaya katılmaz)
  'İ': null  // İzinli (Ortalamaya katılmaz)
};
import { extractMetadataFromPngArrayBuffer } from '../../utils/pngMetadata';
import { useLocalStorageState } from '../../hooks/useLocalStorageState';

export default function GanoCalculator() {
  const router = useRouter();
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [mobilePastOpen, setMobilePastOpen] = useState(false);
  const [mobileTargetOpen, setMobileTargetOpen] = useState(false);
  // Past state (LocalStorage ile kalıcı)
  const [pastCgpa, setPastCgpa] = useLocalStorageState<string>('ytu_agno_past_cgpa', '');
  const [pastTotalCredits, setPastTotalCredits] = useLocalStorageState<string>('ytu_agno_past_credits', '');
  const [pastCourses, setPastCourses] = useLocalStorageState<ScenarioCourse[]>('ytu_agno_past_courses', []);

  // Target GPA State (LocalStorage ile kalıcı)
  const [targetCgpa, setTargetCgpa] = useLocalStorageState<string>('ytu_agno_target_cgpa', '');
  const [nextSemesterCredits, setNextSemesterCredits] = useLocalStorageState<string>('ytu_agno_target_credits', '');

  // Current semester courses (LocalStorage ile kalıcı)
  const [currentCourses, setCurrentCourses] = useLocalStorageState<ScenarioCourse[]>('ytu_agno_current_courses', []);

  // Upload States
  const [isUploadingTranscript, setIsUploadingTranscript] = useState(false);
  const [isUploadingSchedule, setIsUploadingSchedule] = useState(false);
  const transcriptInputRef = useRef<HTMLInputElement>(null);
  const scheduleInputRef = useRef<HTMLInputElement>(null);
  const hasTrackedScenarioRef = useRef(false);

  // Calculate total credits from current scenario courses
  const currentSemesterTotalCredits = useMemo(() => {
    return currentCourses.reduce((acc, c) => {
      const cr = parseFloat(c.credits?.toString() || '0');
      return acc + (isNaN(cr) ? 0 : cr);
    }, 0);
  }, [currentCourses]);

  // Sync nextSemesterCredits when scenario courses credits change
  useEffect(() => {
    if (currentSemesterTotalCredits > 0) {
      setNextSemesterCredits(currentSemesterTotalCredits.toString());
    }
  }, [currentSemesterTotalCredits]);

  useEffect(() => {
    const isDev = typeof window !== 'undefined' && localStorage.getItem('ytu_ignore_stats') === 'true';
    if (!isDev) {
      fetch(`${API_BASE}/api/stats/gano-visit`, { method: 'POST' }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const isDev = typeof window !== 'undefined' && localStorage.getItem('ytu_ignore_stats') === 'true';
    if (isDev) return;

    const hasContent = pastCourses.length > 0 || currentCourses.some(c => (c.code && c.code.trim()) || (c.expectedGrade && c.credits));
    if (hasContent && !hasTrackedScenarioRef.current) {
      hasTrackedScenarioRef.current = true;
      fetch(`${API_BASE}/api/stats/gano-scenario`, { method: 'POST' }).catch(() => {});
    }
  }, [pastCourses, currentCourses]);

  const handleTranscriptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingTranscript(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE}/api/parse-transcript`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('PDF okunamadı.');
      }

      const data = await res.json();
      if (data.status === 'success') {
        try {
          localStorage.setItem('ytu_parsed_transcript_cache', JSON.stringify(data));
        } catch {}
        if (data.cgpa > 0) setPastCgpa(data.cgpa.toString());
        if (data.total_credits > 0) setPastTotalCredits(data.total_credits.toString());
        
        if (data.courses && Array.isArray(data.courses)) {
           const past: ScenarioCourse[] = [];
           const current: ScenarioCourse[] = [];
           
           data.courses.forEach((c: any, idx: number) => {
              const mappedCourse = {
                id: Math.random().toString(36).substr(2, 9) + idx,
                code: c.code || '',
                name: c.name || '',
                credits: c.credits,
                expectedGrade: c.expectedGrade || '',
                term: c.term || ''
              };
              
              // Eğer harf notu boşsa veya '--' ise bu ders şu an alınıyor demektir
              if (c.expectedGrade === '' || c.expectedGrade === '--' || !c.expectedGrade) {
                mappedCourse.expectedGrade = ''; // Varsayılan olarak boş gelsin
                current.push(mappedCourse);
              } else {
                past.push(mappedCourse);
              }
           });
           
           setPastCourses(past);
           fetch(`${API_BASE}/api/stats/gano-scenario`, { method: 'POST' }).catch(() => {});
           
           if (current.length > 0) {
             setCurrentCourses(prev => {
                const hasOnlyEmpties = prev.length === 0 || (prev.length === 1 && !prev[0].code && !prev[0].name && !prev[0].credits);
                if (hasOnlyEmpties) return current;
                
                const existingCodes = new Set(prev.filter(c => c.code).map(c => c.code));
                const filteredNew = current.filter(nc => !existingCodes.has(nc.code));
                return [...prev, ...filteredNew];
             });
           }
        }
      } else {
        alert("Transkriptten veri çekilemedi. Belgenin YTÜ transkripti veya E-Devlet transkripti olduğundan emin olun.");
      }
    } catch (err: any) {
      console.error('Transcript PDF upload error:', err);
      alert('Transkript yüklenirken bir hata oluştu: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
      setIsUploadingTranscript(false);
      e.target.value = '';
    }
  };

  const handleScheduleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingSchedule(true);

    try {
      // 1. Önce PNG içindeki gömülü metadatayı frontend'de okumayı deneyelim (sitenin ürettiği programlar için)
      if (file.name.toLowerCase().endsWith('.png')) {
        const buffer = await file.arrayBuffer();
        const payload = extractMetadataFromPngArrayBuffer(buffer);
        
        if (payload && payload.schedule) {
          const uniqueCoursesMap = new Map();
          Object.values(payload.schedule).forEach((dayClasses: any) => {
             if (Array.isArray(dayClasses)) {
                dayClasses.forEach(c => {
                   const key = c.code || c.name;
                   if (key && !uniqueCoursesMap.has(key)) {
                      uniqueCoursesMap.set(key, {
                        id: Math.random().toString(36).substr(2, 9),
                        code: c.code || '',
                        name: c.name || '',
                        credits: '',
                        expectedGrade: ''
                      });
                   }
                });
             }
          });
          
          let newCourses = Array.from(uniqueCoursesMap.values());
          newCourses = await resolveMissingCreditsForCourses(newCourses);

          if (newCourses.length > 0) {
            setCurrentCourses(prev => {
              const hasOnlyEmpties = prev.length === 0 || (prev.length === 1 && !prev[0].code && !prev[0].name && !prev[0].credits);
              if (hasOnlyEmpties) return newCourses;
              const existingCodes = new Set(prev.filter(c => c.code).map(c => c.code));
              const existingNames = new Set(prev.filter(c => c.name).map(c => c.name));
              const filteredNew = newCourses.filter((nc: any) => !existingCodes.has(nc.code) && !existingNames.has(nc.name));
              return [...prev, ...filteredNew];
            });
            setIsUploadingSchedule(false);
            fetch(`${API_BASE}/api/stats/gano-scenario`, { method: 'POST' }).catch(() => {});
            e.target.value = '';
            return; // Başarılı, backend'e gitmeye gerek yok!
          }
        }
      }

      // 2. Eğer metadata yoksa veya PDF/JPG ise Backend'e gönder (OCR veya PDF parse için)
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE}/api/parse-schedule-file`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Dosya okunamadı veya sunucu hatası.');
      }

      const data = await res.json();
      let newCourses = [];

      if (data.courses_summary && Array.isArray(data.courses_summary)) {
        newCourses = data.courses_summary.map((course: any, index: number) => ({
          id: Math.random().toString(36).substr(2, 9) + index,
          code: course.code || '',
          name: course.name || '',
          credits: course.credits || '',
          expectedGrade: ''
        }));
      } else if (data.schedule && typeof data.schedule === 'object') {
        const uniqueCoursesMap = new Map();
        Object.values(data.schedule).forEach((dayClasses: any) => {
           if (Array.isArray(dayClasses)) {
              dayClasses.forEach(c => {
                 const key = c.code || c.name;
                 if (key && !uniqueCoursesMap.has(key)) {
                    uniqueCoursesMap.set(key, {
                      id: Math.random().toString(36).substr(2, 9),
                      code: c.code || '',
                      name: c.name || '',
                      credits: c.credits || '',
                      expectedGrade: ''
                    });
                 }
              });
           }
        });
        newCourses = Array.from(uniqueCoursesMap.values());
      }

      newCourses = await resolveMissingCreditsForCourses(newCourses);

      if (newCourses.length > 0) {
        setCurrentCourses(prev => {
          const hasOnlyEmpties = prev.length === 0 || (prev.length === 1 && !prev[0].code && !prev[0].name && !prev[0].credits);
          if (hasOnlyEmpties) return newCourses;
          
          const existingCodes = new Set(prev.filter(c => c.code).map(c => c.code));
          const existingNames = new Set(prev.filter(c => c.name).map(c => c.name));
          
          const filteredNew = newCourses.filter((nc: any) => {
             const codeExists = nc.code && existingCodes.has(nc.code);
             const nameExists = nc.name && existingNames.has(nc.name);
             return !codeExists && !nameExists;
          });
          
          return [...prev, ...filteredNew];
        });
      } else {
        alert("Ders programından veri çekilemedi. Belgenin OBS programı veya sistemden üretilmiş geçerli bir PNG olduğundan emin olun.");
      }
    } catch (err: any) {
      console.error('Schedule File upload error:', err);
      alert('Ders programı yüklenirken bir hata oluştu: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
      setIsUploadingSchedule(false);
      e.target.value = '';
    }
  };

  // Calculate new AGNO
  const calculatedGpa = useMemo(() => {
    const cgpa = parseFloat(pastCgpa) || 0;
    const pastCredits = parseFloat(pastTotalCredits) || 0;

    let totalPoints = cgpa * pastCredits;
    let totalCredits = pastCredits;
    
    // Semester stats
    let termPoints = 0;
    let termCredits = 0;

    currentCourses.forEach(course => {
      const courseCredits = parseFloat(course.credits.toString()) || 0;
      
      if (course.expectedGrade && courseCredits > 0) {
        const weight = GRADE_WEIGHTS[course.expectedGrade];
        
        // Sadece katsayısı olan harf notları (null olmayanlar) AGNO'ya katılır
        if (weight !== undefined && weight !== null) {
          const points = weight * courseCredits;
          
          totalPoints += points;
          totalCredits += courseCredits;
          
          termPoints += points;
          termCredits += courseCredits;
        }
      }
    });

    const newCgpa = totalCredits > 0 ? (totalPoints / totalCredits) : 0;
    const termGpa = termCredits > 0 ? (termPoints / termCredits) : 0;

    return {
      newCgpa: newCgpa,
      termGpa: termGpa,
      termCredits,
      totalCredits
    };
  }, [pastCgpa, pastTotalCredits, currentCourses]);

  const targetStr = String(targetCgpa ?? '');
  const targetNum = parseFloat(targetStr.replace(',', '.'));
  const isTargetInvalid = targetStr.trim() !== '' && !isNaN(targetNum) && (targetNum < 0 || targetNum > 4.00);

  const targetCalculation = useMemo(() => {
    const cgpa = parseFloat(String(pastCgpa ?? '').replace(',', '.'));
    const pastCredits = parseFloat(String(pastTotalCredits ?? '').replace(',', '.'));
    const target = parseFloat(String(targetCgpa ?? '').replace(',', '.'));
    const nextCredits = parseFloat(String(nextSemesterCredits ?? '').replace(',', '.'));

    if (isTargetInvalid) {
      return { isInvalidRange: true, requiredYano: 0, target: 0, nextCredits: 0, isPossible: false, isAlreadyAchieved: false };
    }

    if (isNaN(cgpa) || isNaN(pastCredits) || isNaN(target) || isNaN(nextCredits) || pastCredits <= 0 || nextCredits <= 0) {
      return null;
    }

    const totalCreditsNext = pastCredits + nextCredits;
    const totalRequiredPoints = target * totalCreditsNext;
    const currentPoints = cgpa * pastCredits;
    const requiredPointsNext = totalRequiredPoints - currentPoints;
    const requiredYano = requiredPointsNext / nextCredits;

    return {
      isInvalidRange: false,
      requiredYano,
      target,
      nextCredits,
      isPossible: requiredYano <= 4.00 && requiredYano >= 0,
      isAlreadyAchieved: requiredYano < 0
    };
  }, [pastCgpa, pastTotalCredits, targetCgpa, nextSemesterCredits, isTargetInvalid]);

  const addManualCourse = () => {
    setCurrentCourses([
      ...currentCourses,
      {
        id: Math.random().toString(36).substr(2, 9),
        code: '', 
        name: '', 
        credits: '', 
        expectedGrade: ''
      }
    ]);
  };

  const removeCourse = (id: string) => {
    setCurrentCourses(currentCourses.filter(c => c.id !== id));
  };

  const lookupCourseData = async (codeStr?: string, nameStr?: string) => {
    const cleanCode = (codeStr || '').trim().replace(/\s+/g, '').toUpperCase();
    const cleanName = (nameStr || '').trim();
    if (!cleanCode && !cleanName) return null;

    if (cleanCode && cleanCode.length < 4 && !cleanName) return null;
    if (cleanName && cleanName.length < 3 && !cleanCode) return null;

    try {
      const params = new URLSearchParams();
      if (cleanCode) params.append('code', cleanCode);
      if (cleanName) params.append('name', cleanName);

      const res = await fetch(`${API_BASE}/api/course-lookup?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'success' && data.found && data.course) {
          return data.course;
        }
      }
    } catch (e) {
      console.error('Course lookup error:', e);
    }
    return null;
  };

  const resolveMissingCreditsForCourses = async (courses: ScenarioCourse[]): Promise<ScenarioCourse[]> => {
    return Promise.all(courses.map(async (c) => {
      const cr = parseFloat(c.credits?.toString() || '0');
      if (!cr || isNaN(cr) || cr <= 0) {
        const found = await lookupCourseData(c.code, c.name);
        if (found && found.credits) {
          return {
            ...c,
            code: c.code || found.code,
            name: c.name || found.name,
            credits: found.credits
          };
        }
      }
      return c;
    }));
  };

  useEffect(() => {
    try {
      const pendingStr = localStorage.getItem('ytu_pending_agno_courses');
      if (pendingStr) {
        const pendingCourses = JSON.parse(pendingStr);
        if (Array.isArray(pendingCourses) && pendingCourses.length > 0) {
          resolveMissingCreditsForCourses(pendingCourses).then((resolved) => {
            setCurrentCourses(resolved);
          });
        }
        localStorage.removeItem('ytu_pending_agno_courses');
      }
    } catch (e) {
      console.error('Error loading pending agno courses:', e);
    }
  }, []);

  const updateCourse = (id: string, field: ScenarioCourseField, value: string) => {
    setCurrentCourses((prev) => {
      if (id === FIRST_COURSE_DRAFT.id && prev.length === 0) {
        return [{ ...FIRST_COURSE_DRAFT, [field]: value }];
      }
      return prev.map((course) => course.id === id ? { ...course, [field]: value } : course);
    });

    if ((field === 'code' || field === 'name') && value && value.trim().length >= 3) {
      const currentItem = currentCourses.find(c => c.id === id);
      const codeVal = field === 'code' ? value : currentItem?.code;
      const nameVal = field === 'name' ? value : currentItem?.name;

      lookupCourseData(codeVal, nameVal).then(found => {
        if (found) {
          setCurrentCourses(prev => prev.map(c => {
            if (c.id !== id || c[field] !== value) return c;
            return {
              ...c,
              name: (field === 'code' && found.name) ? found.name : c.name,
              credits: found.credits || c.credits
            };
          }));
        }
      });
    }
  };

  const openGradeSimulator = (course: ScenarioCourse) => {
    try {
      localStorage.setItem('ytu_pending_harf_notu_course', JSON.stringify({
        code: course.code || '',
        name: course.name || '',
        credits: course.credits ?? '',
      }));
    } catch {}
    router.push('/harf-notu');
  };

  const addPastCourse = () => {
    setPastCourses([
      ...pastCourses,
      {
        id: Math.random().toString(36).substr(2, 9),
        code: '', 
        name: '', 
        credits: '', 
        expectedGrade: ''
      }
    ]);
  };

  const removePastCourse = (id: string) => {
    setPastCourses(pastCourses.filter(c => c.id !== id));
  };

  const updatePastCourse = (id: string, field: keyof ScenarioCourse, value: any) => {
    setPastCourses(prev => prev.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));

    if ((field === 'code' || field === 'name') && value && value.trim().length >= 3) {
      const currentItem = pastCourses.find(c => c.id === id);
      const codeVal = field === 'code' ? value : currentItem?.code;
      const nameVal = field === 'name' ? value : currentItem?.name;

      lookupCourseData(codeVal, nameVal).then(found => {
        if (found) {
          setPastCourses(prev => prev.map(c => {
            if (c.id !== id) return c;
            return {
              ...c,
              name: (field === 'code' && found.name) ? found.name : c.name,
              credits: found.credits || c.credits
            };
          }));
        }
      });
    }
  };

  const clearAllCourses = () => {
    if(window.confirm('Senaryo tablosundaki tüm dersleri temizlemek istediğinize emin misiniz?')) {
      setCurrentCourses([]);
    }
  };

  const clearPastCourses = () => {
    if(window.confirm('Geçmiş durumdaki tüm dersleri temizlemek istediğinize emin misiniz?')) {
      setPastCourses([]);
    }
  };

  const resetAll = () => {
    if(window.confirm('Tüm verileri (Geçmiş durum dahil) sıfırlamak istediğinize emin misiniz?')) {
      setCurrentCourses([]);
      setPastCourses([]);
      setPastCgpa('');
      setPastTotalCredits('');
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-0 md:p-0 font-sans">
      

      <div className="mx-auto max-w-4xl space-y-3 px-3 pt-3 pb-8 md:space-y-4 md:px-6 md:pt-0 md:pb-28">
        <input ref={transcriptInputRef} type="file" accept=".pdf" className="hidden" onChange={handleTranscriptUpload} />
        <input ref={scheduleInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={handleScheduleUpload} />
        
        {/* Header */}
        <div className="flex items-center justify-between gap-2 md:mb-5 md:gap-3">
          <div className="flex min-w-0 items-center gap-2 md:gap-3">
            <div className="mobile-grade-icon flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 md:size-11">
              <Calculator aria-hidden="true" size={20} />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 md:text-xl">AGNO Hesaplayıcı</h1>
              <p className="hidden text-sm text-slate-500 md:block">Mevcut notlarınızı girin ve dönem sonu senaryonuzu oluşturun. Transkript yükleyerek verdiğiniz dersleri, ortalamanızı ve bu dönem aldığınız dersleri içe aktarabilirsiniz.</p>
            </div>
          </div>
          
          <button
            type="button"
            onClick={() => transcriptInputRef.current?.click()}
            disabled={isUploadingTranscript}
            className="mobile-grade-secondary flex min-h-11 shrink-0 items-center gap-1.5 border px-2.5 text-xs font-semibold disabled:opacity-60 md:hidden"
          >
            {isUploadingTranscript ? <RefreshCw aria-hidden="true" size={16} className="animate-spin" /> : <Upload aria-hidden="true" size={16} />}
            {isUploadingTranscript ? 'Okunuyor…' : 'Transkript yükle'}
          </button>
          <button 
            onClick={resetAll}
            className="hidden shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 shadow-sm transition-colors hover:bg-slate-100 md:flex"
          >
            <RotateCcw size={16} />
            Sıfırla
          </button>
        </div>

        <AgnoMobileSemester
          courses={currentCourses}
          gradeWeights={GRADE_WEIGHTS}
          termGpa={calculatedGpa.termCredits > 0 ? calculatedGpa.termGpa : null}
          newCgpa={Number.isFinite(parseFloat(pastCgpa)) && parseFloat(pastTotalCredits) > 0 ? calculatedGpa.newCgpa : null}
          isUploadingSchedule={isUploadingSchedule}
          onAddCourse={addManualCourse}
          onImportSchedule={() => scheduleInputRef.current?.click()}
          onEditCourse={updateCourse}
          onRemoveCourse={removeCourse}
          onClearCourses={clearAllCourses}
          onOpenGradeSimulator={openGradeSimulator}
        />

        {/* Past GPA Card */}
        <button type="button" aria-controls="agno-past-courses" aria-expanded={mobilePastOpen} onClick={() => setMobilePastOpen(!mobilePastOpen)} className="mobile-grade-disclosure flex min-h-11 w-full items-center gap-2 border px-3 text-left text-sm font-semibold md:hidden">
          <GraduationCap aria-hidden="true" className="size-4" />
          Geçmiş notlar ve AGNO
          <ChevronDown aria-hidden="true" className={`ml-auto size-4 ${mobilePastOpen ? 'rotate-180' : ''}`} />
        </button>
        <div id="agno-past-courses" className={`${mobilePastOpen ? 'block' : 'hidden'} rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden md:block`}>
          <div className="p-3 border-b border-slate-100 bg-[#0c3f79]/5 flex flex-col md:flex-row md:justify-between md:items-center gap-3">
            <div>
              <div className="flex items-center gap-2 font-semibold text-slate-700">
                <GraduationCap size={16} className="text-slate-400" />
                Geçmiş Durum
              </div>
              <div className="text-[11px] text-slate-400 mt-1 md:ml-7">
                OBS'ten veya E-Devlet'ten aldığınız transkripti yükleyebilirsiniz
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => transcriptInputRef.current?.click()}
                disabled={isUploadingTranscript}
                className={`text-xs flex items-center gap-1.5 text-[#8a5611] bg-[#e7a240]/15 hover:bg-[#e7a240]/25 border border-[#e7a240]/30 px-2.5 py-1.5 rounded-lg transition-colors font-medium ${isUploadingTranscript ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isUploadingTranscript ? <RefreshCw size={16} className="animate-spin" /> : <Upload size={16} />}
                {isUploadingTranscript ? 'Okunuyor...' : 'Transkript Yükle'}
              </button>
              
              {pastCourses.length > 0 && (
                 <button 
                   onClick={clearPastCourses}
                   className="text-xs flex items-center gap-1.5 text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-colors font-medium"
                 >
                   <Trash2 size={16} />
                   Temizle
                 </button>
              )}
              
              <button 
                onClick={addPastCourse}
                className="text-xs flex items-center gap-1.5 text-white bg-[#0c3f79] hover:bg-[#00306a] px-2.5 py-1.5 rounded-lg transition-colors font-medium shadow-sm"
              >
                <Plus size={14} />
                Ders Ekle
              </button>
            </div>
          </div>
          
          <div className="p-4 md:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">Mevcut AGNO</label>
              <input 
                type="number" 
                step="0.01"
                min="0"
                max="4"
                placeholder="2.85"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-medium text-sm"
                value={pastCgpa}
                onChange={(e) => setPastCgpa(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">Tamamlanan Toplam Kredi</label>
              <input 
                type="number" 
                step="0.5"
                min="0"
                placeholder="90"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-medium text-sm"
                value={pastTotalCredits}
                onChange={(e) => setPastTotalCredits(e.target.value)}
              />
            </div>
          </div>
          
          {pastCourses.length > 0 && (
             <div className="px-5 pb-5 md:px-6 md:pb-6">
               <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                 Geçmiş Dönem Dersleri ({pastCourses.length})
               </div>
               <div className="max-h-64 overflow-y-auto overflow-x-auto border border-slate-200 rounded-xl bg-[#0c3f79]/[0.02]">
                  <table className="w-full text-left border-collapse min-w-[600px] text-sm">
                    <thead className="sticky top-0 bg-slate-100 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider z-10">
                      <tr>
                        <th className="px-5 py-3 font-medium w-32">Ders Kodu</th>
                        <th className="px-5 py-3 font-medium">Ders Adı</th>
                        <th className="px-5 py-3 font-medium w-24">Kredi</th>
                        <th className="px-5 py-3 font-medium w-32">Not</th>
                        <th className="px-5 py-3 font-medium w-16 text-center">Sil</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(() => {
                        let lastTerm = '';
                        return pastCourses.map(course => {
                          const termHeader = course.term && course.term !== lastTerm ? (
                            <tr key={`term-${course.term}`} className="bg-[#0c3f79]/5">
                              <td colSpan={5} className="px-5 py-2 text-xs font-bold text-[#0c3f79] uppercase tracking-wider border-y border-[#0c3f79]/10 shadow-[inset_0_1px_0_0_rgba(0,40,85,0.05)]">
                                {course.term}
                              </td>
                            </tr>
                          ) : null;
                          if (course.term) lastTerm = course.term;

                          return (
                            <React.Fragment key={course.id}>
                              {termHeader}
                              <tr className="hover:bg-[#0c3f79]/[0.04] transition-colors">
                          <td className="px-5 py-2">
                            <input 
                              type="text" 
                              value={course.code}
                              onChange={(e) => updatePastCourse(course.id, 'code', e.target.value)}
                              className="w-full bg-transparent border border-transparent hover:border-slate-200 focus:border-blue-500 focus:bg-white rounded-lg px-2 py-1 outline-none transition-all uppercase"
                              placeholder="MAT101"
                            />
                          </td>
                          <td className="px-5 py-2">
                            <input 
                              type="text" 
                              value={course.name}
                              onChange={(e) => updatePastCourse(course.id, 'name', e.target.value)}
                              className="w-full bg-transparent border border-transparent hover:border-slate-200 focus:border-blue-500 focus:bg-white rounded-lg px-2 py-1 outline-none transition-all"
                              placeholder="Matematik 1"
                            />
                          </td>
                          <td className="px-5 py-2">
                            <input 
                              type="number" 
                              step="0.5"
                              min="0"
                              value={course.credits}
                              onChange={(e) => updatePastCourse(course.id, 'credits', e.target.value)}
                              className="w-full bg-transparent border border-slate-200 focus:border-blue-500 focus:bg-white rounded-lg px-2 py-1 outline-none transition-all text-center"
                              placeholder="3.0"
                            />
                          </td>
                          <td className="px-5 py-2">
                            <select
                              value={course.expectedGrade}
                              onChange={(e) => updatePastCourse(course.id, 'expectedGrade', e.target.value)}
                              className={`w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg px-3 py-1.5 outline-none transition-all appearance-none cursor-pointer font-medium ${['FF', 'FD', 'DD', 'DC', 'F0'].includes(course.expectedGrade) ? 'text-red-500' : 'text-slate-800'}`}
                            >
                              <option value=""></option>
                              {Object.keys(GRADE_WEIGHTS).filter(g => !['G', 'K', 'İ'].includes(g) || g === course.expectedGrade).map(grade => (
                                <option key={grade} value={grade}>
                                  {grade} {GRADE_WEIGHTS[grade] === null && '(Katılmaz)'}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-2 text-center">
                            <button 
                              onClick={() => removePastCourse(course.id)}
                              className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                            </React.Fragment>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
               </div>
             </div>
          )}

          {(!pastCgpa || !pastTotalCredits) && pastCourses.length === 0 && (
             <div className="px-5 pb-5 md:px-6 md:pb-6">
               <div className="bg-[#e7a240]/[0.08] text-[#8a5611] p-2.5 rounded-lg flex gap-2 items-start text-sm border border-[#e7a240]/30">
                 <AlertCircle size={18} className="shrink-0 mt-0.5" />
                 <p>Sadece bu dönemin YANO'sunu hesaplamak istiyorsanız bu alanları boş bırakabilirsiniz.</p>
               </div>
             </div>
          )}
        </div>

        {/* Target GPA Goal Card */}
        <button type="button" aria-controls="agno-target-gpa" aria-expanded={mobileTargetOpen} onClick={() => setMobileTargetOpen(!mobileTargetOpen)} className="mobile-grade-disclosure flex min-h-11 w-full items-center gap-2 border px-3 text-left text-sm font-semibold md:hidden">
          <Trophy aria-hidden="true" className="size-4" />
          Hedef AGNO
          <ChevronDown aria-hidden="true" className={`ml-auto size-4 ${mobileTargetOpen ? 'rotate-180' : ''}`} />
        </button>
        <div id="agno-target-gpa" className={`${mobileTargetOpen ? 'block' : 'hidden'} rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden md:block`}>
          <div className="p-3 border-b border-slate-100 bg-[#0c3f79]/5 flex flex-col md:flex-row md:justify-between md:items-center gap-3">
            <div>
              <div className="flex items-center gap-2 font-semibold text-slate-700">
                <Trophy size={16} className="text-slate-400" />
                Hedefine Ulaşmak İçin Ne Gerekiyor?
              </div>
              <div className="text-[11px] text-slate-400 mt-1 md:ml-6">
                Hedeflediğiniz AGNO için gelecek dönem almanız gereken ortalamayı hesaplayın
              </div>
            </div>
          </div>

          <div className="p-4 md:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Hedef AGNO</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  placeholder="3.20"
                  className={`w-full bg-slate-50 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:border-transparent transition-all font-medium text-sm ${
                    isTargetInvalid
                      ? 'border-red-400 focus:ring-red-500 bg-red-50/40 text-red-700 font-semibold'
                      : 'border-slate-200 focus:ring-purple-500'
                  }`}
                  value={targetCgpa}
                  onChange={(e) => setTargetCgpa(e.target.value)}
                />
                {isTargetInvalid && (
                  <p className="text-[11px] text-red-500 font-medium flex items-center gap-1 pt-0.5">
                    <AlertCircle size={12} className="shrink-0" />
                    <span>Hedef AGNO 0.00 ile 4.00 arasında olmalıdır.</span>
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 flex items-center justify-between">
                  <span>Gelecek Dönem Kredi</span>
                  {currentSemesterTotalCredits > 0 && (
                    <span className="text-[10px] text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded font-normal border border-purple-200">Derslerden senkronize</span>
                  )}
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  placeholder="16"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-medium text-sm"
                  value={nextSemesterCredits}
                  onChange={(e) => setNextSemesterCredits(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => setTargetCgpa('3.00')}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium cursor-pointer ${targetCgpa === '3.00' ? 'bg-purple-100 text-purple-700 border-purple-300 font-semibold' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
              >
                Onur Öğrencisi 3,00
              </button>
              <button
                onClick={() => setTargetCgpa('2.72')}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium cursor-pointer ${targetCgpa === '2.72' ? 'bg-purple-100 text-purple-700 border-purple-300 font-semibold' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
              >
                Çift anadal 2,72
              </button>
              <button
                onClick={() => setTargetCgpa('2.50')}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium cursor-pointer ${targetCgpa === '2.50' ? 'bg-purple-100 text-purple-700 border-purple-300 font-semibold' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
              >
                Yandal 2,50
              </button>
              <button
                onClick={() => setTargetCgpa('2.40')}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium cursor-pointer ${targetCgpa === '2.40' ? 'bg-purple-100 text-purple-700 border-purple-300 font-semibold' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
              >
                Erasmus 2,40
              </button>
            </div>

            {targetCalculation ? (
              targetCalculation.isInvalidRange ? (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0 text-red-500" />
                  <span>Hedef AGNO <strong>0.00 ile 4.00 arasında</strong> bir değer olmalıdır.</span>
                </div>
              ) : targetCalculation.isAlreadyAchieved ? (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm font-medium">
                  🎉 Mevcut AGNO&apos;n zaten bu hedefin üzerinde! Gelecek dönem ortalaman 0.00 gelse dahi AGNO&apos;n <strong>{targetCalculation.target.toFixed(2)}</strong> altına düşmez.
                </div>
              ) : targetCalculation.isPossible ? (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm font-medium">
                  Gelecek dönem <strong>{targetCalculation.nextCredits}</strong> kredide ortalama <strong>{targetCalculation.requiredYano.toFixed(2)}</strong> yaparsan AGNO&apos;n <strong>{targetCalculation.target.toFixed(2)}</strong> olur.
                </div>
              ) : (
                <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs sm:text-sm font-medium">
                  ⚠️ Bu hedefe <strong>{targetCalculation.nextCredits}</strong> kredide ulaşmak için ortalamanın <strong>{targetCalculation.requiredYano.toFixed(2)}</strong> olması gerekir (4.00 üstü). Tek dönemde ulaşmak mümkün değil.
                </div>
              )
            ) : (
              <div className="p-3 bg-slate-50 border border-slate-200 text-slate-500 rounded-xl text-xs">
                💡 Hesaplamayı görmek için yukarıdaki &quot;Geçmiş Durum&quot; kartından mevcut AGNO ve tamamlanan kredinizi girin.
              </div>
            )}
          </div>
        </div>

        {/* Current Semester Card */}
        <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
          <div className="p-3 border-b border-slate-100 bg-[#0c3f79]/5 flex flex-col md:flex-row md:justify-between md:items-center gap-3">
            <div>
              <div className="flex items-center gap-2 font-semibold text-slate-700">
                <BookOpen size={20} className="text-slate-400" />
                Senaryo Dönemi (Alınan Dersler)
              </div>
              <div className="text-[11px] text-slate-400 mt-1 md:ml-7">
                Otomatik doldurmak için OBS PDF'i veya sitemizin ürettiği PNG'yi yükleyebilirsiniz
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => scheduleInputRef.current?.click()}
                disabled={isUploadingSchedule}
                className={`text-xs flex items-center gap-1.5 text-[#8a5611] bg-[#e7a240]/15 hover:bg-[#e7a240]/25 border border-[#e7a240]/30 px-2.5 py-1.5 rounded-lg transition-colors font-medium ${isUploadingSchedule ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isUploadingSchedule ? <RefreshCw size={16} className="animate-spin" /> : <Upload size={16} />}
                {isUploadingSchedule ? 'Okunuyor...' : 'Programdan Çek'}
              </button>
              
              {currentCourses.length > 0 && (
                 <button 
                   onClick={clearAllCourses}
                   className="text-xs flex items-center gap-1.5 text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-colors font-medium"
                 >
                   <Trash2 size={16} />
                   Temizle
                 </button>
              )}
              
              <button 
                onClick={addManualCourse}
                className="text-xs flex items-center gap-1.5 text-white bg-[#0c3f79] hover:bg-[#00306a] px-2.5 py-1.5 rounded-lg transition-colors font-medium shadow-sm"
              >
                <Plus size={14} />
                Ders Ekle
              </button>
            </div>
          </div>

          <div className="p-0 overflow-x-auto">
            {currentCourses.length === 0 ? (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <BookOpen size={24} className="text-slate-400" />
                </div>
                <p className="font-medium">Henüz hiç ders eklemediniz.</p>
                <p className="text-sm mt-1">Hesaplama yapmak için ders ekleyin.</p>
                <button 
                  onClick={addManualCourse}
                  className="mt-6 text-sm flex items-center gap-2 text-slate-700 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-colors font-medium"
                >
                  <Plus size={14} />
                  İlk Dersi Ekle
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[#0c3f79]/5 text-slate-600 text-xs uppercase tracking-wider">
                    <th className="px-5 py-3 font-medium w-32">Ders Kodu</th>
                    <th className="px-5 py-3 font-medium">Ders Adı</th>
                    <th className="px-5 py-3 font-medium w-24">Kredi</th>
                    <th className="px-5 py-3 font-medium w-40">Beklenen Not</th>
                    <th className="px-5 py-3 font-medium w-16 text-center">Sil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {currentCourses.map(course => (
                    <tr key={course.id} className="hover:bg-[#0c3f79]/[0.04] transition-colors">
                      <td className="px-5 py-3">
                        <input 
                          type="text" 
                          value={course.code}
                          onChange={(e) => updateCourse(course.id, 'code', e.target.value)}
                          className="w-full bg-transparent border border-transparent hover:border-slate-200 focus:border-blue-500 focus:bg-white rounded-lg px-2 py-2 outline-none transition-all uppercase"
                          placeholder="MAT101"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input 
                          type="text" 
                          value={course.name}
                          onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                          className="w-full bg-transparent border border-transparent hover:border-slate-200 focus:border-blue-500 focus:bg-white rounded-lg px-2 py-2 outline-none transition-all"
                          placeholder="Matematik 1"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input 
                          type="number" 
                          step="0.5"
                          min="0"
                          value={course.credits}
                          onChange={(e) => updateCourse(course.id, 'credits', e.target.value)}
                          className="w-full bg-transparent border border-slate-200 focus:border-blue-500 focus:bg-white rounded-lg px-2 py-2 outline-none transition-all text-center"
                          placeholder="3.0"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={course.expectedGrade}
                            onChange={(e) => updateCourse(course.id, 'expectedGrade', e.target.value)}
                            className={`w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg px-3 py-2 outline-none transition-all appearance-none cursor-pointer font-medium ${['FF', 'FD', 'DD', 'DC', 'F0'].includes(course.expectedGrade) ? 'text-red-500' : 'text-slate-800'}`}
                          >
                            <option value=""></option>
                            {Object.keys(GRADE_WEIGHTS).filter(g => !['G', 'K', 'İ'].includes(g) || g === course.expectedGrade).map(grade => (
                              <option key={grade} value={grade}>
                                {grade} {GRADE_WEIGHTS[grade] === null && '(Katılmaz)'}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => openGradeSimulator(course)}
                            title="Bu dersin vize/final notlarına göre harf notunu hesapla"
                            aria-label={`${course.code || course.name || 'Ders'} için harf notu hesapla`}
                            className="p-2 rounded-lg bg-sky-50 hover:bg-[#0c3f79] text-[#0c3f79] hover:text-white border border-sky-200 transition-colors cursor-pointer shrink-0"
                          >
                            <Award size={15} />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <button 
                          onClick={() => removeCourse(course.id)}
                          className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Cross-Promotion: Akademik Planlama */}
        {pastCourses.length > 0 && (
          <div className="bg-gradient-to-r from-emerald-50 via-white to-teal-50 border border-emerald-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Target size={18} />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900">
                  Transkriptini zaten yükledin! Akademik Planlama ile mezuniyet sürecini simüle et
                </p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Verdiğin dersler otomatik algılanır, kalan müfredatını dönemlere yay, erken mezuniyet senaryosu oluştur ve PDF olarak indir.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                try {
                  let payload = null;
                  const cached = localStorage.getItem('ytu_parsed_transcript_cache');
                  if (cached) {
                    payload = JSON.parse(cached);
                  } else {
                    payload = {
                      status: 'success',
                      cgpa: parseFloat(pastCgpa) || 0,
                      courses: pastCourses.map(c => ({
                        code: c.code,
                        name: c.name,
                        expectedGrade: c.expectedGrade,
                        credits: c.credits,
                        term: c.term
                      }))
                    };
                  }
                  localStorage.setItem('ytu_pending_planlama_transcript', JSON.stringify(payload));
                } catch {}
                window.location.href = '/planlama';
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-2xs transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
            >
              <span>Planlamaya Aktar</span>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </button>
          </div>
        )}

        {/* Footer info */}
        <button type="button" onClick={resetAll} className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 md:hidden">
          <RotateCcw aria-hidden="true" className="size-4" />
          Tümünü sıfırla
        </button>
        <div className="text-center text-xs text-slate-400 pt-6 pb-4">
          <p className="font-medium">YTÜ Dostun — AGNO &amp; YANO Hesaplayıcı</p>
          <p className="text-[11px] mt-1 flex items-center justify-center gap-2">
            <a
              href="https://github.com/atillacirak"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-600 hover:underline transition-colors"
            >
              github.com/atillacirak
            </a>
            <span>·</span>
            <button
              onClick={() => setShowPrivacyModal(true)}
              className="hover:text-emerald-700 text-slate-500 font-medium transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <ShieldCheck size={13} className="text-emerald-500" />
              <span>Gizlilik &amp; Veri Güvenliği</span>
            </button>
          </p>
        </div>
      </div>

      <PrivacyModal isOpen={showPrivacyModal} onClose={() => setShowPrivacyModal(false)} />

      {/* Sticky Bottom Bar for Results */}
      <div className="fixed bottom-0 left-0 right-0 z-50 hidden border-t border-slate-200 bg-white p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] md:block">
        <div className="max-w-4xl mx-auto flex flex-row items-center justify-between gap-2 sm:gap-4">

          <div className="flex items-center gap-3 sm:gap-6">
            <div className="text-center sm:text-left">
              <div className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Dönem Ort.</div>
              <div className="text-base sm:text-2xl font-bold text-slate-800 flex items-center justify-center sm:justify-start gap-1">
                <AnimatedCounter value={calculatedGpa.termGpa} decimals={2} />
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="text-center sm:text-left">
              <div className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Dönem Krd.</div>
              <div className="text-base sm:text-xl font-bold text-slate-700">
                {calculatedGpa.termCredits}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="text-white px-3 py-1.5 sm:px-6 sm:py-3 rounded-xl sm:rounded-2xl shadow-sm flex items-center gap-3 sm:gap-5" style={{ background: 'linear-gradient(135deg, #e7a240 0%, #d38e2c 100%)' }}>
              <div className="text-right border-r border-white/20 pr-3 sm:pr-5">
                <div className="text-white/80 text-[10px] sm:text-xs font-medium uppercase tracking-wider mb-0.5">Toplam Krd.</div>
                <div className="text-base sm:text-xl font-bold flex items-center justify-end gap-1">
                  {calculatedGpa.totalCredits}
                </div>
              </div>
              <div>
                <div className="text-white/90 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider mb-0">Yeni AGNO</div>
                <div className="text-lg sm:text-2xl font-bold flex items-center gap-1">
                  <AnimatedCounter value={calculatedGpa.newCgpa} decimals={2} />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
