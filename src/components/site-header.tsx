import { Link } from "@tanstack/react-router";
import { site } from "@/content/research";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="wordmark" aria-label={`${site.name} home`}>
          {site.name}
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="nav-link"
            activeProps={{ className: "nav-link active" }}
          >
            Report
          </Link>
          <Link
            to="/benchmarks"
            className="nav-link"
            activeProps={{ className: "nav-link active" }}
          >
            Results
          </Link>
          <Link to="/dataset" className="nav-link" activeProps={{ className: "nav-link active" }}>
            Dataset
          </Link>
        </nav>
        <div className="header-status">Working draft</div>
      </div>
    </header>
  );
}
