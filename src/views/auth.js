export function renderSystemBanner(environment) {
  return `
    <div class="system-banner">
      <span class="system-banner-dot" aria-hidden="true"></span>
      <span>SystemBanner: PulseWorks AI | ${escapeHtml(environment)}</span>
    </div>
  `;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderAuthView(state, ui) {
  const isRegister = ui.authMode === 'register';
  const errorMsg = ui.authError || '';

  return `
    <div class="auth-page">
      ${renderSystemBanner(state.environment)}
      <main class="auth-main">
        <section class="auth-card" aria-label="${isRegister ? 'Create a workspace' : 'Log in'}">
          <h1 class="auth-title">${isRegister ? 'Create a workspace' : 'PulseWorks AI'}</h1>

          <form id="auth-form" novalidate>
            ${
              isRegister
                ? `
              <div class="form-group">
                <label class="form-label" for="auth-workspace">Workspace name</label>
                <input
                  id="auth-workspace"
                  name="workspaceName"
                  type="text"
                  class="form-input"
                  placeholder="Acme Research Lab"
                  value="${escapeHtml(ui.authWorkspaceDraft || '')}"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="auth-name">Full name</label>
                <input
                  id="auth-name"
                  name="fullName"
                  type="text"
                  class="form-input"
                  placeholder="Alex Rivera"
                  value="${escapeHtml(ui.authNameDraft || '')}"
                  required
                />
              </div>
            `
                : ''
            }

            <div class="form-group">
              <label class="form-label" for="auth-email">Email</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                class="form-input ${errorMsg ? 'is-error' : ''}"
                placeholder="name@college.edu"
                value="${escapeHtml(ui.authEmailDraft || '')}"
                autocomplete="email"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="auth-password">Password</label>
              <input
                id="auth-password"
                name="password"
                type="password"
                class="form-input ${errorMsg ? 'is-error' : ''}"
                placeholder="••••••••"
                value="${escapeHtml(ui.authPasswordDraft || '')}"
                autocomplete="${isRegister ? 'new-password' : 'current-password'}"
                required
              />
              <div class="form-error" role="alert">${escapeHtml(errorMsg)}</div>
            </div>

            <button type="submit" class="btn btn-primary btn-block">
              ${isRegister ? 'Create workspace' : 'Log in'}
            </button>
          </form>

          <div class="auth-footer">
            ${
              isRegister
                ? `Already have a workspace? <button type="button" id="toggle-auth-mode" class="auth-link">Log in</button>`
                : `New here? <button type="button" id="toggle-auth-mode" class="auth-link">Create a workspace</button>`
            }
          </div>

          ${
            !isRegister
              ? `<div class="form-hint">Demo account: <strong>name@college.edu</strong> / <strong>password123</strong></div>`
              : ''
          }
        </section>
      </main>
    </div>
  `;
}
