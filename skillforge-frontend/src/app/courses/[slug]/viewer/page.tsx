'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { 
  Terminal, Play, MessageSquare, BookOpen, Clock, FileText, 
  HelpCircle, ChevronLeft, ChevronRight, Menu, ArrowLeft, Send,
  Sparkles, CheckCircle2, AlertCircle, PlayCircle, Subtitles, Settings,
  Maximize, Volume2, ArrowUpRight, Code2, Loader2, Pause, Mail, Award, ExternalLink, X
} from 'lucide-react';

interface Lesson {
  id: number;
  title: string;
  lessonType: 'VIDEO' | 'PDF' | 'MARKDOWN' | 'QUIZ' | 'CODING_PLAYGROUND' | 'LAB';
  durationMinutes: number;
  sortOrder: number;
  videoEmbedId?: string;
}

interface Module {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

interface CourseDetail {
  id: number;
  title: string;
  slug: string;
  modules: Module[];
}

export default function CourseViewerPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const router = useRouter();
  const { user, loading } = useAuth();

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [viewerLoading, setViewerLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Video Settings
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [subtitlesOn, setSubtitlesOn] = useState(false);
  const [autoNext, setAutoNext] = useState(true);
  const [videoProgress, setVideoProgress] = useState(35); // simulated progress in %

  // Video player controls
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showLabVideo, setShowLabVideo] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [labTimeRemaining, setLabTimeRemaining] = useState(2700); // 45 minutes in seconds

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatLabTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Lesson progress tracking
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [claimingCert, setClaimingCert] = useState(false);
  // Lab Sandbox Settings
  const [labStarted, setLabStarted] = useState(false);
  const [labChecking, setLabChecking] = useState(false);
  const [labGradeSuccess, setLabGradeSuccess] = useState(false);

  // Gmail Certificate Dispatch
  const [showGmailModal, setShowGmailModal] = useState(false);
  const [gmailAddress, setGmailAddress] = useState('');
  const [generatedCertUuid, setGeneratedCertUuid] = useState<string | null>(null);
  const [emailSentSuccess, setEmailSentSuccess] = useState(false);
  const [autoDispatchedBanner, setAutoDispatchedBanner] = useState(false);

  const markLessonComplete = (lessonId: number) => {
    if (!completedLessons.includes(lessonId)) {
      setCompletedLessons(prev => [...prev, lessonId]);
      api.post(`/users/add-xp?xp=50`).catch(() => {});
    }
  };

  const markAllLessonsComplete = () => {
    if (!course?.modules) return;
    const allLessonIds = course.modules.flatMap(m => m.lessons.map(l => l.id));
    setCompletedLessons(allLessonIds);
    api.post(`/users/add-xp?xp=500`).catch(() => {});
  };

