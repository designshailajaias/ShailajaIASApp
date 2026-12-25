'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import UniformIcon from '@/components/icons/UniformIcon';
import { useStudentAuth } from '@/contexts/StudentAuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type ExperienceLevel = 'beginner' | 'intermediate' | 'veteran';
type StudyBandwidth = 'part_time' | 'balanced' | 'intensive';
type PurchaseKind = 'none' | 'courses' | 'pts' | 'mts' | 'mentorship';
type NeedKind = 'free_daily' | 'video_courses' | 'test_series' | 'mentorship';

interface StudyBookItem {
    bookId: string;
    moduleType: string;
    bookType: string;
    title: string;
    subtitle?: string;
    gsPaper?: string;
    iconKey?: string;
    chapterCount?: number;
}

interface CourseItem {
    _id: string;
    title: string;
    description?: string;
    price?: number;
    courseGroupId?: string;
    isLocked?: boolean;
}

interface CourseGroupItem {
    _id: string;
    title: string;
    description?: string;
    price?: number;
    track?: string;
}

interface TestSeriesItem {
    _id: string;
    title: string;
    description?: string;
    price?: number;
    tests?: unknown[];
}

interface MentorshipCourseItem {
    _id: string;
    title: string;
    tagline?: string;
    price: string;
    audience?: 'Beginner' | 'Veteran' | 'Both';
    stages?: string[];
    levels?: string[];
    coverage?: string;
    deliverables?: string[];
}

const EXPERIENCE_OPTIONS: { id: ExperienceLevel; label: string; desc: string }[] = [
    {
        id: 'beginner',
        label: 'Fresh Starter (0 Attempts)',
        desc: 'Building NCERT + core GS foundation and learning how UPSC tests concepts.',
    },
    {
        id: 'intermediate',
        label: '1–2 Attempts / Prelims Stage',
        desc: 'Done with first reading; need sharper revision, PYQ mastery & MCQ accuracy.',
    },
    {
        id: 'veteran',
        label: 'Mains / Interview Veteran',
        desc: 'Focused on high-scoring answer structure, evaluation, and current value-additions.',
    },
];

const BANDWIDTH_OPTIONS: { id: StudyBandwidth; label: string; desc: string }[] = [
    {
        id: 'part_time',
        label: '2–4 hrs / day',
        desc: 'Working professional or college student needing crisp daily capsules.',
    },
    {
        id: 'balanced',
        label: '4–7 hrs / day',
        desc: 'Steady full prep combining static study notes, CA & timed practice.',
    },
    {
        id: 'intensive',
        label: '8+ hrs / day',
        desc: 'Full-time dedicated preparation with daily answer writing & mock cycles.',
    },
];

const EXISTING_PURCHASE_OPTIONS: { id: PurchaseKind; label: string }[] = [
    { id: 'none', label: 'None yet (Starting fresh)' },
    { id: 'courses', label: 'Video Courses' },
    { id: 'pts', label: 'Prelims Test Series' },
    { id: 'mts', label: 'Mains Test Series' },
    { id: 'mentorship', label: '1-on-1 Mentorship' },
];

const NEED_OPTIONS: { id: NeedKind; label: string; desc: string; iconKey: string }[] = [
    {
        id: 'free_daily',
        label: 'Free Daily CA, Quiz & Standard Books',
        desc: 'Interactive Study-Mode notes, daily Prelims/Mains briefs & free PYQ banks.',
        iconKey: 'ca-daily-prelims',
    },
    {
        id: 'video_courses',
        label: 'Structured Video Courses & Foundation',
        desc: 'Full GS subject lectures, marathons & concept clarity playlists.',
        iconKey: 'vc-foundation',
    },
    {
        id: 'test_series',
        label: 'Prelims MCQs & Mains Answer Evaluation',
        desc: 'Timed test series, performance scorecards & evaluated copies.',
        iconKey: 'tests-prelims',
    },
    {
        id: 'mentorship',
        label: 'Personal Mentorship & Daily Schedule',
        desc: 'Weekly mentor check-ins, doubt clearing & custom subject pacing.',
        iconKey: 'mentorship',
    },
];

