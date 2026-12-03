import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  BellRing, 
  ChevronDown, 
  Sun, 
  Moon, 
  CheckCircle2, 
  MapPin,
  AlertTriangle,
  X
} from 'lucide-react';

export default function WardenDashboard({ 
  complaints, 
  onWardenAction,
  wardenNotifications = [],
  onDismissNotification,
  onMarkNotificationsRead,
  onClearReadNotifications,
  onClearNotifications,
  theme,
  setTheme,
  onBackToHome,
  initialExpandedId = null
}) {
  const [expandedDetails, setExpandedDetails] = useState(
    initialExpandedId ? { [initialExpandedId]: true } : {}
  );
  const [toastNotice, setToastNotice] = useState('');
  const [noteInputs, setNoteInputs] = useState({});

  useEffect(() => {
    if (wardenNotifications.length > 0) {
      const latest = wardenNotifications[0];
      const msg = latest.type === 'REOPENED_AFTER_VERIFY'
        ? `🚨 Reopened Case: Request ${latest.complaintId} was Verified & Resolved previously, but reopened!`
        : latest.type === 'REOPENED'
          ? `🚨 Urgent: Request ${latest.complaintId} marked "Still Not Resolved" by student!`
          : latest.type === 'REINSPECTION_STARTED'
            ? `🔧 Update: Service Manager going for re-inspection on Request ${latest.complaintId}!`
            : latest.type === 'REINSPECTION_COMPLETED'
              ? `✓ Update: Re-inspection done for Request ${latest.complaintId} (awaiting student verify).`
              : `🚨 Escalation Alert: Student escalated Request ${latest.complaintId} to Warden!`;
      setToastNotice(msg);
      const timer = setTimeout(() => setToastNotice(''), 5000);
      if (onMarkNotificationsRead) {
        onMarkNotificationsRead();
      }
      return () => clearTimeout(timer);
    }
  }, [wardenNotifications.length]);

  useEffect(() => {
    return () => {
      if (onClearReadNotifications) {
        onClearReadNotifications();
      }
    };
  }, []);

  const toggleDetails = (id) => {
    setExpandedDetails(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNudge = (id) => {
    const target = complaints.find(c => c.id === id);
    const isPostVerifyReopen = Boolean(target?.reopenedAfterVerify);
    onWardenAction(id, {
      type: 'NUDGE_SUPERVISOR',
      auditMessage: isPostVerifyReopen
        ? `Hostel B Warden Desk nudged Maintenance & re-sent technician to ${target?.location || 'hostel room'} for reopened case.`
        : 'Hostel B Warden Desk nudged Maintenance Supervisor to expedite store part requisition.'
    });
    showSuccess(
      isPostVerifyReopen
        ? "Maintenance nudged & re-dispatched to the hostel!"
        : "Supervisor nudged! Priority alert sent to maintenance unit."
    );
  };

  const handleAddNote = (id) => {
    const note = noteInputs[id];
    if (!note || !note.trim()) return;

    onWardenAction(id, {
      type: 'ADD_NOTE',
      note: note.trim(),
      auditMessage: `Hostel B Warden Office Directive: "${note.trim()}"`
    });

    setNoteInputs(prev => ({ ...prev, [id]: '' }));
    showSuccess("Official Warden Directive attached to request audit log.");
  };

  const showSuccess = (msg) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(''), 3500);
  };

  const totalDelayed = complaints.filter(c => c.delayActive).length;
  const totalReopenedOrEscalated = complaints.filter(
    c => c.isEscalatedToWarden || c.currentStageV2?.includes('Reopened') || c.studentVerificationStatus === 'Reopened'
  ).length;
  const totalActive = complaints.filter(c => c.currentStageV2 !== 'Verified Resolved').length;

  const wardenComplaints = [...complaints]
    .filter(c => c.delayActive || c.isEscalatedToWarden || c.currentStageV2?.includes('Reopened') || c.isOpen || c.currentStageV2 === 'Verified Resolved')
    .sort((a, b) => {
      const score = (item) =>
        (item.currentStageV2?.includes('Reopened') ? 4 : 0) +
        (item.isEscalatedToWarden ? 3 : 0) +
        (item.delayActive ? 2 : 0) +
        (item.isOpen ? 1 : 0);
      return score(b) - score(a);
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
                Hostel Warden Console
              </h1>
              <p className="text-[11px] theme-text-secondary font-mono mt-0.5 truncate">
                Hostel B Warden Office · SLA Desk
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

        {/* Live Escalation & Still-Not-Resolved Notification Banner */}
        {wardenNotifications.length > 0 && (
          <div className="mb-6 rounded-none] border border-rose-300 dark:border-rose-900/70 bg-rose-50/90 dark:bg-rose-950/40 p-4 sm:p-5 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>Incoming Student Escalations ({wardenNotifications.length})</span>
              </div>
              {onClearNotifications && (
                <button
                  type="button"
                  onClick={onClearNotifications}
                  className="text-[11px] font-semibold text-rose-600 dark:text-rose-300 hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {wardenNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className="theme-card rounded-none p-3.5 text-xs flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-[#F48120] text-[11px]">
                        ID: {notif.complaintId}
                      </span>
                      <span className={`px-2 py-0.5 rounded-none text-[10px] font-bold ${
                        notif.type === 'REOPENED' || notif.type === 'REOPENED_AFTER_VERIFY'
                          ? 'badge-alert'
                          : notif.type === 'REINSPECTION_COMPLETED'
                            ? 'badge-resolved'
                            : 'pill-accent border border-[#F48120]/30'
                      }`}>
                        {notif.type === 'REOPENED_AFTER_VERIFY'
                          ? 'Reopened Case (Was Resolved)'
                          : notif.type === 'REOPENED'
                            ? 'Still Not Resolved'
                            : notif.type === 'REINSPECTION_STARTED'
                              ? 'Re-Inspection Scheduled'
                              : notif.type === 'REINSPECTION_COMPLETED'
                                ? 'Re-Inspection Done'
                                : 'Escalated to Warden'}
                      </span>
                    </div>
                    <p className="font-semibold theme-text-primary leading-snug">
                      {notif.title}
                    </p>
                    <p className="text-[11px] theme-text-secondary leading-snug">
                      {notif.reason}{notif.remarks ? ` — "${notif.remarks}"` : ''}
                    </p>
                    <button
                      type="button"
                      onClick={() => setExpandedDetails(prev => ({ ...prev, [notif.complaintId]: true }))}
                      className="text-[11px] font-semibold text-[#F48120] hover:underline pt-0.5"
                    >
                      Inspect Timeline &amp; Respond →
                    </button>
                  </div>
                  {onDismissNotification && (
                    <button
                      type="button"
                      onClick={() => onDismissNotification(notif.id)}
                      className="p-1 rounded-md theme-text-secondary hover:theme-text-primary flex-shrink-0"
                      title="Dismiss alert"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top KPI Summary Strips (grid-cols-3 gap-3 sm:gap-4 mb-6, each p-3.5 sm:p-4 rounded-none text-center) */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6 text-center">
          <div className="p-3.5 sm:p-4 rounded-none theme-card border border-amber-300 dark:border-amber-900/60 shadow-2xs">
            <span className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-400 block font-semibold mb-0.5 truncate">Delayed</span>
            <span className="text-lg sm:text-xl text-amber-900 dark:text-amber-300 font-mono font-bold">{totalDelayed}</span>
          </div>

          <div className="p-3.5 sm:p-4 rounded-none theme-card border border-rose-300 dark:border-rose-900/60 shadow-2xs">
            <span className="text-[10px] sm:text-[11px] text-rose-700 dark:text-rose-400 block font-semibold mb-0.5 truncate">Esc. / Reopened</span>
            <span className="text-lg sm:text-xl text-rose-900 dark:text-rose-300 font-mono font-bold">{totalReopenedOrEscalated}</span>
          </div>

          <div className="p-3.5 sm:p-4 rounded-none theme-card shadow-2xs">
            <span className="text-[10px] sm:text-[11px] theme-text-secondary block font-semibold mb-0.5 truncate">All Active</span>
            <span className="text-lg sm:text-xl theme-text-primary font-mono font-bold">{totalActive}</span>
          </div>
        </div>

        {/* Exception Cards (space-y-5) */}
        <div className="space-y-5">
          {wardenComplaints.map((req, index) => {
            const isDetailsOpen = !!expandedDetails[req.id];
            const isReopened = req.currentStageV2?.includes('Reopened') || req.studentVerificationStatus === 'Reopened';
            const isVerified = req.currentStageV2 === 'Verified Resolved';

            return (
              <div
                key={req.id}
                style={{ '--stagger-index': index }}
                className="theme-card animate-card-enter rounded-none] p-5 sm:p-6 transition-colors"
              >
                {/* Header: ID + Location (mb-3) */}
                <div className="flex items-center justify-between text-xs font-bold mb-3 gap-2">
                  <span className="font-mono text-xs text-[#F48120] flex-shrink-0">
                    Request ID: {req.id}
                  </span>
                  <span className="theme-text-secondary flex items-center gap-1.5 text-xs font-medium truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#F48120] flex-shrink-0" />
                    <span className="truncate">{req.location}</span>
                  </span>
                </div>

                {/* Synced Status Pills */}
                <div className="flex items-center flex-wrap gap-1.5 mb-2.5">
                  <span className={`px-2.5 py-0.5 rounded-none text-[10.5px] font-semibold ${
                    isVerified
                      ? 'badge-resolved'
                      : isReopened
                        ? 'badge-alert'
                        : req.delayActive
                          ? 'badge-delayed'
                          : 'pill-accent border border-[#F48120]/30'
                  }`}>
                    {req.currentStageV2}
                  </span>
                  {req.isEscalatedToWarden && (
                    <span className="badge-alert px-2.5 py-0.5 rounded-none text-[10.5px] font-bold">
                      Escalated by Student
                    </span>
                  )}
                </div>

                {/* Title & Assigned (mb-3) */}
                <div>
                  <h3 className="text-[16px] sm:text-[17px] font-bold theme-text-primary leading-snug tracking-tight mb-1.5">
                    {req.title}
                  </h3>
                  <div className="text-xs theme-text-secondary mb-3">
                    Assigned: <strong className="theme-text-primary font-semibold">{req.assignedUnit}</strong>
                  </div>
                </div>

                {/* Reopened / Still Not Resolved Notice */}
                {isReopened && (
                  <div className="p-3.5 rounded-none badge-alert text-xs font-semibold my-3 leading-relaxed">
                    {req.reopenedAfterVerify ? (
                      <>
                        <span className="block font-bold mb-0.5">
                          ✕ Verified and Resolved previously, but reopened due to this problem:
                        </span>
                        <span>"{req.reopenReason || req.studentFeedback || 'Issue recurred after resolution.'}"</span>
                      </>
                    ) : (
                      <span>
                        ✕ Still Not Resolved — Student Report: "{req.studentFeedback || 'Issue persists after technician visit.'}"
                      </span>
                    )}
                  </div>
                )}

                {/* Re-Inspection Scheduled / Completed Notice */}
                {(req.reinspectionActive || req.currentStageV2 === 'Re-Inspection Scheduled') && (
                  <div className="p-3.5 rounded-none bg-[var(--bg-accent-soft)] border border-[#F48120]/30 text-xs font-semibold text-[#F48120] my-3 leading-relaxed">
                    🔧 Service Manager going for re-inspection ({req.reinspectionScheduledFor || 'Today, 4:00 PM – 6:00 PM'}). Student notified.
                  </div>
                )}
                {req.reinspectionCompletedAt && req.currentStageV2 === 'Work Done' && (
                  <div className="p-3.5 rounded-none badge-resolved text-xs font-semibold my-3 leading-relaxed">
                    ✓ Re-inspection completed ({req.reinspectionCompletedAt}) — awaiting student confirmation.
                  </div>
                )}

                {/* Escalated to Warden Notice */}
                {req.isEscalatedToWarden && (
                  <div className="p-3.5 rounded-none bg-[var(--bg-accent-soft)] border border-[#F48120]/30 text-xs my-3 leading-relaxed">
                    <span className="font-bold text-[#F48120] block mb-0.5">
                      Student Escalation to Warden:
                    </span>
                    <span className="theme-text-primary">{req.escalationStatus}</span>
                  </div>
                )}

                {/* Delay Notice if present */}
                {req.delayActive && (
                  <div className="p-3.5 rounded-none badge-delayed text-xs font-semibold my-3 leading-relaxed">
                    {req.delayReason}
                  </div>
                )}

                {/* Attached Warden Directive */}
                {req.wardenNote && (
                  <div className="p-3.5 rounded-none theme-subtle border-l-4 border-l-[#F48120] text-xs my-3 leading-relaxed">
                    <span className="font-bold text-[#F48120] block mb-0.5">Warden Directive:</span>
                    <span className="theme-text-primary">{req.wardenNote}</span>
                  </div>
                )}

                {/* Synced Student Rating & Feedback */}
                {isVerified && req.studentRating && (
                  <div className="p-3.5 rounded-none badge-resolved text-xs my-3 flex items-center justify-between gap-2">
                    <span className="font-semibold truncate">
                      ✓ Student Verified{req.studentFeedback ? `: "${req.studentFeedback}"` : ''}
                    </span>
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400 flex-shrink-0">
                      ★ {req.studentRating}/5
                    </span>
                  </div>
                )}

                {/* Action Row: mt-4 pt-3.5 border-t flex items-center justify-between gap-2.5 */}
                <div className="mt-4 pt-3.5 border-t border-[var(--border-card)] flex items-center justify-between gap-2.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => handleNudge(req.id)}
                    className="py-2.5 px-4 rounded-md pill-accent border border-[#F48120]/30 hover:border-[#F48120] text-[#F48120] flex items-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>{req.reopenedAfterVerify && isReopened ? 'Nudge & Re-Send Maintenance' : 'Nudge Maintenance'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleDetails(req.id)}
                    className="py-2.5 px-3.5 rounded-md theme-text-secondary hover:theme-text-primary flex items-center gap-1.5 transition-colors"
                  >
                    <span>Details &amp; History</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ease-out ${isDetailsOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Details & History Drawer (Smooth CSS Grid Accordion) */}
                <div className="accordion-panel" data-open={isDetailsOpen}>
                  <div className="accordion-inner">
                    <div className="mt-4 pt-4 border-t border-[var(--border-card)] theme-subtle rounded-none p-4 sm:p-5 space-y-4 text-xs">
                      
                      {/* Audit History */}
                      <div>
                        <span className="text-[10px] uppercase font-bold theme-text-secondary block mb-2">
                          Timeline History:
                        </span>
                        <div className="space-y-2 pl-3 border-l-2 border-[#F48120] text-[11px]">
                          {req.chronologicalHistory?.map((log, i) => (
                            <div key={i} className="leading-snug">
                              <span className="font-mono text-[10px] theme-text-secondary">{log.timestamp} — </span>
                              <span className="theme-text-primary font-medium">{log.message}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Add Directive Note */}
                      <div className="space-y-2 pt-1 border-t border-[var(--border-card)]/50">
                        <label className="block text-[10px] font-bold theme-text-secondary uppercase">
                          Attach Warden Directive:
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={noteInputs[req.id] || ''}
                            onChange={(e) => setNoteInputs(prev => ({ ...prev, [req.id]: e.target.value }))}
                            placeholder="e.g. Authorized local purchase of cartridge if delayed past 5 PM..."
                            className="flex-1 p-2.5 text-xs rounded-none border border-[var(--border-card)] bg-[var(--bg-card)] theme-text-primary outline-none focus:border-[#F48120]"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddNote(req.id)}
                            className="btn-lpu-gradient px-4 py-2.5 text-white font-semibold text-xs rounded-md shadow-2xs hover:opacity-95"
                          >
                            Attach
                          </button>
                        </div>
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
