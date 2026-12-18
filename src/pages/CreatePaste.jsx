import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, AlertCircle } from "lucide-react";
import { createPaste } from "../api";

const LANGUAGES = [
  { value: "plaintext", label: "Plain Text" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "sql", label: "SQL" },
  { value: "json", label: "JSON" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "markdown", label: "Markdown" },
  { value: "bash", label: "Bash" },
];

const EXPIRY_OPTIONS = [
  { value: "BURN_ON_READ", label: "Burn on Read" },
  { value: "15M", label: "15 Minutes" },
  { value: "1H", label: "1 Hour" },
  { value: "24H", label: "24 Hours" },
  { value: "7D", label: "7 Days" },
  { value: "NEVER", label: "Never" },
];

export default function CreatePaste() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("plaintext");
  const [expiryOption, setExpiryOption] = useState("24H");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const lineNumbers = useMemo(() => {
    const count = Math.max(1, content.split("\n").length);
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [content]);

  const byteSize = useMemo(() => new Blob([content]).size, [content]);

  function handleKeyDown(e) {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = content.substring(0, start) + "\t" + content.substring(end);
      setContent(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 1;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!content.trim()) {
      setError("Content is required.");
      return;
    }
    if (byteSize > 500_000) {
      setError("Content must not exceed 500 KB.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPaste({
        title: title.trim(),
        content,
        language,
        expiryOption,
        password,
      });
      navigate(`/p/${created.id}`);
    } catch (err) {
      setError(err.message || "Could not create paste.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container">
      <div style={{ marginBottom: 20 }}>
        <h1 className="page-title">New Paste</h1>
        <p className="page-subtitle">
          Share code snippets and notes with optional AES-256-GCM encryption and expiration.
        </p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="panel">
          <div className="panel-body">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="title">Title</label>
                <input
                  id="title"
                  className="input"
                  type="text"
                  maxLength={200}
                  placeholder="e.g. database-config.properties"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="language">Syntax</label>
                <select
                  id="language"
                  className="select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="expiry">Expiration</label>
                <select
                  id="expiry"
                  className="select"
                  value={expiryOption}
                  onChange={(e) => setExpiryOption(e.target.value)}
                >
                  {EXPIRY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="editor-wrap">
              <div className="editor-toolbar">
                <span>Content (Tab inserts indentation)</span>
                <span style={{ fontFamily: "var(--font-mono)" }}>
                  {(byteSize / 1024).toFixed(1)} / 500 KB
                </span>
              </div>
              <div className="editor-body">
                <div className="editor-gutter" aria-hidden="true">
                  {lineNumbers.map((n) => (
                    <div key={n}>{n}</div>
                  ))}
                </div>
                <textarea
                  className="editor-textarea"
                  placeholder="Paste code or text here..."
                  spellCheck={false}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
            </div>

            <div className="form-footer">
              <div className="password-inline">
                <Lock size={15} color="#8b949e" style={{ flexShrink: 0 }} />
                <input
                  type="password"
                  className="input"
                  maxLength={128}
                  placeholder="Optional password (AES-256-GCM)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Saving..." : "Create Paste"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </main>
  );
}