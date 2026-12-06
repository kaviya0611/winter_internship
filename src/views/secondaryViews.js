import { escapeHtml } from './auth.js';

export function renderAnalyticsView(state) {
  const total = state.tasks.length;
  const todo = state.tasks.filter((t) => t.status === 'To do').length;
  const doing = state.tasks.filter((t) => t.status === 'Doing').length;
  const done = state.tasks.filter((t) => t.status === 'Done').length;
  const high = state.tasks.filter((t) => t.priority === 'High').length;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  return `
    <div class="main-content">
      <div class="content-header">
        <h1 class="page-title">Analytics</h1>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Tasks</div>
          <div class="stat-value">${total}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Completion Rate</div>
          <div class="stat-value">${completionRate}%</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">In Progress</div>
          <div class="stat-value">${doing}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">High Priority</div>
          <div class="stat-value">${high}</div>
        </div>
      </div>

      <div class="panel-card">
        <h2 class="section-heading">Tasks by Status</h2>
        <div class="bar-row">
          <div class="bar-label-row"><span>To do</span><span>${todo} (${pct(todo)}%)</span></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${pct(todo)}%; background: var(--status-todo);"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-label-row"><span>Doing</span><span>${doing} (${pct(doing)}%)</span></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${pct(doing)}%; background: var(--status-doing);"></div></div>
        </div>
        <div class="bar-row" style="margin-bottom: 0;">
          <div class="bar-label-row"><span>Done</span><span>${done} (${pct(done)}%)</span></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${pct(done)}%; background: var(--status-done);"></div></div>
        </div>
      </div>
    </div>
  `;
}

export function renderSettingsView(state) {
  return `
    <div class="main-content">
      <div class="content-header">
        <h1 class="page-title">Settings</h1>
      </div>

      <div class="panel-card" style="max-width: 560px;">
        <h2 class="section-heading">Workspace Configuration</h2>
        <form id="settings-form">
          <div class="form-group">
            <label class="form-label" for="settings-workspace-name">Workspace Name</label>
            <input
              id="settings-workspace-name"
              name="workspaceName"
              type="text"
              class="form-input"
              value="${escapeHtml(state.workspaceName)}"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="settings-environment">System Banner Environment</label>
            <select id="settings-environment" name="environment" class="form-select">
              <option value="development" ${state.environment === 'development' ? 'selected' : ''}>development</option>
              <option value="staging" ${state.environment === 'staging' ? 'selected' : ''}>staging</option>
              <option value="production" ${state.environment === 'production' ? 'selected' : ''}>production</option>
            </select>
          </div>
          <div style="display: flex; gap: 10px; justify-content: space-between; margin-top: 18px;">
            <button type="button" id="reset-demo-btn" class="btn btn-secondary">Reset Demo Data</button>
            <button type="submit" class="btn btn-primary">Save Settings</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function renderAdminView(state) {
  return `
    <div class="main-content">
      <div class="content-header">
        <h1 class="page-title">Admin</h1>
      </div>

      <div class="panel-card">
        <h2 class="section-heading">Workspace Members</h2>
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            ${state.users
              .map(
                (u) => `
              <tr>
                <td><strong>${escapeHtml(u.name)}</strong></td>
                <td>${escapeHtml(u.email)}</td>
                <td><span class="badge ${u.role === 'Admin' ? 'badge-doing' : 'badge-todo'}">${escapeHtml(u.role)}</span></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
