import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  Check,
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink,
  FolderGit2,
  Briefcase,
  Upload,
  Image as ImageIcon,
  X,
  Star,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  getSiteSettings,
  updateSiteSettings,
  uploadMediaFile,
  getMediaList
} from '../../lib/api';

const DEFAULT_SETTINGS = {
  hero_badge: 'Portfolio & Experience',
  hero_title_1: 'Selected projects,',
  hero_title_2: 'and engineering experience',
  hero_subtitle:
    'Real-world systems, web applications, open-source tools, and production roles I have built and worked on.',
  sync_cv_experience: true,
  projects: [],
  experience: [],
};

const EMPTY_PROJECT = () => ({
  id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  title: '',
  category: 'Web Application',
  role: '',
  period: '',
  status: 'shipped',
  featured: false,
  cover_url: '',
  description: '',
  highlights: '',
  tech: '',
  live_url: '',
  repo_url: '',
});

const EMPTY_EXPERIENCE = () => ({
  id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  role: '',
  company: '',
  period: '',
  location: '',
  summary: '',
  tech: '',
  url: '',
});

export default function ProjectsAdmin() {
  const [data, setData] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ state: 'idle', message: '' });

  // Cover image upload / media library picker state
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [pickerIndex, setPickerIndex] = useState(null);
  const [mediaImages, setMediaImages] = useState([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const fileInputRef = useRef(null);
  const activeUploadIndexRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    getSiteSettings('projects')
      .then((res) => {
        if (mounted && res) {
          setData({
            ...DEFAULT_SETTINGS,
            ...res,
            projects: Array.isArray(res.projects) ? res.projects : [],
            experience: Array.isArray(res.experience) ? res.experience : [],
            sync_cv_experience: res.sync_cv_experience !== false,
          });
        }
      })
      .catch((err) => console.error('Error loading projects settings:', err))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const updateProject = (index, field, value) => {
    setData((prev) => {
      const next = [...prev.projects];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, projects: next };
    });
  };

  const addProject = () => {
    setData((prev) => ({
      ...prev,
      projects: [EMPTY_PROJECT(), ...prev.projects],
    }));
  };

  const removeProject = (index) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  };

  const moveItem = (listKey, index, direction) => {
    setData((prev) => {
      const next = [...prev[listKey]];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, [listKey]: next };
    });
  };

  const updateExperience = (index, field, value) => {
    setData((prev) => {
      const next = [...prev.experience];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, experience: next };
    });
  };

  const addExperience = () => {
    setData((prev) => ({
      ...prev,
      experience: [EMPTY_EXPERIENCE(), ...prev.experience],
    }));
  };

  const removeExperience = (index) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  const triggerUpload = (index) => {
    activeUploadIndexRef.current = index;
    fileInputRef.current?.click();
  };

  const handleCoverFileChange = async (e) => {
    const file = e.target.files?.[0];
    const index = activeUploadIndexRef.current;
    if (!file || index === null) return;

    setUploadingIndex(index);
    setStatusMsg({ state: 'idle', message: '' });

    try {
      const result = await uploadMediaFile(
        file,
        data.projects[index]?.title || file.name
      );
      if (result?.public_url) {
        updateProject(index, 'cover_url', result.public_url);
        setStatusMsg({
          state: 'success',
          message: 'Project cover image uploaded! Click "Save Projects & Experience" to publish.',
        });
      }
    } catch (err) {
      setStatusMsg({
        state: 'error',
        message: err.message || 'Failed to upload project image.',
      });
    } finally {
      setUploadingIndex(null);
      activeUploadIndexRef.current = null;
      e.target.value = '';
    }
  };

  const openMediaPicker = async (index) => {
    setPickerIndex(index);
    setLoadingMedia(true);
    try {
      const res = await getMediaList({ page: 1, limit: 48 });
      setMediaImages((res.data || []).filter((m) => m.mime_type?.startsWith('image/')));
    } catch (err) {
      console.error('Error loading media library:', err);
    } finally {
      setLoadingMedia(false);
    }
  };

  const selectMediaImage = (url) => {
    if (pickerIndex !== null) {
      updateProject(pickerIndex, 'cover_url', url);
    }
    setPickerIndex(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg({ state: 'idle', message: '' });

    try {
      const cleanedProjects = data.projects
        .filter((p) => p.title && p.title.trim())
        .map((p) => ({
          ...p,
          title: p.title.trim(),
        }));

      const cleanedExperience = data.experience
        .filter((exp) => exp.role && exp.role.trim())
        .map((exp) => ({
          ...exp,
          role: exp.role.trim(),
        }));

      const payload = {
        ...data,
        projects: cleanedProjects,
        experience: cleanedExperience,
      };

      await updateSiteSettings('projects', payload);
      setData(payload);
      setStatusMsg({
        state: 'success',
        message: 'Projects & Experience page saved and published!',
      });
    } catch (err) {
      console.error('Error saving projects:', err);
      setStatusMsg({
        state: 'error',
        message: err.message || 'Failed to save Projects & Experience.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Projects & Experience Editor"
      subtitle="Showcase your engineering projects, case studies, open-source tools, and work history."
    >
      <div className="space-y-8">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <FolderGit2 className="h-4 w-4 text-[#0d47e1] dark:text-[#3cd0a8]" />
            <span>
              Changes saved here update the public <strong>/projects</strong> page immediately.
            </span>
          </div>

          <Link
            to="/projects"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 shadow-2xs transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Projects Page
          </Link>
        </div>

        {/* Hidden shared file input for cover image uploads */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleCoverFileChange}
          className="hidden"
        />

        {loading ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center text-xs text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900">
            Loading projects &amp; experience editor...
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-8">
            {statusMsg.message && (
              <div
                className={`flex items-center gap-2 rounded-xl p-4 text-xs font-medium ${
                  statusMsg.state === 'success'
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {statusMsg.state === 'success' ? (
                  <Check className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{statusMsg.message}</span>
              </div>
            )}

            {/* 1. Page Header Content */}
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-5">
              <div className="border-b border-neutral-100 pb-4 dark:border-neutral-800">
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  1. Page Header
                </h3>
                <p className="text-xs text-neutral-500">
                  Customize the badge, headline, and subtitle shown at the top of the Projects page.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Top Badge
                  </label>
                  <input
                    type="text"
                    value={data.hero_badge || ''}
                    onChange={(e) => setData({ ...data, hero_badge: e.target.value })}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Headline Line 1
                  </label>
                  <input
                    type="text"
                    value={data.hero_title_1 || ''}
                    onChange={(e) => setData({ ...data, hero_title_1: e.target.value })}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Headline Line 2 (Accent)
                  </label>
                  <input
                    type="text"
                    value={data.hero_title_2 || ''}
                    onChange={(e) => setData({ ...data, hero_title_2: e.target.value })}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Subtitle
                </label>
                <textarea
                  rows={2}
                  value={data.hero_subtitle || ''}
                  onChange={(e) => setData({ ...data, hero_subtitle: e.target.value })}
                  className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={data.sync_cv_experience !== false}
                  onChange={(e) => setData({ ...data, sync_cv_experience: e.target.checked })}
                  className="h-4 w-4 rounded border-neutral-300 text-[#0d47e1] focus:ring-[#0d47e1]"
                />
                <span>
                  Automatically include Experience / Work sections from my CV Editor on the Projects page
                </span>
              </label>
            </div>

            {/* 2. Projects CRUD */}
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4 dark:border-neutral-800">
                <div className="flex items-center gap-2.5">
                  <FolderGit2 className="h-5 w-5 text-[#0d47e1] dark:text-[#3cd0a8]" />
                  <div>
                    <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                      2. Projects ({data.projects.length})
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Add web apps, APIs, mobile apps, or open-source projects with screenshots and links.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addProject}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1d63ed] via-[#1595d6] to-[#2eb886] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-110 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Project
                </button>
              </div>

              {data.projects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700">
                  <FolderGit2 className="mx-auto mb-2 h-8 w-8 text-neutral-400" />
                  <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    No projects yet. Click &ldquo;Add Project&rdquo; to create your first showcase card.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {data.projects.map((project, index) => (
                    <div
                      key={project.id || index}
                      className="rounded-2xl border border-neutral-200 bg-neutral-50/50 p-5 space-y-4 dark:border-neutral-800 dark:bg-neutral-900/50"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                          Project #{index + 1} {project.title ? `— ${project.title}` : ''}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateProject(index, 'featured', !project.featured)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                              project.featured
                                ? 'border-amber-300 bg-[#efe4c8] text-[#6b4c1b] dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'border-neutral-300 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400'
                            }`}
                          >
                            <Star className={`h-3 w-3 ${project.featured ? 'fill-current' : ''}`} />
                            {project.featured ? 'Featured' : 'Mark Featured'}
                          </button>
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveItem('projects', index, -1)}
                            className="rounded-lg border border-neutral-300 bg-white p-1.5 text-neutral-600 hover:text-neutral-900 disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 cursor-pointer"
                            title="Move up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === data.projects.length - 1}
                            onClick={() => moveItem('projects', index, 1)}
                            className="rounded-lg border border-neutral-300 bg-white p-1.5 text-neutral-600 hover:text-neutral-900 disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 cursor-pointer"
                            title="Move down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProject(index)}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 cursor-pointer"
                            title="Delete project"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Project Title *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Cloud Edge Analytics Platform"
                            value={project.title || ''}
                            onChange={(e) => updateProject(index, 'title', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Category
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Full-Stack, Backend"
                            value={project.category || ''}
                            onChange={(e) => updateProject(index, 'category', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Status
                          </label>
                          <select
                            value={project.status || 'shipped'}
                            onChange={(e) => updateProject(index, 'status', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          >
                            <option value="live">Live</option>
                            <option value="shipped">Shipped</option>
                            <option value="in_progress">In Progress</option>
                            <option value="open_source">Open Source</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Your Role
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Lead Engineer"
                            value={project.role || ''}
                            onChange={(e) => updateProject(index, 'role', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Timeline / Year
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 2025 – 2026"
                            value={project.period || ''}
                            onChange={(e) => updateProject(index, 'period', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Tech Stack (comma-separated)
                          </label>
                          <input
                            type="text"
                            placeholder="React, TypeScript, Supabase, Cloudflare"
                            value={Array.isArray(project.tech) ? project.tech.join(', ') : project.tech || ''}
                            onChange={(e) => updateProject(index, 'tech', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          placeholder="What problem did this project solve and how did you build it?"
                          value={project.description || ''}
                          onChange={(e) => updateProject(index, 'description', e.target.value)}
                          className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                          Key Highlights / Outcomes (one per line)
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Reduced API response time by 45%&#10;Handled 10k+ daily requests at the edge"
                          value={
                            Array.isArray(project.highlights)
                              ? project.highlights.join('\n')
                              : project.highlights || ''
                          }
                          onChange={(e) => updateProject(index, 'highlights', e.target.value)}
                          className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                        />
                      </div>

                      {/* Cover Image + Upload / Library Picker */}
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                            Cover Image (optional)
                          </label>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={uploadingIndex === index}
                              onClick={() => triggerUpload(index)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0d47e1] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-[#05dcef] dark:text-neutral-950 cursor-pointer"
                            >
                              <Upload className="h-3 w-3" />
                              {uploadingIndex === index ? 'Uploading...' : 'Choose Image'}
                            </button>
                            <button
                              type="button"
                              onClick={() => openMediaPicker(index)}
                              className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 cursor-pointer"
                            >
                              <ImageIcon className="h-3 w-3" />
                              Library
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {project.cover_url && (
                            <img
                              src={project.cover_url}
                              alt={project.title || 'Project cover'}
                              className="h-12 w-20 shrink-0 rounded-lg border border-neutral-300 object-cover dark:border-neutral-700"
                            />
                          )}
                          <input
                            type="text"
                            placeholder="https://... or click Choose Image"
                            value={project.cover_url || ''}
                            onChange={(e) => updateProject(index, 'cover_url', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Live Demo URL
                          </label>
                          <input
                            type="url"
                            placeholder="https://your-project.com"
                            value={project.live_url || ''}
                            onChange={(e) => updateProject(index, 'live_url', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            GitHub / Source Code URL
                          </label>
                          <input
                            type="url"
                            placeholder="https://github.com/username/repo"
                            value={project.repo_url || ''}
                            onChange={(e) => updateProject(index, 'repo_url', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Custom Experience Entries */}
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4 dark:border-neutral-800">
                <div className="flex items-center gap-2.5">
                  <Briefcase className="h-5 w-5 text-[#0d47e1] dark:text-[#3cd0a8]" />
                  <div>
                    <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                      3. Custom Experience Entries ({data.experience.length})
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Add roles, freelance work, or internships shown in the Experience timeline (in addition to CV sync).
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addExperience}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-800 transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Experience
                </button>
              </div>

              {data.experience.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    No custom experience entries yet. Your CV Experience sections will still appear automatically if enabled above.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {data.experience.map((exp, index) => (
                    <div
                      key={exp.id || index}
                      className="rounded-2xl border border-neutral-200 bg-neutral-50/50 p-5 space-y-4 dark:border-neutral-800 dark:bg-neutral-900/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                          Experience #{index + 1} {exp.role ? `— ${exp.role}` : ''}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveItem('experience', index, -1)}
                            className="rounded-lg border border-neutral-300 bg-white p-1.5 text-neutral-600 disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === data.experience.length - 1}
                            onClick={() => moveItem('experience', index, 1)}
                            className="rounded-lg border border-neutral-300 bg-white p-1.5 text-neutral-600 disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeExperience(index)}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Role / Position *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Senior Software Engineer"
                            value={exp.role || ''}
                            onChange={(e) => updateExperience(index, 'role', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Company / Organization
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Acme Tech"
                            value={exp.company || ''}
                            onChange={(e) => updateExperience(index, 'company', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Period
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 2023 – Present"
                            value={exp.period || ''}
                            onChange={(e) => updateExperience(index, 'period', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Location
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Phnom Penh / Remote"
                            value={exp.location || ''}
                            onChange={(e) => updateExperience(index, 'location', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                          Summary / Achievements
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Key responsibilities, architecture decisions, and measurable results."
                          value={exp.summary || ''}
                          onChange={(e) => updateExperience(index, 'summary', e.target.value)}
                          className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Tech Stack (comma-separated)
                          </label>
                          <input
                            type="text"
                            placeholder="Node.js, PostgreSQL, React"
                            value={Array.isArray(exp.tech) ? exp.tech.join(', ') : exp.tech || ''}
                            onChange={(e) => updateExperience(index, 'tech', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                            Link (optional)
                          </label>
                          <input
                            type="url"
                            placeholder="https://company.com"
                            value={exp.url || ''}
                            onChange={(e) => updateExperience(index, 'url', e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1d63ed] via-[#1595d6] to-[#2eb886] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Projects & Experience'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Media Library Picker Modal */}
        {pickerIndex !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
                <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Choose Project Cover from Media Library
                </h4>
                <button
                  type="button"
                  onClick={() => setPickerIndex(null)}
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {loadingMedia ? (
                  <div className="py-12 text-center text-xs text-neutral-400">
                    Loading media images...
                  </div>
                ) : mediaImages.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700">
                    <ImageIcon className="mx-auto mb-2 h-8 w-8 text-neutral-400" />
                    <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      No images found in Media Library.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {mediaImages.map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => selectMediaImage(img.public_url)}
                        className="group relative aspect-video overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 transition hover:border-[#0d47e1] hover:ring-2 hover:ring-[#0d47e1]/30 dark:border-neutral-800 dark:bg-neutral-800 cursor-pointer"
                      >
                        <img
                          src={img.public_url}
                          alt={img.alt_text || img.file_name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
