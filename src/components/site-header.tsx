import { useState } from "react";
import { X } from "lucide-react";
import { navigation, site } from "@/content/research";

export function SiteHeader() {
  const [showNotice, setShowNotice] = useState(true);
  return (
    <>
      {showNotice && (
        <div className="build-notice">
          <p>
            Live build <span aria-hidden="true">·</span> Stage 2 results land later today.
          </p>
          <button
            type="button"
            aria-label="Dismiss live-build notice"
            onClick={() => setShowNotice(false)}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
      <header className="site-header">
        <div className="header-inner">
          <a href="/#top" className="wordmark">
            {site.name}
          </a>
          <nav className="header-nav" aria-label="On this page">
            {navigation.map(([id, label]) => (
              <a key={id} href={`/#${id}`}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}
