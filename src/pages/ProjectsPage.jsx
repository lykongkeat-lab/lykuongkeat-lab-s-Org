import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  FolderGit2,
  ExternalLink,
  Github,
  Calendar,
  MapPin,
  Sparkles,
  ArrowRight,
  Layers,
  CheckCircle2,
  FileText
} from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../lib/AuthContext';
import { useLanguage } from '../lib/LanguageContext';
import { getSiteSettings, getCVData } from '../lib/api';

const STATUS_STYLES = {
  live: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  shipped: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-sky-300 dark:border-blue-800/60',
  in_progress: 'bg-[#efe4c8] text-[#6b4c1b] border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  open_source: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/60',
  archived: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700',
};

const STATUS_LABELS = {
  live: 'Live',
  shipped: 'Shipped',
  in_progress: 'In Progress',
  open_source: 'Open Source',
  archived: 'Archived',
};

function parseTags(tech) {
  if (Array.isArray(tech)) return tech.map((s) => String(s).trim()).filter(Boolean);
  if (typeof tech === 'string') return tech.split(',').map((s) => s.trim()).filter(Boolean);
  return [];
}

function parseHighlights(highlights) {
  if (Array.isArray(highlights)) return highlights.map((s) => String(s).trim()).filter(Boolean);
  if (typeof highlights === 'string') return highlights.split('\n').map((s) => s.trim()).filter(Boolean);
  return [];
}

