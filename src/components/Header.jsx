import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

export default function Header() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">{">_"}</span>
          <span>SnapPaste</span>
        </Link>
        <Link to="/" className="btn btn-sm">
          <Plus size={14} />
          New Paste
        </Link>
      </div>
    </header>
  );
}