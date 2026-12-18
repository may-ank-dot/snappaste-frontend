import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Lock,
  Copy,
  Check,
  ExternalLink,
  Flame,
  AlertCircle,
  Link2,
} from "lucide-react";
import { getPaste, unlockPaste, getRawUrl, isProtectedResponse } from "../api";
import CodeViewer from "../components/CodeViewer";

export default function ViewPaste() {
  const { id } = useParams();
  const [paste, setPaste] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [password, setPassword] = useState("");
  const [unlockedPassword, setUnlockedPassword] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState("");

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setPaste(null);
    setPassword("");
    setUnlockedPassword("");
    setUnlockError("");

    getPaste(id)
      .then((data) => {
        if (active) setPaste(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Paste not found or expired.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleUnlock(e) {
    e.preventDefault();
    setUnlockError("");
    if (!password) {
      setUnlockError("Enter the password to unlock.");
      return;
    }

    setUnlocking(true);
    try {
      const unlocked = await unlockPaste(id, password);
      setPaste(unlocked);
      setUnlockedPassword(password);
    } catch (err) {
      setUnlockError(err.message || "Invalid password.");
    } finally {
      setUnlocking(false);
    }
  }

  async function copyText(text, setter) {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 1800);
    } catch {
      // clipboard blocked
    }
  }

  if (loading) {
    return (
      <main className="container">
        <div className="panel">
          <div className="panel-body" style={{ color: "var(--text-muted)" }}>
            Loading paste... (If the free backend was asleep, this can take up to a minute.)
          </div>
        </div>
      </main>
    );
  }

  if (error || !paste) {
    return (
      <main className="container">
        <div className="center-card panel">
          <div className="panel-body">
            <div className="alert alert-error" style={{ marginBottom: 12 }}>
              <AlertCircle size={15} />
              <span>{error || "Paste not found."}</span>
            </div>
            <p className="page-subtitle" style={{ marginBottom: 16 }}>
              This paste may have expired, been burned after reading, or never existed.
            </p>
            <Link to="/" className="btn btn-primary">
              Create a new paste
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const locked = isProtectedResponse(paste) && paste.content == null;

  if (locked) {
    return (
      <main className="container">
        <div className="center-card panel">
          <div className="panel-header">
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
              <Lock size={15} />
              <span>{paste.title || "Protected Paste"}</span>
            </div>
            <span className="tag">{paste.language}</span>
          </div>
          <div className="panel-body">
            {paste.burnOnRead && (
              <div className="alert alert-warning">
                <Flame size={15} />
                <span>Unlocking this paste will permanently burn it.</span>
              </div>
            )}

            <p className="page-subtitle" style={{ marginBottom: 14 }}>
              This paste is encrypted with AES-256-GCM. Enter the password to decrypt and view it.
            </p>

            {unlockError && (
              <div className="alert alert-error">
                <AlertCircle size={15} />
                <span>{unlockError}</span>
              </div>
            )}

            <form onSubmit={handleUnlock} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input
                type="password"
                className="input"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn btn-primary" disabled={unlocking}>
                {unlocking ? "Decrypting..." : "Unlock Paste"}
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      {paste.burnOnRead && (
        <div className="alert alert-warning">
          <Flame size={15} />
          <span>Burn on read: this paste has been viewed and will self-destruct. Copy anything you need now.</span>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <div>
            <h1 className="page-title" style={{ marginBottom: 6 }}>
              {paste.title || "Untitled"}
            </h1>
            <div className="meta-row">
              <span className="tag">{paste.language}</span>
              {paste.burnOnRead && <span className="tag tag-warning">Burn on read</span>}
              {paste.expiresAt && (
                <span>Expires: {new Date(paste.expiresAt).toLocaleString()}</span>
              )}
              <span>Views: {paste.viewCount}</span>
            </div>
          </div>

          <div className="actions-group">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => copyText(window.location.href, setCopiedLink)}
            >
              {copiedLink ? <Check size={14} /> : <Link2 size={14} />}
              {copiedLink ? "Link copied" : "Copy link"}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => copyText(paste.content || "", setCopiedCode)}
            >
              {copiedCode ? <Check size={14} /> : <Copy size={14} />}
              {copiedCode ? "Copied" : "Copy"}
            </button>
            <a
              href={getRawUrl(paste.id, unlockedPassword)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm"
            >
              <ExternalLink size={14} />
              Raw
            </a>
          </div>
        </div>

        <CodeViewer content={paste.content || ""} language={paste.language} />
      </div>
    </main>
  );
}