export default function ProjectsPage() {
  const { user, isAdmin } = useAuth();
  const { t } = useLanguage();

  const [data, setData] = useState(null);
  const [cvSections, setCvSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('all'); // 'all' | 'projects' | 'experience'
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const [projectSettings, cvRes] = await Promise.all([
          getSiteSettings('projects'),
          getCVData({ includeHidden: false }),
        ]);

        if (mounted) {
          setData(projectSettings || null);
          setCvSections(cvRes || []);
        }
      } catch (err) {
        console.error('Error loading projects & experience:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const projects = useMemo(
    () => (Array.isArray(data?.projects) ? data.projects : []),
    [data]
  );

  const customExperience = useMemo(
    () => (Array.isArray(data?.experience) ? data.experience : []),
    [data]
  );

  const syncFromCV = data?.sync_cv_experience !== false;

  // Automatically extract Work/Experience sections from CV when enabled
  const cvExperience = useMemo(() => {
    if (!syncFromCV) return [];
    const expSections = cvSections.filter((sec) => {
      const k = `${sec.key || ''} ${sec.title || ''} ${sec.icon || ''}`.toLowerCase();
      return (
        k.includes('experience') ||
        k.includes('work') ||
        k.includes('career') ||
        k.includes('briefcase')
      );
    });

    const items = [];
    expSections.forEach((sec) => {
      (sec.items || []).forEach((item) => {
        items.push({
          id: `cv-${item.id}`,
          role: item.label,
          company: '',
          period: item.subtitle || '',
          location: '',
          summary: item.value || '',
          url: item.url || '',
          tech: [],
          fromCV: true,
        });
      });
    });
    return items;
  }, [cvSections, syncFromCV]);

  const experienceList = useMemo(() => {
    if (customExperience.length > 0 && cvExperience.length > 0) {
      return [...customExperience, ...cvExperience];
    }
    return customExperience.length > 0 ? customExperience : cvExperience;
  }, [customExperience, cvExperience]);

  // Distinct project categories for quick filtering
  const categories = useMemo(() => {
    const set = new Set();
    projects.forEach((p) => {
      if (p.category && p.category.trim()) set.add(p.category.trim());
    });
    return Array.from(set);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const list =
      activeCategory === 'all'
        ? projects
        : projects.filter((p) => (p.category || '').trim() === activeCategory);

    // Put featured projects first while preserving user ordering
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [projects, activeCategory]);

  const showProjects = activeView === 'all' || activeView === 'projects';
  const showExperience = activeView === 'all' || activeView === 'experience';

  const heroBadge = data?.hero_badge || t('projects_badge');
  const heroTitle1 = data?.hero_title_1 || t('projects_title_1');
  const heroTitle2 = data?.hero_title_2 || t('projects_title_2');
  const heroSubtitle = data?.hero_subtitle || t('projects_subtitle');

  return (
    <Layout>
      <div className="space-y-10">
        {/* Hero Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#efe4c8] px-3.5 py-1.5 text-xs font-semibold text-[#6b4c1b] shadow-2xs dark:bg-amber-950/60 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5 text-[#7c581f] dark:text-amber-400" />
              {heroBadge}
            </span>

            {user && isAdmin && (
              <Link
                to="/admin/projects"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d5dae5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0d47e1] transition hover:border-[#0d47e1] dark:border-neutral-700 dark:bg-neutral-900 dark:text-[#3cd0a8]"
              >
                {t('projects_manage_link')}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-[1.2]">
            <span className="block text-[#111318] dark:text-white">{heroTitle1}</span>
            <span className="block text-[#0d47e1] dark:text-[#38bdf8]">{heroTitle2}</span>
          </h1>

          <p className="pt-1 text-base sm:text-lg leading-relaxed text-[#2c313c] dark:text-neutral-400">
            {heroSubtitle}
          </p>

          {/* Blue -> Teal -> Orange Gradient Divider */}
          <div className="pt-4">
            <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-[#1d4ed8] via-[#10b981] to-[#d9822b]" />
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-xl border border-[#e2e5ec] bg-[#ffffff] p-1 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
            {[
              { key: 'all', label: t('projects_filter_all'), count: projects.length + experienceList.length },
              { key: 'projects', label: t('projects_filter_projects'), count: projects.length },
              { key: 'experience', label: t('projects_filter_experience'), count: experienceList.length },
            ].map((tab) => {
              const isActive = activeView === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveView(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#1d63ed] via-[#1595d6] to-[#2eb886] text-white shadow-2xs'
                      : 'text-[#3f4654] hover:bg-slate-100 hover:text-[#0d47e1] dark:text-neutral-300 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono tabular-nums rounded-md px-1.5 py-0.5 text-[10px] ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-neutral-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {showProjects && categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  activeCategory === 'all'
                    ? 'border-[#0d47e1] bg-[#0d47e1]/10 text-[#0d47e1] dark:border-[#3cd0a8] dark:bg-[#3cd0a8]/15 dark:text-[#3cd0a8]'
                    : 'border-[#e2e5ec] bg-white text-[#4a5162] hover:border-[#0d47e1] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400'
                }`}
              >
                {t('projects_filter_all')}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    activeCategory === cat
                      ? 'border-[#0d47e1] bg-[#0d47e1]/10 text-[#0d47e1] dark:border-[#3cd0a8] dark:bg-[#3cd0a8]/15 dark:text-[#3cd0a8]'
                      : 'border-[#e2e5ec] bg-white text-[#4a5162] hover:border-[#0d47e1] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-[#e2e5ec] bg-white dark:border-neutral-800 dark:bg-neutral-900"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {/* Projects Section */}
            {showProjects && (
              <section className="space-y-5">
                <div className="flex items-center gap-3 border-b border-[#e2e5ec] pb-3 dark:border-neutral-800">
                  <div className="rounded-lg bg-gradient-to-br from-[#2bb8d6] to-[#3cd0a8] p-2 text-[#061946]">
                    <FolderGit2 className="h-5 w-5" />
                  </div>
                  <h2 className="text-2xl font-bold text-[#111318] dark:text-white">
                    {t('projects_section_title')}{' '}
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-500">
                      ({filteredProjects.length})
                    </span>
                  </h2>
                </div>

                {filteredProjects.length === 0 ? (
                  <div className="rounded-2xl border border-[#e2e5ec] bg-white p-10 text-center shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
                    <FolderGit2 className="mx-auto mb-2.5 h-8 w-8 text-[#0d47e1] dark:text-[#3cd0a8]" />
                    <h3 className="text-base font-bold text-[#111318] dark:text-white">
                      {t('projects_empty_title')}
                    </h3>
                    <p className="mt-1 text-sm text-[#4a5162] dark:text-neutral-400">
                      {t('projects_empty_desc')}
                    </p>
                    {user && isAdmin && (
                      <Link
                        to="/admin/projects"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1d63ed] via-[#1595d6] to-[#2eb886] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-110"
                      >
                        {t('projects_manage_link')}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {filteredProjects.map((project, idx) => {
                      const tags = parseTags(project.tech);
                      const highlights = parseHighlights(project.highlights);
                      const statusKey = project.status || 'shipped';
                      const isFeaturedWide = Boolean(project.featured && idx === 0 && filteredProjects.length > 1);

                      return (
                        <article
                          key={project.id || idx}
                          className={`group flex flex-col overflow-hidden rounded-2xl border border-[#e2e5ec] bg-white shadow-2xs transition hover:border-[#1d63ed]/50 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700 ${
                            isFeaturedWide ? 'md:col-span-2' : ''
                          }`}
                        >
                          {project.cover_url ? (
                            <div
                              className={`relative overflow-hidden bg-slate-100 dark:bg-neutral-800 ${
                                isFeaturedWide ? 'h-56 sm:h-64' : 'h-44'
                              }`}
                            >
                              <img
                                src={project.cover_url}
                                alt={project.title}
                                loading={idx === 0 ? 'eager' : 'lazy'}
                                decoding="async"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                                {project.featured && (
                                  <span className="rounded-md bg-gradient-to-r from-[#1d63ed] to-[#2eb886] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-xs">
                                    {t('featured_badge')}
                                  </span>
                                )}
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[11px] font-bold shadow-2xs ${
                                    STATUS_STYLES[statusKey] || STATUS_STYLES.shipped
                                  }`}
                                >
                                  {STATUS_LABELS[statusKey] || statusKey}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between border-b border-[#e2e5ec] bg-gradient-to-r from-[#061946] via-[#0b2a6b] to-[#11457d] px-5 py-3.5 text-white dark:border-neutral-800">
                              <div className="flex items-center gap-2">
                                <Layers className="h-4 w-4 text-[#3cd0a8]" />
                                <span className="text-xs font-semibold text-slate-200">
                                  {project.category || 'Engineering Project'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {project.featured && (
                                  <span className="rounded-md bg-[#3cd0a8] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#061946]">
                                    {t('featured_badge')}
                                  </span>
                                )}
                                <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
                                  {STATUS_LABELS[statusKey] || statusKey}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="flex flex-1 flex-col p-6 space-y-3">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              {project.category && project.cover_url && (
                                <span className="rounded-md bg-[#efe4c8] px-2 py-0.5 font-semibold text-[#6b4c1b] dark:bg-neutral-800 dark:text-[#3cd0a8]">
                                  {project.category}
                                </span>
                              )}
                              {project.period && (
                                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#5a6275] dark:text-neutral-400">
                                  <Calendar className="h-3 w-3 text-[#0d47e1] dark:text-[#3cd0a8]" />
                                  {project.period}
                                </span>
                              )}
                              {project.role && (
                                <span className="font-medium text-[#0d47e1] dark:text-[#38bdf8]">
                                  • {project.role}
                                </span>
                              )}
                            </div>

                            <h3 className="text-lg sm:text-xl font-bold text-[#111318] transition group-hover:text-[#0d47e1] dark:text-white dark:group-hover:text-[#38bdf8]">
                              {project.title}
                            </h3>

                            {project.description && (
                              <p className="text-sm leading-relaxed text-[#2c313c] dark:text-neutral-300 whitespace-pre-line">
                                {project.description}
                              </p>
                            )}

                            {highlights.length > 0 && (
                              <div className="space-y-1.5 pt-1">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6b4c1b] dark:text-neutral-400">
                                  {t('projects_highlights')}
                                </p>
                                <ul className="space-y-1">
                                  {highlights.map((item, hIdx) => (
                                    <li
                                      key={hIdx}
                                      className="flex items-start gap-2 text-xs text-[#2c313c] dark:text-neutral-300"
                                    >
                                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10b981]" />
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-2">
                                {tags.map((tech, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className="rounded-md border border-[#d5dae5] bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#2c313c] dark:border-neutral-700 dark:bg-neutral-800/70 dark:text-neutral-300"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            )}

                            {(project.live_url || project.repo_url) && (
                              <div className="mt-auto flex flex-wrap items-center gap-2.5 border-t border-[#e2e5ec] pt-4 dark:border-neutral-800">
                                {project.live_url && (
                                  <a
                                    href={project.live_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1d63ed] via-[#1595d6] to-[#2eb886] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-110"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    {t('projects_live_demo')}
                                  </a>
                                )}
                                {project.repo_url && (
                                  <a
                                    href={project.repo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5dae5] bg-white px-3.5 py-2 text-xs font-bold text-[#111318] transition hover:border-[#0d47e1] hover:text-[#0d47e1] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:border-[#3cd0a8]"
                                  >
                                    <Github className="h-3.5 w-3.5" />
                                    {t('projects_source_code')}
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Experience Section */}
            {showExperience && (
              <section className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e5ec] pb-3 dark:border-neutral-800">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-gradient-to-br from-[#2bb8d6] to-[#3cd0a8] p-2 text-[#061946]">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <h2 className="text-2xl font-bold text-[#111318] dark:text-white">
                      {t('projects_experience_title')}{' '}
                      <span className="font-mono tabular-nums text-sm font-semibold text-slate-500">
                        ({experienceList.length})
                      </span>
                    </h2>
                  </div>

                  {cvExperience.length > 0 && (
                    <Link
                      to="/cv"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0d47e1] hover:underline dark:text-[#3cd0a8]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {t('projects_source_cv_note')}
                    </Link>
                  )}
                </div>

                {experienceList.length === 0 ? (
                  <div className="rounded-2xl border border-[#e2e5ec] bg-white p-10 text-center shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
                    <Briefcase className="mx-auto mb-2.5 h-8 w-8 text-[#0d47e1] dark:text-[#3cd0a8]" />
                    <h3 className="text-base font-bold text-[#111318] dark:text-white">
                      {t('projects_exp_empty_title')}
                    </h3>
                    <p className="mt-1 text-sm text-[#4a5162] dark:text-neutral-400">
                      {t('projects_exp_empty_desc')}
                    </p>
                  </div>
                ) : (
                  <div className="relative space-y-5 pl-6 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-[#1d63ed] before:via-[#1595d6] before:to-[#2eb886]">
                    {experienceList.map((exp, idx) => {
                      const tags = parseTags(exp.tech);
                      return (
                        <div
                          key={exp.id || idx}
                          className="relative rounded-2xl border border-[#e2e5ec] bg-white p-5 sm:p-6 shadow-2xs transition hover:border-[#1d63ed]/50 hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute -left-[22px] top-6 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#0d47e1] shadow-xs dark:border-neutral-950 dark:bg-[#3cd0a8]"
                          />

                          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base sm:text-lg font-bold text-[#111318] dark:text-white">
                                  {exp.role}
                                </h3>
                                {exp.url && (
                                  <a
                                    href={exp.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#0d47e1] hover:text-[#1d63ed] dark:text-[#3cd0a8]"
                                    aria-label={exp.role}
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                )}
                              </div>
                              {(exp.company || exp.location) && (
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#0d47e1] dark:text-[#38bdf8]">
                                  {exp.company && <span>{exp.company}</span>}
                                  {exp.location && (
                                    <span className="inline-flex items-center gap-1 text-[#5a6275] dark:text-neutral-400">
                                      <MapPin className="h-3 w-3" />
                                      {exp.location}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            {exp.period && (
                              <span className="inline-flex w-fit items-center gap-1 rounded-md bg-[#efe4c8] px-2.5 py-0.5 font-mono tabular-nums text-[11px] font-bold text-[#6b4c1b] dark:bg-neutral-800 dark:text-[#3cd0a8]">
                                <Calendar className="h-3 w-3" />
                                {exp.period}
                              </span>
                            )}
                          </div>

                          {exp.summary && (
                            <p className="mt-3 text-sm leading-relaxed text-[#2c313c] dark:text-neutral-300 whitespace-pre-line">
                              {exp.summary}
                            </p>
                          )}

                          {tags.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {tags.map((tech, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="rounded-md border border-[#d5dae5] bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#2c313c] dark:border-neutral-700 dark:bg-neutral-800/70 dark:text-neutral-300"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Bottom CTA Banner */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl border border-[#e2e5ec] bg-white p-7 shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
              <div className="space-y-1 text-center sm:text-left">
                <h3 className="text-lg font-bold text-[#111318] dark:text-white">
                  {t('projects_cta_title')}
                </h3>
                <p className="text-xs font-medium text-[#4a5162] dark:text-neutral-400">
                  {t('projects_cta_desc')}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
                <Link
                  to="/cv"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5dae5] bg-white px-4 py-2.5 text-xs font-bold text-[#111318] transition hover:border-[#0d47e1] hover:text-[#0d47e1] dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {t('projects_view_cv')}
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1d63ed] via-[#1595d6] to-[#2eb886] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
                >
                  {t('get_in_touch')}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
