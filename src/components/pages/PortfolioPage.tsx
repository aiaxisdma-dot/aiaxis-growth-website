import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Layers, Minus, Plus } from 'lucide-react';
import { PORTFOLIO_ITEMS, type PortfolioItem } from '../../data/siteContent';
import { extractUniqueCategories, filterPortfolioItems } from '../../lib/filters';
import { SafeImage, SectionKicker } from '../ui/Primitives';

interface PortfolioPageProps {
  onNavigate: (path: string) => void;
}

export function PortfolioPage({ onNavigate }: PortfolioPageProps) {
  const categories = useMemo(() => extractUniqueCategories(PORTFOLIO_ITEMS), []);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(PORTFOLIO_ITEMS[0]?.id ?? null);

  const filteredItems = useMemo(
    () => filterPortfolioItems(PORTFOLIO_ITEMS, selectedCategory),
    [selectedCategory]
  );

  const toggleItem = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleBuildSimilar = (item: PortfolioItem) => {
    const firstService = item.services[0] ?? 'Digital Growth Services';
    onNavigate(`/contact/?service=${encodeURIComponent(firstService)}`);
  };

  return (
    <div className="ax-reveal">
      {/* Executive Dark Poster Header */}
      <section className="bg-[#071022] text-white py-16 md:py-22 border-b border-white/10">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <SectionKicker index="Case Dossier" label="Demo Projects & Concept Studies" tone="lime" />
            <h1 className="ax-poster-page text-white">
              Work in{' '}
              <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">detail.</span>
            </h1>
          </div>
          <div className="lg:col-span-4 space-y-3">
            <p className="text-sm text-white/75 leading-relaxed">
              Structured technical briefs, deliverables, and architectures — designed for deep review instead of shallow image galleries.
            </p>
            <div className="flex items-center gap-6 pt-2 border-t border-white/15 ax-index text-[10px] text-[#DFFA05]">
              <span>{PORTFOLIO_ITEMS.length} Case Studies</span>
              <span>Transparent Labels</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="sticky top-[68px] z-30 bg-[#F6F7FA]/95 backdrop-blur-sm border-b border-[#D5DBE7] py-4">
        <div className="ax-container flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter portfolio by category"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    const next = filterPortfolioItems(PORTFOLIO_ITEMS, category);
                    if (next.length > 0 && !next.some((item) => item.id === expandedId)) {
                      setExpandedId(next[0].id);
                    }
                  }}
                  className={`px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.06em] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#051635] text-[#DFFA05]'
                      : 'bg-white text-[#051635] border border-[#D5DBE7] hover:border-[#0037B1] hover:text-[#0037B1]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
          <span className="ax-index text-[10px] text-[#52607A]">
            Showing {filteredItems.length} of {PORTFOLIO_ITEMS.length} briefs
          </span>
        </div>
      </section>

      {/* Editorial Work Index (Rich Detail, Minimal Visuals) */}
      <section className="bg-white py-12 md:py-16">
        <div className="ax-container">
          {/* Table Column Header (Desktop) */}
          <div className="hidden lg:grid grid-cols-12 gap-6 pb-4 px-2 border-b border-[#051635]/20 ax-index text-[10px] text-[#5C6880]">
            <span className="col-span-1">No.</span>
            <span className="col-span-5">Project Brief &amp; Scope</span>
            <span className="col-span-2">Category</span>
            <span className="col-span-2">Type</span>
            <span className="col-span-2 text-right">Details</span>
          </div>

          <div className="divide-y divide-[#DCE1EC] border-b border-[#DCE1EC]">
            {filteredItems.map((item, idx) => {
              const isOpen = expandedId === item.id;
              const num = String(idx + 1).padStart(2, '0');

              return (
                <article
                  key={item.id}
                  className={`transition-colors ${
                    isOpen ? 'bg-[#F8FAFD]' : 'bg-white hover:bg-[#FAFBFD]'
                  }`}
                >
                  {/* Summary Row */}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(item.id)}
                    className="w-full px-2 sm:px-4 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start lg:items-center text-left"
                  >
                    <span className="lg:col-span-1 ax-index text-xs text-[#0037B1] font-semibold">
                      {num}
                    </span>

                    <div className="lg:col-span-5 space-y-1.5 min-w-0">
                      <h2 className="font-poster text-2xl sm:text-3xl uppercase leading-[0.98] text-[#051635]">
                        {item.title}
                      </h2>
                      <p className="text-sm text-[#4D5A73] leading-relaxed max-w-[54ch]">
                        {item.summary}
                      </p>
                    </div>

                    <div className="lg:col-span-2 flex items-center gap-2 lg:block">
                      <span className="ax-index text-[10px] text-[#051635] bg-[#EEF2F9] px-2.5 py-1 rounded-full inline-block">
                        {item.category}
                      </span>
                    </div>

                    <div className="lg:col-span-2">
                      <span className="ax-index text-[10px] text-[#0037B1] inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0062FD]" />
                        <span>{item.projectType}</span>
                      </span>
                    </div>

                    <div className="lg:col-span-2 flex lg:justify-end items-center gap-3">
                      <span className="ax-index text-[10px] text-[#52607A] hidden sm:inline">
                        {isOpen ? 'Hide brief' : 'Read brief'}
                      </span>
                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-[#051635] text-[#DFFA05]'
                            : 'bg-[#EEF2F9] text-[#051635] hover:bg-[#DFFA05]'
                        }`}
                        aria-hidden="true"
                      >
                        {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </span>
                    </div>
                  </button>

                  {/* Expanded Case-Study Dossier */}
                  {isOpen && (
                    <div className="ax-step-swap px-2 sm:px-4 pb-8 md:pb-10 pt-2">
                      <div className="lg:pl-[8.333333%] grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#DCE1EC] pt-7">
                        {/* Detailed Written Specification */}
                        <div className="lg:col-span-8 space-y-6">
                          <div className="space-y-2">
                            <h3 className="ax-index text-[10px] text-[#0037B1] flex items-center gap-2">
                              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Project Brief &amp; Objective</span>
                            </h3>
                            <p className="text-[15px] sm:text-base leading-[1.7] text-[#1D2B44]">
                              {item.fullBrief}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                            {/* Deliverables Checklist */}
                            <div className="rounded-2xl bg-white border border-[#DCE1EC] p-5 space-y-3">
                              <h4 className="ax-index text-[10px] text-[#0037B1]">
                                Key Deliverables ({item.deliverables.length})
                              </h4>
                              <ul className="space-y-2">
                                {item.deliverables.map((deliverable) => (
                                  <li
                                    key={deliverable}
                                    className="flex items-start gap-2.5 text-sm text-[#051635]"
                                  >
                                    <Check
                                      className="w-4 h-4 text-[#0037B1] shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                    <span>{deliverable}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Services & Discipline Scope */}
                            <div className="rounded-2xl bg-[#051635] text-white p-5 flex flex-col justify-between gap-5">
                              <div className="space-y-3">
                                <h4 className="ax-index text-[10px] text-[#DFFA05]">
                                  Disciplines Involved
                                </h4>
                                <ul className="space-y-2">
                                  {item.services.map((serviceName, sIdx) => (
                                    <li
                                      key={serviceName}
                                      className="flex items-center gap-2.5 text-sm text-white/90"
                                    >
                                      <span className="ax-index text-[9.5px] text-[#DFFA05]">
                                        0{sIdx + 1}
                                      </span>
                                      <span>{serviceName}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleBuildSimilar(item)}
                                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.07em] font-bold hover:bg-white transition-colors"
                              >
                                <span>Request Similar Scope</span>
                                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-[#52607A] bg-[#EEF2F9] rounded-xl px-4 py-3 leading-relaxed">
                            {item.notes}
                          </p>
                        </div>

                        {/* Single Compact Optional Visual Reference (Only shown on the 1 open brief) */}
                        <div className="lg:col-span-4 space-y-3">
                          <span className="ax-index text-[10px] text-[#5C6880] block">
                            Visual Snapshot
                          </span>
                          <div className="rounded-2xl bg-white border border-[#DCE1EC] p-2">
                            <SafeImage
                              src={item.image}
                              alt={item.imageAlt}
                              aspectClass="aspect-[4/3]"
                              roundedClass="rounded-xl"
                              fallbackTitle={item.title}
                            />
                          </div>
                          <p className="text-[11px] text-[#647189] leading-relaxed">
                            Preview image is shown only inside the expanded brief so the work dossier stays clean and focused on project details.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#0037B1] text-white py-16">
        <div className="ax-container flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="ax-index text-[10px] text-[#DFFA05] block">Next Step</span>
            <h2 className="font-poster text-3xl sm:text-5xl uppercase leading-none">
              Need a custom{' '}
              <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">solution</span>?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact/')}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold hover:bg-white transition-colors shrink-0"
          >
            <span>Start a Project</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
