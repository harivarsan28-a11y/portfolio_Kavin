"use client";

import { useState, useEffect, useCallback, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Database,
  Download,
  FileText,
  FolderPlus,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  MailCheck,
  Moon,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UserCog,
  AlertCircle,
  X,
} from "lucide-react";
import {
  adminLogin,
  createProject,
  deleteMessage,
  deleteProject,
  fetchHealth,
  fetchMessages,
  fetchPortfolioOverview,
  updateMessageStatus,
  updateProfile,
  updateProject,
} from "@/lib/api";
import { usePortfolio } from "@/components/PortfolioProvider";
import { downloadResumePdf, printResumePdf } from "@/lib/pdf";
import type { ContactMessage, Experience, Profile, Project, Skill } from "@/types/portfolio";

type AdminTab = "projects" | "skills" | "resume" | "messages" | "profile";

type ExperienceForm = {
  role: string;
  company: string;
  location: string;
  period: string;
  is_current: boolean;
  summary: string;
  highlights: string;
  sort_order: number;
};

const EMPTY_EXPERIENCE: ExperienceForm = {
  role: "",
  company: "",
  location: "",
  period: "",
  is_current: false,
  summary: "",
  highlights: "",
  sort_order: 10,
};

const PREVIEW_ADMIN_EMAIL = "admin@kavin.dev";
const PREVIEW_ADMIN_PASS = "kavin-super-admin-2026";
const PREVIEW_ADMIN_TOKEN = "kavin-admin-secret-2026";