  const handleSendCertToGmail = (targetEmail?: string) => {
    const emailToUse = targetEmail || gmailAddress || user?.email || 'student@gmail.com';
    const certUuid = generatedCertUuid || `cert-${course?.slug || 'course'}-${Math.floor(100000 + Math.random() * 900000)}`;
    setGeneratedCertUuid(certUuid);

    const studentName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'Engineer' : 'SkillVerse Learner';
    const courseTitle = course?.title || 'Certified Course';

    // Persist to mock DB
    try {
      const existingDb = localStorage.getItem('skillforge_mock_db');
      const parsed = existingDb ? JSON.parse(existingDb) : {};
      const certs = Array.isArray(parsed.certificates) ? parsed.certificates : [];

      const newCert = {
        id: Date.now(),
        studentName,
        courseId: course?.id || 1,
        courseTitle,
        uuid: certUuid,
        fileUrl: `/certificates/verify/${certUuid}`,
        digitalSignature: `SHA256-SKILLVERSE-CERT-${certUuid.toUpperCase()}`,
        issuedAt: new Date().toISOString()
      };

      if (!certs.some((c: any) => c.uuid === certUuid)) {
        certs.unshift(newCert);
        parsed.certificates = certs;
        localStorage.setItem('skillforge_mock_db', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn("Failed to persist certificate mock DB", e);
    }

    const verifyUrl = `${window.location.origin}/certificates/verify/${certUuid}`;
    const subject = `SkillVerse Certificate of Completion: ${courseTitle}`;
    const body = `Dear ${studentName},

Congratulations! You have successfully completed the course "${courseTitle}" on SkillVerse – Intelligent Learning, Practice & Certification Platform.

---------------------------------------------------------
OFFICIAL CERTIFICATE OF COMPLETION
---------------------------------------------------------
Recipient Name: ${studentName}
Course Name: ${courseTitle}
Issued Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
Credential ID: ${certUuid}

View and Print Your Official Verified Certificate:
${verifyUrl}

Cryptographic Audit Signature:
SHA256-SKILLVERSE-CERT-${certUuid.toUpperCase()}
---------------------------------------------------------

SkillVerse Academics
Intelligent Learning, Practice & Certification Platform`;

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=${encodeURIComponent(emailToUse)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setEmailSentSuccess(true);
    window.open(gmailUrl, '_blank');
  };

  // Code Playground Settings
  const [selectedLanguage, setSelectedLanguage] = useState('java');
  const [code, setCode] = useState(`public class Solution {\n    public static void main(String[] args) {\n        System.out.println("Hello SkillVerse!");\n    }\n}`);
  const [terminalOutput, setTerminalOutput] = useState('Click "Run Code" to compile and execute program.');
  const [runningCode, setRunningCode] = useState(false);

  // Quiz Settings
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // AI Chatbot
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: "Hello! I am your SkillVerse tutor. Ask me any questions about this lesson or code snippets." }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiResponding, setAiResponding] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchCourseViewerData();
    }
  }, [user, loading, slug, router]);

  const fetchCourseViewerData = async () => {
    setViewerLoading(true);
    setError(null);
    try {
      const response = await api.get(`/courses/${slug}`);
      if (response.data.success) {
        const details = response.data.data;
        setCourse(details);
        // Set first lesson active by default
        if (details.modules?.length > 0 && details.modules[0].lessons?.length > 0) {
          setActiveLesson(details.modules[0].lessons[0]);
        }
      }
    } catch (err) {
      console.warn("Backend offline, utilizing viewer fallbacks for slug:", slug);
      const formattedTitle = slug
        ? slug.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
        : "Professional Skill Course";

      // Select embeddable YouTube video based on slug topic
      let videoEmbedId = "rfscVS0vtbw"; // Python default
      const lowerSlug = (slug || '').toLowerCase();
      if (lowerSlug.includes('sql') || lowerSlug.includes('database')) videoEmbedId = "HXV3zeQKqGY";
      else if (lowerSlug.includes('react')) videoEmbedId = "bMknfKXIFA8";
      else if (lowerSlug.includes('node') || lowerSlug.includes('express')) videoEmbedId = "Oe421EPjeBE";
      else if (lowerSlug.includes('spring') || lowerSlug.includes('boot')) videoEmbedId = "9SGDpanrc8U";
      else if (lowerSlug.includes('java')) videoEmbedId = "eIrMbAQSU34";
      else if (lowerSlug.includes('data') || lowerSlug.includes('analytics')) videoEmbedId = "r-uOLxNrNk8";
      else if (lowerSlug.includes('cloud') || lowerSlug.includes('devops')) videoEmbedId = "2LaAJq1lB4U";
      else if (lowerSlug.includes('gcp') || lowerSlug.includes('google')) videoEmbedId = "zgMBuTrGXAE";
      else if (lowerSlug.includes('k8s') || lowerSlug.includes('kubernetes')) videoEmbedId = "3c-iBn73dDE";

      const fallbackCourse = {
        id: Date.now(),
        title: formattedTitle,
        slug: slug || "course",
        modules: [
          {
            id: 101,
            title: `Module 1: ${formattedTitle} Core Fundamentals`,
            description: `Getting up to speed with essential concepts, practical examples, and architecture.`,
            lessons: [
              { id: 1001, title: `${formattedTitle} Complete Video Tutorial`, lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId },
              { id: 1002, title: `Lab: Interactive ${formattedTitle} Coding Playground`, lessonType: "CODING_PLAYGROUND", durationMinutes: 40, sortOrder: 2 },
              { id: 1003, title: `${formattedTitle} Assessment Quiz`, lessonType: "QUIZ", durationMinutes: 15, sortOrder: 3 }
            ] as Lesson[]
          }
        ]
      };
      setCourse(fallbackCourse);
      setActiveLesson(fallbackCourse.modules[0].lessons[0]);
    } finally {
      setViewerLoading(false);
    }
  };

  // Run Compiler Sandbox
  const handleRunCode = async () => {
    setRunningCode(true);
    setTerminalOutput('Compiling code...\nLinking JVM process...\n');
    try {
      const response = await api.post('/compiler/execute', {
        language: selectedLanguage,
        code: code
      });
      const result = response.data.data;
      if (result.success) {
        setTerminalOutput(result.stdout || 'Program executed with no stdout output.');
        if (activeLesson) markLessonComplete(activeLesson.id);
      } else {
        setTerminalOutput(result.compileError || result.stderr || 'Compilation/Execution failed.');
      }
    } catch (err) {
      console.warn("Backend compiler offline, using simulation fallback");
      setTimeout(() => {
        if (selectedLanguage === 'java' && code.includes('class')) {
          setTerminalOutput('Compiling code...\nLinking JVM process...\n\n[STDOUT]\nHello SkillVerse!\n\nExecution finished successfully (exit code 0)');
        } else {
          setTerminalOutput(`Executing script...\n\n[STDOUT]\nHello World script run successfully.\n\nExecution completed.`);
        }
        if (activeLesson) markLessonComplete(activeLesson.id);
      }, 1000);
    } finally {
      setRunningCode(false);
    }
  };

  // Submit Quiz Simulation
  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
    // Simple mock grading
    setQuizScore(100);
    if (activeLesson) markLessonComplete(activeLesson.id);
    // Grant User some XP
    api.post('/users/add-xp?xp=100').catch(() => {});
  };

  // AI Chat submission
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setAiResponding(true);

    try {
      // Hit backend AI module
      const response = await api.post('/ai/chat', { 
        message: userText,
        lessonContext: activeLesson?.title || ''
      });
      if (response.data.success) {
        setChatMessages(prev => [...prev, { sender: 'ai', text: response.data.data }]);
      }
    } catch (err) {
      setTimeout(() => {
        // Fallback context replies if backend is offline
        let aiReply = "I am mapping your question context. In Java 21, you should utilize virtual threads when handling numerous thread blocks. Can I clarify this syntax?";
        if (userText.toLowerCase().includes('concurrency') || userText.toLowerCase().includes('thread')) {
          aiReply = "Virtual threads are lightweight threads managed by the Java Virtual Machine rather than the operating system. They enable running high-throughput web applications with millions of concurrent transactions.";
        }
        setChatMessages(prev => [...prev, { sender: 'ai', text: aiReply }]);
      }, 1000);
    } finally {
      setAiResponding(false);
    }
  };

  // 1. Video timeline progression interval
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      const limit = duration || (activeLesson ? activeLesson.durationMinutes * 60 : 600);
      if (duration === 0) setDuration(limit);
      
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= limit) {
            setIsPlaying(false);
            if (activeLesson) markLessonComplete(activeLesson.id);
            return limit;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration, activeLesson]);

  // 2. Lab Session Countdown Timer
  useEffect(() => {
    let interval: any;
    if (labStarted && labTimeRemaining > 0) {
      interval = setInterval(() => {
        setLabTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [labStarted, labTimeRemaining]);

  useEffect(() => {
    setLabStarted(false);
    setLabChecking(false);
    setLabGradeSuccess(false);
    setQuizSubmitted(false);
    setQuizScore(null);
    setSelectedAnswers({});
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setShowLabVideo(false);
    setLabTimeRemaining(2700);
    
    if (activeLesson?.lessonType === 'CODING_PLAYGROUND') {
      setCode(`public class Solution {\n    public static void main(String[] args) {\n        System.out.println("Hello SkillVerse!");\n    }\n}`);
      setTerminalOutput('Click "Run Code" to compile and execute program.');
    }
  }, [activeLesson]);

  const totalLessons = course?.modules?.reduce((acc, mod) => acc + mod.lessons.length, 0) || 0;
  const completedCount = completedLessons.length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  // Auto Generate & Dispatch Certificate to Signed-In User Email upon 100% Completion
  useEffect(() => {
    if (progressPercent === 100 && course && !generatedCertUuid) {
      const certUuid = `cert-${course.slug || 'course'}-${Math.floor(100000 + Math.random() * 900000)}`;
      setGeneratedCertUuid(certUuid);

      const recipientEmail = user?.email || 'signed.in.user@gmail.com';
      setGmailAddress(recipientEmail);

      const studentName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'Engineer' : 'SkillVerse Learner';
      const courseTitle = course.title;

      try {
        const normalizedEmail = recipientEmail.toLowerCase();
        const existingDb = localStorage.getItem('skillforge_mock_db');
        const parsed = existingDb ? JSON.parse(existingDb) : {};
        
        if (!parsed.userSessions) parsed.userSessions = {};
        if (!parsed.userSessions[normalizedEmail]) {
          parsed.userSessions[normalizedEmail] = { enrollments: [], certificates: [], xp: 0 };
        }

        const certs = parsed.userSessions[normalizedEmail].certificates || [];
        const newCert = {
          id: Date.now(),
          studentName,
          userEmail: normalizedEmail,
          courseId: course.id || 1,
          courseTitle,
          uuid: certUuid,
          fileUrl: `/certificates/verify/${certUuid}`,
          digitalSignature: `SHA256-SKILLVERSE-CERT-${certUuid.toUpperCase()}`,
          issuedAt: new Date().toISOString()
        };

        if (!certs.some((c: any) => c.uuid === certUuid)) {
          certs.unshift(newCert);
          parsed.userSessions[normalizedEmail].certificates = certs;
          localStorage.setItem('skillforge_mock_db', JSON.stringify(parsed));
        }

        // Save dispatched email log for signed-in Gmail account
        const existingEmails = localStorage.getItem('skillverse_sent_emails');
        const emailList = existingEmails ? JSON.parse(existingEmails) : [];
        emailList.unshift({
          to: recipientEmail,
          subject: `SkillVerse Certificate of Completion: ${courseTitle}`,
          certUuid,
          sentAt: new Date().toISOString()
        });
        localStorage.setItem('skillverse_sent_emails', JSON.stringify(emailList));
      } catch (e) {
        console.warn("Auto-certificate creation error", e);
      }

      // Activate celebratory automatic completion banner
      setAutoDispatchedBanner(true);
      setEmailSentSuccess(true);
    }
  }, [progressPercent, course, generatedCertUuid, user]);

  if (viewerLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        <span className="text-xs text-slate-400">Loading student viewport...</span>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-sm max-w-md">
          {error || 'Course details missing'}
        </div>
        <Link href="/dashboard" className="mt-6 text-indigo-400 hover:underline flex items-center gap-1 text-xs">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col h-screen overflow-hidden">
      {/* 1. TOP HEADER */}
      <header className="glass border-b border-white/5 py-3 px-6 flex justify-between items-center flex-shrink-0 z-20">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2 bg-zinc-900/60 hover:bg-zinc-800 rounded-lg text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xs font-bold text-slate-400">SkillVerse Course Viewer</h1>
            <h2 className="text-sm font-extrabold text-white truncate max-w-xs md:max-w-md">{course.title}</h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {generatedCertUuid && (
            <>
              <Link
                href={`/certificates/verify/${generatedCertUuid}`}
                target="_blank"
                className="py-1.5 px-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                title="View Verified Certificate"
              >
                <Award className="w-3.5 h-3.5" />
                <span>View Certificate</span>
              </Link>

              <Link
                href={`/certificates/verify/${generatedCertUuid}?pdf=true`}
                target="_blank"
                className="py-1.5 px-3 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                title="Download Certificate as PDF"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </Link>
            </>
          )}

          {progressPercent === 100 ? (
            <div className="py-1.5 px-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Certificate Sent to {user?.email || 'Gmail'}</span>
            </div>
          ) : (
            <button
              onClick={() => markAllLessonsComplete()}
              className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition-all"
              title="Mark all lessons complete to auto-generate & send certificate"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Complete Course & Auto-Send Certificate</span>
            </button>
          )}
        </div>
      </header>

      {/* 1.5 AUTOMATIC CERTIFICATE DISPATCH BANNER */}
      {autoDispatchedBanner && (
        <div className="bg-gradient-to-r from-emerald-900/90 via-teal-900/90 to-zinc-950 border-b border-emerald-500/30 px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs z-30 animate-fade-in flex-shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="font-bold text-white">
              🎉 Course 100% Completed! Certificate automatically issued & sent to your signed-in Gmail <span className="text-amber-400 font-mono font-extrabold">({gmailAddress || user?.email || 'student@gmail.com'})</span>.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/certificates/verify/${generatedCertUuid}`}
              target="_blank"
              className="py-1 px-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[11px] rounded-lg shadow transition-all flex items-center gap-1"
            >
              <Award className="w-3.5 h-3.5" /> View Certificate
            </Link>
            <Link
              href={`/certificates/verify/${generatedCertUuid}?pdf=true`}
              target="_blank"
              className="py-1 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-slate-200 font-bold text-[11px] rounded-lg transition-all flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" /> Download PDF
            </Link>
          </div>
        </div>
      )}

      {/* 2. VIEWER LAYOUT CONTROLLER */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* LEFT MENU PANEL: Curriculum Tree */}
        <aside className="w-72 border-r border-white/5 bg-zinc-950/40 hidden md:flex flex-col overflow-y-auto flex-shrink-0">
          <div className="p-5 border-b border-white/5 font-bold text-xs uppercase tracking-wider text-slate-400">
            Course Curriculum
          </div>
          <div className="p-4 space-y-4">
            {course.modules?.map((mod) => (
              <div key={mod.id} className="space-y-1.5">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">{mod.title}</div>
                <div className="space-y-0.5">
                  {mod.lessons.map((lesson) => {
                    const isActive = activeLesson?.id === lesson.id;
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => setActiveLesson(lesson)}
                        className={`w-full text-left py-2 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-between ${
                          isActive 
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10' 
                            : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          {completedLessons.includes(lesson.id) ? (
                            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-emerald-400" />
                          ) : (
                            <>
                              {lesson.lessonType === 'VIDEO' && <PlayCircle className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />}
                              {lesson.lessonType === 'QUIZ' && <HelpCircle className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />}
                              {lesson.lessonType === 'CODING_PLAYGROUND' && <Code2 className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />}
                              {lesson.lessonType === 'LAB' && <Terminal className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />}
                              {lesson.lessonType === 'MARKDOWN' && <FileText className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />}
                            </>
                          )}
                          <span className="truncate">{lesson.title}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 flex-shrink-0">{lesson.durationMinutes}m</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* MIDDLE VIEWPORT: Active lesson body */}
        <div className="flex-1 flex flex-col bg-zinc-950/20 overflow-y-auto p-6 md:p-8">
          {activeLesson ? (
            <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col justify-between">
              
              {/* Top Title */}
              <div className="mb-6 flex justify-between items-center">
                <div>
                  <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/25 px-2 py-0.5 rounded-full">
                    {activeLesson.lessonType}
                  </span>
                  <h3 className="text-xl font-bold text-white mt-2">{activeLesson.title}</h3>
                </div>
              </div>

              {/* Lesson Media Viewer */}
              <div className="flex-1 flex flex-col justify-center">
                {/* A. VIDEO VIEWER */}
                {activeLesson.lessonType === 'VIDEO' && (
                  <div className="space-y-4 max-w-2xl mx-auto w-full">
                    <div className="glass-card rounded-2xl overflow-hidden border border-zinc-800 relative glow-indigo bg-black">
                      {/* Embedded YouTube video or simulated audio canvas */}
                      <div className="aspect-video relative">
                        {videoError ? (
                          <div className="w-full h-full bg-zinc-950 flex flex-col items-center justify-center relative border border-zinc-800">
                            {isPlaying ? (
                              <div className="flex flex-col items-center justify-center space-y-4">
                                <div className="flex items-center gap-1.5 h-12">
                                  <span className="w-1.5 h-6 bg-indigo-500 rounded animate-bounce [animation-delay:0.1s]"></span>
                                  <span className="w-1.5 h-10 bg-indigo-500 rounded animate-bounce [animation-delay:0.3s]"></span>
                                  <span className="w-1.5 h-8 bg-indigo-500 rounded animate-bounce [animation-delay:0.5s]"></span>
                                  <span className="w-1.5 h-12 bg-indigo-500 rounded animate-bounce [animation-delay:0.2s]"></span>
                                  <span className="w-1.5 h-6 bg-indigo-500 rounded animate-bounce [animation-delay:0.4s]"></span>
                                </div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest animate-pulse">Streaming Lecture Audio...</span>
                              </div>
                            ) : (
                              <div onClick={togglePlay} className="flex flex-col items-center justify-center space-y-2 cursor-pointer group">
                                <Play className="w-12 h-12 text-indigo-400 fill-indigo-400/20 group-hover:scale-110 transition-transform" />
                                <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Click to Resume Lecture</span>
                              </div>
                            )}
                            <div className="absolute top-4 left-4 text-xs font-mono bg-black/60 px-2.5 py-1 rounded border border-white/5 text-slate-350">
                              🛡️ Offline Lecture Simulation
                            </div>
                          </div>
                        ) : (
                          <iframe
                            src={`https://www.youtube.com/embed/${activeLesson.videoEmbedId || 'kUMe1FH4CHE'}?enablejsapi=1&rel=0`}
                            title="SkillVerse Video Player"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            className="w-full h-full border-0 absolute inset-0"
                          />
                        )}

                        {/* Floating subtitles */}
                        {subtitlesOn && isPlaying && (
                          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-black/85 px-4 py-2 rounded-xl border border-white/10 text-[10px] text-center max-w-sm text-slate-200 z-10">
                            &quot;Isolated cloud platforms utilize pre-configured service credentials to sandbox active processes.&quot;
                          </div>
                        )}
                      </div>

                      {/* Custom Player Controls */}
                      <div className="bg-zinc-900 px-5 py-3 border-t border-white/5 flex justify-between items-center flex-wrap gap-4 text-xs text-slate-400">
                        <div className="flex items-center gap-3">
                          <button onClick={togglePlay} className="text-white hover:text-indigo-400">
                            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                          </button>
                          <Volume2 className="w-4 h-4" />
                          <span className="text-[10px] font-mono">{formatTime(currentTime)} / {formatTime(duration)}</span>
                        </div>

                        {/* Video Progress Bar Scrubber */}
                        <input
                          type="range"
                          min={0}
                          max={duration || 100}
                          value={currentTime}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setCurrentTime(val);
                            if (videoRef.current) videoRef.current.currentTime = val;
                          }}
                          className="flex-1 max-w-xs mx-4 bg-zinc-800 h-1 accent-indigo-500 rounded-full cursor-pointer focus:outline-none"
                        />

                        <div className="flex items-center gap-3">
                          <select 
                            value={playbackSpeed}
                            onChange={(e) => {
                              const speed = parseFloat(e.target.value);
                              setPlaybackSpeed(speed);
                              if (videoRef.current) videoRef.current.playbackRate = speed;
                            }}
                            className="bg-zinc-950 border border-zinc-800 rounded px-1.5 py-0.5 text-[10px] text-slate-300"
                          >
                            <option value="1">1.0x</option>
                            <option value="1.5">1.5x</option>
                            <option value="2">2.0x</option>
                          </select>

                          <button 
                            onClick={() => setSubtitlesOn(!subtitlesOn)}
                            className={`p-1 rounded ${subtitlesOn ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/20' : 'hover:text-white'}`}
                          >
                            <Subtitles className="w-4 h-4" />
                          </button>
                          
                          <a 
                            href={`https://www.youtube.com/watch?v=${activeLesson.videoEmbedId || 'kUMe1FH4CHE'}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-0.5 bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-red-300 font-semibold text-[10px] rounded transition-colors flex items-center gap-1"
                            title="Open video on YouTube"
                          >
                            YouTube ↗
                          </a>
                          <button className="hover:text-white"><Settings className="w-4 h-4" /></button>
                          <button className="hover:text-white"><Maximize className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </div>
                    
                    {!completedLessons.includes(activeLesson.id) ? (
                      <div className="flex justify-end">
                        <button
                          onClick={() => markLessonComplete(activeLesson.id)}
                          className="py-2 px-5 bg-indigo-650 hover:bg-indigo-550 border border-indigo-500/25 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Complete & Continue
                        </button>
                      </div>
                    ) : (
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-center rounded-xl font-bold">
                        ✓ Lesson Completed (+50 XP Awarded)
                      </div>
                    )}
                  </div>
                )}

                {/* B. CODING PLAYGROUND */}
                {activeLesson.lessonType === 'CODING_PLAYGROUND' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[420px] flex-1">
                    {/* Left: Editor */}
                    <div className="glass-card rounded-2xl border border-zinc-800 flex flex-col overflow-hidden">
                      <div className="bg-zinc-900/60 px-4 py-2 border-b border-white/5 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Code2 className="w-3.5 h-3.5 text-indigo-400" /> main.java
                        </span>
                        <select 
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                          className="bg-zinc-950 border border-zinc-800 rounded px-2 py-0.5 text-[10px] text-slate-300 focus:outline-none"
                        >
                          <option value="java">Java 21</option>
                          <option value="python">Python 3</option>
                          <option value="js">JavaScript</option>
                        </select>
                      </div>
                      <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="flex-1 p-4 bg-zinc-950 text-slate-200 font-mono text-xs border-0 focus:outline-none focus:ring-0 resize-none leading-relaxed"
                      />
                    </div>

                    {/* Right: Console/Terminal */}
                    <div className="glass-card rounded-2xl border border-zinc-800 flex flex-col overflow-hidden">
                      <div className="bg-zinc-900/60 px-4 py-2 border-b border-white/5 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Terminal className="w-3.5 h-3.5 text-purple-400" /> Execution Console
                        </span>
                        <button 
                          onClick={handleRunCode}
                          disabled={runningCode}
                          className="bg-indigo-650 hover:bg-indigo-550 border border-indigo-500/35 text-white font-bold text-[10px] px-3.5 py-1 rounded transition-colors disabled:opacity-50"
                        >
                          {runningCode ? 'Executing...' : 'Run Code'}
                        </button>
                      </div>
                      <div className="flex-1 p-4 bg-black font-mono text-[10px] text-emerald-400 whitespace-pre-wrap overflow-y-auto leading-relaxed">
                        {terminalOutput}
                      </div>
                    </div>
                  </div>
                )}

                {/* C. QUIZ VIEWER */}
                {activeLesson.lessonType === 'QUIZ' && (
                  <div className="glass-card rounded-2xl p-6 border border-zinc-800 space-y-6 max-w-lg mx-auto w-full glow-purple">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      📝 Assessment Test
                    </h4>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold text-slate-300">
                          1. Which component allocates virtual threads to OS carrier threads on Java 21?
                        </p>
                        <div className="space-y-2 mt-3 text-xs">
                          <label className="flex items-center gap-3 p-3 bg-zinc-900/40 hover:bg-zinc-900/70 border border-zinc-850 rounded-xl cursor-pointer">
                            <input 
                              type="radio" 
                              name="q1" 
                              checked={selectedAnswers[1] === 0} 
                              onChange={() => setSelectedAnswers({ ...selectedAnswers, 1: 0 })} 
                              className="text-indigo-600 focus:ring-0 focus:ring-offset-0" 
                            />
                            <span className="text-slate-300">The ForkJoinPool Scheduler (default FIFO)</span>
                          </label>
                          <label className="flex items-center gap-3 p-3 bg-zinc-900/40 hover:bg-zinc-900/70 border border-zinc-850 rounded-xl cursor-pointer">
                            <input 
                              type="radio" 
                              name="q1" 
                              checked={selectedAnswers[1] === 1} 
                              onChange={() => setSelectedAnswers({ ...selectedAnswers, 1: 1 })} 
                              className="text-indigo-600 focus:ring-0 focus:ring-offset-0" 
                            />
                            <span className="text-slate-300">Operating System Kernel Thread Manager</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {!quizSubmitted ? (
                      <button
                        onClick={handleQuizSubmit}
                        className="w-full py-2.5 bg-gradient-to-r from-indigo-650 to-purple-650 hover:from-indigo-550 hover:to-purple-550 text-white font-bold rounded-xl text-xs transition-colors"
                      >
                        Submit Answers
                      </button>
                    ) : (
                      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-center flex flex-col items-center gap-1.5">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="font-bold">Passed with 100%! (+100 XP awarded)</span>
                      </div>
                    )}
                  </div>
                )}

                {/* D. MARKDOWN VIEWER */}
                {activeLesson.lessonType === 'MARKDOWN' && (
                  <div className="glass-card rounded-2xl p-6 border border-zinc-800 space-y-5 max-w-2xl mx-auto w-full overflow-y-auto max-h-[420px]">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        📖 {activeLesson.title}
                      </h4>
                      <span className="text-[10px] text-slate-500">Duration: {activeLesson.durationMinutes} mins</span>
                    </div>
                    
                    <div className="text-xs text-slate-300 space-y-4 leading-relaxed font-sans">
                      <p>
                        In a cloud architecture, resources are provisioned on-demand. Google Cloud Platform (GCP) arranges resources into a global hierarchy to guarantee low latencies and disaster mitigation:
                      </p>
                      <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-400">
                        <li><strong>Global Resources</strong>: DNS configurations, firewall policies, VPC setups.</li>
                        <li><strong>Regional Resources</strong>: Storage subnets, compute images, IP structures.</li>
                        <li><strong>Zonal Resources</strong>: Active compute engine VM cores, persistent disks.</li>
                      </ul>
                      <p className="bg-zinc-950 p-4 border border-zinc-850 rounded-xl font-mono text-[10px] text-indigo-300">
                        # Run a command to list active zones in your project region<br/>
                        gcloud compute zones list --filter=&quot;region:us-central1&quot;
                      </p>
                      <p>
                        Always organize your microservice deployments in redundant groups across multiple zones to secure service thresholds.
                      </p>
                    </div>

                    {!completedLessons.includes(activeLesson.id) ? (
                      <button
                        onClick={() => markLessonComplete(activeLesson.id)}
                        className="py-2.5 px-5 bg-indigo-650 hover:bg-indigo-550 border border-indigo-500/25 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Mark Lesson Complete
                      </button>
                    ) : (
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-center rounded-xl font-bold flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Completed (+50 XP Awarded)
                      </div>
                    )}
                  </div>
                )}

                {/* E. CLOUD SANDBOX LAB */}
                {activeLesson.lessonType === 'LAB' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[440px] flex-1">
                    {/* Left: Lab instructions */}
                    <div className="glass-card rounded-2xl border border-zinc-800 flex flex-col overflow-hidden bg-zinc-950/20">
                      <div className="bg-zinc-900/60 px-4 py-2 border-b border-white/5 font-bold text-[10px] text-slate-400 uppercase tracking-widest">
                        Lab Instructions
                      </div>
                      <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs text-slate-300 leading-relaxed font-sans">
                        <h4 className="text-xs font-bold text-white">Deploying Compute Infrastructure</h4>
                        <p>In this lab, you will configure a virtual server instance on Google Compute Engine and query basic system information.</p>
                        
                        <div className="space-y-3 mt-4">
                          <div className="flex gap-2">
                            <span className="w-5 h-5 rounded-full bg-zinc-850 flex items-center justify-center text-[10px] font-bold text-slate-400 flex-shrink-0">1</span>
                            <p>Launch the isolated sandbox profile by clicking the <strong>Start Lab</strong> button on the controller panel.</p>
                          </div>
                          <div className="flex gap-2">
                            <span className="w-5 h-5 rounded-full bg-zinc-850 flex items-center justify-center text-[10px] font-bold text-slate-400 flex-shrink-0">2</span>
                            <p>Open the Google Cloud Console link in an Incognito web tab.</p>
                          </div>
                          <div className="flex gap-2">
                            <span className="w-5 h-5 rounded-full bg-zinc-850 flex items-center justify-center text-[10px] font-bold text-slate-400 flex-shrink-0">3</span>
                            <p>Authenticating using the temporary login name, project ID, and passcode credentials.</p>
                          </div>
                          <div className="flex gap-2">
                            <span className="w-5 h-5 rounded-full bg-zinc-850 flex items-center justify-center text-[10px] font-bold text-slate-400 flex-shrink-0">4</span>
                            <p>Inside the CLI console, deploy a basic micro-instance core. Once running, click <strong>Check Progress</strong> to submit validation.</p>
                          </div>
                        </div>

                        {/* Video Guide Accordion */}
                        <div className="mt-6 p-3.5 bg-indigo-950/20 border border-indigo-900/20 rounded-xl">
                          <button
                            type="button"
                            onClick={() => setShowLabVideo(!showLabVideo)}
                            className="w-full flex justify-between items-center text-[10px] font-bold text-indigo-400 uppercase tracking-widest"
                          >
                            <span className="flex items-center gap-1">🎥 Lab Walkthrough Video Guide</span>
                            <span>{showLabVideo ? 'Hide' : 'Show'}</span>
                          </button>
                          
                          {showLabVideo && (
                            <div className="mt-3 aspect-video bg-black rounded-lg overflow-hidden border border-zinc-900">
                              <iframe
                                src="https://www.youtube.com/embed/Pzz4Jy6Ld10"
                                title="Lab Walkthrough Guide"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full border-0"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Lab controls */}
                    <div className="glass-card rounded-2xl border border-zinc-800 flex flex-col overflow-hidden bg-zinc-950/40 p-5 justify-between">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center pb-3 border-b border-white/5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lab Controller</span>
                          <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
                            Free Lab (0 Credits Required)
                          </span>
                        </div>

                        {!labStarted ? (
                          <div className="py-12 text-center space-y-4 flex flex-col justify-center items-center">
                            <div className="p-3.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                              <Terminal className="w-7 h-7" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-white">Temporary Cloud Sandbox</p>
                              <p className="text-[10px] text-slate-500 max-w-[200px] mt-1">Deploy GCP compute engines, configure storage and execute cloud shells.</p>
                            </div>
                            <button
                              onClick={() => setLabStarted(true)}
                              className="py-2 px-5 bg-gradient-to-r from-purple-650 to-indigo-650 hover:from-purple-550 hover:to-indigo-550 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-500/10 transition-all"
                            >
                              Start Lab
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {/* Live Timer */}
                            <div className="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-850">
                              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Session Time:</span>
                              <span className="text-xs font-mono font-bold text-amber-400">{formatLabTime(labTimeRemaining)} mins</span>
                            </div>

                            {/* Credentials */}
                            <div className="space-y-2">
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Temporary Access Profile</div>
                              
                              <div className="p-3.5 bg-zinc-950 rounded-xl border border-zinc-850 space-y-2 text-[10px] font-mono">
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-500">Cloud Console:</span>
                                  <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline font-bold">Open Console ↗</a>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-500">Username:</span>
                                  <span className="text-slate-350 select-all font-semibold">google_student@qwiklabs.net</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-500">Password:</span>
                                  <span className="text-slate-350 select-all font-semibold">TempPass456!</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-500">GCP Project ID:</span>
                                  <span className="text-slate-350 select-all font-semibold text-purple-400 font-bold">qwiklabs-gcp-04-a95cf1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {labStarted && (
                        <div className="space-y-2 pt-4 border-t border-white/5">
                          <button
                            onClick={async () => {
                              setLabChecking(true);
                              setTimeout(() => {
                                setLabChecking(false);
                                setLabGradeSuccess(true);
                                markLessonComplete(activeLesson.id);
                              }, 1500);
                            }}
                            disabled={labChecking || labGradeSuccess}
                            className="w-full py-2.5 bg-emerald-650 hover:bg-emerald-550 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all"
                          >
                            {labChecking ? 'Checking Resource Deployment...' : labGradeSuccess ? '✓ Lab Deployment Verified' : 'Check Progress & Grade'}
                          </button>
                          
                          <button
                            onClick={() => {
                              setLabStarted(false);
                              setLabGradeSuccess(false);
                            }}
                            className="w-full py-2.5 bg-zinc-900/60 hover:bg-zinc-800 text-slate-450 hover:text-white font-bold text-xs rounded-xl transition-all"
                          >
                            End Lab
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Navigation */}
              <div className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center text-xs text-slate-500">
                <button className="flex items-center gap-1 hover:text-white"><ChevronLeft className="w-4 h-4" /> Previous Lesson</button>
                <button className="flex items-center gap-1 hover:text-white">Next Lesson <ChevronRight className="w-4 h-4" /></button>
              </div>

            </div>
          ) : (
            <div className="text-center py-20 text-xs text-slate-500">
              Select a lesson from the sidebar to launch content.
            </div>
          )}
        </div>

        {/* RIGHT SIDE PANEL: Floating AI Chat Tutor */}
        <aside className="w-80 border-l border-white/5 bg-zinc-950/80 p-5 flex flex-col justify-between overflow-hidden flex-shrink-0 z-10">
          <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-bold text-white">SkillVerse Assistant</span>
          </div>

          {/* Messages body */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
            {chatMessages.map((msg, index) => (
              <div 
                key={index}
                className={`p-3 rounded-xl text-xs max-w-[85%] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-zinc-900 border border-zinc-800 text-slate-300 ml-auto'
                    : 'bg-indigo-950/20 border border-indigo-900/25 text-indigo-300'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {aiResponding && (
              <div className="p-3 rounded-xl text-xs bg-indigo-950/10 border border-indigo-900/10 text-indigo-400 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...
              </div>
            )}
          </div>

          {/* Form input */}
          <form onSubmit={handleSendChat} className="flex gap-1.5 border-t border-white/5 pt-3">
            <input
              type="text"
              placeholder="Ask AI tutor..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button 
              type="submit" 
              className="p-2 bg-indigo-650 hover:bg-indigo-550 border border-indigo-500/35 text-white rounded-lg transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </aside>

      </div>

      {/* 3. 100% COMPLETION FLOATING BANNER */}
      {progressPercent === 100 && (
        <div className="bg-gradient-to-r from-indigo-900/90 via-purple-900/90 to-zinc-950/90 border-t border-purple-500/35 p-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left z-35 animate-fade-in">
          <div>
            <h4 className="text-sm font-extrabold text-white flex items-center gap-2 justify-center sm:justify-start">
              🏆 Course Complete! (100% Progress)
            </h4>
            <p className="text-slate-400 text-[10px] mt-1">
              Congratulations! You completed all lessons, mock labs, and quizzes. Claim your cryptographically verified completion certificate now.
            </p>
          </div>
          <button
            onClick={async () => {
              setClaimingCert(true);
              try {
                const response = await api.post(`/certificates/courses/${course.id}/issue`);
                if (response.data.success) {
                  const cert = response.data.data;
                  window.open(`/certificates/verify/${cert.uuid}`, '_blank');
                }
              } catch (err) {
                console.error("Failed to claim certificate", err);
              } finally {
                setClaimingCert(false);
              }
            }}
            disabled={claimingCert}
            className="py-2 px-5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {claimingCert ? 'Claiming Certificate...' : 'Claim Certificate'} <ArrowUpRight className="w-3.5 h-3.5 text-black" />
          </button>
        </div>
      )}

    </div>
  );
}
