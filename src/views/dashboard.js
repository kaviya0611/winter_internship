import { formatDueDate } from '../store.js';
import { escapeHtml } from './auth.js';

export function statusBadgeClass(status) {
  if (status === 'Doing') return 'badge-doing';
  if (status === 'Done') return 'badge-done';
  return 'badge-todo';
}

export function priorityBadgeClass(priority) {
  if (priority === 'High') return 'badge-high';
  if (priority === 'Low') return 'badge-low';
  return 'badge-medium';
}

export function renderHeader(state, ui) {
  const user = state.currentUser;
  const initials = user?.initials || 'PW';

  return `
    <header class="app-header">
      <div class="header-left">
        <button type="button" class="brand-btn" data-nav="tasks" title="Go to Tasks dashboard">
          PulseWorks
        </button>
        <span class="workspace-pill">${escapeHtml(state.workspaceName)}</span>
      </div>

      <div class="header-search-wrap">
        <input
          id="global-search"
          type="search"
          class="header-search"
          placeholder="Search"
          value="${escapeHtml(ui.searchQuery || '')}"
          aria-label="Search tasks"
        />
      </div>

      <div class="header-right">
        <button
          type="button"
          id="notif-btn"
          class="icon-square-btn"
          title="Recent activity (${state.activities.length})"
          aria-label="Activity notifications"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span class="notif-dot"></span>
        </button>

        <button
          type="button"
          id="avatar-menu-btn"
          class="avatar-btn"
          title="${escapeHtml(user?.name || 'User menu')}"
          aria-haspopup="true"
          aria-expanded="${ui.userMenuOpen ? 'true' : 'false'}"
        >
          ${escapeHtml(initials)}
        </button>

        ${
          ui.userMenuOpen
            ? `
          <div class="user-dropdown" role="menu">
            <div class="user-dropdown-info">
              <div class="user-dropdown-name">${escapeHtml(user?.name || 'User')}</div>
              <div class="user-dropdown-email">${escapeHtml(user?.email || '')}</div>
            </div>
            <button type="button" class="dropdown-item" data-nav="settings">Workspace settings</button>
            <button type="button" class="dropdown-item" data-nav="admin">Admin &amp; members</button>
            <button type="button" id="logout-btn" class="dropdown-item danger">Log out</button>
          </div>
        `
            : ''
        }
      </div>
    </header>
  `;
}

export function renderSidebar(activeSection) {
  const items = [
    { id: 'tasks', label: 'Tasks' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' },
    { id: 'admin', label: 'Admin' },
  ];

  return `
    <aside class="sidebar" aria-label="Workspace navigation">
      ${items
        .map(
          (item) => `
        <button
          type="button"
          class="nav-btn ${activeSection === item.id ? 'active' : ''}"
          data-nav="${item.id}"
        >
          ${item.label}
        </button>
      `
        )
        .join('')}
    </aside>
  `;
}

export function renderTasksDashboard(state, ui) {
  const filter = ui.statusFilter || 'All';
  const query = (ui.searchQuery || '').trim().toLowerCase();

  const filteredTasks = state.tasks.filter((task) => {
    const matchesStatus = filter === 'All' || task.status === filter;
    const matchesQuery =
      !query ||
      task.title.toLowerCase().includes(query) ||
      (task.description || '').toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const filters = ['All', 'To do', 'Doing', 'Done'];

  return `
    <div class="main-content">
      <div class="content-header">
        <h1 class="page-title">Tasks</h1>
        <button type="button" id="open-new-task-btn" class="btn btn-primary">+ New Task</button>
      </div>

      <div class="filter-pills" role="tablist" aria-label="Filter tasks by status">
        ${filters
          .map(
            (f) => `
          <button
            type="button"
            class="pill-btn ${filter === f ? 'active' : ''}"
            data-filter="${f}"
            role="tab"
            aria-selected="${filter === f ? 'true' : 'false'}"
          >
            ${f}
          </button>
        `
          )
          .join('')}
      </div>

      ${
        filteredTasks.length === 0
          ? `
        <div class="empty-state">
          <p>No tasks match your current filter${query ? ` for "${escapeHtml(ui.searchQuery)}"` : ''}.</p>
          <button type="button" id="empty-new-task-btn" class="btn btn-secondary">Create a task</button>
        </div>
      `
          : `
        <div class="tasks-grid">
          ${filteredTasks
            .map(
              (task) => `
            <article class="task-card" data-task-id="${escapeHtml(task.id)}" tabindex="0" role="button">
              <h2 class="task-card-title">${escapeHtml(task.title)}</h2>
              <div class="badge-row">
                <span class="badge ${statusBadgeClass(task.status)}">${escapeHtml(task.status)}</span>
                <span class="badge ${priorityBadgeClass(task.priority)}">${escapeHtml(task.priority)}</span>
              </div>
              <div class="task-card-due">${escapeHtml(formatDueDate(task.dueDate))}</div>
            </article>
          `
            )
            .join('')}
        </div>
      `
      }
    </div>
  `;
}

export function renderActivityFeed(state) {
  return `
    <aside class="activity-panel" aria-label="Activity feed">
      <h2 class="activity-title">Activity feed</h2>
      <div class="activity-list">
        ${state.activities
          .slice(0, 12)
          .map(
            (act) => `
          <div class="activity-item">
            <div class="activity-avatar">${escapeHtml(act.initials)}</div>
            <div class="activity-content">
              <div class="activity-text"><strong>${escapeHtml(act.actor)}</strong> ${escapeHtml(act.text)}</div>
              <div class="activity-time">${escapeHtml(act.time)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </aside>
  `;
}