export default function AdminPage() {
  const { data, theme, toggleTheme, refreshPortfolio } = usePortfolio();

  // Super Admin Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState(PREVIEW_ADMIN_EMAIL);
  const [loginEmail, setLoginEmail] = useState(PREVIEW_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState(PREVIEW_ADMIN_TOKEN);

  const [tab, setTab] = useState<AdminTab>("projects");
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<{
    connected: boolean;
    detail: string;
  }>({ connected: false, detail: "Checking PHP API..." });

  const [projects, setProjects] = useState<Project[]>(data.projects);
  const [skills, setSkills] = useState<Skill[]>(data.skills);
  const [experiences, setExperiences] = useState<Experience[]>(data.experiences);
  const [expForm, setExpForm] = useState<ExperienceForm>(EMPTY_EXPERIENCE);
  const [editingExpId, setEditingExpId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState("Frontend");
  const [skillProficiency, setSkillProficiency] = useState(90);
  const [skillYears, setSkillYears] = useState("3+ yrs");
  const [profile, setProfile] = useState<Profile | null>(data.profile);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Create Project Form
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Full-Stack");
  const [description, setDescription] = useState("");
  const [caseStudy, setCaseStudy] = useState("");
  const [techStack, setTechStack] = useState("Next.js, TypeScript, PHP 8, MySQL");
  const [metrics, setMetrics] = useState("99.9% Uptime, Sub-100ms API");
  const [liveUrl, setLiveUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [featured, setFeatured] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  // Edit Project Modal State
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editCategory, setEditCategory] = useState("Full-Stack");
  const [editDescription, setEditDescription] = useState("");
  const [editCaseStudy, setEditCaseStudy] = useState("");
  const [editTechStack, setEditTechStack] = useState("");
  const [editMetrics, setEditMetrics] = useState("");
  const [editLiveUrl, setEditLiveUrl] = useState("");
  const [editRepoUrl, setEditRepoUrl] = useState("");
  const [editFeatured, setEditFeatured] = useState(false);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Restore session
  useEffect(() => {
    const savedToken = window.sessionStorage.getItem("kavin_super_admin_token");
    const savedEmail = window.sessionStorage.getItem("kavin_super_admin_email");
    if (savedToken && savedEmail) {
      setAdminToken(savedToken);
      setAdminEmail(savedEmail);
      setIsAuthenticated(true);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const health = await fetchHealth();
      setApiStatus({
        connected: health.db_connected,
        detail: health.db_connected
          ? `PHP ${health.php_version} · MySQL Connected`
          : `PHP ${health.php_version} · MySQL Offline`,
      });

      const overview = await fetchPortfolioOverview();
      setProjects(overview.projects);
      setSkills(overview.skills);
      setExperiences(overview.experiences ?? []);
      setProfile(overview.profile);

      if (adminToken.trim()) {
        try {
          const msgs = await fetchMessages(adminToken.trim());
          setMessages(msgs);
        } catch {
          // Invalid token or offline
        }
      }
    } catch {
      setApiStatus({ connected: false, detail: "Preview Mode (PHP Offline)" });
      setProjects(data.projects);
      setProfile(data.profile);
    } finally {
      setLoading(false);
    }
  }, [adminToken, data.projects, data.profile]);

  useEffect(() => {
    if (isAuthenticated) {
      loadAll();
    }
  }, [isAuthenticated, loadAll]);

  async function handleSuperAdminLogin(e: FormEvent) {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);

    try {
      const res = await adminLogin(loginEmail.trim(), loginPassword);
      setAdminToken(res.token);
      setAdminEmail(res.email);
      setIsAuthenticated(true);
      window.sessionStorage.setItem("kavin_super_admin_token", res.token);
      window.sessionStorage.setItem("kavin_super_admin_email", res.email);
      setLoginPassword("");
    } catch (err) {
      // Fallback for Preview Mode when PHP backend is not running locally
      const msg = err instanceof Error ? err.message : "";
      const isNetworkErr =
        msg.toLowerCase().includes("fetch") ||
        msg.toLowerCase().includes("network") ||
        msg === "";

      if (
        isNetworkErr &&
        loginEmail.trim().toLowerCase() === PREVIEW_ADMIN_EMAIL &&
        loginPassword === PREVIEW_ADMIN_PASS
      ) {
        setAdminToken(PREVIEW_ADMIN_TOKEN);
        setAdminEmail(PREVIEW_ADMIN_EMAIL);
        setIsAuthenticated(true);
        window.sessionStorage.setItem("kavin_super_admin_token", PREVIEW_ADMIN_TOKEN);
        window.sessionStorage.setItem("kavin_super_admin_email", PREVIEW_ADMIN_EMAIL);
        setLoginPassword("");
      } else {
        setLoginError(msg || "Invalid Super Admin credentials.");
      }
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    window.sessionStorage.removeItem("kavin_super_admin_token");
    window.sessionStorage.removeItem("kavin_super_admin_email");
    setIsAuthenticated(false);
  }

  function openEditModal(project: Project) {
    setEditingProject(project);
    setEditTitle(project.title);
    setEditSubtitle(project.subtitle);
    setEditCategory(project.category);
    setEditDescription(project.description);
    setEditCaseStudy(project.full_case_study ?? "");
    setEditTechStack(project.tech_stack.join(", "));
    setEditMetrics(project.metrics.join(", "));
    setEditLiveUrl(project.live_url ?? "");
    setEditRepoUrl(project.repo_url ?? "");
    setEditFeatured(project.featured);
  }

  async function handleUpdateProject(e: FormEvent) {
    e.preventDefault();
    if (!editingProject) return;
    setSaving(true);

    const payload: Partial<Project> = {
      title: editTitle,
      subtitle: editSubtitle,
      category: editCategory,
      description: editDescription,
      full_case_study: editCaseStudy || null,
      tech_stack: editTechStack.split(",").map((s) => s.trim()).filter(Boolean),
      metrics: editMetrics.split(",").map((s) => s.trim()).filter(Boolean),
      live_url: editLiveUrl || null,
      repo_url: editRepoUrl || null,
      featured: editFeatured,
    };

    try {
      const updated = await updateProject(
        editingProject.id,
        payload,
        adminToken.trim()
      );
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      await refreshPortfolio();
      setEditingProject(null);
      showToast("ok", `Updated "${updated.title}" & its case study in MySQL.`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to update project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateProject(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await createProject(
        {
          title,
          subtitle,
          category,
          description,
          full_case_study: caseStudy || null,
          tech_stack: techStack.split(",").map((s) => s.trim()).filter(Boolean),
          metrics: metrics.split(",").map((s) => s.trim()).filter(Boolean),
          live_url: liveUrl || null,
          repo_url: repoUrl || null,
          featured,
        },
        adminToken.trim()
      );
      setProjects((prev) => [created, ...prev]);
      setTitle("");
      setSubtitle("");
      setDescription("");
      setCaseStudy("");
      setLiveUrl("");
      setRepoUrl("");
      await refreshPortfolio();
      showToast("ok", `Project "${created.title}" saved to MySQL.`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to create project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleFeatured(project: Project) {
    try {
      const updated = await updateProject(
        project.id,
        { featured: !project.featured },
        adminToken.trim()
      );
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      await refreshPortfolio();
      showToast("ok", `Updated "${updated.title}".`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function handleDeleteProject(id: number) {
    try {
      await deleteProject(id, adminToken.trim());
      setProjects((prev) => prev.filter((p) => p.id !== id));
      await refreshPortfolio();
      showToast("ok", "Project deleted from MySQL.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Delete failed.");
    }
  }

  async function handleMessageStatus(
    id: number,
    status: "unread" | "read" | "archived"
  ) {
    try {
      await updateMessageStatus(id, status, adminToken.trim());
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
      showToast("ok", `Message marked as ${status}.`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to update status.");
    }
  }

  async function handleDeleteMessage(id: number) {
    try {
      await deleteMessage(id, adminToken.trim());
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast("ok", "Message deleted.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Delete failed.");
    }
  }

  async function handleResumeUpload(file: File | undefined) {
    if (!file) return;
    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload/resume", {
        method: "POST",
        headers: { "X-Admin-Token": adminToken.trim() },
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { resume_url: string };
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Resume upload failed.");
      }
      setProfile((prev) =>
        prev ? { ...prev, resume_url: json.data!.resume_url } : prev
      );
      await refreshPortfolio();
      showToast("ok", `Resume uploaded (${json.data.resume_url}) & saved to MySQL.`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Resume upload failed.");
    } finally {
      setUploadingResume(false);
    }
  }

  async function handleAddSkill(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": adminToken.trim(),
        },
        body: JSON.stringify({
          name: skillName,
          category: skillCategory,
          proficiency: skillProficiency,
          years_used: skillYears,
        }),
      });
      const json = (await res.json()) as { ok: boolean; data?: Skill; error?: string };
      if (!res.ok || !json.ok || !json.data) throw new Error(json.error || "Failed to add skill");
      setSkills((prev) => [...prev, json.data!]);
      setSkillName("");
      await refreshPortfolio();
      showToast("ok", `Skill "${json.data.name}" added to MySQL.`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to add skill.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSkill(id: number) {
    try {
      const res = await fetch(`/api/skills/${id}`, {
        method: "DELETE",
        headers: { "X-Admin-Token": adminToken.trim() },
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Failed to delete skill");
      setSkills((prev) => prev.filter((s) => s.id !== id));
      await refreshPortfolio();
      showToast("ok", "Skill deleted from MySQL.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to delete skill.");
    }
  }

  function startEditExperience(exp: Experience) {
    setEditingExpId(exp.id);
    setExpForm({
      role: exp.role,
      company: exp.company,
      location: exp.location,
      period: exp.period,
      is_current: exp.is_current,
      summary: exp.summary,
      highlights: exp.highlights.join("\n"),
      sort_order: exp.sort_order,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditExperience() {
    setEditingExpId(null);
    setExpForm(EMPTY_EXPERIENCE);
  }

  async function handleSaveExperience(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = editingExpId !== null;
      const res = await fetch(isEdit ? `/api/experiences/${editingExpId}` : "/api/experiences", {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": adminToken.trim(),
        },
        body: JSON.stringify({
          ...expForm,
          highlights: expForm.highlights.split("\n").map((h) => h.trim()).filter(Boolean),
        }),
      });
      const json = (await res.json()) as { ok: boolean; data?: Experience; error?: string };
      if (!res.ok || !json.ok || !json.data) throw new Error(json.error || "Failed to save experience");
      const saved = json.data;
      setExperiences((prev) =>
        (isEdit ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved]).sort(
          (a, b) => a.sort_order - b.sort_order || a.id - b.id
        )
      );
      cancelEditExperience();
      await refreshPortfolio();
      showToast("ok", `${isEdit ? "Updated" : "Added"} "${saved.role}" on your résumé.`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to save experience.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteExperience(exp: Experience) {
    if (!window.confirm(`Delete "${exp.role} at ${exp.company}" from your résumé?`)) return;
    try {
      const res = await fetch(`/api/experiences/${exp.id}`, {
        method: "DELETE",
        headers: { "X-Admin-Token": adminToken.trim() },
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Failed to delete experience");
      setExperiences((prev) => prev.filter((x) => x.id !== exp.id));
      if (editingExpId === exp.id) cancelEditExperience();
      await refreshPortfolio();
      showToast("ok", "Experience removed from your résumé.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to delete experience.");
    }
  }

  const resumeData = {
    profile: profile ?? data.profile,
    projects,
    skills,
    experiences,
  };

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const updated = await updateProfile(profile, adminToken.trim());
      setProfile(updated);
      await refreshPortfolio();
      showToast("ok", "Profile updated in MySQL.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Profile update failed.");
    } finally {
      setSaving(false);
    }
  }

  // --- Super Admin Login Gate ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
        <div className="pointer-events-none fixed inset-0 bg-architectural-grid opacity-70" />
        <div className="relative w-full max-w-md atelier-panel rounded-3xl p-8 space-y-6 animate-route-enter">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Portfolio
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="space-y-2 text-center">
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg"
              style={{
                background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)",
              }}
            >
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
              Super Admin Access
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Sign in to manage projects, case studies, inbox &amp; profile.
            </p>
          </div>

          <form onSubmit={handleSuperAdminLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Super Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@kavin.dev"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter Super Admin password"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
              style={{
                background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)",
              }}
            >
              {loginLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Sign In as Super Admin
            </button>
          </form>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-[11px] text-[var(--text-muted)] font-mono-code space-y-1">
            <div>Default Email: {PREVIEW_ADMIN_EMAIL}</div>
            <div>Default Pass: {PREVIEW_ADMIN_PASS}</div>
          </div>
        </div>
      </div>
    );
  }

  // --- Authenticated Super Admin Studio ---
  return (
    <div className="min-h-screen pb-20">
      <header className="border-b border-[var(--border-hairline)] atelier-glass sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Portfolio
            </Link>
            <div>
              <h1 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <ShieldCheck className="h-5 w-5" style={{ color: "var(--accent)" }} />
                Super Admin Studio
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                Signed in as <span className="text-[var(--text-primary)]">{adminEmail}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border"
              style={{
                borderColor: apiStatus.connected
                  ? "rgba(52, 211, 153, 0.35)"
                  : "var(--border-hairline)",
                backgroundColor: apiStatus.connected
                  ? "rgba(52, 211, 153, 0.1)"
                  : "var(--bg-subtle)",
                color: apiStatus.connected
                  ? "var(--accent-emerald)"
                  : "var(--text-secondary)",
              }}
            >
              <Database className="h-3.5 w-3.5" />
              <span>{apiStatus.detail}</span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Sync
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/20 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 space-y-8 animate-route-enter">
        {toast && (
          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
              toast.type === "ok"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-rose-500/30 bg-rose-500/10 text-rose-400"
            }`}
          >
            {toast.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Live KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="atelier-panel rounded-2xl p-4 sm:p-5 space-y-1">
            <p className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
              Total Projects
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              {projects.length}
            </p>
          </div>
          <div className="atelier-panel rounded-2xl p-4 sm:p-5 space-y-1">
            <p className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
              Featured Works
            </p>
            <p className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--accent)" }}>
              {projects.filter((p) => p.featured).length}
            </p>
          </div>
          <div className="atelier-panel rounded-2xl p-4 sm:p-5 space-y-1">
            <p className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
              Unread Inquiries
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-amber-400">
              {messages.filter((m) => m.status === "unread").length}
            </p>
          </div>
          <div className="atelier-panel rounded-2xl p-4 sm:p-5 space-y-1">
            <p className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
              Database Engine
            </p>
            <p
              className="text-sm sm:text-base font-bold pt-1"
              style={{
                color: apiStatus.connected
                  ? "var(--accent-emerald)"
                  : "var(--text-secondary)",
              }}
            >
              {apiStatus.connected ? "MySQL 8.4 Live onwards" : "Preview Mode"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-4">
          <button
            type="button"
            onClick={() => setTab("projects")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "projects"
                ? "text-white shadow-md"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)]"
            }`}
            style={
              tab === "projects"
                ? { background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)" }
                : undefined
            }
          >
            <FolderPlus className="h-4 w-4" />
            Projects &amp; Case Studies ({projects.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("skills")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "skills"
                ? "text-white shadow-md"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)]"
            }`}
            style={
              tab === "skills"
                ? { background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)" }
                : undefined
            }
          >
            <Sparkles className="h-4 w-4" />
            Skills ({skills.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("resume")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "resume"
                ? "text-white shadow-md"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)]"
            }`}
            style={
              tab === "resume"
                ? { background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)" }
                : undefined
            }
          >
            <FileText className="h-4 w-4" />
            Résumé &amp; Experience ({experiences.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("messages")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "messages"
                ? "text-white shadow-md"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)]"
            }`}
            style={
              tab === "messages"
                ? { background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)" }
                : undefined
            }
          >
            <Inbox className="h-4 w-4" />
            Inbox Messages ({messages.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("profile")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "profile"
                ? "text-white shadow-md"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)]"
            }`}
            style={
              tab === "profile"
                ? { background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)" }
                : undefined
            }
          >
            <UserCog className="h-4 w-4" />
            Personal Information
          </button>
        </div>

        {/* Tab 1: Projects */}
        {tab === "projects" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateProject}
              className="lg:col-span-5 rounded-3xl atelier-panel p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Plus className="h-4 w-4" style={{ color: "var(--accent)" }} />
                Add New Project
              </h2>

              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Project Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nebula Analytics Platform"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Subtitle</label>
                  <input
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Real-time SaaS engine"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  >
                    <option value="Full-Stack">Full-Stack</option>
                    <option value="Frontend">Frontend</option>
                    <option value="UI/UX">UI/UX</option>
                    <option value="Backend">Backend</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Summary Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the challenge and product..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Case Study Architecture Notes</label>
                <textarea
                  rows={2}
                  value={caseStudy}
                  onChange={(e) => setCaseStudy(e.target.value)}
                  placeholder="Deep-dive notes shown on /projects/[slug]..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Tech Stack (comma separated)</label>
                <input
                  value={techStack}
                  onChange={(e) => setTechStack(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs font-mono-code text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Metrics (comma separated)</label>
                <input
                  value={metrics}
                  onChange={(e) => setMetrics(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="Live URL (optional)"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
                <input
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="GitHub URL (optional)"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                Mark as Featured Project
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)",
                }}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Save Project to MySQL
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl atelier-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/projects/${p.slug}`}
                        className="font-bold text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                      >
                        {p.title}
                      </Link>
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                        {p.category}
                      </span>
                      {p.featured && (
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px]"
                          style={{
                            backgroundColor: "var(--accent-soft)",
                            color: "var(--accent)",
                          }}
                        >
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                      {p.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-border)] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                      Edit Study
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(p)}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] cursor-pointer"
                    >
                      {p.featured ? "Unfeature" : "Feature"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(p.id)}
                      aria-label={`Delete ${p.title}`}
                      className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Skills */}
        {tab === "skills" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAddSkill}
              className="lg:col-span-4 rounded-3xl atelier-panel p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Plus className="h-4 w-4" style={{ color: "var(--accent)" }} />
                Add Skill
              </h2>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Skill Name *</label>
                <input
                  required
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="GraphQL / Prisma"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Category</label>
                <select
                  value={skillCategory}
                  onChange={(e) => setSkillCategory(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Database & Cloud">Database &amp; Cloud</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Proficiency (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={skillProficiency}
                    onChange={(e) => setSkillProficiency(Number(e.target.value) || 80)}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Experience</label>
                  <input
                    value={skillYears}
                    onChange={(e) => setSkillYears(e.target.value)}
                    placeholder="3+ yrs"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60 cursor-pointer"
                style={{ background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)" }}
              >
                <Plus className="h-4 w-4" />
                Save Skill to MySQL
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl atelier-panel p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{s.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {s.category} · {s.proficiency}% · {s.years_used}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSkill(s.id)}
                    className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Résumé & Experience */}
        {tab === "resume" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveExperience}
              className="lg:col-span-5 rounded-3xl atelier-panel p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                {editingExpId !== null ? (
                  <Pencil className="h-4 w-4" style={{ color: "var(--accent)" }} />
                ) : (
                  <Plus className="h-4 w-4" style={{ color: "var(--accent)" }} />
                )}
                {editingExpId !== null ? "Edit Work Experience" : "Add Work Experience"}
              </h2>

              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Role / Job Title *</label>
                <input
                  required
                  value={expForm.role}
                  onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
                  placeholder="Full-Stack Developer"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Company *</label>
                  <input
                    required
                    value={expForm.company}
                    onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                    placeholder="Acme Studio"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Location</label>
                  <input
                    value={expForm.location}
                    onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                    placeholder="Bengaluru / Remote"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Period</label>
                  <input
                    value={expForm.period}
                    onChange={(e) => setExpForm({ ...expForm, period: e.target.value })}
                    placeholder="2024 — Present"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[var(--text-secondary)]">Display Order</label>
                  <input
                    type="number"
                    value={expForm.sort_order}
                    onChange={(e) => setExpForm({ ...expForm, sort_order: Number(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={expForm.is_current}
                  onChange={(e) => setExpForm({ ...expForm, is_current: e.target.checked })}
                />
                I currently work here (shows a green dot)
              </label>

              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Summary</label>
                <textarea
                  rows={3}
                  value={expForm.summary}
                  onChange={(e) => setExpForm({ ...expForm, summary: e.target.value })}
                  placeholder="One or two sentences about the role..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">
                  Key Achievements (one per line, shown as bullets in the PDF)
                </label>
                <textarea
                  rows={4}
                  value={expForm.highlights}
                  onChange={(e) => setExpForm({ ...expForm, highlights: e.target.value })}
                  placeholder={"Built X that improved Y by 30%\nLed a team of 3 engineers"}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  style={{ background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)" }}
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Briefcase className="h-4 w-4" />}
                  {editingExpId !== null ? "Save Changes" : "Add to Résumé"}
                </button>
                {editingExpId !== null && (
                  <button
                    type="button"
                    onClick={cancelEditExperience}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {/* Résumé output */}
              <div
                className="rounded-3xl p-5 sm:p-6 text-white space-y-3"
                style={{ background: "linear-gradient(120deg, #c85a3a 0%, #e07a5f 45%, #f2a65a 100%)" }}
              >
                <div>
                  <p className="text-sm font-bold">Résumé PDF</p>
                  <p className="text-xs text-white/85">
                    Uses everything saved here: Personal Information, Skills, this experience list and Projects.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => downloadResumePdf(resumeData)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold cursor-pointer hover:brightness-95"
                    style={{ color: "#c85a3a" }}
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => printResumePdf(resumeData)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur cursor-pointer hover:bg-white/30"
                  >
                    <Printer className="h-4 w-4" />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("profile")}
                    className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur cursor-pointer hover:bg-white/30"
                  >
                    <UserCog className="h-4 w-4" />
                    Edit name, contact &amp; bio
                  </button>
                </div>
              </div>

              {experiences.length === 0 ? (
                <div className="rounded-3xl atelier-panel p-10 text-center space-y-2">
                  <Briefcase className="h-8 w-8 text-[var(--text-muted)] mx-auto" />
                  <p className="text-sm font-semibold text-[var(--text-primary)]">No work experience yet</p>
                  <p className="text-xs text-[var(--text-secondary)]">Add your first role with the form.</p>
                </div>
              ) : (
                experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-2xl atelier-panel p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    style={editingExpId === exp.id ? { borderColor: "var(--accent-border)" } : undefined}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: exp.is_current ? "#10b981" : "#e07a5f" }}
                        />
                        <span className="font-bold text-[var(--text-primary)]">{exp.role}</span>
                        <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono-code text-[11px] text-[var(--text-secondary)]">
                          {exp.period || "No period"}
                        </span>
                      </div>
                      <p className="text-xs font-semibold" style={{ color: "var(--accent)" }}>
                        {exp.company}
                        {exp.location && (
                          <span className="font-normal text-[var(--text-muted)]"> · {exp.location}</span>
                        )}
                      </p>
                      {exp.summary && (
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{exp.summary}</p>
                      )}
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {exp.highlights.length} achievement{exp.highlights.length === 1 ? "" : "s"} · order{" "}
                        {exp.sort_order}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditExperience(exp)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-border)] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExperience(exp)}
                        aria-label={`Delete ${exp.role}`}
                        className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Messages */}
        {tab === "messages" && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="rounded-3xl atelier-panel p-12 text-center space-y-2">
                <Inbox className="h-8 w-8 text-[var(--text-muted)] mx-auto" />
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  No messages loaded yet
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Start the PHP + MySQL backend and submit the contact form at /contact.
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl atelier-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-bold text-[var(--text-primary)]">{m.name}</span>
                      <span className="text-xs" style={{ color: "var(--accent)" }}>
                        {m.email}
                      </span>
                      {m.budget_range && (
                        <span className="rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                          {m.budget_range}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          m.status === "unread"
                            ? "bg-amber-500/15 text-amber-400"
                            : "bg-emerald-500/15 text-emerald-400"
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{m.subject}</p>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{m.message}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{m.created_at}</p>
                  </div>

                  <div className="flex items-start gap-2 shrink-0">
                    {m.status !== "read" && (
                      <button
                        type="button"
                        onClick={() => handleMessageStatus(m.id, "read")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
                      >
                        <MailCheck className="h-3.5 w-3.5" />
                        Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(m.id)}
                      className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Profile */}
        {tab === "profile" && profile && (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl atelier-panel p-6 sm:p-8 max-w-2xl space-y-4"
          >
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Sparkles className="h-4 w-4" style={{ color: "var(--accent)" }} />
              Edit Portfolio Identity
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Full Name</label>
                <input
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Tagline</label>
                <input
                  value={profile.tagline}
                  onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[var(--text-secondary)]">Hero Headline</label>
              <input
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[var(--text-secondary)]">Bio</label>
              <textarea
                rows={4}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Availability Status</label>
                <input
                  value={profile.availability_status}
                  onChange={(e) =>
                    setProfile({ ...profile, availability_status: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Contact Email</label>
                <input
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Location</label>
                <input
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Years Experience</label>
                <input
                  type="number"
                  min={0}
                  value={profile.years_experience}
                  onChange={(e) =>
                    setProfile({ ...profile, years_experience: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Projects Completed</label>
                <input
                  type="number"
                  min={0}
                  value={profile.projects_completed}
                  onChange={(e) =>
                    setProfile({ ...profile, projects_completed: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Happy Clients</label>
                <input
                  type="number"
                  min={0}
                  value={profile.happy_clients}
                  onChange={(e) =>
                    setProfile({ ...profile, happy_clients: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">GitHub URL</label>
                <input
                  value={profile.github_url ?? ""}
                  onChange={(e) => setProfile({ ...profile, github_url: e.target.value || null })}
                  placeholder="https://github.com/..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">LinkedIn URL</label>
                <input
                  value={profile.linkedin_url ?? ""}
                  onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value || null })}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Twitter / X URL</label>
                <input
                  value={profile.twitter_url ?? ""}
                  onChange={(e) => setProfile({ ...profile, twitter_url: e.target.value || null })}
                  placeholder="https://x.com/..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Resume / CV Upload (PDF, DOC, DOCX)
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Current:{" "}
                    {profile.resume_url && profile.resume_url !== "#contact" ? (
                      <a
                        href={profile.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                        style={{ color: "var(--accent)" }}
                      >
                        {profile.resume_url}
                      </a>
                    ) : (
                      "No resume uploaded yet"
                    )}
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-border)] cursor-pointer">
                  {uploadingResume && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{uploadingResume ? "Uploading..." : "Upload Resume"}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => handleResumeUpload(e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
              style={{
                background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)",
              }}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Profile in MySQL
            </button>
          </form>
        )}
      </main>

      {/* Edit Project & Case Study Modal */}
      {editingProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setEditingProject(null)}
        >
          <form
            onSubmit={handleUpdateProject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl atelier-panel p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h3 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
                Update Project &amp; Case Study
              </h3>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Title *</label>
                <input
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                >
                  <option value="Full-Stack">Full-Stack</option>
                  <option value="Frontend">Frontend</option>
                  <option value="UI/UX">UI/UX</option>
                  <option value="Backend">Backend</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[var(--text-secondary)]">Subtitle</label>
              <input
                value={editSubtitle}
                onChange={(e) => setEditSubtitle(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[var(--text-secondary)]">Summary Description *</label>
              <textarea
                required
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[var(--text-secondary)]">
                Full Case Study Notes (shown on /projects/{editingProject.slug})
              </label>
              <textarea
                rows={4}
                value={editCaseStudy}
                onChange={(e) => setEditCaseStudy(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Tech Stack</label>
                <input
                  value={editTechStack}
                  onChange={(e) => setEditTechStack(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs font-mono-code text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-[var(--text-secondary)]">Metrics</label>
                <input
                  value={editMetrics}
                  onChange={(e) => setEditMetrics(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                value={editLiveUrl}
                onChange={(e) => setEditLiveUrl(e.target.value)}
                placeholder="Live URL"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
              <input
                value={editRepoUrl}
                onChange={(e) => setEditRepoUrl(e.target.value)}
                placeholder="GitHub URL"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={editFeatured}
                onChange={(e) => setEditFeatured(e.target.checked)}
              />
              Featured Project
            </label>

            <div className="flex justify-end gap-3 pt-3 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)",
                }}
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
