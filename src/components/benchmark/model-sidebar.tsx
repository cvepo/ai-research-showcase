import { RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  defaultFilters,
  selectedModels,
  pairLabel,
  switchLabels,
  sourceLabels,
  type BenchmarkData,
  type Filters,
} from "@/lib/benchmark-data";

export function ModelSidebar({
  data,
  filters,
  onChange,
}: {
  data: BenchmarkData;
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
}) {
  const [query, setQuery] = useState("");
  const selected = selectedModels(data, { ...filters, access: "all" }).map((model) => model.id);
  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
    onChange({
      models: next.length === data.models.length ? "all" : next.length ? next.join(",") : "none",
    });
  };
  return (
    <section
      id="benchmark-filters"
      className="comparison-controls"
      aria-label="Model and coverage filters"
    >
      <div className="model-controls">
        <div className="sidebar-heading">
          <h2>
            Models{" "}
            <span>
              {selected.length} / {data.models.length}
            </span>
          </h2>
          <Button
            variant="ghost"
            size="icon"
            title="Reset all filters"
            aria-label="Reset all filters"
            onClick={() => {
              setQuery("");
              onChange(defaultFilters);
            }}
          >
            <RotateCcw />
          </Button>
        </div>
        <div className="model-search">
          <Search />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find models…"
            aria-label="Search models"
          />
        </div>
        <div className="model-list">
          {data.models
            .filter((model) => model.name.toLowerCase().includes(query.toLowerCase()))
            .map((model) => (
              <label className="model-option" key={model.id}>
                <Checkbox
                  aria-label={model.name}
                  checked={selected.includes(model.id)}
                  onCheckedChange={() => toggle(model.id)}
                />
                <span>
                  {model.name}
                  <span className="provider">
                    {model.access === "open_weight"
                      ? "Open weight"
                      : model.access === "proprietary"
                        ? "Closed source"
                        : "Unknown access"}{" "}
                    {data.metadata.isDemo && " · fictional"}
                  </span>
                </span>
                <i className="model-color" data-color={data.models.indexOf(model) % 5} />
              </label>
            ))}
          {!data.models.some((model) => model.name.toLowerCase().includes(query.toLowerCase())) && (
            <p className="annotation py-5">No matching models.</p>
          )}
        </div>
        <div className="sidebar-actions">
          <Button variant="ghost" onClick={() => onChange({ models: "all" })}>
            Select all
          </Button>
          <Button variant="ghost" onClick={() => onChange({ models: "none" })}>
            Clear selection
          </Button>
        </div>
      </div>
      <div className="coverage-controls">
        <h2>Coverage</h2>
        <div className="coverage-selects">
          <FilterSelect
            label="Access type"
            value={filters.access}
            onChange={(access) => onChange({ access })}
            options={[
              { value: "open_weight", label: "Open weight" },
              { value: "proprietary", label: "Closed source" },
              ...(data.models.some((model) => model.access === "unknown")
                ? [{ value: "unknown", label: "Unknown" }]
                : []),
            ]}
            all="All access types"
          />
          <FilterSelect
            label="Input idea"
            value={filters.idea ?? "all"}
            onChange={(idea) => onChange({ idea })}
            options={[...new Set(data.samples.map((sample) => sample.inputIdea ?? "unassigned"))]
              .sort()
              .map((idea) => ({
                value: idea,
                label: idea === "unassigned" ? "Unassigned input idea" : `Input idea ${idea}`,
              }))}
            all="All input ideas"
          />
          <FilterSelect
            label="Language pair"
            value={filters.pair}
            onChange={(pair) => onChange({ pair })}
            options={[...new Set(data.samples.map((sample) => sample.languagePair))].map(
              (pair) => ({
                value: pair,
                label: pairLabel(pair),
              }),
            )}
            all="All language pairs"
          />
          <FilterSelect
            label="Switch pattern"
            value={filters.type}
            onChange={(type) => onChange({ type })}
            options={[...new Set(data.samples.map((sample) => sample.switchType))].map((type) => ({
              value: type,
              label: switchLabels[type] ?? type,
            }))}
            all="All switch patterns"
          />
          <FilterSelect
            label="Audio source"
            value={filters.source}
            onChange={(source) => onChange({ source })}
            options={[...new Set(data.samples.map((sample) => sample.audioSource))].map(
              (source) => ({
                value: source,
                label: sourceLabels[source] ?? source,
              }),
            )}
            all="All available sources"
          />
        </div>
        <p className="annotation">
          {data.metadata.isDemo
            ? "Fixture coverage only. Actual evaluated models and languages are not yet confirmed."
            : "Selections are preserved in the page URL for sharing and refresh."}
        </p>
      </div>
    </section>
  );
}
export function FilterSelect({
  label,
  value,
  onChange,
  options,
  all,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  all?: string;
}) {
  return (
    <div className="filter-group">
      <span className="filter-label">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {all && <SelectItem value="all">{all}</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
