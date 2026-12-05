import { Link } from "@tanstack/react-router";
import { AudioLines } from "lucide-react";
import { site } from "@/content/research";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="wordmark" aria-label={`${site.name} home`}>
          <AudioLines className="brand-icon" />
          {site.name.toLowerCase()}
          <span className="wordmark-dot">.</span>
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="nav-link"
            activeProps={{ className: "nav-link active" }}
          >
            Research
          </Link>
          <Link
            to="/benchmarks"
            className="nav-link"
            activeProps={{ className: "nav-link active" }}
          >
            Benchmarks
          </Link>
          <Link to="/dataset" className="nav-link" activeProps={{ className: "nav-link active" }}>
            Dataset
          </Link>
        </nav>
        <div className="header-status">
          <span className="status-dot" />
          Research in progress
        </div>
      </div>
    </header>
  );
}
