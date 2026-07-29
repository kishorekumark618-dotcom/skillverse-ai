'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Terminal, Sparkles, BookOpen, Layers, Award, Users, Search, 
  ArrowRight, ShieldCheck, MessageSquareCode, BadgeAlert, BrainCircuit,
  Map, Star, CheckCircle, ChevronDown, Send, Settings
} from 'lucide-react';
import { usePreferences } from '@/context/PreferencesContext';

export default function LandingPage() {
  const { openPreferencesModal } = usePreferences();
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const featuredCourses = [
    {
      title: "Mastering Java 21 & Advanced Core APIs",
      category: "Software Engineering",
      duration: "14 hours",
      rating: 4.9,
      students: "12,400+",
      level: "Intermediate",
      gradient: "from-blue-600 to-indigo-600"
    },
    {
      title: "Spring Boot 3.3 Microservices Architecture",
      category: "Backend Development",
      duration: "20 hours",
      rating: 4.8,
      students: "8,900+",
      level: "Advanced",
      gradient: "from-indigo-600 to-purple-600"
    },
    {
      title: "Docker & Kubernetes for Cloud Architects",
      category: "DevOps & Cloud",
      duration: "12 hours",
      rating: 4.9,
      students: "15,100+",
      level: "Intermediate",
      gradient: "from-purple-600 to-pink-600"
    }
  ];

  const popularPaths = [
    {
      title: "Java Full-Stack Developer",
      steps: ["Java 21", "Spring Boot 3", "JPA / Hibernate", "React", "Docker", "AWS"],
      badge: "Industry Standard",
      xp: "2,500 XP"
    },
    {
      title: "Cloud Native Devops Engineer",
      steps: ["Linux Admin", "Docker Engine", "Kubernetes Orchestration", "CI/CD Actions", "Prometheus", "Terraform"],
      badge: "In Demand",
      xp: "3,000 XP"
    }
  ];

  const faqs = [
    {
      q: "What makes SkillVerse different from other learning platforms?",
      a: "SkillVerse integrates sandboxed coding playgrounds directly within your curriculum alongside a private AI Tutor. You write real code, run execution tests, receive instant AI debugging logs, and explore AI-generated personalized roadmaps."
    },
    {
      q: "Do I get official certificates after completing courses?",
      a: "Yes! Every course and learning path awards an encrypted PDF certificate featuring a unique Verification ID, dynamic digital signatures, and direct LinkedIn sharing capability."
    },
    {
      q: "Can I try the platform for free?",
      a: "Absolutely. We offer a starter tier allowing you to preview lessons, complete beginner-level assessments, and access standard coding sandboxes."
    }
  ];

  const toggleFaq = (index: number) => {
    setFaqOpen(faqOpen === index ? null : index);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col">
      {/* 1. NAVIGATION BAR */}
      <nav className="glass fixed top-0 w-full z-50 border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
            <Terminal className="w-5 h-5 text-indigo-400" />
          </div>
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            SkillVerse
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#courses" className="hover:text-white transition-colors">Courses</a>
          <a href="#paths" className="hover:text-white transition-colors">Learning Paths</a>
          <a href="#ai-features" className="hover:text-white transition-colors">AI Tutor</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openPreferencesModal}
            className="p-2 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-slate-300 hover:text-white border border-zinc-800 transition-colors flex items-center gap-1.5 text-xs font-semibold"
            title="Open Preferences"
          >
            <Settings className="w-4 h-4 text-indigo-400" />
            <span className="hidden sm:inline">Preferences</span>
          </button>
          <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link href="/register" className="text-sm font-medium bg-indigo-650 hover:bg-indigo-550 text-white py-2 px-4 rounded-xl border border-indigo-500/35 transition-all">
            Get Started
          </Link>
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <section className="relative pt-32 pb-20 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden">
        {/* Glow Spheres */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5" /> SkillVerse Platform
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white max-w-4xl leading-tight text-center">
          SkillVerse – <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Intelligent Learning, Practice & Certification</span>
        </h1>
        
        <p className="text-slate-400 text-base md:text-lg max-w-2xl mt-6 text-center">
          Empowering software engineers with real-time AI tutoring, interactive execution sandboxes, YouTube video playlists, and cryptographically verified certifications.
        </p>

        {/* Global Search Bar */}
        <div className="w-full max-w-lg mt-8 relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search Courses (e.g. Spring Boot, Docker, React, Python)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-32 py-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all text-sm glass"
          />
          <button className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-5 rounded-xl transition-colors">
            Search
          </button>
        </div>

        {/* Dynamic Metric Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 w-full max-w-4xl">
          <div className="p-4 rounded-2xl glass border border-white/5 flex flex-col items-center">
            <BookOpen className="w-6 h-6 text-indigo-400 mb-2" />
            <div className="text-xl font-bold text-white">120+</div>
            <div className="text-xs text-slate-400">Expert Courses</div>
          </div>
          <div className="p-4 rounded-2xl glass border border-white/5 flex flex-col items-center">
            <Layers className="w-6 h-6 text-purple-400 mb-2" />
            <div className="text-xl font-bold text-white">45+</div>
            <div className="text-xs text-slate-400">Learning Paths</div>
          </div>
          <div className="p-4 rounded-2xl glass border border-white/5 flex flex-col items-center">
            <Award className="w-6 h-6 text-pink-400 mb-2" />
            <div className="text-xl font-bold text-white">100%</div>
            <div className="text-xs text-slate-400">Verified Certificates</div>
          </div>
          <div className="p-4 rounded-2xl glass border border-white/5 flex flex-col items-center">
            <Users className="w-6 h-6 text-emerald-400 mb-2" />
            <div className="text-xl font-bold text-white">50k+</div>
            <div className="text-xs text-slate-400">Active Engineers</div>
          </div>
        </div>
      </section>

      {/* 3. PARTNERS / COMPANIES */}
      <section className="border-y border-white/5 py-8 bg-zinc-900/10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-6">TRUSTED BY TEAMS AND HIRE PARTNERS AT</p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-40 grayscale contrast-200">
            <span className="text-lg font-extrabold tracking-wider">MICROSOFT</span>
            <span className="text-lg font-extrabold tracking-wider">AMAZON</span>
            <span className="text-lg font-extrabold tracking-wider">GOOGLE</span>
            <span className="text-lg font-extrabold tracking-wider">ACCENTURE</span>
            <span className="text-lg font-extrabold tracking-wider">IBM</span>
          </div>
        </div>
      </section>

      {/* 4. FEATURED COURSES */}
      <section id="courses" className="py-20 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Featured Courses</h2>
            <p className="text-slate-400 text-sm mt-1">Acquire real-world capabilities through specialized curriculum</p>
          </div>
          <Link href="/register" className="hidden sm:flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
            Browse All Courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredCourses.map((course, idx) => (
            <div key={idx} className="glass-card rounded-2xl p-6 flex flex-col justify-between group hover:border-indigo-500/30 transition-all duration-300 relative overflow-hidden">
              <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${course.gradient}`} />
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/25">
                  {course.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-4 leading-snug group-hover:text-indigo-300 transition-colors">
                  {course.title}
                </h3>
                <div className="flex items-center gap-4 text-xs text-slate-400 mt-4">
                  <span className="flex items-center gap-1">⏱️ {course.duration}</span>
                  <span className="flex items-center gap-1">📊 {course.level}</span>
                </div>
              </div>
              <div className="border-t border-white/5 pt-4 mt-6 flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-300">{course.students} students</span>
                <span className="flex items-center gap-1 text-xs text-amber-400 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" /> {course.rating}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. POPULAR LEARNING PATHS */}
      <section id="paths" className="py-20 px-6 md:px-12 bg-zinc-950/40 w-full border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Popular Learning Paths</h2>
            <p className="text-slate-400 text-sm mt-1">Guided modular pathways from absolute basics to career certification</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {popularPaths.map((path, idx) => (
              <div key={idx} className="glass-card rounded-2xl p-8 relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-[10px] uppercase font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 py-1 px-3 rounded-full">
                      {path.badge}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-3">{path.title}</h3>
                  </div>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                    {path.xp}
                  </span>
                </div>

                <div className="flex flex-col gap-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-800">
                  {path.steps.map((step, sIdx) => (
                    <div key={sIdx} className="flex items-center gap-4 relative z-10">
                      <div className="w-6 h-6 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-[10px] font-bold text-indigo-400">
                        {sIdx + 1}
                      </div>
                      <span className="text-sm font-medium text-slate-300">{step}</span>
                    </div>
                  ))}
                </div>

                <Link href="/register" className="w-full mt-6 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-medium rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5">
                  Enroll in Path <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. AI FEATURES */}
      <section id="ai-features" className="py-20 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-1 px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs font-bold text-purple-400 mb-4">
              <BrainCircuit className="w-3.5 h-3.5" /> AI Engine Core
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
              An Embedded AI Mentor That Reads Your Code
            </h2>
            <p className="text-slate-400 text-sm mt-4 leading-relaxed">
              SkillVerse includes a contextual Large Language Model integration that reviews your assignments, builds customized roadmaps, generates flashcards, conducts mock interviews, and answers codebase questions.
            </p>

            <div className="space-y-4 mt-8">
              <div className="flex gap-4">
                <div className="p-2.5 h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <MessageSquareCode className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Dynamic Code Review</h4>
                  <p className="text-xs text-slate-400 mt-1">Get precise lines-of-code debugging suggestions directly in the sandbox IDE.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="p-2.5 h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <Map className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Skill Gap Roadmap</h4>
                  <p className="text-xs text-slate-400 mt-1">Input your career goal and current skills to obtain an AI-generated learning agenda.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 relative glow-purple border border-white/10">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold text-white">AI Tutor Session</span>
              </div>
              <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 py-0.5 px-2 rounded">online</span>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-800 text-slate-400">
                <span className="text-indigo-400">User:</span> How do I map a many-to-many relationship using Hibernate in Spring Boot?
              </div>
              <div className="p-3 bg-indigo-950/20 rounded-xl border border-indigo-900/25 text-indigo-300">
                <span className="text-purple-400 font-bold">AI Tutor:</span> Use `@ManyToMany` alongside `@JoinTable`. For example:<br/>
                <code className="text-slate-300 block bg-black/40 p-2 rounded mt-2 border border-white/5 leading-relaxed">
                  @ManyToMany<br/>
                  @JoinTable(<br/>
                  &nbsp;&nbsp;name = &quot;user_roles&quot;,<br/>
                  &nbsp;&nbsp;joinColumns = @JoinColumn(name = &quot;user_id&quot;),<br/>
                  &nbsp;&nbsp;inverseJoinColumns = @JoinColumn(name = &quot;role_id&quot;)<br/>
                  )
                </code>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PRICING */}
      <section id="pricing" className="py-20 px-6 md:px-12 bg-zinc-950/40 border-y border-white/5 w-full">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Transparent Pricing</h2>
            <p className="text-slate-400 text-sm mt-1">Unlock cloud sandboxes, AI tokens, and verified certifications</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free Tier */}
            <div className="glass-card rounded-2xl p-8 flex flex-col justify-between border border-white/5">
              <div>
                <h3 className="text-lg font-bold text-white">Basic Access</h3>
                <p className="text-xs text-slate-400 mt-1">Test the waters and learn basics</p>
                <div className="text-3xl font-extrabold text-white mt-4">$0 <span className="text-xs font-normal text-slate-400">/ forever</span></div>
                
                <ul className="space-y-3 mt-6 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Free Course Catalog</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Standard Lesson Viewing</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Public Forum Discussions</li>
                  <li className="text-slate-500 flex items-center gap-2">❌ Sandbox Coding IDE</li>
                  <li className="text-slate-500 flex items-center gap-2">❌ Personalized AI Tutor Chats</li>
                </ul>
              </div>
              <Link href="/register" className="w-full py-3 mt-8 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold rounded-xl text-xs text-center border border-zinc-800 transition-colors">
                Start Free Sandbox
              </Link>
            </div>

            {/* Premium Tier */}
            <div className="glass-card rounded-2xl p-8 flex flex-col justify-between border border-indigo-500/35 relative glow-indigo">
              <div className="absolute -top-3 right-6 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[9px] font-bold uppercase tracking-wider py-1 px-3.5 rounded-full border border-indigo-400">
                RECOMMENDED
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Forge Pro</h3>
                <p className="text-xs text-slate-400 mt-1">Unlock all premium developer features</p>
                <div className="text-3xl font-extrabold text-white mt-4">$29 <span className="text-xs font-normal text-slate-400">/ month</span></div>

                <ul className="space-y-3 mt-6 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> All Basic Features Included</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> Coding Playgrounds & Docker Sandboxes</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> Unlimited AI Tutor Queries & Reviews</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> Verified PDF Certifications</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> Multi-device and Priority Support</li>
                </ul>
              </div>
              <Link href="/register" className="w-full py-3 mt-8 bg-gradient-to-r from-indigo-600 to-purple-650 hover:from-indigo-500 hover:to-purple-550 text-white font-semibold rounded-xl text-xs text-center transition-colors">
                Join Forge Pro
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="py-20 px-6 md:px-12 max-w-4xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">Frequently Asked Questions</h2>
          <p className="text-slate-400 text-sm mt-1">Everything you need to know about SkillVerse</p>
        </div>

        <div className="space-y-4 max-w-3xl mx-auto">
          {faqs.map((faq, idx) => (
            <div key={idx} className="glass-card rounded-2xl overflow-hidden border border-white/5 transition-all">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full p-6 text-left flex justify-between items-center gap-4 hover:bg-white/5 transition-colors"
              >
                <span className="font-bold text-white text-sm md:text-base">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-indigo-400 transition-transform duration-300 ${faqOpen === idx ? 'rotate-180' : ''}`} />
              </button>
              {faqOpen === idx && (
                <div className="px-6 pb-6 text-slate-400 text-xs md:text-sm leading-relaxed border-t border-white/5 pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 9. NEWSLETTER / CTA */}
      <section className="py-20 px-6 md:px-12 max-w-5xl mx-auto text-center border-t border-white/5">
        <div className="glass-card rounded-3xl p-10 md:p-16 relative overflow-hidden glow-purple">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
          <h2 className="text-2xl md:text-4xl font-extrabold text-white">Join Thousands of Engineers Today</h2>
          <p className="text-slate-400 text-sm mt-3 max-w-lg mx-auto">
            Subscribe to receive weekly code challenges, tech roadmap updates, and instant sandbox access.
          </p>

          {newsletterSubscribed ? (
            <div className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-xs font-bold">
              <CheckCircle className="w-4 h-4" /> Thank you for subscribing to SkillVerse engineering updates!
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your work email..."
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 px-4 py-3 bg-black/60 border border-zinc-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5">
                Subscribe <Send className="w-3 h-3" />
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="bg-black py-8 border-t border-white/5 mt-auto w-full text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-indigo-400" />
            <span className="font-bold text-white">SkillVerse</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} SkillVerse. All rights reserved. Built for modern builders.
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
