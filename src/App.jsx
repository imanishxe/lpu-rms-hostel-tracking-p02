import React, { useState, useEffect } from 'react';
import HomeGateway from './components/HomeGateway';
import Footer from './components/Footer';

// Perspective Dashboards
import StudentDashboard from './components/StudentView/StudentDashboard';
import TechnicianDashboard from './components/TechnicianView/TechnicianDashboard';
import WardenDashboard from './components/WardenView/WardenDashboard';
import ManagementDashboard from './components/ManagementView/ManagementDashboard';

// Modals
import SubmitComplaintModal from './components/Modals/SubmitComplaintModal';
import EscalateModal from './components/Modals/EscalateModal';
import FeedbackModal from './components/Modals/FeedbackModal';
import DesignThinkingModal from './components/Modals/DesignThinkingModal';

import { INITIAL_COMPLAINTS } from './data/initialData';

export default function App() {
  // 0. Deep Linking & Screenshot Automation Helper (handles query search & hash)
  const getParam = (key) => {
    if (typeof window === 'undefined') return null;
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has(key)) return urlParams.get(key);
    const hash = window.location.hash.replace(/^#\/?\??/, '');
    const hashParams = new URLSearchParams(hash);
    return hashParams.get(key);
  };

  const initialTheme = getParam('theme') || 'light';
  const initialRole = getParam('role');
  const initialView = initialRole ? 'dashboard' : (getParam('view') || 'home');
  const initialVersion = getParam('version') || 'v2';
  const initialModal = getParam('modal');

  // 1. Theme State: DEFAULT MUST BE "light"
  const [theme, setTheme] = useState(initialTheme);

  // Synchronize data-theme on HTML root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // 2. View Mode ('home' for Gateway screen vs 'dashboard' for role screen)
  const [currentView, setCurrentView] = useState(initialView);

  // 3. Current Stakeholder Role ('student' | 'technician' | 'warden' | 'management')
  const [currentRole, setCurrentRole] = useState(initialRole || 'student');

  // 4. Prototype Version ('v1' Current RMS vs 'v2' Improved RMS)
  const [currentVersion, setCurrentVersion] = useState(initialVersion);

  // 5. Shared Complaint Data (deep-cloned so INITIAL_COMPLAINTS is never mutated)
  const [complaints, setComplaints] = useState(() => JSON.parse(JSON.stringify(INITIAL_COMPLAINTS)));
  const [selectedComplaintId, setSelectedComplaintId] = useState('5847129');
  const [wardenNotifications, setWardenNotifications] = useState([]);
  const [studentNotifications, setStudentNotifications] = useState([]);
  const [technicianNotifications, setTechnicianNotifications] = useState([]);
  const [approvedBlocks, setApprovedBlocks] = useState({});
  const [resetEpoch, setResetEpoch] = useState(0);

  // 6. UI Toast notification & Modals
  const [toastMessage, setToastMessage] = useState('');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(initialModal === 'submit');
  const [isEscalateModalOpen, setIsEscalateModalOpen] = useState(initialModal === 'escalate');
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(initialModal === 'feedback');
  const [isDesignModalOpen, setIsDesignModalOpen] = useState(initialModal === 'design');
  const [modalTargetComplaintId, setModalTargetComplaintId] = useState(getParam('target_id') || '5847104');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4500);
  };

  // Reset Demo Data (restores every view, complaint, notification, and local state)
  const handleResetData = () => {
    setComplaints(JSON.parse(JSON.stringify(INITIAL_COMPLAINTS)));
    setSelectedComplaintId('5847129');
    setModalTargetComplaintId('5847104');
    setWardenNotifications([]);
    setStudentNotifications([]);
    setTechnicianNotifications([]);
    setApprovedBlocks({});
    setIsSubmitModalOpen(false);
    setIsEscalateModalOpen(false);
    setIsFeedbackModalOpen(false);
    setIsDesignModalOpen(false);
    setResetEpoch(prev => prev + 1);
    triggerToast("Demo data successfully restored to initial state.");
  };

  const getNowTimestamp = () => {
    const d = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = d.getDate();
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${day} ${month} ${year}, ${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  // Role Selection from Home Gateway
  const handleSelectRole = (roleId) => {
    setCurrentRole(roleId);
    setCurrentView('dashboard');
  };

  // Student Action: Confirm Resolved (FIX-05 -> FIX-08)
  const handleConfirmResolved = (complaintId) => {
    const now = getNowTimestamp();
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          currentStageV2: 'Verified Resolved',
          statusLabelV1: 'Work Done',
          isOpen: false, // Closed!
          studentVerificationStatus: `Confirmed Resolved by Student on ${now}`,
          chronologicalHistory: [
            {
              id: `log-${Date.now()}`,
              timestamp: now,
              actor: "Aditya Gupta",
              actorRole: "Student",
              message: `Student verified physical fix in Room 207 and confirmed resolution. Ticket officially closed.`
            },
            ...c.chronologicalHistory
          ]
        };
      }
      return c;
    }));

    setModalTargetComplaintId(complaintId);
    setIsFeedbackModalOpen(true);
    setStudentNotifications(prev => prev.filter(n => n.complaintId !== complaintId));
    triggerToast("Resolution confirmed! Feedback loop completed.");
  };

  // Student Action: Report Still Not Resolved (FIX-05) or Reopen Verified Case
  const handleReopenComplaint = (complaintId, studentReason, options = {}) => {
    const now = getNowTimestamp();
    const target = complaints.find(c => c.id === complaintId);
    const fromVerified = Boolean(options?.fromVerified) || target?.currentStageV2 === 'Verified Resolved';

    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          previouslyVerifiedResolved: fromVerified ? true : c.previouslyVerifiedResolved,
          reopenedAfterVerify: fromVerified ? true : c.reopenedAfterVerify,
          reopenReason: fromVerified ? studentReason : c.reopenReason,
          currentStageV2: fromVerified ? 'Reopened Case' : 'Reopened — Priority Escalated',
          statusLabelV1: 'Reopened',
          isOpen: true,
          studentVerificationStatus: 'Reopened',
          studentFeedback: studentReason,
          escalationStatus: fromVerified
            ? `Verified and Resolved previously, but reopened on ${now} due to: "${studentReason}".`
            : `Reopened by student ("Still Not Resolved") on ${now}. Priority re-inspection alerted to Warden & Maintenance.`,
          urgency: 'High',
          chronologicalHistory: [
            {
              id: `log-${Date.now()}`,
              timestamp: now,
              actor: "Aditya Gupta",
              actorRole: "Student",
              message: fromVerified
                ? `Student reopened previously Verified & Resolved case: "${studentReason}".`
                : `Student reported issue STILL NOT RESOLVED: "${studentReason}". Re-inspection priority dispatched.`
            },
            ...c.chronologicalHistory
          ]
        };
      }
      return c;
    }));

    setWardenNotifications(prev => [
      {
        id: `wn-${Date.now()}`,
        complaintId,
        rmsCode: target?.rmsCode || complaintId,
        title: target?.title || `Request ${complaintId}`,
        location: target?.location || 'Hostel B – Room 207',
        type: fromVerified ? 'REOPENED_AFTER_VERIFY' : 'REOPENED',
        reason: fromVerified
          ? 'Verified and Resolved previously, but reopened due to a problem'
          : 'Student clicked "Still Not Resolved"',
        remarks: studentReason,
        timestamp: now,
        read: false
      },
      ...prev.filter(n => !(n.complaintId === complaintId && (n.type === 'REOPENED' || n.type === 'REOPENED_AFTER_VERIFY')))
    ]);

    setStudentNotifications(prev => prev.filter(n => n.complaintId !== complaintId));
    setTechnicianNotifications(prev => [
      {
        id: `tn-${Date.now()}`,
        complaintId,
        rmsCode: target?.rmsCode || complaintId,
        title: target?.title || `Request ${complaintId}`,
        type: fromVerified ? 'REOPENED_AFTER_VERIFY' : 'REOPENED',
        reason: fromVerified
          ? 'Previously Verified & Resolved case reopened by student — re-dispatch needed'
          : 'Student clicked "Still Not Resolved"',
        remarks: studentReason,
        timestamp: now,
        read: false
      },
      ...prev.filter(n => !(n.complaintId === complaintId && (n.type === 'REOPENED' || n.type === 'REOPENED_AFTER_VERIFY')))
    ]);
    triggerToast(
      fromVerified
        ? "Case reopened! Hostel Warden & Maintenance notified for re-dispatch."
        : "Request reopened! Priority alert sent to Maintenance Supervisor & Warden."
    );
  };

  // Student Action: Escalate to Warden (FIX-07)
  const handleEscalateToWarden = (complaintId, { reason, remarks }) => {
    const now = getNowTimestamp();
    const target = complaints.find(c => c.id === complaintId);

    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          isEscalatedToWarden: true,
          escalationReason: reason,
          escalationRemarks: remarks || 'Expedited intervention requested.',
          escalationStatus: `Escalated to Hostel B Warden on ${now} (${reason}). Awaiting supervisory review.`,
          chronologicalHistory: [
            {
              id: `log-${Date.now()}`,
              timestamp: now,
              actor: "Aditya Gupta",
              actorRole: "Student",
              message: `Formally escalated to Hostel B Warden: Reason: "${reason}". Remarks: "${remarks || 'Expedited intervention requested.'}"`
            },
            ...c.chronologicalHistory
          ]
        };
      }
      return c;
    }));

    setWardenNotifications(prev => [
      {
        id: `wn-${Date.now()}`,
        complaintId,
        rmsCode: target?.rmsCode || complaintId,
        title: target?.title || `Request ${complaintId}`,
        location: target?.location || 'Hostel B – Room 207',
        type: 'ESCALATED',
        reason,
        remarks: remarks || 'Expedited intervention requested.',
        timestamp: now,
        read: false
      },
      ...prev.filter(n => !(n.complaintId === complaintId && n.type === 'ESCALATED'))
    ]);

    triggerToast("Grievance escalated to Hostel B Warden Office queue.");
  };

  // Student Action: Feedback Submission (FIX-08)
  const handleFeedbackSubmit = (complaintId, { rating, tags, comment }) => {
    const now = getNowTimestamp();
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          studentRating: rating,
          studentFeedback: comment,
          chronologicalHistory: [
            {
              id: `log-${Date.now()}`,
              timestamp: now,
              actor: "Aditya Gupta",
              actorRole: "Student",
              message: `Student submitted ${rating}/5 rating with feedback: "${comment}". Tags: [${tags.join(', ')}].`
            },
            ...c.chronologicalHistory
          ]
        };
      }
      return c;
    }));

    triggerToast(`Rating (${rating}/5) recorded in LPU RMS.`);
  };

  // Technician Updates (Amit Kumar)
  const handleTechnicianUpdate = (complaintId, update) => {
    const now = getNowTimestamp();
    const target = complaints.find(c => c.id === complaintId);
    const wasReopened = target?.currentStageV2?.includes('Reopened') || target?.studentVerificationStatus === 'Reopened';
    const wasReinspection = wasReopened || update.isReinspection || target?.currentStageV2 === 'Re-Inspection Scheduled' || target?.reinspectionActive;
    const scheduledSlot = update.scheduledFor || 'Today, 4:00 PM – 6:00 PM';

    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const updated = { ...c };

        if (update.type === 'START_INSPECTION') {
          if (wasReopened || update.isReinspection) {
            updated.currentStageV2 = 'Re-Inspection Scheduled';
            updated.statusLabelV1 = 'Re-Inspection Scheduled';
            updated.studentVerificationStatus = 'Re-Inspection Scheduled';
            updated.reinspectionActive = true;
            updated.reinspectionScheduledFor = scheduledSlot;
            updated.revisedEstimatedCompletion = scheduledSlot;
            updated.nextActionNote = `Service Manager is going for re-inspection (${scheduledSlot}).`;
          } else {
            updated.currentStageV2 = 'In Progress';
            updated.statusLabelV1 = 'In Progress';
          }
        } else if (update.type === 'LOG_DELAY') {
          updated.delayActive = true;
          updated.delayReason = update.delayReason;
          updated.delayLoggedAt = now;
          updated.revisedEstimatedCompletion = `${update.revisedEta} (Estimated)`;
        } else if (update.type === 'MARK_DONE') {
          updated.currentStageV2 = 'Work Done';
          updated.statusLabelV1 = 'Work Done';
          updated.delayActive = false;
          updated.reinspectionActive = false;
          if (wasReinspection) {
            updated.reinspectionCompletedAt = now;
          }
          updated.technicianCompletionNote = update.note;
          updated.studentVerificationStatus = 'Pending Confirmation';
          updated.isOpen = true;
        }

        updated.chronologicalHistory = [
          {
            id: `log-${Date.now()}`,
            timestamp: now,
            actor: target?.assignedTechnician || "Amit Kumar",
            actorRole: "Technician",
            message: update.note
          },
          ...c.chronologicalHistory
        ];

        return updated;
      }
      return c;
    }));

    if (update.type === 'START_INSPECTION' && (wasReopened || update.isReinspection)) {
      setWardenNotifications(prev => [
        {
          id: `wn-${Date.now()}`,
          complaintId,
          rmsCode: target?.rmsCode || complaintId,
          title: target?.title || `Request ${complaintId}`,
          location: target?.location || 'Hostel B – Room 207',
          type: 'REINSPECTION_STARTED',
          reason: 'Service Manager is going for re-inspection',
          remarks: `Scheduled for ${scheduledSlot}`,
          timestamp: now,
          read: false
        },
        ...prev.filter(n => !(n.complaintId === complaintId && (n.type === 'REOPENED' || n.type === 'REINSPECTION_STARTED')))
      ]);

      setStudentNotifications(prev => [
        {
          id: `sn-${Date.now()}`,
          complaintId,
          rmsCode: target?.rmsCode || complaintId,
          title: target?.title || `Request ${complaintId}`,
          type: 'REINSPECTION_SCHEDULED',
          reason: `Re-inspection scheduled for ${scheduledSlot}`,
          remarks: `${target?.assignedUnit || 'Service Manager'} is heading to your room for re-inspection.`,
          timestamp: now,
          read: false
        },
        ...prev.filter(n => n.complaintId !== complaintId)
      ]);
    } else if (update.type === 'MARK_DONE') {
      if (wasReinspection) {
        setWardenNotifications(prev => [
          {
            id: `wn-${Date.now()}`,
            complaintId,
            rmsCode: target?.rmsCode || complaintId,
            title: target?.title || `Request ${complaintId}`,
            location: target?.location || 'Hostel B – Room 207',
            type: 'REINSPECTION_COMPLETED',
            reason: 'Re-inspection completed by Service Manager',
            remarks: 'Verification prompt sent to student to confirm if solved.',
            timestamp: now,
            read: false
          },
          ...prev.filter(n => n.complaintId !== complaintId)
        ]);
      }

      setStudentNotifications(prev => [
        {
          id: `sn-${Date.now()}`,
          complaintId,
          rmsCode: target?.rmsCode || complaintId,
          title: target?.title || `Request ${complaintId}`,
          type: wasReinspection ? 'REINSPECTION_COMPLETED' : 'WORK_DONE',
          reason: wasReinspection
            ? 'Re-inspection is done! Please confirm whether your problem is solved or not.'
            : 'Repair marked done! Please confirm whether your problem is solved or not.',
          remarks: update.note,
          timestamp: now,
          read: false
        },
        ...prev.filter(n => n.complaintId !== complaintId)
      ]);
    }
  };

  // Warden Actions
  const handleWardenAction = (complaintId, action) => {
    const now = getNowTimestamp();
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const updated = { ...c };

        if (action.type === 'ADD_NOTE') {
          updated.wardenNote = action.note;
          updated.isEscalatedToWarden = true;
        } else if (action.type === 'NUDGE_SUPERVISOR') {
          updated.wardenNudgedAt = now;
        }

        updated.chronologicalHistory = [
          {
            id: `log-${Date.now()}`,
            timestamp: now,
            actor: "Hostel B Warden Desk",
            actorRole: "Warden",
            message: action.auditMessage
          },
          ...c.chronologicalHistory
        ];

        return updated;
      }
      return c;
    }));

    const target = complaints.find(c => c.id === complaintId);
    setTechnicianNotifications(prev => [
      {
        id: `tn-${Date.now()}`,
        complaintId,
        rmsCode: target?.rmsCode || complaintId,
        title: target?.title || `Request ${complaintId}`,
        type: action.type === 'ADD_NOTE' ? 'WARDEN_DIRECTIVE' : 'WARDEN_NUDGE',
        reason: action.type === 'ADD_NOTE'
          ? `Warden Directive: "${action.note}"`
          : 'Hostel Warden nudged maintenance to expedite this ticket',
        timestamp: now,
        read: false
      },
      ...prev.filter(n => !(n.complaintId === complaintId && n.type === (action.type === 'ADD_NOTE' ? 'WARDEN_DIRECTIVE' : 'WARDEN_NUDGE')))
    ]);
  };

  const handleDismissWardenNotification = (notifId) => {
    setWardenNotifications(prev => prev.filter(n => n.id !== notifId));
  };

  const handleMarkWardenNotificationsRead = () => {
    setWardenNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearReadWardenNotifications = () => {
    setWardenNotifications(prev => prev.filter(n => !n.read));
  };

  const handleClearWardenNotifications = () => {
    setWardenNotifications([]);
  };

  const handleDismissStudentNotification = (notifId) => {
    setStudentNotifications(prev => prev.filter(n => n.id !== notifId));
  };

  const handleMarkStudentNotificationsRead = () => {
    setStudentNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearReadStudentNotifications = () => {
    setStudentNotifications(prev => prev.filter(n => !n.read));
  };

  const handleClearStudentNotifications = () => {
    setStudentNotifications([]);
  };

  const handleDismissTechnicianNotification = (notifId) => {
    setTechnicianNotifications(prev => prev.filter(n => n.id !== notifId));
  };

  const handleMarkTechnicianNotificationsRead = () => {
    setTechnicianNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearReadTechnicianNotifications = () => {
    setTechnicianNotifications(prev => prev.filter(n => !n.read));
  };

  const handleClearTechnicianNotifications = () => {
    setTechnicianNotifications([]);
  };

  const handleApproveBlock = (blockId) => {
    setApprovedBlocks(prev => ({ ...prev, [blockId]: true }));
  };

  // Register New Complaint (RMS-Maintenance)
  const handleRegisterComplaint = ({ category, title, description, location, urgency }) => {
    const now = getNowTimestamp();
    const newId = (5847130 + complaints.length).toString();

    let unit = "Plumbing Team (Amit Kumar)";
    let tech = "Amit Kumar";
    let techId = "TECH-PL-04";
    let unitScope = "Handles internal room taps, pipelines, flush tanks, and drainage blocks.";

    if (category.includes('Plumbing')) {
      unit = "Plumbing Team (Amit Kumar)";
      tech = "Amit Kumar";
      techId = "TECH-PL-04";
      unitScope = "Handles room taps, health faucets, pipelines, flush tanks, and drainage lines for Hostel Blocks A–C.";
    } else if (category.includes('Electr')) {
      unit = "Electrical Team (Rajesh Verma)";
      tech = "Rajesh Verma";
      techId = "TECH-EL-02";
      unitScope = "Handles room fans, switches, regulators, sockets, tube lights, and distribution boards.";
    } else if (category.includes('Carpentry')) {
      unit = "Carpentry Team (Sukhdev Singh)";
      tech = "Sukhdev Singh";
      techId = "TECH-CP-01";
      unitScope = "Handles study chairs, study tables, bed frames, almirah locks, doors, and window latches.";
    }

    const newComplaint = {
      id: newId,
      rmsCode: `RMS-HTL-${1050 + complaints.length}`,
      category,
      title,
      description,
      location,
      dateFormatted: now,
      submittedOn: now,
      currentStageV2: "Assigned",
      statusLabelV1: "Pending",
      isOpen: true,
      urgency,
      assignedUnit: unit,
      assignedTechnician: tech,
      technicianId: techId,
      unitResponsibilityNote: unitScope,
      assignedTimestamp: now,
      initialEstimatedCompletion: "Tomorrow by 5:00 PM",
      delayActive: false,
      delayReason: null,
      delayLoggedAt: null,
      revisedEstimatedCompletion: "Tomorrow by 5:00 PM (Estimated)",
      nextActionNote: "Assigned to trade unit. Technician scheduled on morning round.",
      escalationStatus: "Within standard 48-hour service window.",
      isEscalatedToWarden: false,
      wardenNote: null,
      studentVerificationStatus: null,
      studentRating: null,
      studentFeedback: null,
      chronologicalHistory: [
        {
          id: `log-${Date.now()}-2`,
          timestamp: now,
          actor: "RMS Dispatcher",
          actorRole: "System",
          message: `Auto-routed to ${unit}. Tech ID: ${techId}.`
        },
        {
          id: `log-${Date.now()}-1`,
          timestamp: now,
          actor: "Aditya Gupta",
          actorRole: "Student",
          message: `Request registered in LPU RMS by Aditya Gupta (${location}).`
        }
      ]
    };

    setComplaints(prev => [newComplaint, ...prev]);
    setSelectedComplaintId(newId);
    setTechnicianNotifications(prev => [
      {
        id: `tn-${Date.now()}`,
        complaintId: newId,
        rmsCode: newComplaint.rmsCode,
        title,
        type: 'NEW_REQUEST',
        reason: `New ${category} request logged in ${location}`,
        timestamp: now,
        read: false
      },
      ...prev
    ]);
    triggerToast(`Request ${newId} logged and routed to ${unit}!`);
  };

  const targetComplaintForModal = complaints.find(c => c.id === (modalTargetComplaintId || selectedComplaintId)) || complaints[0];

  // ========================================================
  // VIEW 1: HOME PERSPECTIVE GATEWAY SCREEN
  // ========================================================
  if (currentView === 'home') {
    return (
      <HomeGateway 
        key={`home-${resetEpoch}`}
        onSelectRole={handleSelectRole}
        theme={theme}
        setTheme={setTheme}
        currentVersion={currentVersion}
        setCurrentVersion={setCurrentVersion}
        onResetData={handleResetData}
        onOpenDesignModal={() => setIsDesignModalOpen(true)}
        toastMessage={toastMessage}
        initialOpenStudent={getParam('open_student') === 'true'}
        wardenAlertCount={wardenNotifications.filter(n => !n.read).length}
        studentAlertCount={studentNotifications.filter(n => !n.read).length}
        technicianAlertCount={technicianNotifications.filter(n => !n.read).length}
      />
    );
  }

  // ========================================================
  // VIEW 2: AUTHENTIC LPU RMS DASHBOARDS (NO DOUBLE HEADERS!)
  // ========================================================
  return (
    <div 
      data-theme={theme}
      className="min-h-screen theme-page-bg flex flex-col justify-between transition-colors duration-150"
    >
      
      <main className="flex-1 w-full">
        {currentRole === 'student' && (
          <StudentDashboard 
            key={`student-${resetEpoch}`}
            currentVersion={currentVersion}
            setCurrentVersion={setCurrentVersion}
            theme={theme}
            setTheme={setTheme}
            onBackToHome={() => setCurrentView('home')}
            complaints={complaints}
            studentNotifications={studentNotifications}
            onDismissNotification={handleDismissStudentNotification}
            onMarkNotificationsRead={handleMarkStudentNotificationsRead}
            onClearReadNotifications={handleClearReadStudentNotifications}
            onClearNotifications={handleClearStudentNotifications}
            onConfirmResolved={handleConfirmResolved}
            onReopenComplaint={handleReopenComplaint}
            onFeedbackSubmit={handleFeedbackSubmit}
            onOpenFeedbackModal={(id) => {
              setModalTargetComplaintId(id);
              setIsFeedbackModalOpen(true);
            }}
            onOpenEscalateModal={(id) => {
              setModalTargetComplaintId(id);
              setIsEscalateModalOpen(true);
            }}
            onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
            initialExpandedId={getParam('details')}
          />
        )}

        {currentRole === 'technician' && (
          <TechnicianDashboard 
            key={`technician-${resetEpoch}`}
            complaints={complaints}
            onTechnicianUpdate={handleTechnicianUpdate}
            technicianNotifications={technicianNotifications}
            onDismissNotification={handleDismissTechnicianNotification}
            onMarkNotificationsRead={handleMarkTechnicianNotificationsRead}
            onClearReadNotifications={handleClearReadTechnicianNotifications}
            onClearNotifications={handleClearTechnicianNotifications}
            theme={theme}
            setTheme={setTheme}
            currentVersion={currentVersion}
            setCurrentVersion={setCurrentVersion}
            onBackToHome={() => setCurrentView('home')}
            initialDelayId={getParam('delay')}
          />
        )}

        {currentRole === 'warden' && (
          <WardenDashboard 
            key={`warden-${resetEpoch}`}
            complaints={complaints}
            onWardenAction={handleWardenAction}
            wardenNotifications={wardenNotifications}
            onDismissNotification={handleDismissWardenNotification}
            onMarkNotificationsRead={handleMarkWardenNotificationsRead}
            onClearReadNotifications={handleClearReadWardenNotifications}
            onClearNotifications={handleClearWardenNotifications}
            theme={theme}
            setTheme={setTheme}
            onBackToHome={() => setCurrentView('home')}
            initialExpandedId={getParam('details')}
          />
        )}

        {currentRole === 'management' && (
          <ManagementDashboard 
            key={`management-${resetEpoch}`}
            complaints={complaints}
            approvedBlocks={approvedBlocks}
            onApproveBlock={handleApproveBlock}
            theme={theme}
            setTheme={setTheme}
            onBackToHome={() => setCurrentView('home')}
            initialBlockId={getParam('block')}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onOpenDesignModal={() => setIsDesignModalOpen(true)} />

      {/* MODALS */}
      <SubmitComplaintModal 
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onSubmitComplaint={handleRegisterComplaint}
      />

      <EscalateModal 
        isOpen={isEscalateModalOpen}
        onClose={() => setIsEscalateModalOpen(false)}
        complaint={targetComplaintForModal}
        onEscalateSubmit={handleEscalateToWarden}
      />

      <FeedbackModal 
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        complaint={targetComplaintForModal}
        onSubmitFeedback={handleFeedbackSubmit}
      />

      <DesignThinkingModal 
        isOpen={isDesignModalOpen}
        onClose={() => setIsDesignModalOpen(false)}
      />

    </div>
  );
}
