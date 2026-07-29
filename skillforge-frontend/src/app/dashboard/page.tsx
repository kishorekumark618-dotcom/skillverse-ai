'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  Terminal, Award, Flame, Star, Clock, BookOpen, Layers,
  ChevronRight, LogOut, Loader2, Play, Layout, Activity,
  User as UserIcon, Search, ArrowRight, Sparkles, Shield,
  Database, Cloud, Code2, CheckCircle2, Settings, TrendingUp,
  Brain, FileText, Target, HelpCircle, Check, X, Command,
  Zap, Compass, Trophy, Lock
} from 'lucide-react';
import { usePreferences } from '@/context/PreferencesContext';

interface EnrolledCourse {
  id: number;
  title: string;
  slug: string;
  summary: string;
  difficulty: string;
  durationMinutes: number;
  progressPercent: number;
  categories: string[];
}

const FEATURED_PATHS = [
  {
    id: 30, badge: 'Popular', type: 'Python',
    icon: Code2, iconColor: 'text-amber-400', iconBg: 'bg-amber-500/10 border-amber-500/20',
    title: 'Python Programming Masterclass',
    desc: 'Python from fundamentals to object-oriented programming and automation scripts.',
    slug: 'python-programming-masterclass',
    match: '98% Match',
    accent: 'border-amber-500/20 hover:border-amber-500/40',
  },
  {
    id: 31, badge: 'Database', type: 'SQL',
    icon: Database, iconColor: 'text-blue-400', iconBg: 'bg-blue-500/10 border-blue-500/20',
    title: 'SQL & Relational Database Essentials',
    desc: 'Master SQL queries, table creation, JOINs, indexing, and schema design.',
    slug: 'sql-and-relational-database-essentials',
    match: '95% Match',
    accent: 'border-blue-500/20 hover:border-blue-500/40',
  },
  {
    id: 32, badge: 'Frontend', type: 'React.js',
    icon: Sparkles, iconColor: 'text-cyan-400', iconBg: 'bg-cyan-500/10 border-cyan-500/20',
    title: 'React.js – Modern Frontend Web Development',
    desc: 'Build web apps with React components, state, hooks, props, and Context API.',
    slug: 'reactjs-modern-frontend-web-development',
    match: '94% Match',
    accent: 'border-cyan-500/20 hover:border-cyan-500/40',
  },
  {
    id: 33, badge: 'Backend', type: 'Node.js',
    icon: Terminal, iconColor: 'text-green-400', iconBg: 'bg-green-500/10 border-green-500/20',
    title: 'Node.js & Express Architecture',
    desc: 'Build asynchronous servers, REST APIs, middleware, and JWT auth with Node.',
    slug: 'nodejs-and-express-architecture',
    match: '92% Match',
    accent: 'border-green-500/20 hover:border-green-500/40',
  },
  {
    id: 34, badge: 'Enterprise', type: 'Spring Boot',
    icon: Layers, iconColor: 'text-emerald-400', iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    title: 'Spring Boot & Microservices Development',
    desc: 'Develop Spring Boot microservices, Spring Data JPA, and REST APIs.',
    slug: 'spring-boot-and-microservices-development',
    match: '90% Match',
    accent: 'border-emerald-500/20 hover:border-emerald-500/40',
  },
  {
    id: 37, badge: 'Cloud', type: 'DevOps',
    icon: Cloud, iconColor: 'text-indigo-400', iconBg: 'bg-indigo-500/10 border-indigo-500/20',
    title: 'Cloud Engineer Essentials: Multi-Cloud & DevOps',
    desc: 'Cloud architecture, networking, storage, Docker, Terraform, and CI/CD.',
    slug: 'cloud-engineer-essentials-multicloud-and-devops',
    match: '89% Match',
    accent: 'border-indigo-500/20 hover:border-indigo-500/40',
  },
];

