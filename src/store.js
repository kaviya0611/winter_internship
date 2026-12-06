const STORAGE_KEY = 'pulseworks_ai_state_v1';

export function createSeedState() {
  return {
    environment: 'development',
    workspaceName: 'PulseWorks AI',
    currentUser: null,
    users: [
      {
        id: 'u-1',
        name: 'Kavya Sharma',
        email: 'name@college.edu',
        password: 'password123',
        role: 'Admin',
        initials: 'KS',
      },
      {
        id: 'u-2',
        name: 'Alex Rivera',
        email: 'alex@college.edu',
        password: 'password123',
        role: 'Member',
        initials: 'AR',
      },
      {
        id: 'u-3',
        name: 'Sarah Chen',
        email: 'sarah@college.edu',
        password: 'password123',
        role: 'Member',
        initials: 'SC',
      },
    ],
    tasks: [
      {
        id: 't-1',
        title: 'Prepare Q4 report',
        description:
          'Compile Q4 departmental KPIs, revenue variance analysis, and executive summary slides ahead of the board review. Verify figures against the attached chart and financial snapshot.',
        status: 'Doing',
        priority: 'High',
        dueDate: '2026-12-05',
        assignee: 'Kavya Sharma',
        attachments: [
          { id: 'att-1', name: 'report.png', sizeText: '1.2 MB', sizeBytes: 1258291, type: 'image/png', dataUrl: null },
          { id: 'att-2', name: 'chart.jpg', sizeText: '0.8 MB', sizeBytes: 838860, type: 'image/jpeg', dataUrl: null },
        ],
        aiSummary:
          'This high-priority task focuses on consolidating Q4 KPIs, revenue variance, and board-ready executive visuals. Key supporting assets (report.png and chart.jpg) are attached for final reconciliation before the 05-Dec deadline.',
        lastQuestion: '',
        lastAnswer: '',
        lastSources: 'report.pdf, p.2',
      },
      {
        id: 't-2',
        title: 'Audit onboarding flow',
        description: 'Review signup friction points and verify email validation messages across desktop and mobile.',
        status: 'To do',
        priority: 'Medium',
        dueDate: '2026-12-05',
        assignee: 'Alex Rivera',
        attachments: [],
        aiSummary: '',
        lastQuestion: '',
        lastAnswer: '',
        lastSources: '',
      },
      {
        id: 't-3',
        title: 'Finalize sprint roadmap',
        description: 'Align engineering and design milestones for the upcoming release cycle and lock scope.',
        status: 'Done',
        priority: 'Medium',
        dueDate: '2026-12-05',
        assignee: 'Sarah Chen',
        attachments: [],
        aiSummary: '',
        lastQuestion: '',
        lastAnswer: '',
        lastSources: '',
      },
      {
        id: 't-4',
        title: 'Update API rate limits',
        description: 'Configure workspace-level throttling policies and document burst allowances.',
        status: 'Doing',
        priority: 'Medium',
        dueDate: '2026-12-05',
        assignee: 'Alex Rivera',
        attachments: [],
        aiSummary: '',
        lastQuestion: '',
        lastAnswer: '',
        lastSources: '',
      },
      {
        id: 't-5',
        title: 'Publish release notes',
        description: 'Draft customer-facing changelog for v2.4 highlighting AI document Q&A improvements.',
        status: 'Done',
        priority: 'Medium',
        dueDate: '2026-12-05',
        assignee: 'Sarah Chen',
        attachments: [],
        aiSummary: '',
        lastQuestion: '',
        lastAnswer: '',
        lastSources: '',
      },
      {
        id: 't-6',
        title: 'Schedule user interviews',
        description: 'Coordinate five 30-minute feedback sessions with pilot university teams.',
        status: 'To do',
        priority: 'Medium',
        dueDate: '2026-12-05',
        assignee: 'Kavya Sharma',
        attachments: [],
        aiSummary: '',
        lastQuestion: '',
        lastAnswer: '',
        lastSources: '',
      },
    ],
    activities: [
      {
        id: 'act-1',
        actor: 'Kavya Sharma',
        initials: 'KS',
        text: 'uploaded chart.jpg to Prepare Q4 report',
        time: '12 mins ago',
      },
      {
        id: 'act-2',
        actor: 'Alex Rivera',
        initials: 'AR',
        text: 'moved Update API rate limits to Doing',
        time: '38 mins ago',
      },
      {
        id: 'act-3',
        actor: 'Sarah Chen',
        initials: 'SC',
        text: 'completed Finalize sprint roadmap',
        time: '2 hours ago',
      },
      {
        id: 'act-4',
        actor: 'Kavya Sharma',
        initials: 'KS',
        text: 'generated AI summary for Prepare Q4 report',
        time: 'Yesterday',
      },
      {
        id: 'act-5',
        actor: 'Alex Rivera',
        initials: 'AR',
        text: 'created Audit onboarding flow',
        time: 'Yesterday',
      },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    return { ...createSeedState(), ...parsed };
  } catch {
    return createSeedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors for large base64 previews
  }
}

export function resetAllState() {
  const seed = createSeedState();
  saveState(seed);
  return seed;
}

export function formatDueDate(isoDate) {
  if (!isoDate) return 'No due date';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mIdx = parseInt(month, 10) - 1;
  const monthName = months[mIdx] || month;
  return `Due ${day}-${monthName}`;
}

export function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function getInitials(name) {
  return (name || 'PW')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function generateAiSummary(task) {
  const attCount = task.attachments.length;
  const attNames = attCount > 0 ? task.attachments.map((a) => a.name).join(', ') : 'none yet';
  const descSnippet = task.description
    ? task.description.trim()
    : 'No detailed description provided yet.';

  return [
    `Status: ${task.status} | Priority: ${task.priority} | ${formatDueDate(task.dueDate)}`,
    `Overview: ${descSnippet}`,
    `Attachments (${attCount}): ${attNames}.`,
    `Recommended next step: ${
      task.status === 'Done'
        ? 'Archive deliverables and notify stakeholders.'
        : task.status === 'Doing'
          ? 'Verify attached figures and move to Done once reviewed.'
          : 'Assign owner and begin initial draft before the due date.'
    }`,
  ].join('\n');
}

export function answerTaskQuestion(task, question) {
  const q = question.trim().toLowerCase();
  const attNames = task.attachments.map((a) => a.name);
  const sources = attNames.length > 0 ? `${attNames[0]}, p.2` : 'task-description, p.1';

  let answer = '';
  if (q.includes('due') || q.includes('when') || q.includes('deadline')) {
    answer = `"${task.title}" is scheduled for ${formatDueDate(task.dueDate)} (${task.dueDate || 'unscheduled'}) and is currently marked as ${task.status}.`;
  } else if (q.includes('priority') || q.includes('urgent')) {
    answer = `This task has ${task.priority} priority and is assigned to ${task.assignee || 'the workspace team'}.`;
  } else if (q.includes('attach') || q.includes('file') || q.includes('doc') || q.includes('image')) {
    answer =
      attNames.length > 0
        ? `There are ${attNames.length} attached document(s): ${task.attachments.map((a) => `${a.name} (${a.sizeText})`).join(', ')}.`
        : 'No documents are currently attached to this task. You can drop a PNG or JPG in the Attachments section.';
  } else if (q.includes('status') || q.includes('progress')) {
    answer = `The current status of "${task.title}" is "${task.status}".`;
  } else {
    answer = `Based on "${task.title}" and its attached documents (${attNames.join(', ') || 'task notes'}): ${
      task.description || 'No description has been entered yet.'
    } Current status is ${task.status} with ${task.priority} priority.`;
  }

  return { answer, sources };
}
