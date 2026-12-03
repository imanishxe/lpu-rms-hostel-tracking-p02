import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ChevronDown, 
  Sun, 
  Moon, 
  CheckCircle2, 
  MapPin,
  BellRing,
  X
} from 'lucide-react';

export default function TechnicianDashboard({ 
  complaints, 
  onTechnicianUpdate,
  technicianNotifications = [],
  onDismissNotification,
  onMarkNotificationsRead,
  onClearReadNotifications,
  onClearNotifications,
  theme,
  setTheme,
  onBackToHome,
  initialDelayId = null
}) {
  const [filter, setFilter] = useState('All');
  const [openDelayDropdown, setOpenDelayDropdown] = useState(initialDelayId || null);
  const [selectedReason, setSelectedReason] = useState('Spare Part Needed from Central Store');
  const [selectedEta, setSelectedEta] = useState('Tomorrow by 5:00 PM');
  const [toastNotice, setToastNotice] = useState('');

  useEffect(() => {
    if (technicianNotifications.length > 0) {
      const latest = technicianNotifications[0];
      setToastNotice(`🔔 ${latest.reason}`);
      const timer = setTimeout(() => setToastNotice(''), 5000);
      if (onMarkNotificationsRead) {
        onMarkNotificationsRead();
      }
      return () => clearTimeout(timer);
    }
  }, [technicianNotifications.length]);

  useEffect(() => {
    return () => {
      if (onClearReadNotifications) {
        onClearReadNotifications();
      }
    };
  }, []);

  const delayReasons = [
    "Spare Part Needed from Central Store",
    "Room Locked / Student Unavailable",
    "Urgent Water/Power Emergency Elsewhere",
    "Requires Senior Technician / 2nd Visit"
  ];

  const etaOptions = [
    "+4 Hours (Today Evening)",
    "Tomorrow by 2:00 PM",
    "Tomorrow by 5:00 PM",
    "Pending Store Delivery"
  ];

  const handleStartWork = (id, isReinspection = false) => {
    const scheduledSlot = 'Today, 4:00 PM – 6:00 PM';
    onTechnicianUpdate(id, {
      type: 'START_INSPECTION',
      isReinspection,
      scheduledFor: scheduledSlot,
      stage: isReinspection ? 'Re-Inspection Scheduled' : 'In Progress',
      note: isReinspection
        ? `Service Manager scheduled re-inspection for ${scheduledSlot} and is visiting the room.`
        : 'Technician arrived at room for physical inspection.'
    });
    showSuccess(
      isReinspection
        ? `Re-inspection scheduled (${scheduledSlot})! Warden & Student notified.`
        : "Inspection started! Status set to In Progress."
    );
  };

  const handleApplyDelay = (id) => {
    onTechnicianUpdate(id, {
      type: 'LOG_DELAY',
      stage: 'In Progress',
      delayActive: true,
      delayReason: `⚠️ Delayed: ${selectedReason}`,
      revisedEta: selectedEta,
      note: `Delay logged: ${selectedReason}. Revised ETA: ${selectedEta}.`
    });
    setOpenDelayDropdown(null);
    showSuccess("Delay transparently logged with store reason & revised ETA!");
  };

  const handleMarkDone = (id) => {
    const target = complaints.find(c => c.id === id);
    const techName = target?.assignedTechnician || 'Service Manager';
    onTechnicianUpdate(id, {
      type: 'MARK_DONE',
      stage: 'Work Done',
      delayActive: false,
      note: `Repair completed by ${techName}. Two-Way Verification Gate dispatched to student.`
    });
    showSuccess("Marked Work Done! Student verification prompt triggered.");
  };

  const showSuccess = (msg) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(''), 3500);
  };

  const filteredList = complaints.filter(c => {
    if (filter === 'Delayed') return c.delayActive;
    if (filter === 'Pending') return c.currentStageV2 !== 'Verified Resolved';
    return true;
  });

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
                Service Manager Console
              </h1>
              <p className="text-[11px] theme-text-secondary font-mono mt-0.5 truncate">
                Amit Kumar · TECH-PL-04 (Plumbing Unit)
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

        {/* Live Service Manager Notification Banner (shown once per visit) */}
        {technicianNotifications.length > 0 && (
          <div className="mb-6 rounded-none] border border-[#F48120]/40 bg-[var(--bg-accent-soft)] p-4 sm:p-5 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#F48120] font-bold text-xs">
                <BellRing className="w-4 h-4 flex-shrink-0" />
                <span>Service Queue Alerts ({technicianNotifications.length})</span>
              </div>
              {onClearNotifications && (
                <button
                  type="button"
                  onClick={onClearNotifications}
                  className="text-[11px] font-semibold text-[#F48120] hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>
            <div className="space-y-2">
              {technicianNotifications.map((notif) => (
                <div key={notif.id} className="theme-card rounded-none p-3 text-xs flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-[#F48120] text-[11px]">ID: {notif.complaintId}</span>
                    <p className="font-semibold theme-text-primary leading-snug">{notif.title}</p>
                    <p className="text-[11px] theme-text-secondary">{notif.reason}</p>
                  </div>
                  {onDismissNotification && (
                    <button
                      type="button"
                      onClick={() => onDismissNotification(notif.id)}
                      className="p-1 rounded-md theme-text-secondary hover:theme-text-primary flex-shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3-Tab Filter Bar (p-1.5 rounded-none mb-6) */}
        <div className="theme-card rounded-none p-1.5 mb-6 flex items-center text-xs font-semibold">
          {[
            { id: 'All', count: complaints.length },
            { id: 'Pending', count: complaints.filter(c => c.currentStageV2 !== 'Verified Resolved').length },
            { id: 'Delayed', count: complaints.filter(c => c.delayActive).length }
          ].map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`flex-1 py-2 rounded-md text-center transition-all ${
                  isActive
                    ? 'btn-lpu-gradient shadow-xs'
                    : 'theme-text-secondary hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.id} ({tab.count})
              </button>
            );
          })}
        </div>

        {/* Request Cards (space-y-5) */}
        <div className="space-y-5">
          {filteredList.map((req, index) => {
            const isDelayOpen = openDelayDropdown === req.id;
            const isReopened = req.currentStageV2?.includes('Reopened') || req.studentVerificationStatus === 'Reopened';
            const isReinspectionScheduled = req.currentStageV2 === 'Re-Inspection Scheduled' || req.reinspectionActive;
            const isVerified = req.currentStageV2 === 'Verified Resolved';
            const isWorkDone = req.currentStageV2 === 'Work Done';

            return (
              <div
                key={`${filter}-${req.id}`}
                style={{ '--stagger-index': index }}
                className="theme-card animate-card-enter rounded-none] p-5 sm:p-6 transition-colors"
              >
                {/* Header: Request ID + Location (mb-3) */}
                <div className="flex items-center justify-between text-xs font-bold mb-3 gap-2">
                  <span className="font-mono text-xs text-[#F48120] flex-shrink-0">
                    Request ID: {req.id}
                  </span>
                  <span className="theme-text-secondary flex items-center gap-1.5 text-xs font-medium truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#F48120] flex-shrink-0" />
                    <span className="truncate">{req.location}</span>
                  </span>
                </div>

                {/* Title & Stage (mb-3) */}
                <div>
                  <h3 className="text-[16px] sm:text-[17px] font-bold theme-text-primary leading-snug tracking-tight mb-1.5">
                    {req.title}
                  </h3>
                  <div className="flex items-center flex-wrap gap-2 text-xs mb-3">
                    <span className="theme-text-secondary">Current Stage:</span>
                    <strong className={`font-semibold ${
                      isVerified
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : isReopened
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'theme-text-primary'
                    }`}>
                      {req.currentStageV2}
                    </strong>
                    {req.isEscalatedToWarden && (
                      <span className="badge-alert px-2 py-0.5 rounded-none text-[10px] font-bold">
                        Escalated to Warden
                      </span>
                    )}
                  </div>
                </div>

                {/* Reopened / Still Not Resolved Alert */}
                {isReopened && (
                  <div className="p-3.5 rounded-none badge-alert text-xs font-semibold my-3 leading-relaxed">
                    {req.reopenedAfterVerify
                      ? `✕ Verified & Resolved previously, but reopened by student: "${req.reopenReason || req.studentFeedback || 'Issue recurred.'}"`
                      : `✕ Student Reported Still Not Resolved: "${req.studentFeedback || 'Issue persists after repair.'}"`}
                  </div>
                )}

                {/* Re-Inspection Scheduled Banner */}
                {isReinspectionScheduled && (
                  <div className="p-3.5 rounded-none bg-[var(--bg-accent-soft)] border border-[#F48120]/30 text-xs font-semibold text-[#F48120] my-3 leading-relaxed">
                    📅 Re-Inspection Scheduled: {req.reinspectionScheduledFor || 'Today, 4:00 PM – 6:00 PM'} (Warden &amp; Student Notified)
                  </div>
                )}

                {/* Warden Nudge / Directive Sync */}
                {req.wardenNudgedAt && (
                  <div className="p-3 rounded-none bg-[var(--bg-accent-soft)] border border-[#F48120]/30 text-[11px] font-semibold text-[#F48120] my-3">
                    🔔 Warden Priority Nudge received ({req.wardenNudgedAt})
                  </div>
                )}

                {req.wardenNote && (
                  <div className="p-3.5 rounded-none theme-subtle border-l-4 border-l-[#F48120] text-xs my-3 leading-relaxed">
                    <span className="font-bold text-[#F48120] block mb-0.5">Warden Directive:</span>
                    <span className="theme-text-primary">{req.wardenNote}</span>
                  </div>
                )}

                {/* Delay Notice if active (p-3.5 rounded-none my-3) */}
                {req.delayActive && (
                  <div className="p-3.5 rounded-none badge-delayed text-xs font-semibold my-3 leading-relaxed">
                    {req.delayReason}
                  </div>
                )}

                {/* Action Row: mt-4 pt-3.5 border-t */}
                {isVerified ? (
                  <div className="mt-4 pt-3.5 border-t border-[var(--border-card)] flex items-center justify-between gap-2 text-xs">
                    <span className="badge-resolved px-3 py-1.5 rounded-none font-semibold inline-flex items-center gap-1.5 min-w-0 truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">
                        ✓ Verified Resolved{req.studentFeedback ? ` · "${req.studentFeedback}"` : ''}
                      </span>
                    </span>
                    {req.studentRating && (
                      <span className="font-mono font-bold text-amber-500 flex-shrink-0">
                        ★ {req.studentRating}/5
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 pt-3.5 border-t border-[var(--border-card)] grid grid-cols-2 gap-3 text-xs font-semibold">
                    
                    {/* Primary Action Button */}
                    {req.currentStageV2 === 'Assigned' || isReopened ? (
                      <button
                        type="button"
                        onClick={() => handleStartWork(req.id, isReopened)}
                        className="btn-lpu-gradient py-2.5 px-4 rounded-md text-center shadow-xs flex items-center justify-center gap-1.5"
                      >
                        {isReopened ? 'Start Re-Inspection' : 'Start Work'}
                      </button>
                    ) : isReinspectionScheduled ? (
                      <button
                        type="button"
                        onClick={() => handleMarkDone(req.id)}
                        className="btn-lpu-gradient py-2.5 px-4 rounded-md text-center shadow-xs flex items-center justify-center gap-1.5"
                      >
                        Complete Re-Inspection
                      </button>
                    ) : isWorkDone ? (
                      <button
                        type="button"
                        onClick={() => handleMarkDone(req.id)}
                        className="py-2.5 px-4 rounded-md pill-accent border border-[#F48120]/30 text-[#F48120] text-center flex items-center justify-center gap-1.5"
                        title="Waiting for student confirmation in Room 207"
                      >
                        Awaiting Student Verify
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleMarkDone(req.id)}
                        className="btn-lpu-gradient py-2.5 px-4 rounded-md text-center shadow-xs flex items-center justify-center gap-1.5"
                      >
                        Mark Work Done
                      </button>
                    )}

                    {/* Secondary Outline Button */}
                    <button
                      type="button"
                      onClick={() => setOpenDelayDropdown(isDelayOpen ? null : req.id)}
                      className="btn-outline-neutral py-2.5 px-4 rounded-md flex items-center justify-center gap-1.5"
                    >
                      <span>Log Delay</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ease-out ${isDelayOpen ? 'rotate-180' : ''}`} />
                    </button>

                  </div>
                )}

                {/* Inline Delay Drawer (Smooth CSS Grid Accordion) */}
                <div className="accordion-panel" data-open={isDelayOpen}>
                  <div className="accordion-inner">
                    <div className="mt-4 pt-4 border-t border-[var(--border-card)] theme-subtle rounded-none p-4 sm:p-5 space-y-3.5 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold theme-text-secondary uppercase mb-1.5">
                          Select Delay Reason:
                        </label>
                        <select
                          value={selectedReason}
                          onChange={(e) => setSelectedReason(e.target.value)}
                          className="w-full p-2.5 rounded-none border border-[var(--border-card)] bg-[var(--bg-card)] theme-text-primary outline-none focus:border-[#F48120]"
                        >
                          {delayReasons.map((r, i) => (
                            <option key={i} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold theme-text-secondary uppercase mb-1.5">
                          Revised Estimated Completion:
                        </label>
                        <select
                          value={selectedEta}
                          onChange={(e) => setSelectedEta(e.target.value)}
                          className="w-full p-2.5 rounded-none border border-[var(--border-card)] bg-[var(--bg-card)] theme-text-primary outline-none focus:border-[#F48120]"
                        >
                          {etaOptions.map((e, i) => (
                            <option key={i} value={e}>{e}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex justify-end gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() => setOpenDelayDropdown(null)}
                          className="px-3 py-2 text-xs theme-text-secondary hover:text-[var(--text-primary)] font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyDelay(req.id)}
                          className="btn-lpu-gradient text-xs font-semibold px-4 py-2 rounded-md shadow-xs"
                        >
                          Confirm Delay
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
