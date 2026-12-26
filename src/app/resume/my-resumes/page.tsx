"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Pencil,
  Eye,
  Download,
  Copy,
  Trash2,
  Share2,
  Check,
  ExternalLink,
  X,
  FileText,
} from "lucide-react";
import {
  getAllResumesApi,
  deleteResumeApi,
  duplicateResumeApi,
  toggleShareResumeApi,
} from "@/apis/resume.api";
import AppSidebar from "@/components/AppSidebar";

interface ResumeItem {
  _id: string;
  title: string;
  jobTitle?: string;
  experienceLevel?: string;
  completionPercentage?: number;
  latestAtsScore?: number | null;
  summary?: string;
  isPublic?: boolean;
  publicSlug?: string;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export default function MyResumesPage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"updated" | "ats">("updated");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [deleteTarget, setDeleteTarget] = useState<ResumeItem | null>(null);
  const [shareTarget, setShareTarget] = useState<ResumeItem | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;
    getAllResumesApi()
      .then((res) => {
        if (active) setResumes(res?.data?.resumes || []);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const jobRoles = useMemo(() => {
    const roles = new Set<string>();
    resumes.forEach((r) => {
      if (r.jobTitle?.trim()) roles.add(r.jobTitle.trim());
    });
    return Array.from(roles);
  }, [resumes]);

  const filteredResumes = useMemo(() => {
    return resumes
      .filter((r) => {
        const matchesSearch =
          !search.trim() ||
          (r.title || "").toLowerCase().includes(search.toLowerCase()) ||
          (r.jobTitle || "").toLowerCase().includes(search.toLowerCase());
        const matchesRole =
          roleFilter === "ALL" || (r.jobTitle || "").trim() === roleFilter;
        return matchesSearch && matchesRole;
      })
      .sort((a, b) => {
        if (sortBy === "ats") {
          return (b.latestAtsScore ?? -1) - (a.latestAtsScore ?? -1);
        }
        return (
          new Date(b.updatedAt || 0).getTime() -
          new Date(a.updatedAt || 0).getTime()
        );
      });
  }, [resumes, search, roleFilter, sortBy]);

  const handleDuplicate = async (resumeId: string) => {
    try {
      const res = await duplicateResumeApi(resumeId);
      if (res?.data) {
        setResumes((prev) => [res.data, ...prev]);
        showToast("Resume duplicated");
      }
    } catch (error) {
      console.error(error);
      showToast("Failed to duplicate resume");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteResumeApi(deleteTarget._id);
      setResumes((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setDeleteTarget(null);
      showToast("Resume deleted");
    } catch (error) {
      console.error(error);
      showToast("Failed to delete resume");
    }
  };

  const handleToggleShare = async (enable: boolean) => {
    if (!shareTarget) return;
    try {
      setShareLoading(true);
      const res = await toggleShareResumeApi(shareTarget._id, enable);
      const updated = res?.data;
      if (updated) {
        setResumes((prev) =>
          prev.map((r) =>
            r._id === shareTarget._id
              ? {
                  ...r,
                  isPublic: updated.isPublic,
                  publicSlug: updated.publicSlug,
                  publishedAt: updated.publishedAt,
                }
              : r
          )
        );
        setShareTarget((prev) =>
          prev
            ? {
                ...prev,
                isPublic: updated.isPublic,
                publicSlug: updated.publicSlug,
                publishedAt: updated.publishedAt,
              }
            : null
        );
        showToast(
          updated.isPublic
            ? "Public sharing enabled"
            : "Public sharing disabled"
        );
      }
    } catch (error) {
      console.error(error);
      showToast("Failed to update sharing settings");
    } finally {
      setShareLoading(false);
    }
  };

  const getPublicUrl = (slug?: string) => {
    if (!slug) return "";
    if (typeof window !== "undefined") {
      return `${window.location.origin}/r/${slug}`;
    }
    return `/r/${slug}`;
  };

  const handleCopyLink = async (slug?: string) => {
    const url = getPublicUrl(slug);
    if (!url) return;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen lg:h-dvh lg:overflow-hidden flex flex-col lg:flex-row bg-surface text-on-surface">
      <AppSidebar activeSection="resumes" />

      <main className="flex-1 lg:min-h-0 lg:overflow-y-auto p-4 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
        {toast && (
          <div className="fixed bottom-5 left-4 right-4 z-50 max-w-md sm:left-auto sm:right-5 px-4 py-2.5 rounded bg-surface-container border border-primary/50 text-on-surface font-label text-sm shadow-xl">
            {toast}
          </div>
        )}

        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] lg:text-[34px] lg:leading-[42px] font-semibold text-on-surface">
              My Resumes
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              Edit, preview, duplicate, export to PDF, or publish live shareable links.
            </p>
          </div>

          <Link
            href="/resume/create"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold hover:opacity-90"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Resume</span>
          </Link>
        </header>

        {/* Search, Filter, Sort & View Controls */}
        <section className="p-4 rounded-md bg-surface-container border border-outline-variant flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by resume title or role..."
              className="w-full pl-9 pr-3 py-2 rounded bg-surface border border-outline-variant text-on-surface placeholder:text-on-surface-variant/60 font-body text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by job role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 rounded bg-surface border border-outline-variant text-on-surface font-label text-xs focus:border-primary focus:outline-none"
            >
              <option value="ALL">All Job Roles</option>
              {jobRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort resumes"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "updated" | "ats")}
              className="px-3 py-2 rounded bg-surface border border-outline-variant text-on-surface font-label text-xs focus:border-primary focus:outline-none"
            >
              <option value="updated">Sort: Recently Updated</option>
              <option value="ats">Sort: ATS Score</option>
            </select>

            <div className="inline-flex p-1 rounded bg-surface border border-outline-variant">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-sm ${
                  viewMode === "grid"
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-sm ${
                  viewMode === "list"
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <List className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-3"
              >
                <div className="h-5 w-2/3 rounded bg-surface-container-highest animate-pulse" />
                <div className="h-4 w-1/2 rounded bg-surface-container-highest animate-pulse" />
                <div className="h-2 w-full rounded bg-surface-container-highest animate-pulse" />
                <div className="h-8 w-full rounded bg-surface-container-highest animate-pulse mt-2" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredResumes.length === 0 && (
          <div className="p-12 rounded-lg bg-surface-container border border-dashed border-outline flex flex-col items-center justify-center text-center gap-4">
            <FileText
              className="w-10 h-10 text-on-surface-variant"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1 max-w-md">
              <h2 className="font-headline text-xl font-semibold text-on-surface">
                {resumes.length === 0
                  ? "No resumes yet"
                  : "No matching resumes"}
              </h2>
              <p className="font-body text-sm text-on-surface-variant">
                {resumes.length === 0
                  ? "Create your first AI-powered resume to get started."
                  : "Try clearing your search or job role filter."}
              </p>
            </div>
            {resumes.length === 0 && (
              <Link
                href="/resume/create"
                className="px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold"
              >
                Create Resume
              </Link>
            )}
          </div>
        )}

        {/* Grid View */}
        {!loading && filteredResumes.length > 0 && viewMode === "grid" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredResumes.map((r) => {
              const completion = r.completionPercentage ?? 0;
              return (
                <article
                  key={r._id}
                  className="p-5 rounded-md bg-surface-container border border-outline-variant hover:border-outline flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-title text-lg font-semibold text-on-surface truncate">
                          {r.title || "Untitled Resume"}
                        </h2>
                        <p className="font-label text-xs text-secondary truncate">
                          {r.jobTitle || "General Role"}
                          {r.experienceLevel ? ` · ${r.experienceLevel}` : ""}
                        </p>
                      </div>

                      {typeof r.latestAtsScore === "number" && (
                        <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-xs font-medium shrink-0">
                          ATS {r.latestAtsScore}
                        </span>
                      )}
                    </div>

                    <p className="font-body text-xs text-on-surface-variant line-clamp-2 min-h-[32px]">
                      {r.summary ||
                        "No summary added yet. Open the editor or AI Tools to generate one."}
                    </p>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
                        <span>Completion</span>
                        <span>{completion}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${completion}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
                      <span>
                        Created{" "}
                        {r.createdAt
                          ? new Date(r.createdAt).toLocaleDateString()
                          : "—"}
                      </span>
                      <span>
                        Updated{" "}
                        {r.updatedAt
                          ? new Date(r.updatedAt).toLocaleDateString()
                          : "—"}
                      </span>
                    </div>
                  </div>

                  <footer className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/resume/${r._id}`}
                        title="Edit Resume"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-primary text-on-primary font-label text-xs font-semibold hover:opacity-90"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                      <Link
                        href={`/resume/${r._id}/preview`}
                        title="Preview Resume"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-surface border border-outline-variant text-on-surface font-label text-xs hover:border-outline"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Preview</span>
                      </Link>
                    </div>

                    <div className="flex items-center gap-1">
                      <Link
                        href={`/resume/${r._id}/preview?print=1`}
                        title="Download PDF"
                        aria-label={`Download ${r.title} PDF`}
                        className="p-1.5 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(r._id)}
                        title="Duplicate Resume"
                        aria-label={`Duplicate ${r.title}`}
                        className="p-1.5 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                      >
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setShareTarget(r)}
                        title="Share Resume"
                        aria-label={`Share ${r.title}`}
                        className={`p-1.5 rounded hover:bg-surface-container-high ${
                          r.isPublic
                            ? "text-success"
                            : "text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        <Share2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        title="Delete Resume"
                        aria-label={`Delete ${r.title}`}
                        className="p-1.5 rounded text-on-surface-variant hover:text-error hover:bg-surface-container-high"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </footer>
                </article>
              );
            })}
          </div>
        )}

        {/* List / Table View */}
        {!loading && filteredResumes.length > 0 && viewMode === "list" && (
          <div className="overflow-x-auto rounded-md bg-surface-container border border-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-xs font-label text-on-surface-variant">
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Target Role</th>
                  <th className="py-3 px-4">Completion</th>
                  <th className="py-3 px-4">ATS</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredResumes.map((r) => (
                  <tr
                    key={r._id}
                    className="border-b border-outline-variant/60 last:border-b-0 hover:bg-surface-container-high/50 text-sm"
                  >
                    <td className="py-3 px-4 font-title font-medium text-on-surface">
                      {r.title || "Untitled Resume"}
                    </td>
                    <td className="py-3 px-4 text-xs text-secondary">
                      {r.jobTitle || "General"}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-on-surface-variant">
                      {r.completionPercentage ?? 0}%
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">
                      {typeof r.latestAtsScore === "number"
                        ? `${r.latestAtsScore}/100`
                        : "—"}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-on-surface-variant">
                      {r.updatedAt
                        ? new Date(r.updatedAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/resume/${r._id}`}
                          className="p-1.5 rounded hover:bg-surface text-primary"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/resume/${r._id}/preview`}
                          className="p-1.5 rounded hover:bg-surface text-on-surface"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/resume/${r._id}/preview?print=1`}
                          className="p-1.5 rounded hover:bg-surface text-on-surface-variant"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(r._id)}
                          className="p-1.5 rounded hover:bg-surface text-on-surface-variant"
                          title="Duplicate"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShareTarget(r)}
                          className={`p-1.5 rounded hover:bg-surface ${
                            r.isPublic ? "text-success" : "text-on-surface-variant"
                          }`}
                          title="Share"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(r)}
                          className="p-1.5 rounded hover:bg-surface text-error"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 overflow-y-auto bg-surface/80 backdrop-blur-sm flex items-start sm:items-center justify-center px-4 py-4 z-50"
        >
          <div className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-lg bg-surface-container border border-outline-variant p-4 sm:p-6 shadow-2xl flex flex-col gap-4">
            <h2 className="font-headline text-xl font-semibold text-on-surface">
              Delete Resume?
            </h2>
            <p className="font-body text-sm text-on-surface-variant">
              Are you sure you want to delete{" "}
              <strong className="text-on-surface">{deleteTarget.title}</strong>?
              This also removes its ATS analysis history and cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface font-label text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded bg-error text-white font-label text-sm font-semibold hover:opacity-90"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Resume Modal */}
      {shareTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 overflow-y-auto bg-surface/80 backdrop-blur-sm flex items-start sm:items-center justify-center px-4 py-4 z-50"
        >
          <div className="w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-lg bg-surface-container border border-outline-variant p-4 sm:p-6 shadow-2xl flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold text-on-surface">
                Share Public Resume
              </h2>
              <button
                type="button"
                onClick={() => setShareTarget(null)}
                aria-label="Close share dialog"
                className="w-8 h-8 rounded bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="font-body text-sm text-on-surface-variant">
              Publish a clean, read-only public page for{" "}
              <strong className="text-on-surface">{shareTarget.title}</strong>.
              Internal IDs and private account details are never exposed.
            </p>

            <div className="p-4 rounded bg-surface border border-outline-variant flex items-center justify-between gap-4">
              <div>
                <p className="font-title text-sm font-semibold text-on-surface">
                  Public Sharing
                </p>
                <p className="font-body text-xs text-on-surface-variant">
                  {shareTarget.isPublic
                    ? "Anyone with the link can view this resume"
                    : "Currently private to your account"}
                </p>
              </div>
              <button
                type="button"
                disabled={shareLoading}
                onClick={() => handleToggleShare(!shareTarget.isPublic)}
                className={`px-4 py-2 rounded font-label text-xs font-semibold transition-colors ${
                  shareTarget.isPublic
                    ? "bg-error/15 text-error border border-error/40 hover:bg-error/25"
                    : "bg-primary text-on-primary hover:opacity-90"
                }`}
              >
                {shareLoading
                  ? "Updating..."
                  : shareTarget.isPublic
                    ? "Disable Sharing"
                    : "Enable Sharing"}
              </button>
            </div>

            {shareTarget.isPublic && shareTarget.publicSlug && (
              <div className="flex flex-col gap-2">
                <span className="font-label text-xs text-on-surface-variant">
                  Public Share URL
                </span>
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={getPublicUrl(shareTarget.publicSlug)}
                    className="flex-1 px-3 py-2 rounded bg-surface border border-outline-variant font-mono text-xs text-secondary"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyLink(shareTarget.publicSlug)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-primary text-on-primary font-label text-xs font-semibold"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <Link
                    href={`/r/${shareTarget.publicSlug}`}
                    target="_blank"
                    className="p-2 rounded bg-surface border border-outline-variant text-on-surface hover:border-outline"
                    title="Open public page"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