export default function StartFreePage() {
    const { isLoggedIn, user } = useStudentAuth();

    const [step, setStep] = useState<1 | 2 | 3 | 4 | 'results'>(1);
    const [experience, setExperience] = useState<ExperienceLevel>('beginner');
    const [bandwidth, setBandwidth] = useState<StudyBandwidth>('balanced');
    const [existingPurchases, setExistingPurchases] = useState<PurchaseKind[]>(['none']);
    const [needs, setNeeds] = useState<NeedKind[]>(['free_daily', 'video_courses']);

    const [loadingCatalog, setLoadingCatalog] = useState(false);
    const [catalogLoaded, setCatalogLoaded] = useState(false);
    const [studyResources, setStudyResources] = useState<StudyBookItem[]>([]);
    const [studyMagazines, setStudyMagazines] = useState<StudyBookItem[]>([]);
    const [courseGroups, setCourseGroups] = useState<CourseGroupItem[]>([]);
    const [rootCourses, setRootCourses] = useState<CourseItem[]>([]);
    const [ptsSeries, setPtsSeries] = useState<TestSeriesItem[]>([]);
    const [mtsSeries, setMtsSeries] = useState<TestSeriesItem[]>([]);
    const [mentorshipPlans, setMentorshipPlans] = useState<MentorshipCourseItem[]>([]);

    // Pre-fill existing purchases when logged in
    useEffect(() => {
        if (!isLoggedIn || !user) return;
        const detected: PurchaseKind[] = [];
        if ((user.purchasedCourses?.length || 0) > 0 || (user.purchasedCourseGroups?.length || 0) > 0) {
            detected.push('courses');
        }
        if ((user.purchasedPtsGroups?.length || 0) > 0) detected.push('pts');
        if ((user.purchasedMtsGroups?.length || 0) > 0) detected.push('mts');
        if (user.isMentorshipStudent || (user.purchasedMentorTags?.length || 0) > 0) {
            detected.push('mentorship');
        }
        if (detected.length > 0) {
            setExistingPurchases(detected);
        }
    }, [isLoggedIn, user]);

    useEffect(() => {
        if (step !== 'results' || catalogLoaded) return;
        let cancelled = false;
        setLoadingCatalog(true);

        Promise.all([
            fetch(`${API_URL}/api/study-books?moduleType=resource`).then((r) => r.json()).catch(() => ({})),
            fetch(`${API_URL}/api/study-books?moduleType=ca_magazine`).then((r) => r.json()).catch(() => ({})),
            fetch(`${API_URL}/api/course-groups`).then((r) => r.json()).catch(() => ({})),
            fetch(`${API_URL}/api/courses`).then((r) => r.json()).catch(() => ({})),
            fetch(`${API_URL}/api/tests/series`).then((r) => r.json()).catch(() => ({})),
            fetch(`${API_URL}/api/mts/series`).then((r) => r.json()).catch(() => ({})),
            fetch(`${API_URL}/api/mentorship-courses`).then((r) => r.json()).catch(() => ({})),
        ])
            .then(([resBooks, magBooks, cgRes, cRes, ptsRes, mtsRes, msRes]) => {
                if (cancelled) return;
                if (resBooks?.success && Array.isArray(resBooks.data)) setStudyResources(resBooks.data);
                if (magBooks?.success && Array.isArray(magBooks.data)) setStudyMagazines(magBooks.data);
                if (cgRes?.success && Array.isArray(cgRes.data)) setCourseGroups(cgRes.data);
                if (cRes?.success && Array.isArray(cRes.data)) setRootCourses(cRes.data);
                if (ptsRes?.success && Array.isArray(ptsRes.data)) setPtsSeries(ptsRes.data);
                if (mtsRes?.success && Array.isArray(mtsRes.data)) setMtsSeries(mtsRes.data);
                if (msRes?.success && Array.isArray(msRes.data)) setMentorshipPlans(msRes.data);
                setCatalogLoaded(true);
            })
            .finally(() => {
                if (!cancelled) setLoadingCatalog(false);
            });

        return () => {
            cancelled = true;
        };
    }, [step, catalogLoaded]);

    const togglePurchase = (id: PurchaseKind) => {
        if (id === 'none') {
            setExistingPurchases(['none']);
            return;
        }
        setExistingPurchases((prev) => {
            const withoutNone = prev.filter((p) => p !== 'none');
            const next = withoutNone.includes(id)
                ? withoutNone.filter((p) => p !== id)
                : [...withoutNone, id];
            return next.length > 0 ? next : ['none'];
        });
    };

    const toggleNeed = (id: NeedKind) => {
        setNeeds((prev) => {
            if (prev.includes(id)) {
                return prev.length > 1 ? prev.filter((n) => n !== id) : prev;
            }
            return [...prev, id];
        });
    };

    const recommendations = useMemo(() => {
        const hasCourses = existingPurchases.includes('courses');
        const hasPts = existingPurchases.includes('pts');
        const hasMts = existingPurchases.includes('mts');
        const hasMentorship = existingPurchases.includes('mentorship');

        // 1. Free Study-Mode recommendations (always relevant, prioritize by experience)
        const freeBooks = [...studyResources, ...studyMagazines].slice(0, 4);

        // 2. Paid Video Courses (if needed & not already owned)
        const recCourseGroups =
            !hasCourses && (needs.includes('video_courses') || experience === 'beginner')
                ? [...courseGroups].sort((a, b) => {
                      const aText = `${a.title} ${a.track || ''}`.toLowerCase();
                      const bText = `${b.title} ${b.track || ''}`.toLowerCase();
                      const targetWord = experience === 'beginner' ? 'foundation' : 'revision';
                      return Number(bText.includes(targetWord)) - Number(aText.includes(targetWord));
                  }).slice(0, 3)
                : [];

        const recCourses =
            recCourseGroups.length === 0 && !hasCourses && needs.includes('video_courses')
                ? rootCourses.slice(0, 3)
                : [];

        // 3. Test Series (PTS & MTS)
        const wantsTests = needs.includes('test_series') || experience !== 'beginner';
        const recPts = wantsTests && !hasPts ? ptsSeries.slice(0, 2) : [];
        const recMts = wantsTests && !hasMts && (experience === 'veteran' || needs.includes('test_series')) ? mtsSeries.slice(0, 2) : [];

        // 4. Mentorship Plans
        const targetLevel = experience === 'beginner' ? 'Beginner' : 'Veteran';
        const recMentorship =
            !hasMentorship && (needs.includes('mentorship') || bandwidth !== 'part_time')
                ? [...mentorshipPlans]
                      .sort((a, b) => {
                          const aMatch = a.levels?.includes(targetLevel) || a.audience === targetLevel || a.audience === 'Both';
                          const bMatch = b.levels?.includes(targetLevel) || b.audience === targetLevel || b.audience === 'Both';
                          return Number(bMatch) - Number(aMatch);
                      })
                      .slice(0, 3)
                : [];

        return {
            freeBooks,
            recCourseGroups,
            recCourses,
            recPts,
            recMts,
            recMentorship,
            hasCourses,
            hasPts,
            hasMts,
            hasMentorship,
        };
    }, [
        studyResources,
        studyMagazines,
        courseGroups,
        rootCourses,
        ptsSeries,
        mtsSeries,
        mentorshipPlans,
        existingPurchases,
        needs,
        experience,
        bandwidth,
    ]);

    const progressPct = step === 'results' ? 100 : (step / 4) * 100;

    return (
        <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1E3A5F]">
            {/* Top Navy Hero */}
            <section className="bg-[#1E3A5F] text-white">
                <div className="max-w-[960px] mx-auto px-4 md:px-6 py-8 md:py-10 flex flex-col gap-2">
                    <Link
                        href="/"
                        className="self-start text-[13px] font-medium text-[#CBD5E1] hover:text-white no-underline inline-flex items-center gap-1"
                    >
                        ← Back to Home
                    </Link>
                    <span className="self-start inline-flex items-center gap-1.5 bg-[#E9C46A]/15 border border-[#E9C46A]/40 text-[#E9C46A] text-[12px] font-bold uppercase tracking-wider px-3 py-1 rounded-full mt-1">
                        Personalized UPSC Study Finder
                    </span>
                    <h1 className="m-0 font-serif text-[28px] md:text-[38px] leading-tight font-bold">
                        {step === 'results' ? 'Your Recommended Study & Purchase Plan' : 'Build Your UPSC Preparation Plan'}
                    </h1>
                    <p className="m-0 text-[14.5px] md:text-[16px] text-[#CBD5E1] max-w-[640px]">
                        Answer 4 quick questions about your stage, daily hours, and what you already own — get free Study-Mode starting points and tailored course or mentorship recommendations.
                    </p>
                </div>
            </section>

            <main className="max-w-[960px] w-full mx-auto px-4 md:px-6 py-7 pb-16 flex-1">
                {step !== 'results' ? (
                    <div className="bg-white border border-[#E5E7EB] rounded-2xl shadow-sm p-5 md:p-8 flex flex-col gap-6">
                        {/* Progress bar */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-[13px] font-semibold text-[#64748B]">
                                <span>Question {step} of 4</span>
                                <span>{Math.round(progressPct)}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                                <div
                                    className="h-full bg-[#D97706] transition-all duration-300"
                                    style={{ width: `${progressPct}%` }}
                                />
                            </div>
                        </div>

                        {/* Step 1: Experience */}
                        {step === 1 && (
                            <div className="space-y-4">
                                <div>
                                    <h2 className="m-0 font-serif text-[22px] font-bold text-[#1E3A5F]">
                                        1. What is your UPSC preparation experience?
                                    </h2>
                                    <p className="m-0 mt-1 text-[14px] text-[#64748B]">
                                        Helps match Beginner foundation vs. Veteran answer-writing tracks.
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 gap-3">
                                    {EXPERIENCE_OPTIONS.map((opt) => {
                                        const selected = experience === opt.id;
                                        return (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setExperience(opt.id)}
                                                className={`p-4 md:p-5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                                                    selected
                                                        ? 'border-[#1E3A5F] bg-[#F8FAFC] ring-2 ring-[#1E3A5F]/15'
                                                        : 'border-[#E5E7EB] bg-white hover:border-[#94A3B8]'
                                                }`}
                                            >
                                                <span
                                                    className={`mt-0.5 w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                                                        selected ? 'border-[#1E3A5F] bg-[#1E3A5F]' : 'border-[#CBD5E1]'
                                                    }`}
                                                >
                                                    {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                                                </span>
                                                <span>
                                                    <span className="block text-[15.5px] font-bold text-[#1E3A5F]">{opt.label}</span>
                                                    <span className="block text-[13.5px] text-[#64748B] mt-0.5">{opt.desc}</span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Step 2: Time available */}
                        {step === 2 && (
                            <div className="space-y-4">
                                <div>
                                    <h2 className="m-0 font-serif text-[22px] font-bold text-[#1E3A5F]">
                                        2. How much time can you give to study daily?
                                    </h2>
                                    <p className="m-0 mt-1 text-[14px] text-[#64748B]">
                                        Calibrates daily targets and test cadence so your plan stays realistic.
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {BANDWIDTH_OPTIONS.map((opt) => {
                                        const selected = bandwidth === opt.id;
                                        return (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setBandwidth(opt.id)}
                                                className={`p-4 md:p-5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                                                    selected
                                                        ? 'border-[#D97706] bg-[#FFFBF0] ring-2 ring-[#D97706]/20'
                                                        : 'border-[#E5E7EB] bg-white hover:border-[#94A3B8]'
                                                }`}
                                            >
                                                <span className="text-[16px] font-bold text-[#1E3A5F]">{opt.label}</span>
                                                <span className="text-[13px] text-[#64748B] leading-snug">{opt.desc}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Step 3: Existing purchases */}
                        {step === 3 && (
                            <div className="space-y-4">
                                <div>
                                    <h2 className="m-0 font-serif text-[22px] font-bold text-[#1E3A5F]">
                                        3. What have you already purchased?
                                    </h2>
                                    <p className="m-0 mt-1 text-[14px] text-[#64748B]">
                                        Select all that apply so we avoid recommending what you already own.
                                        {isLoggedIn && ' (Auto-synced from your signed-in account where available.)'}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2.5">
                                    {EXISTING_PURCHASE_OPTIONS.map((opt) => {
                                        const on = existingPurchases.includes(opt.id);
                                        return (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => togglePurchase(opt.id)}
                                                aria-pressed={on}
                                                className={`px-4 py-3 rounded-xl border text-[14px] font-semibold cursor-pointer transition-all ${
                                                    on
                                                        ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                                                        : 'border-[#E5E7EB] bg-white text-[#1E3A5F] hover:border-[#94A3B8]'
                                                }`}
                                            >
                                                {on ? '✓ ' : ''}
                                                {opt.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Step 4: What you need */}
                        {step === 4 && (
                            <div className="space-y-4">
                                <div>
                                    <h2 className="m-0 font-serif text-[22px] font-bold text-[#1E3A5F]">
                                        4. What do you need most right now?
                                    </h2>
                                    <p className="m-0 mt-1 text-[14px] text-[#64748B]">
                                        Pick one or more priorities for your tailored recommendation cards.
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {NEED_OPTIONS.map((opt) => {
                                        const on = needs.includes(opt.id);
                                        return (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => toggleNeed(opt.id)}
                                                aria-pressed={on}
                                                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                                                    on
                                                        ? 'border-[#D97706] bg-[#FFFBF0] ring-2 ring-[#D97706]/20'
                                                        : 'border-[#E5E7EB] bg-white hover:border-[#94A3B8]'
                                                }`}
                                            >
                                                <UniformIcon iconKey={opt.iconKey} size={38} />
                                                <span className="flex-1 min-w-0">
                                                    <span className="block text-[15px] font-bold text-[#1E3A5F]">
                                                        {on ? '✓ ' : ''}
                                                        {opt.label}
                                                    </span>
                                                    <span className="block text-[13px] text-[#64748B] mt-0.5 leading-snug">
                                                        {opt.desc}
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Wizard Footer Controls */}
                        <div className="flex items-center justify-between pt-4 border-t border-[#F1F5F9]">
                            <button
                                type="button"
                                onClick={() => setStep((s) => (typeof s === 'number' && s > 1 ? ((s - 1) as 1 | 2 | 3) : 1))}
                                disabled={step === 1}
                                className="h-11 px-5 rounded-xl border border-[#E5E7EB] bg-white text-[14px] font-semibold text-[#1E3A5F] disabled:opacity-40 cursor-pointer"
                            >
                                ← Previous
                            </button>

                            {step < 4 ? (
                                <button
                                    type="button"
                                    onClick={() => setStep((s) => (typeof s === 'number' ? ((s + 1) as 2 | 3 | 4) : 4))}
                                    className="h-11 px-6 rounded-xl bg-[#1E3A5F] hover:bg-[#163C68] text-white text-[14px] font-semibold cursor-pointer"
                                >
                                    Next →
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setStep('results')}
                                    className="h-11 px-6 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-[14px] font-bold cursor-pointer"
                                >
                                    See My Recommendations →
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Profile Summary Bar */}
                        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 md:p-5 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2 text-[13px]">
                                <span className="px-3 py-1 rounded-full bg-[#F1F5F9] font-semibold text-[#1E3A5F]">
                                    {EXPERIENCE_OPTIONS.find((o) => o.id === experience)?.label}
                                </span>
                                <span className="px-3 py-1 rounded-full bg-[#FFFBF0] border border-[#F1E2BE] font-semibold text-[#92400E]">
                                    {BANDWIDTH_OPTIONS.find((o) => o.id === bandwidth)?.label}
                                </span>
                                {existingPurchases.filter((p) => p !== 'none').length > 0 && (
                                    <span className="px-3 py-1 rounded-full bg-[#D1FAE5] font-semibold text-[#0F766E]">
                                        Owned filters active
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="h-9 px-4 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FAFAF8] text-[13px] font-semibold text-[#1E3A5F] cursor-pointer"
                            >
                                Edit Answers
                            </button>
                        </div>

                        {loadingCatalog ? (
                            <div className="py-14 flex flex-col items-center justify-center gap-3">
                                <div className="w-8 h-8 rounded-full border-2 border-[#1E3A5F] border-t-transparent animate-spin" />
                                <p className="text-[14px] text-[#64748B]">Matching live courses, books &amp; mentorship plans...</p>
                            </div>
                        ) : (
                            <>
                                {/* 1. Start Free Immediately */}
                                <section className="space-y-3">
                                    <div>
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                                            Step 1 · Rs 0 Access
                                        </span>
                                        <h2 className="m-0 font-serif text-[22px] font-bold text-[#1E3A5F]">
                                            Start Free Today
                                        </h2>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                                        <Link
                                            href="/daily-prelims"
                                            className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-4 flex items-start gap-3 no-underline"
                                        >
                                            <UniformIcon iconKey="ca-daily-prelims" size={38} />
                                            <div className="flex-1 min-w-0">
                                                <span className="text-[11px] font-bold text-[#0F766E] uppercase">Free Daily</span>
                                                <h3 className="m-0 text-[15.5px] font-bold text-[#1E3A5F]">Daily Prelims Briefs</h3>
                                                <p className="m-0 mt-0.5 text-[12.5px] text-[#64748B]">High-yield news notes + PYQ relevance</p>
                                            </div>
                                        </Link>

                                        <Link
                                            href="/daily-mains"
                                            className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-4 flex items-start gap-3 no-underline"
                                        >
                                            <UniformIcon iconKey="ca-daily-mains" size={38} />
                                            <div className="flex-1 min-w-0">
                                                <span className="text-[11px] font-bold text-[#0F766E] uppercase">Free Daily</span>
                                                <h3 className="m-0 text-[15.5px] font-bold text-[#1E3A5F]">Daily Mains Q&amp;A</h3>
                                                <p className="m-0 mt-0.5 text-[12.5px] text-[#64748B]">Structured issues, practice &amp; model answers</p>
                                            </div>
                                        </Link>

                                        <Link
                                            href="/daily-quiz"
                                            className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-4 flex items-start gap-3 no-underline"
                                        >
                                            <UniformIcon iconKey="ca-daily-quiz" size={38} />
                                            <div className="flex-1 min-w-0">
                                                <span className="text-[11px] font-bold text-[#0F766E] uppercase">Free Daily</span>
                                                <h3 className="m-0 text-[15.5px] font-bold text-[#1E3A5F]">Daily Prelims Quiz</h3>
                                                <p className="m-0 mt-0.5 text-[12.5px] text-[#64748B]">Practice daily MCQs &amp; explanations</p>
                                            </div>
                                        </Link>
                                    </div>

                                    {recommendations.freeBooks.length > 0 && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                                            {recommendations.freeBooks.map((book) => (
                                                <Link
                                                    key={book.bookId}
                                                    href={`/study/${encodeURIComponent(book.bookId)}`}
                                                    className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-4 flex items-start gap-3.5 no-underline"
                                                >
                                                    <UniformIcon iconKey={book.iconKey || 'res-books'} size={42} />
                                                    <div className="flex-1 min-w-0">
                                                        <span className="text-[11px] font-bold uppercase text-[#B45309]">
                                                            Free Study Mode {book.gsPaper ? `· ${book.gsPaper}` : ''}
                                                        </span>
                                                        <h3 className="m-0 text-[15.5px] font-bold text-[#1E3A5F] leading-snug">
                                                            {book.title}
                                                        </h3>
                                                        {book.subtitle && (
                                                            <p className="m-0 mt-0.5 text-[12.5px] text-[#64748B] line-clamp-1">{book.subtitle}</p>
                                                        )}
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </section>

                                {/* 2. Recommended Video Courses & Test Series */}
                                {(recommendations.recCourseGroups.length > 0 ||
                                    recommendations.recCourses.length > 0 ||
                                    recommendations.recPts.length > 0 ||
                                    recommendations.recMts.length > 0) && (
                                    <section className="space-y-3">
                                        <div>
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                                                Step 2 · Tailored Programs &amp; Practice
                                            </span>
                                            <h2 className="m-0 font-serif text-[22px] font-bold text-[#1E3A5F]">
                                                Recommended Courses &amp; Test Series
                                            </h2>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {recommendations.recCourseGroups.map((cg) => (
                                                <Link
                                                    key={cg._id}
                                                    href="/courses"
                                                    className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between gap-3 no-underline"
                                                >
                                                    <div>
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#1E3A5F] text-[11px] font-bold uppercase">
                                                                Video Program
                                                            </span>
                                                            {typeof cg.price === 'number' && cg.price > 0 && (
                                                                <span className="text-[14px] font-bold text-[#1E3A5F]">
                                                                    ₹{cg.price.toLocaleString('en-IN')}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <h3 className="m-0 mt-2 font-serif text-[18px] font-bold text-[#1E3A5F]">
                                                            {cg.title}
                                                        </h3>
                                                        {cg.description && (
                                                            <p className="m-0 mt-1 text-[13px] text-[#64748B] line-clamp-2">{cg.description}</p>
                                                        )}
                                                    </div>
                                                    <span className="text-[13px] font-semibold text-[#B45309]">
                                                        Explore in Video Courses →
                                                    </span>
                                                </Link>
                                            ))}

                                            {recommendations.recCourses.map((c) => (
                                                <Link
                                                    key={c._id}
                                                    href={`/courses`}
                                                    className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between gap-3 no-underline"
                                                >
                                                    <div>
                                                        <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#1E3A5F] text-[11px] font-bold uppercase">
                                                            Course Module
                                                        </span>
                                                        <h3 className="m-0 mt-2 font-serif text-[18px] font-bold text-[#1E3A5F]">
                                                            {c.title}
                                                        </h3>
                                                        {c.description && (
                                                            <p className="m-0 mt-1 text-[13px] text-[#64748B] line-clamp-2">{c.description}</p>
                                                        )}
                                                    </div>
                                                    <span className="text-[13px] font-semibold text-[#B45309]">
                                                        View Syllabus →
                                                    </span>
                                                </Link>
                                            ))}

                                            {recommendations.recPts.map((ts) => (
                                                <Link
                                                    key={ts._id}
                                                    href="/tests"
                                                    className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between gap-3 no-underline"
                                                >
                                                    <div>
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold uppercase">
                                                                Prelims Test Series
                                                            </span>
                                                            {typeof ts.price === 'number' && ts.price > 0 && (
                                                                <span className="text-[14px] font-bold text-[#1E3A5F]">
                                                                    ₹{ts.price.toLocaleString('en-IN')}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <h3 className="m-0 mt-2 font-serif text-[18px] font-bold text-[#1E3A5F]">
                                                            {ts.title}
                                                        </h3>
                                                        {ts.description && (
                                                            <p className="m-0 mt-1 text-[13px] text-[#64748B] line-clamp-2">{ts.description}</p>
                                                        )}
                                                    </div>
                                                    <span className="text-[13px] font-semibold text-[#B45309]">
                                                        Open Prelims Tests →
                                                    </span>
                                                </Link>
                                            ))}

                                            {recommendations.recMts.map((ms) => (
                                                <Link
                                                    key={ms._id}
                                                    href="/tests?category=mains"
                                                    className="ds-card bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between gap-3 no-underline"
                                                >
                                                    <div>
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#0F766E] text-[11px] font-bold uppercase">
                                                                Mains Test Series
                                                            </span>
                                                            {typeof ms.price === 'number' && ms.price > 0 && (
                                                                <span className="text-[14px] font-bold text-[#1E3A5F]">
                                                                    ₹{ms.price.toLocaleString('en-IN')}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <h3 className="m-0 mt-2 font-serif text-[18px] font-bold text-[#1E3A5F]">
                                                            {ms.title}
                                                        </h3>
                                                        {ms.description && (
                                                            <p className="m-0 mt-1 text-[13px] text-[#64748B] line-clamp-2">{ms.description}</p>
                                                        )}
                                                    </div>
                                                    <span className="text-[13px] font-semibold text-[#B45309]">
                                                        Open Mains Evaluation Series →
                                                    </span>
                                                </Link>
                                            ))}
                                        </div>
                                    </section>
                                )}

                                {/* 3. Recommended Mentorship Tracks */}
                                {recommendations.recMentorship.length > 0 && (
                                    <section className="space-y-3">
                                        <div>
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                                                Step 3 · Personal Guidance
                                            </span>
                                            <h2 className="m-0 font-serif text-[22px] font-bold text-[#1E3A5F]">
                                                Recommended Mentorship Plans
                                            </h2>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {recommendations.recMentorship.map((plan) => (
                                                <Link
                                                    key={plan._id}
                                                    href="/mentorship"
                                                    className="ds-card bg-[#FFFBF0] border border-[#E9C46A] rounded-2xl p-5 flex flex-col justify-between gap-3 no-underline"
                                                >
                                                    <div>
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#F1E2BE] text-[#92400E] text-[11px] font-bold uppercase">
                                                                {plan.audience || 'Mentorship'}
                                                            </span>
                                                            <span className="text-[14px] font-bold text-[#1E3A5F]">{plan.price}</span>
                                                        </div>
                                                        <h3 className="m-0 mt-2 font-serif text-[18px] font-bold text-[#1E3A5F]">
                                                            {plan.title}
                                                        </h3>
                                                        {plan.tagline && (
                                                            <p className="m-0 mt-1 text-[13px] text-[#475569]">{plan.tagline}</p>
                                                        )}
                                                        {plan.coverage && (
                                                            <p className="m-0 mt-2 text-[12px] text-[#64748B]">{plan.coverage}</p>
                                                        )}
                                                    </div>
                                                    <span className="text-[13px] font-bold text-[#B45309]">
                                                        View Mentorship Plan →
                                                    </span>
                                                </Link>
                                            ))}
                                        </div>
                                    </section>
                                )}
                            </>
                        )}
                    </div>
                )}
            </main>

            <Footer minimal />
        </div>
    );
}
