'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from './AuthContext';
import UniformIcon from '@/components/icons/UniformIcon';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface Stats {
    articles: number;
    burningIssues: number;
    magazines: number;
    quizzes: number;
    courses: number;
    studyBooks: number;
}

export default function AdminDashboard() {
    const { user, token } = useAuth();
    const [stats, setStats] = useState<Stats>({
        articles: 0,
        burningIssues: 0,
        magazines: 0,
        quizzes: 0,
        courses: 0,
        studyBooks: 0,
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!token) return;

            try {
                const [articlesRes, burningIssuesRes, magazinesRes, quizzesRes, coursesRes, studyBooksRes] = await Promise.all([
                    fetch(`${API_URL}/api/articles?limit=1`),
                    fetch(`${API_URL}/api/burning-issues?limit=1`),
                    fetch(`${API_URL}/api/magazines?limit=1`),
                    fetch(`${API_URL}/api/quizzes?limit=1`),
                    fetch(`${API_URL}/api/courses`),
                    fetch(`${API_URL}/api/study-books?includeDrafts=true`),
                ]);

                const [articlesData, burningIssuesData, magazinesData, quizzesData, coursesData, studyBooksData] = await Promise.all([
                    articlesRes.json(),
                    burningIssuesRes.json(),
                    magazinesRes.json(),
                    quizzesRes.json(),
                    coursesRes.json(),
                    studyBooksRes.json(),
                ]);

                const uniqueStudyBookIds = new Set(
                    Array.isArray(studyBooksData.data)
                        ? studyBooksData.data.map((b: { bookId: string }) => b.bookId)
                        : []
                );

                setStats({
                    articles: articlesData.pagination?.total || 0,
                    burningIssues: burningIssuesData.pagination?.total || 0,
                    magazines: magazinesData.pagination?.total || 0,
                    quizzes: quizzesData.pagination?.total || 0,
                    courses: coursesData.data?.length || 0,
                    studyBooks: uniqueStudyBookIds.size,
                });
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchStats();
    }, [token]);

    const statCards = [
        { label: 'Study Books', value: stats.studyBooks, href: '/admin/study-books', iconKey: 'video-courses' },
        { label: 'Total Articles', value: stats.articles, href: '/admin/articles', iconKey: 'ca-daily-prelims' },
        { label: 'Burning Issues', value: stats.burningIssues, href: '/admin/burning-issues', iconKey: 'ca-daily-mains' },
        { label: 'PDF Magazines', value: stats.magazines, href: '/admin/magazines', iconKey: 'ca-magazines' },
        { label: 'Quizzes', value: stats.quizzes, href: '/admin/quizzes', iconKey: 'ca-daily-quiz' },
        { label: 'Course Nodes', value: stats.courses, href: '/admin/courses', iconKey: 'res-books' },
    ];

    const quickActions = [
        { label: 'Import Study Workbook', href: '/admin/study-books', iconKey: 'video-courses' },
        { label: 'Create Article', href: '/admin/articles/new', iconKey: 'ca-daily-prelims' },
        { label: 'Create Burning Issue', href: '/admin/burning-issues/new', iconKey: 'ca-daily-mains' },
        { label: 'Toppers’ Copies (PDF)', href: '/admin/resources', iconKey: 'res-toppers' },
        { label: 'Import Excel Quiz', href: '/admin/quizzes/import', iconKey: 'tests' },
    ];

    return (
        <div className="p-4 sm:p-6 4k:p-10 bg-[#FAFAF8] min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl 4k:text-4xl font-bold font-serif text-[#1E3A5F]">Dashboard</h1>
                <p className="text-[#64748B] 4k:text-lg mt-1">Welcome back, {user?.name || 'Admin'}!</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-5 mb-8">
                {statCards.map((card) => (
                    <Link
                        key={card.label}
                        href={card.href}
                        className="bg-white rounded-2xl shadow-xs border border-[#E5E7EB] p-5 hover:shadow-md hover:border-[#E9C46A] transition-all hover:-translate-y-0.5 no-underline"
                    >
                        <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#F1F5F9] mb-3.5">
                            <UniformIcon iconKey={card.iconKey} size={26} />
                        </div>
                        <h3 className="text-[#64748B] text-xs font-semibold uppercase tracking-wider">{card.label}</h3>
                        <p className="text-2xl font-extrabold text-[#1E3A5F] mt-1">
                            {isLoading ? (
                                <span className="inline-block w-14 h-6 bg-gray-200 animate-pulse rounded" />
                            ) : (
                                card.value
                            )}
                        </p>
                    </Link>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-xs border border-[#E5E7EB] p-6 mb-8">
                <h2 className="text-lg font-serif font-bold text-[#1E3A5F] mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
                    {quickActions.map((action) => (
                        <Link
                            key={action.label}
                            href={action.href}
                            className="flex flex-col items-center justify-center p-4 bg-[#FAFAF8] rounded-xl hover:bg-[#FFFBEB] transition-all border border-[#E5E7EB] hover:border-[#E9C46A] no-underline"
                        >
                            <div className="mb-2">
                                <UniformIcon iconKey={action.iconKey} size={28} />
                            </div>
                            <span className="text-xs font-semibold text-[#1E3A5F] text-center">{action.label}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Content Workflow Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-6 space-y-2">
                <h2 className="text-lg font-serif font-bold text-[#1E3A5F]">Content Ingestion &amp; Icon System</h2>
                <p className="text-sm text-[#64748B] m-0">
                    Video Courses, Current Affairs Magazines &amp; Videos, and Free Resources (Books, Notes, Solved PYQs) now import via{' '}
                    <Link href="/admin/study-books" className="text-[#B45309] font-semibold underline">
                        Study Mode Content Desk
                    </Link>
                    . Toppers&apos; Copies continue using the PDF uploader under{' '}
                    <Link href="/admin/resources" className="text-[#163C68] font-semibold underline">
                        Resources
                    </Link>
                    .
                </p>
            </div>
        </div>
    );
}