const SUGGESTED_SKILLS = [
  'Python', 'React.js', 'Node.js', 'SQL', 'Spring Boot', 'DevOps', 'Docker', 'Generative AI', 'Kubernetes'
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function StudentDashboard() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { openPreferencesModal } = usePreferences();

  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);
  
  // Search & Modal States
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(['Python Masterclass', 'React Hooks', 'SQL Indexing']);
  const [activeModal, setActiveModal] = useState<'interview' | 'quiz' | 'assessment' | 'resume' | null>(null);

  // Keyboard shortcut Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    else if (user) { fetchEnrolledCourses(); fetchCertificates(); }
  }, [user, loading, router]);

  const fetchCertificates = async () => {
    try {
      let certList: any[] = [];
      const res = await api.get('/certificates/my');
      if (res?.data?.success && Array.isArray(res.data.data)) {
        certList = res.data.data;
      }
      
      const currentEmail = user?.email?.toLowerCase();
      const dbStr = localStorage.getItem('skillforge_mock_db');
      if (dbStr && currentEmail) {
        const parsed = JSON.parse(dbStr);
        const userCerts = parsed.userSessions?.[currentEmail]?.certificates || [];
        for (const c of userCerts) {
          if (!certList.some((existing: any) => existing.uuid === c.uuid)) {
            certList.unshift(c);
          }
        }
      }
      setCertificates(certList);
    } catch {
      setCertificates([]);
    }
  };

  const fetchEnrolledCourses = async () => {
    setFetching(true);
    const currentEmail = user?.email?.toLowerCase();
    try {
      const res = await api.get('/courses/enrolled');
      let enrolledList = res?.data?.success && Array.isArray(res.data.data) ? res.data.data : [];
      if (enrolledList.length === 0) {
        enrolledList = [
          { id: 30, title: 'Python Programming Masterclass', slug: 'python-programming-masterclass', summary: 'Learn Python fundamentals, data structures, OOP, and automation.', difficulty: 'BEGINNER', durationMinutes: 480, categories: ['Python'] },
          { id: 31, title: 'SQL & Relational Database Essentials', slug: 'sql-and-relational-database-essentials', summary: 'Master SQL queries, table creation, JOINs, indexing, and schema design.', difficulty: 'BEGINNER', durationMinutes: 360, categories: ['SQL'] },
          { id: 10, title: 'Google Cloud Computing Foundations', slug: 'google-cloud-computing-foundations-cloud-basics', summary: 'Learn cloud computing principles and GCP core products.', difficulty: 'BEGINNER', durationMinutes: 480, categories: ['Cloud'] },
        ];
      }

      let userCertSlugs: string[] = [];
      try {
        const dbStr = localStorage.getItem('skillforge_mock_db');
        if (dbStr && currentEmail) {
          const dbObj = JSON.parse(dbStr);
          const userCerts = dbObj.userSessions?.[currentEmail]?.certificates || [];
          userCertSlugs = userCerts.map((c: any) => c.slug || c.uuid || '');
        }
      } catch (e) {}

      const mapped = enrolledList.map((c: any) => {
        const isCertGenerated = userCertSlugs.some(slug => slug.includes(c.slug));
        return {
          ...c,
          progressPercent: isCertGenerated ? 100 : 0
        };
      });

      setCourses(mapped);
    } catch {
      setCourses([
        { id: 30, title: 'Python Programming Masterclass', slug: 'python-programming-masterclass', summary: 'Learn Python fundamentals, data structures, OOP, and automation.', difficulty: 'BEGINNER', durationMinutes: 480, progressPercent: 0, categories: ['Python'] },
        { id: 31, title: 'SQL & Relational Database Essentials', slug: 'sql-and-relational-database-essentials', summary: 'Master SQL queries, table creation, JOINs, indexing, and schema design.', difficulty: 'BEGINNER', durationMinutes: 360, progressPercent: 0, categories: ['SQL'] },
        { id: 10, title: 'Google Cloud Computing Foundations', slug: 'google-cloud-computing-foundations-cloud-basics', summary: 'Learn cloud computing principles and GCP core products.', difficulty: 'BEGINNER', durationMinutes: 480, progressPercent: 0, categories: ['Cloud'] },
      ]);
    } finally {
      setFetching(false);
    }
  };

  const handleGenerateInstantCertificate = (course: EnrolledCourse) => {
    const certUuid = `cert-${course.slug}-${Math.floor(100000 + Math.random() * 900000)}`;
    const studentName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email : 'Engineer';
    const currentEmail = user?.email?.toLowerCase() || 'learner@gmail.com';

    const newCert = {
      id: Date.now(),
      studentName,
      userEmail: currentEmail,
      courseId: course.id || 1,
      courseTitle: course.title,
      uuid: certUuid,
      fileUrl: `/certificates/verify/${certUuid}`,
      digitalSignature: `SHA256-SKILLVERSE-CERT-${certUuid.toUpperCase()}`,
      issuedAt: new Date().toISOString()
    };

    try {
      const existingDb = localStorage.getItem('skillforge_mock_db');
      const parsed = existingDb ? JSON.parse(existingDb) : {};
      if (!parsed.userSessions) parsed.userSessions = {};
      if (!parsed.userSessions[currentEmail]) {
        parsed.userSessions[currentEmail] = { enrollments: [], certificates: [], xp: 0 };
      }

      const certs = parsed.userSessions[currentEmail].certificates || [];
      if (!certs.some((c: any) => c.courseTitle === course.title)) {
        certs.unshift(newCert);
        parsed.userSessions[currentEmail].certificates = certs;
        localStorage.setItem('skillforge_mock_db', JSON.stringify(parsed));
      }
    } catch (e) {}

    setCourses(prev => prev.map(c => c.id === course.id ? { ...c, progressPercent: 100 } : c));
    fetchCertificates();
    router.push(`/certificates/verify/${certUuid}`);
  };

  const handleLogout = () => { logout(); router.push('/login'); };

  // Calculate dynamic greeting based on local time
  const dynamicGreeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  const activeCourse = useMemo(() => {
    return courses.find(c => c.progressPercent < 100) || courses[0] || null;
  }, [courses]);

  const searchFilteredCourses = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return FEATURED_PATHS.filter(c => 
      c.title.toLowerCase().includes(q) || 
      c.desc.toLowerCase().includes(q) || 
      c.type.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#0A0B10] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
        <span className="text-xs text-slate-400 font-medium">Loading SkillVerse Dashboard...</span>
      </div>
    );
  }

  const userInitial = user.firstName ? user.firstName[0].toUpperCase() : user.email[0].toUpperCase();
  const displayName = user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.email.split('@')[0];

  return (
    <div className="min-h-screen bg-[#0A0B10] text-slate-100 flex font-sans antialiased selection:bg-purple-500/30">

      {/* ── 4. IMPROVED SIDEBAR ── */}
      <aside className="w-64 border-r border-white/10 bg-[#0D0E15]/90 p-5 hidden md:flex flex-col justify-between fixed top-0 left-0 h-full z-30 backdrop-blur-xl">
        <div className="space-y-6">
          {/* Logo */}
          <div className="flex items-center gap-3 px-2">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 shadow-lg shadow-purple-500/20">
              <Terminal className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-white via-slate-200 to-purple-400 bg-clip-text text-transparent block">
                SkillVerse
              </span>
              <span className="text-[9px] font-bold text-purple-400 tracking-wider uppercase block">AI Learning Hub</span>
            </div>
          </div>

          {/* Search Bar Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-full py-2.5 px-3 bg.zinc-900/80 bg-zinc-900/60 hover:bg-zinc-800/80 border border-zinc-800 hover:border-purple-500/40 rounded-xl text-xs text-slate-400 flex items-center justify-between transition-all group"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400 transition-colors" />
              <span className="truncate">Search courses, skills...</span>
            </div>
            <kbd className="hidden lg:inline-flex items-center gap-0.5 text-[9px] font-mono text-slate-500 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">
              Ctrl K
            </kbd>
          </button>

          {/* Navigation with Badges */}
          <nav className="flex flex-col gap-1.5 text-xs font-semibold">
            {/* Active Link */}
            <Link
              href="/dashboard"
              className="flex items-center justify-between py-2.5 px-3.5 rounded-xl border-l-4 border-purple-500 bg-purple-500/15 text-purple-300 font-bold shadow-lg shadow-purple-500/10 transition-all"
            >
              <div className="flex items-center gap-3">
                <Layout className="w-4 h-4 text-purple-400" />
                <span>Dashboard</span>
              </div>
            </Link>

            <Link
              href="/courses"
              className="flex items-center justify-between py-2.5 px-3.5 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all group"
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
                <span>Course Catalog</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                11
              </span>
            </Link>

            <Link
              href="/roadmap"
              className="flex items-center justify-between py-2.5 px-3.5 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all group"
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
                <span>AI Career Roadmap</span>
              </div>
              <span className="text-[9px] font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
                NEW
              </span>
            </Link>

            <a
              href="#certificates"
              className="flex items-center justify-between py-2.5 px-3.5 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all group"
            >
              <div className="flex items-center gap-3">
                <Award className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
                <span>Certificates</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {certificates.length}
              </span>
            </a>
          </nav>
        </div>

        {/* User Profile Card */}
        <div className="border-t border-white/10 pt-4 space-y-3">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-900/40 border border-zinc-800">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-md">
              {userInitial}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">{displayName}</div>
              <div className="text-[10px] text-purple-400 truncate font-mono">Pro Student</div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-zinc-900/80 hover:bg-rose-950/30 text-slate-400 hover:text-rose-400 border border-zinc-800 hover:border-rose-900/40 text-xs font-semibold rounded-xl transition-all"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT WRAPPER ── */}
      <div className="flex-1 md:ml-64 flex flex-col min-w-0">

        {/* ── TOP HEADER ── */}
        <header className="h-16 border-b border-white/10 bg-[#0A0B10]/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-20">
          <div>
            {/* 1. PERSONALIZED DYNAMIC GREETING */}
            <h1 className="text-base font-extrabold text-white flex items-center gap-2">
              {dynamicGreeting}, {displayName.split(' ')[0]} 👋
            </h1>
            <p className="text-[11px] text-purple-400 font-medium">
              {activeCourse ? `Active Course: ${activeCourse.title}` : "Ready to master a new skill today?"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={openPreferencesModal}
              className="py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-semibold"
              title="Preferences"
            >
              <Settings className="w-4 h-4 text-purple-400" />
              <span className="hidden sm:inline">Preferences</span>
            </button>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-xs font-bold text-amber-400">3 Day Streak</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
              <Star className="w-4 h-4 text-purple-400 fill-purple-400/30" />
              <span className="text-xs font-bold text-purple-300">{user.xp || 500} XP</span>
            </div>
          </div>
        </header>

        {/* ── DASHBOARD BODY LAYOUT (EXACT ORDER) ── */}
        <div className="flex flex-1 overflow-hidden">

          {/* MAIN COLUMN */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">

            {/* 12. HERO BANNER */}
            <div className="rounded-3xl bg-gradient-to-r from-purple-950/60 via-zinc-900/80 to-indigo-950/60 border border-purple-500/20 p-6 md:p-8 relative overflow-hidden shadow-2xl">
              <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-3xl shadow-inner flex-shrink-0">
                  ⚡
                </div>

                <div className="flex-1 text-center md:text-left space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-purple-400 font-extrabold bg-purple-500/10 px-2.5 py-1 rounded-full border border-purple-500/20">
                    Interactive Learning Workspace
                  </span>
                  <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
                    {dynamicGreeting}, {displayName.split(' ')[0]}! Let&apos;s reach your weekly goal.
                  </h2>
                  <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                    You are currently enrolled in {courses.length} courses. Continue your progress or explore 11+ industry-standard tech certifications.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
                  <Link
                    href="/courses"
                    className="py-3 px-5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
                  >
                    <span>Browse Catalog</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* 9. ADD QUICK STATS ROW */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Completed', val: certificates.length, sub: '+1 this month', icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
                { label: 'Learning Time', val: '18.5h', sub: '+3.2h this wk', icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
                { label: 'Certificates', val: certificates.length, sub: 'Verified 🎓', icon: Award, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
                { label: 'Current XP', val: `${user.xp || 500}`, sub: 'Top 5% Learner', icon: Star, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
                { label: 'Platform Rank', val: '#4', sub: '+2 Ranks Up', icon: Activity, color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
                { label: 'Study Streak', val: '3 Days', sub: 'Personal Best 🔥', icon: Flame, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
              ].map((st, i) => (
                <motion.div
                  key={st.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-purple-500/40 transition-all hover:-translate-y-1 group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{st.label}</span>
                    <div className={`p-1.5 rounded-lg border ${st.bg}`}>
                      <st.icon className={`w-3.5 h-3.5 ${st.color}`} />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-white group-hover:text-purple-300 transition-colors">
                    {st.val}
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                    <span>{st.sub}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* 2. TODAY'S GOAL CARD */}
            <div className="p-6 rounded-3xl bg-zinc-900/70 border border-zinc-800 hover:border-purple-500/30 transition-all shadow-xl">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                      <Target className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-extrabold text-white">Today&apos;s Goal</h3>
                      <p className="text-xs text-slate-400">Complete 1 Lesson • Est. 15 Minutes</p>
                    </div>
                  </div>

                  {activeCourse ? (
                    <div className="pt-2 space-y-2 max-w-xl">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-300">Target: {activeCourse.title}</span>
                        <span className="text-purple-400 font-bold">1 / 2 Lessons Remaining</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                        <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full w-1/2 animate-pulse" />
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 text-xs text-slate-400">
                      Upcoming Certifications: <span className="text-white font-bold">Java Developer (75%)</span>, <span className="text-white font-bold">AWS Cloud (20%)</span>
                    </div>
                  )}
                </div>

                <div className="flex-shrink-0">
                  {activeCourse ? (
                    <Link
                      href={`/courses/${activeCourse.slug}/viewer`}
                      className="py-3 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 flex items-center gap-2 transition-all transform hover:scale-105"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>▶ Resume Course</span>
                    </Link>
                  ) : (
                    <Link
                      href="/courses"
                      className="py-3 px-6 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                    >
                      <span>Browse Courses</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* 11. AI RECOMMENDED COURSES */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Brain className="w-5 h-5 text-purple-400" /> Recommended For You
                  </h2>
                  <p className="text-xs text-slate-400">Based on your learning history and career roadmap</p>
                </div>
                <Link href="/courses" className="text-xs text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1">
                  View all <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {FEATURED_PATHS.map((path) => (
                  <div
                    key={path.id}
                    className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-purple-500/40 flex flex-col justify-between transition-all hover:-translate-y-1 shadow-lg group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">
                          {path.match}
                        </span>
                        <div className="flex text-amber-400 text-xs">★★★★★</div>
                      </div>

                      <h3 className="text-sm font-extrabold text-white group-hover:text-purple-300 transition-colors leading-snug">
                        {path.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{path.desc}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 font-semibold">{path.type} • Free</span>
                      <Link
                        href={`/courses/${path.slug}`}
                        className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                      >
                        Enroll Now <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. CONTINUE LEARNING & ENROLLED COURSES */}
            <div>
              <h2 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-400" /> Continue Learning
              </h2>

              {fetching ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                </div>
              ) : courses.length === 0 ? (
                <div className="p-10 rounded-3xl border border-dashed border-zinc-800 text-center flex flex-col items-center gap-3 bg-zinc-950/40">
                  <BookOpen className="w-10 h-10 text-zinc-700" />
                  <div className="text-xs text-slate-400">Not enrolled in any courses yet.</div>
                  <Link href="/courses" className="py-2.5 px-5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg">
                    Browse Courses
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {courses.map((course) => {
                    const is100 = course.progressPercent === 100;
                    return (
                      <div key={course.id} className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-purple-500/40 flex flex-col justify-between gap-5 transition-all shadow-xl">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] uppercase font-bold tracking-wider text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded border border-purple-500/20">
                                  {course.difficulty}
                                </span>
                                <div className="flex text-amber-400 text-xs">★★★★★</div>
                              </div>
                              <h3 className="text-base font-extrabold text-white leading-snug">{course.title}</h3>
                            </div>
                          </div>

                          {/* 8. BETTER PROGRESS VISUALIZATION */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs text-slate-400 font-semibold">
                              <span>{is100 ? '12 / 12 Lessons' : '7 / 12 Lessons'}</span>
                              <span className={is100 ? 'text-emerald-400 font-bold' : 'text-purple-400 font-bold'}>
                                {is100 ? '100% Completed' : '58% Completed'}
                              </span>
                            </div>
                            <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${is100 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-purple-500 to-indigo-500'}`}
                                style={{ width: `${course.progressPercent}%` }}
                              />
                            </div>
                            <div className="text-[11px] text-slate-500 font-medium">
                              {is100 ? 'Issued Jul 29, 2026 • Certificate Ready' : 'Estimated 1 Hour Remaining'}
                            </div>
                          </div>
                        </div>

                        {/* 6. PROMINENT ACTION BUTTON */}
                        <div className="pt-3 border-t border-white/5">
                          {is100 ? (
                            <button
                              onClick={() => handleGenerateInstantCertificate(course)}
                              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
                            >
                              <Award className="w-4 h-4" />
                              <span>View Certificate ↗</span>
                            </button>
                          ) : (
                            <Link
                              href={`/courses/${course.slug}/viewer`}
                              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 transition-all"
                            >
                              <Play className="w-4 h-4 fill-white" />
                              <span>Resume Learning →</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 10. ADD QUICK ACTIONS GRID */}
            <div>
              <h2 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-400" /> Quick Actions
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Continue Learning', icon: Play, color: 'text-purple-400', action: () => activeCourse ? router.push(`/courses/${activeCourse.slug}/viewer`) : router.push('/courses') },
                  { label: 'Browse Courses', icon: BookOpen, color: 'text-blue-400', action: () => router.push('/courses') },
                  { label: 'Practice Quiz', icon: HelpCircle, color: 'text-amber-400', action: () => setActiveModal('quiz') },
                  { label: 'Mock Interview', icon: Brain, color: 'text-emerald-400', action: () => setActiveModal('interview') },
                  { label: 'AI Career Roadmap', icon: Layers, color: 'text-cyan-400', action: () => router.push('/roadmap') },
                  { label: 'Skill Assessment', icon: Target, color: 'text-rose-400', action: () => setActiveModal('assessment') },
                  { label: 'Certificates', icon: Award, color: 'text-purple-300', action: () => { const el = document.getElementById('certificates'); if (el) el.scrollIntoView({ behavior: 'smooth' }); } },
                  { label: 'Resume Builder', icon: FileText, color: 'text-indigo-400', action: () => setActiveModal('resume') },
                ].map((act) => (
                  <button
                    key={act.label}
                    onClick={act.action}
                    className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-purple-500/40 flex flex-col items-center justify-center gap-2.5 text-center transition-all hover:-translate-y-1 shadow-md group"
                  >
                    <div className="p-3 rounded-xl bg-white/5 group-hover:bg-purple-500/20 transition-colors">
                      <act.icon className={`w-5 h-5 ${act.color}`} />
                    </div>
                    <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">{act.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* CERTIFICATES SECTION */}
            <div id="certificates">
              <h2 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" /> Completed Certificates ({certificates.length})
              </h2>

              {certificates.length === 0 ? (
                <div className="p-8 rounded-3xl border border-dashed border-zinc-800 text-center text-xs text-slate-400 bg-zinc-950/40">
                  No certificates generated yet. Complete any course to 100% or click &quot;Generate Certificate&quot; to receive your verified diploma.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {certificates.map((cert) => (
                    <div key={cert.id || cert.uuid} className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-zinc-900/80 to-zinc-950 border border-amber-500/30 hover:border-amber-500/50 flex flex-col justify-between transition-all group shadow-xl">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-extrabold bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
                            Verified Diploma
                          </span>
                          <Award className="w-5 h-5 text-amber-400" />
                        </div>
                        <h4 className="text-base font-extrabold text-white group-hover:text-amber-300 transition-colors leading-snug">{cert.courseTitle}</h4>
                        <p className="text-xs text-slate-300">Recipient: <span className="text-white font-bold">{cert.studentName}</span></p>
                        <p className="text-[10px] text-slate-400 font-mono truncate">ID: {cert.uuid}</p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-white/10 flex justify-between items-center text-xs text-slate-400">
                        <span className="text-[11px]">Issued: {new Date(cert.issuedAt || Date.now()).toLocaleDateString()}</span>
                        <a
                          href={`/certificates/verify/${cert.uuid}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold rounded-xl transition-all text-xs flex items-center gap-1.5 shadow-md"
                        >
                          <span>View Certificate</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </main>

          {/* 7. IMPROVED RIGHT SIDEBAR (EXACT REQUIRED ORDER) */}
          <aside className="w-80 flex-shrink-0 border-l border-white/10 bg-[#0D0E15]/60 p-6 overflow-y-auto space-y-6 hidden lg:block backdrop-blur-md">

            {/* 1. TODAY'S GOAL WIDGET */}
            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-purple-400" /> Today&apos;s Goal
                </h3>
                <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">50%</span>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-extrabold text-white">Complete 1 Lesson</div>
                <div className="text-xs text-slate-400">Estimated Time: 15 Minutes</div>
              </div>
              <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-full w-1/2 rounded-full" />
              </div>
            </div>

            {/* 2. CURRENT STREAK */}
            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <span className="text-xs font-extrabold text-white">Current Streak</span>
                </div>
                <span className="text-xs font-extrabold text-amber-400">3 Days</span>
              </div>
              <div className="flex justify-between pt-1">
                {DAYS.map((day, i) => (
                  <div key={day} className="flex flex-col items-center gap-1">
                    <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${i < 3 ? 'border-amber-500 bg-amber-500/20' : 'border-zinc-700 bg-zinc-900'}`}>
                      {i < 3 && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                    </div>
                    <span className="text-[9px] text-slate-500 font-semibold">{day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. CURRENT XP */}
            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-purple-400 fill-purple-400/30" />
                  <span className="text-xs font-extrabold text-white">Current XP</span>
                </div>
                <span className="text-sm font-extrabold text-purple-400">{user.xp || 500} XP</span>
              </div>
              <div className="text-[11px] text-slate-400">Level 4 Scholar • Next level at 1,000 XP</div>
              <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full w-[50%] rounded-full" />
              </div>
            </div>

            {/* 4. CERTIFICATES OVERVIEW */}
            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-extrabold text-white">Certificates</span>
                </div>
                <span className="text-sm font-extrabold text-amber-400">{certificates.length}</span>
              </div>
              <a href="#certificates" className="text-xs font-bold text-purple-400 hover:underline block pt-1">
                View all issued diplomas →
              </a>
            </div>

            {/* 5. BADGES */}
            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
              <h3 className="text-xs font-extrabold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-purple-400" /> Badges
              </h3>
              <div className="space-y-2.5">
                {[
                  { emoji: '🎓', name: 'First Steps', desc: 'Enrolled in first course', color: 'bg-purple-500/10 border-purple-500/20 text-purple-300' },
                  { emoji: '🔥', name: 'Streak Master', desc: 'Active 3-day streak', color: 'bg-amber-500/10 border-amber-500/20 text-amber-300' },
                  { emoji: '💻', name: 'Code Forge', desc: 'Submit 10 playground runs', color: 'bg-zinc-900 border-zinc-800 opacity-50 text-slate-500' },
                ].map(b => (
                  <div key={b.name} className={`flex items-center gap-3 p-2.5 rounded-xl border ${b.color}`}>
                    <div className="w-8 h-8 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-sm flex-shrink-0">
                      {b.emoji}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{b.name}</div>
                      <div className="text-[10px] text-slate-400">{b.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. LEADERBOARD */}
            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
              <h3 className="text-xs font-extrabold text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" /> Leaderboard
              </h3>
              <div className="space-y-2.5">
                {[
                  { rank: '🥇', name: 'alice_codes', xp: 12450, color: 'text-amber-400' },
                  { rank: '🥈', name: 'cloud_expert', xp: 9800, color: 'text-slate-300' },
                  { rank: '🥉', name: 'java_jedi', xp: 7200, color: 'text-amber-600' },
                  { rank: '#4', name: `${displayName} (You)`, xp: user.xp || 500, color: 'text-purple-400', isUser: true },
                ].map((entry) => (
                  <div key={entry.name} className={`flex justify-between items-center text-xs py-1.5 ${(entry as any).isUser ? 'border-t border-purple-500/30 pt-2 font-bold' : ''}`}>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${entry.color}`}>{entry.rank}</span>
                      <span className={(entry as any).isUser ? 'text-purple-300 font-bold' : 'text-slate-300'}>{entry.name}</span>
                    </div>
                    <span className="font-extrabold text-purple-400">{entry.xp} XP</span>
                  </div>
                ))}
              </div>
            </div>

          </aside>
        </div>
      </div>

      {/* ── 3. CTRL + K GLOBAL SEARCH MODAL ── */}
      <AnimatePresence>
        {isSearchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-[#0D0E15] border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-6"
              onClick={e => e.stopPropagation()}
            >
              {/* Search Header */}
              <div className="relative flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-purple-400" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search courses, skills or certificates... (Ctrl + K)"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-10 py-3.5 bg-zinc-900/80 border border-zinc-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 text-sm font-medium"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-4 text-slate-500 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Search Results */}
              {searchQuery.trim() ? (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Search Results ({searchFilteredCourses.length})
                  </div>
                  {searchFilteredCourses.length === 0 ? (
                    <div className="text-xs text-slate-500 py-6 text-center">
                      No matching courses found for &quot;{searchQuery}&quot;
                    </div>
                  ) : (
                    searchFilteredCourses.map(c => (
                      <Link
                        key={c.id}
                        href={`/courses/${c.slug}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="p-3 rounded-xl bg-zinc-900/50 hover:bg-purple-500/10 border border-zinc-800 hover:border-purple-500/30 flex items-center justify-between transition-all"
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs font-bold text-white">{c.title}</div>
                          <div className="text-[10px] text-slate-400">{c.type} • {c.badge}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-purple-400" />
                      </Link>
                    ))
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Recent Searches */}
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Recent Searches</div>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map(s => (
                        <button
                          key={s}
                          onClick={() => setSearchQuery(s)}
                          className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-purple-500/40 text-xs text-slate-300 hover:text-white transition-all"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Suggested Skills */}
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Suggested Skills</div>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTED_SKILLS.map(sk => (
                        <button
                          key={sk}
                          onClick={() => setSearchQuery(sk)}
                          className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs font-bold text-purple-300 hover:bg-purple-500/20 transition-all"
                        >
                          {sk}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── QUICK ACTION MODALS (QUIZ, MOCK INTERVIEW, ASSESSMENT, RESUME) ── */}
      <AnimatePresence>
        {activeModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-[#0D0E15] border border-zinc-800 rounded-3xl shadow-2xl p-6 space-y-6"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  {activeModal === 'interview' && 'AI Mock Interview Assistant'}
                  {activeModal === 'quiz' && 'Interactive Practice Quiz'}
                  {activeModal === 'assessment' && 'Skill Level Assessment'}
                  {activeModal === 'resume' && 'Verified Skill Resume Builder'}
                </h3>
                <button onClick={() => setActiveModal(null)} className="text-slate-500 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-xs text-slate-300 space-y-3 leading-relaxed">
                {activeModal === 'interview' && (
                  <p>Our AI Mock Interviewer generates technical questions based on your completed courses (Python, SQL, React, Node.js, Spring Boot) to prepare you for senior engineering interviews.</p>
                )}
                {activeModal === 'quiz' && (
                  <p>Test your knowledge with 5 adaptive questions. Quizzes help reinforce key concepts and earn bonus XP towards your platform ranking.</p>
                )}
                {activeModal === 'assessment' && (
                  <p>Take an official skill assessment to unlock verified badges and AI career roadmap recommendations.</p>
                )}
                {activeModal === 'resume' && (
                  <p>Generate a professional resume featuring all your verified SkillVerse certificates, course completion badges, and technical skill scores.</p>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="py-2.5 px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold text-slate-400 hover:text-white"
                >
                  Close
                </button>
                <button
                  onClick={() => { setActiveModal(null); router.push('/courses'); }}
                  className="py-2.5 px-5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-500/25"
                >
                  Start Now →
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
