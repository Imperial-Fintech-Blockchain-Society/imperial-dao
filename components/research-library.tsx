"use client";
import { useState } from "react";
import { Search, FileText, ArrowUpRight } from "lucide-react";
import { research } from "@/lib/content";
import { EmptyState } from "./ui";
export function ResearchLibrary() {
  const [filter, setFilter] = useState("All research");
  const [query, setQuery] = useState("");
  const results = research.filter(
    (r) =>
      (filter === "All research" ||
        r.type ===
          (
            {
              Articles: "Article",
              "Investment pitches": "Investment pitch",
              Slides: "Slides",
            } as Record<string, string>
          )[filter]) &&
      `${r.title} ${r.topic} ${r.author} ${r.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="library-toolbar">
        <div className="tabs" role="group" aria-label="Filter research">
          {["All research", "Articles", "Investment pitches", "Slides"].map(
            (f) => (
              <button
                key={f}
                aria-pressed={f === filter}
                className={f === filter ? "active" : ""}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ),
          )}
        </div>
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search research</span>
          <input
            type="search"
            name="q"
            autoComplete="off"
            placeholder="Search the archive…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <p className="micro result-count" aria-live="polite">
        {results.length} {results.length === 1 ? "PUBLICATION" : "PUBLICATIONS"}
        {filter !== "All research" ? ` / ${filter.toUpperCase()}` : ""}
      </p>
      {results.length ? (
        <div className="research-list reveal">
          {results.map((r) => (
            <a href={r.url} key={r.url} className="research-item">
              <div className="research-cover">
                <FileText size={35} aria-hidden="true" />
                <span className="micro">{r.type}</span>
              </div>
              <div>
                <span className="micro">
                  {r.topic} /{" "}
                  {new Intl.DateTimeFormat("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(r.date))}
                </span>
                <h3>{r.title}</h3>
                <p>{r.description}</p>
                <span className="micro">BY {r.author}</span>
              </div>
              <ArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FileText size={26} aria-hidden="true" />}
          title={
            query
              ? "No matching research."
              : research.length
                ? "Nothing in this category yet."
                : "The next thesis starts here."
          }
        >
          {query
            ? "Try a different search or explore another category."
            : "Our archive will bring together member research, past investment pitches, and presentation slides. Publications will appear here as they are released."}
        </EmptyState>
      )}
    </>
  );
}
