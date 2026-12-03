import React, { useState } from 'react';
import { 
  ArrowLeft, 
  BarChart3, 
  ChevronDown, 
  Sun, 
  Moon, 
  CheckCircle2, 
  TrendingUp, 
  Building2,
  PackageCheck,
  Check
} from 'lucide-react';
import { CAMPUS_MANAGEMENT_DATA } from '../../data/initialData';

export default function ManagementDashboard({ 
  complaints = [],
  approvedBlocks = {},
  onApproveBlock,
  theme, 
  setTheme, 
  onBackToHome,
  initialBlockId = null
}) {
  const [openBlockDropdowns, setOpenBlockDropdowns] = useState(
    initialBlockId ? { [initialBlockId]: true } : {}
  );
  const [toastNotice, setToastNotice] = useState('');

  const data = CAMPUS_MANAGEMENT_DATA;

  // 100% live metrics derived directly from shared complaints demo data
  const totalComplaints = complaints.length;
  const liveOpenCount = complaints.filter(c => c.isOpen).length;
  const liveDelayedCount = complaints.filter(c => c.delayActive).length;
  const liveEscalatedOrReopened = complaints.filter(
    c => c.isEscalatedToWarden || c.currentStageV2?.includes('Reopened')
  ).length;
  const liveResolvedCount = complaints.filter(c => c.currentStageV2 === 'Verified Resolved').length;
  const liveResolutionRate = totalComplaints > 0
    ? Math.round((liveResolvedCount / totalComplaints) * 100)
    : 0;
  const ratedComplaints = complaints.filter(c => typeof c.studentRating === 'number');
  const liveAvgSatisfaction = ratedComplaints.length > 0
    ? (ratedComplaints.reduce((acc, c) => acc + c.studentRating, 0) / ratedComplaints.length).toFixed(1)
    : null;

  const toggleBlock = (blockId) => {
    setOpenBlockDropdowns(prev => ({
      ...prev,
      [blockId]: !prev[blockId]
    }));
  };

  const handleApprove = (blockId, blockName) => {
    if (onApproveBlock) {
      onApproveBlock(blockId);
    }
    setToastNotice(`Fast-Track Store Requisition Approved for ${blockName}! ERP order dispatched.`);
    setTimeout(() => setToastNotice(''), 4000);
  };

  return (
    <div 
      data-theme={theme}
      className="min-h-screen theme-page-bg transition-colors duration-150"
    >
      {/* Toast Alert */}
      {toastNotice && (
        <div className="fixed top-4 left-1/2 z-50 bg-emerald-600 text-white text-xs font-semibold py-2 px-5 rounded-none shadow-lg flex items-center gap-2 animate-toast-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastNotice}</span>
        </div>
      )}

      {/* Centered Mobile-First Container (max-w-[500px] mx-auto px-5 py-6 sm:px-6 sm:py-8) */}
      <div className="max-w-[500px] w-full mx-auto px-5 py-6 sm:px-6 sm:py-8 animate-page-enter">
        
        {/* Top App Bar (rounded-none] p-5 sm:p-6 mb-6) */}
        <div className="theme-card rounded-none] p-5 sm:p-6 mb-6 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToHome}
              className="w-9 h-9 flex-shrink-0 rounded-md flex items-center justify-center btn-outline-neutral text-xs"
              title="Return to Perspectives"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight theme-text-primary leading-tight truncate">
                University Management
              </h1>
              <p className="text-[11px] theme-text-secondary font-mono mt-0.5 truncate">
                Campus Estate &amp; Facilities Administration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="w-8 h-8 rounded-md flex items-center justify-center btn-outline-neutral text-xs"
              title="Toggle Light/Dark"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
            </button>
          </div>
        </div>

        {/* Top KPI Summary Strips (100% computed from live demo data) */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-4 text-center">
          <div className="p-3.5 sm:p-4 rounded-none theme-card shadow-2xs">
            <span className="text-[10px] sm:text-[11px] theme-text-secondary block font-semibold mb-0.5 truncate">Verified Rate</span>
            <span className="text-lg sm:text-xl text-emerald-600 dark:text-emerald-400 font-mono font-bold">{liveResolutionRate}%</span>
            <span className="text-[10px] theme-text-secondary block mt-0.5">{liveResolvedCount}/{totalComplaints} closed</span>
          </div>

          <div className="p-3.5 sm:p-4 rounded-none theme-card shadow-2xs">
            <span className="text-[10px] sm:text-[11px] theme-text-secondary block font-semibold mb-0.5 truncate">Open / Delay</span>
            <span className="text-lg sm:text-xl theme-text-primary font-mono font-bold">{liveOpenCount}</span>
            <span className="text-[10px] text-amber-700 dark:text-amber-400 block mt-0.5">{liveDelayedCount} delayed · {liveEscalatedOrReopened} esc</span>
          </div>

          <div className="p-3.5 sm:p-4 rounded-none theme-card border border-amber-300 dark:border-amber-900/60 shadow-2xs">
            <span className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-400 block font-semibold mb-0.5 truncate">Avg Rating</span>
            <span className="text-lg sm:text-xl text-amber-800 dark:text-amber-300 font-mono font-bold">
              {liveAvgSatisfaction ? `${liveAvgSatisfaction}/5` : '—'}
            </span>
            <span className="text-[10px] theme-text-secondary block mt-0.5">{ratedComplaints.length} rated</span>
          </div>
        </div>

        {/* Live Synced Alerts Banner when any ticket is Escalated or Reopened */}
        {liveEscalatedOrReopened > 0 && (
          <div className="mb-6 p-4 rounded-none bg-rose-50/90 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-900/70 text-xs animate-fade-in">
            <span className="font-bold text-rose-700 dark:text-rose-300 block mb-1">
              Live Sync: {liveEscalatedOrReopened} Escalated / Reopened Request(s)
            </span>
            <div className="space-y-1 text-[11px] theme-text-primary">
              {complaints
                .filter(c => c.isEscalatedToWarden || c.currentStageV2?.includes('Reopened'))
                .map(c => (
                  <div key={c.id} className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">
                      <strong className="font-mono text-[#F48120]">{c.id}</strong> · {c.title}
                    </span>
                    <span className="badge-alert px-2 py-0.5 rounded-none text-[10px] font-semibold flex-shrink-0">
                      {c.currentStageV2?.includes('Reopened') ? 'Not Resolved' : 'Escalated'}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Hostel Block Performance Header (mb-4 px-1) */}
        <div className="mb-4 px-1">
          <h2 className="text-[11px] font-bold tracking-widest uppercase theme-text-secondary">
            Hostel Block Performance &amp; Analytics
          </h2>
        </div>

        {/* Hostel Block Cards (space-y-5) */}
        <div className="space-y-5">
          {data.hostelBlockComparison.map((block, index) => {
            const isOpen = !!openBlockDropdowns[block.id];
            const isApproved = !!approvedBlocks[block.id];
            const blockComplaints = complaints.filter(c =>
              (block.id === 'hostel-b' && c.location?.includes('Hostel B')) ||
              (block.id === 'hostel-a' && c.location?.includes('Hostel A')) ||
              (block.id === 'hostel-c' && c.location?.includes('Hostel C')) ||
              (block.id === 'girls-block-1' && c.location?.includes('Girls'))
            );
            const blockTotal = blockComplaints.length;
            const blockOpen = blockComplaints.filter(c => c.isOpen);
            const blockResolved = blockComplaints.filter(c => c.currentStageV2 === 'Verified Resolved').length;
            const blockDelayed = blockComplaints.filter(c => c.delayActive).length;
            const blockRated = blockComplaints.filter(c => typeof c.studentRating === 'number');
            const blockSatisfaction = blockRated.length > 0
              ? `${(blockRated.reduce((acc, c) => acc + c.studentRating, 0) / blockRated.length).toFixed(1)}/5.0`
              : 'No ratings yet';
            const blockRate = blockTotal > 0 ? Math.round((blockResolved / blockTotal) * 100) : 100;

            const countTrade = (matcher) => {
              const all = blockComplaints.filter(matcher);
              const open = all.filter(c => c.isOpen).length;
              const resolved = all.filter(c => c.currentStageV2 === 'Verified Resolved').length;
              const delayed = all.filter(c => c.delayActive).length;
              if (all.length === 0) return '0 requests';
              const parts = [`${open} open`, `${resolved} verified`];
              if (delayed > 0) parts.push(`${delayed} delayed`);
              return `${all.length} total · ${parts.join(' · ')}`;
            };

            const dynamicPlumbing = countTrade(c => c.category === 'Plumbing');
            const dynamicElectrical = countTrade(c => c.category?.includes('Electr'));
            const dynamicCarpentry = countTrade(c => c.category === 'Carpentry');

            return (
              <div
                key={block.id}
                style={{ '--stagger-index': index }}
                className="rounded-none] theme-card theme-card-interactive animate-card-enter shadow-xs overflow-hidden"
              >
                {/* Horizontal Card Row (p-4 sm:p-5 flex items-center justify-between gap-3) */}
                <div 
                  onClick={() => toggleBlock(block.id)}
                  className="p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-none pill-accent flex items-center justify-center text-[#F48120] flex-shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[14px] sm:text-[15px] font-bold theme-text-primary truncate">
                        {block.block}
                      </h3>
                      <div className="text-[11px] sm:text-xs theme-text-secondary flex items-center gap-1.5 sm:gap-2 mt-0.5 truncate">
                        <span>Requests: <strong className="theme-text-primary font-semibold">{blockOpen.length} open / {blockTotal} total</strong></span>
                        <span>•</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          {blockTotal > 0 ? `Verified: ${blockRate}%` : 'No active issues'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBlock(block.id);
                    }}
                    className={`w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0 rounded-md flex items-center justify-center border text-xs transition-transform ${
                      isOpen ? 'bg-[#F48120] text-white border-[#F48120]' : 'theme-border theme-text-secondary btn-outline-neutral'
                    }`}
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform duration-300 ease-out ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Dropdown Breakdown Drawer (Smooth CSS Grid Accordion) */}
                <div className="accordion-panel" data-open={isOpen}>
                  <div className="accordion-inner">
                    <div className="p-4 sm:p-5 border-t border-[var(--border-card)] theme-subtle rounded-none-[20px] space-y-3.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                        <div className="p-3 rounded-none theme-card theme-border border">
                          <span className="font-bold text-[#F48120] block mb-0.5">Plumbing:</span>
                          <span className="theme-text-secondary leading-snug">{dynamicPlumbing}</span>
                        </div>
                        <div className="p-3 rounded-none theme-card theme-border border">
                          <span className="font-bold text-sky-600 dark:text-sky-400 block mb-0.5">Electrical:</span>
                          <span className="theme-text-secondary leading-snug">{dynamicElectrical}</span>
                        </div>
                        <div className="p-3 rounded-none theme-card theme-border border">
                          <span className="font-bold text-amber-600 dark:text-amber-400 block mb-0.5">Carpentry:</span>
                          <span className="theme-text-secondary leading-snug">{dynamicCarpentry}</span>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between gap-3 border-t border-[var(--border-card)]/50">
                        <span className="text-xs theme-text-secondary">
                          Satisfaction: <strong className="theme-text-primary font-bold">{blockSatisfaction}</strong>
                          {blockDelayed > 0 && (
                            <span className="ml-2 text-amber-600 dark:text-amber-400 font-semibold">({blockDelayed} delayed)</span>
                          )}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleApprove(block.id, block.block)}
                          className={`text-xs font-semibold px-4 py-2.5 rounded-md transition-all flex items-center gap-1.5 shadow-2xs ${
                            isApproved 
                              ? 'bg-emerald-600 text-white cursor-default' 
                              : 'btn-lpu-gradient text-white hover:opacity-95'
                          }`}
                        >
                          {isApproved ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Fast-Track Approved</span>
                            </>
                          ) : (
                            <>
                              <PackageCheck className="w-4 h-4" />
                              <span>Approve Fast-Track Parts</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
