import {
  answerTaskQuestion,
  formatBytes,
  generateAiSummary,
  getInitials,
  loadState,
  resetAllState,
  saveState,
} from './store.js';
import { renderAuthView, renderSystemBanner } from './views/auth.js';
import { renderCreateTaskModal } from './views/createTaskModal.js';
import {
  renderActivityFeed,
  renderHeader,
  renderSidebar,
  renderTasksDashboard,
} from './views/dashboard.js';
import {
  renderAdminView,
  renderAnalyticsView,
  renderSettingsView,
} from './views/secondaryViews.js';
import { renderTaskDetail } from './views/taskDetail.js';

let state = loadState();

const ui = {
  authMode: 'login',
  authError: '',
  authEmailDraft: '',
  authPasswordDraft: '',
  authNameDraft: '',
  authWorkspaceDraft: '',
  activeSection: 'tasks',
  selectedTaskId: null,
  statusFilter: 'All',
  searchQuery: '',
  userMenuOpen: false,
  createModalOpen: false,
  newTaskDraft: {
    title: '',
    description: '',
    status: 'To do',
    priority: 'Medium',
    dueDate: '2026-12-05',
  },
  newTaskTitleError: '',
  uploadError: '',
  summarising: false,
  askDraft: '',
};

const appRoot = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');

function showToast(message, isError = false) {
  const el = document.createElement('div');
  el.className = `toast ${isError ? 'error' : ''}`;
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2800);
}

function addActivity(text) {
  const actor = state.currentUser?.name || 'Workspace User';
  const initials = state.currentUser?.initials || 'WU';
  state.activities.unshift({
    id: `act-${Date.now()}`,
    actor,
    initials,
    text,
    time: 'Just now',
  });
}

function commit() {
  saveState(state);
  render();
}

function render() {
  if (!state.currentUser) {
    appRoot.innerHTML = renderAuthView(state, ui);
    modalRoot.innerHTML = '';
    bindAuthEvents();
    return;
  }

  let bodyHtml = '';
  if (ui.selectedTaskId) {
    const task = state.tasks.find((t) => t.id === ui.selectedTaskId);
    bodyHtml = renderTaskDetail(task, ui);
  } else {
    let mainHtml = '';
    if (ui.activeSection === 'analytics') {
      mainHtml = renderAnalyticsView(state);
    } else if (ui.activeSection === 'settings') {
      mainHtml = renderSettingsView(state);
    } else if (ui.activeSection === 'admin') {
      mainHtml = renderAdminView(state);
    } else {
      mainHtml = renderTasksDashboard(state, ui);
    }

    const showFeed = ui.activeSection === 'tasks';
    bodyHtml = `
      <div class="workspace-body ${showFeed ? '' : 'no-feed'}">
        ${renderSidebar(ui.activeSection)}
        ${mainHtml}
        ${showFeed ? renderActivityFeed(state) : ''}
      </div>
    `;
  }

  appRoot.innerHTML = `
    <div class="app-shell">
      ${renderSystemBanner(state.environment)}
      ${renderHeader(state, ui)}
      ${bodyHtml}
    </div>
  `;

  modalRoot.innerHTML = renderCreateTaskModal(ui);

  bindAppEvents();
}

function bindAuthEvents() {
  const form = document.getElementById('auth-form');
  const toggleBtn = document.getElementById('toggle-auth-mode');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      ui.authMode = ui.authMode === 'login' ? 'register' : 'login';
      ui.authError = '';
      render();
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('auth-email');
      const passInput = document.getElementById('auth-password');
      const email = (emailInput?.value || '').trim();
      const password = passInput?.value || '';

      ui.authEmailDraft = email;
      ui.authPasswordDraft = password;

      if (ui.authMode === 'register') {
        const wsName = (document.getElementById('auth-workspace')?.value || '').trim();
        const fullName = (document.getElementById('auth-name')?.value || '').trim();
        ui.authWorkspaceDraft = wsName;
        ui.authNameDraft = fullName;

        if (!wsName || !fullName || !email.includes('@') || password.length < 4) {
          ui.authError = 'Please fill all fields (password min 4 characters)';
          render();
          return;
        }

        const existing = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (existing) {
          ui.authError = 'An account with this email already exists';
          render();
          return;
        }

        const newUser = {
          id: `u-${Date.now()}`,
          name: fullName,
          email,
          password,
          role: 'Admin',
          initials: getInitials(fullName),
        };
        state.workspaceName = wsName;
        state.users.push(newUser);
        state.currentUser = newUser;
        ui.authError = '';
        addActivity(`created workspace "${wsName}"`);
        showToast(`Welcome to ${wsName}!`);
        commit();
        return;
      }

      const matched = state.users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (!matched) {
        ui.authError = 'Invalid email or password';
        render();
        return;
      }

      state.currentUser = matched;
      ui.authError = '';
      ui.authPasswordDraft = '';
      showToast(`Signed in as ${matched.name}`);
      commit();
    });
  }
}

function bindAppEvents() {
  // Search
  const searchInput = document.getElementById('global-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      ui.searchQuery = e.target.value;
      if (ui.selectedTaskId || ui.activeSection !== 'tasks') {
        ui.selectedTaskId = null;
        ui.activeSection = 'tasks';
      }
      const pos = e.target.selectionStart;
      render();
      const nextSearch = document.getElementById('global-search');
      if (nextSearch) {
        nextSearch.focus();
        nextSearch.setSelectionRange(pos, pos);
      }
    });
  }

  // Navigation buttons
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.activeSection = btn.dataset.nav;
      ui.selectedTaskId = null;
      ui.userMenuOpen = false;
      render();
    });
  });

  // Avatar menu
  const avatarBtn = document.getElementById('avatar-menu-btn');
  if (avatarBtn) {
    avatarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      ui.userMenuOpen = !ui.userMenuOpen;
      render();
    });
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      state.currentUser = null;
      ui.userMenuOpen = false;
      ui.selectedTaskId = null;
      ui.activeSection = 'tasks';
      commit();
    });
  }

  const notifBtn = document.getElementById('notif-btn');
  if (notifBtn) {
    notifBtn.addEventListener('click', () => {
      const latest = state.activities[0];
      showToast(latest ? `Latest: ${latest.actor} ${latest.text}` : 'No recent activity');
    });
  }

  // Filter pills
  document.querySelectorAll('[data-filter]').forEach((pill) => {
    pill.addEventListener('click', () => {
      ui.statusFilter = pill.dataset.filter;
      render();
    });
  });

  // Task cards
  document.querySelectorAll('.task-card[data-task-id]').forEach((card) => {
    const openDetail = () => {
      ui.selectedTaskId = card.dataset.taskId;
      ui.uploadError = '';
      ui.askDraft = '';
      render();
    };
    card.addEventListener('click', openDetail);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail();
      }
    });
  });

  // Open Create Task Modal
  const openModalBtn =
    document.getElementById('open-new-task-btn') || document.getElementById('empty-new-task-btn');
  if (openModalBtn) {
    openModalBtn.addEventListener('click', () => {
      ui.createModalOpen = true;
      ui.newTaskTitleError = '';
      ui.newTaskDraft = {
        title: '',
        description: '',
        status: 'To do',
        priority: 'Medium',
        dueDate: '2026-12-05',
      };
      render();
    });
  }

  // Create Task Modal Events
  if (ui.createModalOpen) {
    const cancelBtn = document.getElementById('cancel-create-task');
    const backdrop = document.getElementById('create-task-backdrop');
    const createForm = document.getElementById('create-task-form');
    const titleInput = document.getElementById('new-task-title');

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        ui.createModalOpen = false;
        render();
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          ui.createModalOpen = false;
          render();
        }
      });
    }

    if (titleInput) {
      titleInput.addEventListener('input', () => {
        const val = titleInput.value.trim();
        const errEl = document.getElementById('new-task-title-error');
        if (val.length > 0 && (val.length < 3 || val.length > 120)) {
          titleInput.classList.add('is-error');
          if (errEl) errEl.textContent = 'Title must be 3-120 characters';
        } else {
          titleInput.classList.remove('is-error');
          if (errEl) errEl.textContent = '';
        }
      });
    }

    if (createForm) {
      createForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = (document.getElementById('new-task-title')?.value || '').trim();
        const description = (document.getElementById('new-task-desc')?.value || '').trim();
        const status = document.getElementById('new-task-status')?.value || 'To do';
        const priority = document.getElementById('new-task-priority')?.value || 'Medium';
        const dueDate = document.getElementById('new-task-due')?.value || '2026-12-05';

        ui.newTaskDraft = { title, description, status, priority, dueDate };

        if (title.length < 3 || title.length > 120) {
          ui.newTaskTitleError = 'Title must be 3-120 characters';
          render();
          return;
        }

        const newTask = {
          id: `t-${Date.now()}`,
          title,
          description,
          status,
          priority,
          dueDate,
          assignee: state.currentUser?.name || 'Kavya Sharma',
          attachments: [],
          aiSummary: '',
          lastQuestion: '',
          lastAnswer: '',
          lastSources: '',
        };

        state.tasks.unshift(newTask);
        addActivity(`created task "${title}"`);
        ui.createModalOpen = false;
        ui.newTaskTitleError = '';
        showToast(`Task "${title}" created`);
        commit();
      });
    }
  }

  // Task Detail Events
  if (ui.selectedTaskId) {
    const task = state.tasks.find((t) => t.id === ui.selectedTaskId);
    const backBtn = document.getElementById('back-to-tasks-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        ui.selectedTaskId = null;
        ui.uploadError = '';
        render();
      });
    }

    if (task) {
      const statusSel = document.getElementById('detail-status-select');
      const prioritySel = document.getElementById('detail-priority-select');
      const descInput = document.getElementById('detail-desc-input');
      const deleteBtn = document.getElementById('delete-task-btn');

      if (statusSel) {
        statusSel.addEventListener('change', (e) => {
          task.status = e.target.value;
          addActivity(`moved "${task.title}" to ${task.status}`);
          showToast(`Status updated to ${task.status}`);
          commit();
        });
      }

      if (prioritySel) {
        prioritySel.addEventListener('change', (e) => {
          task.priority = e.target.value;
          addActivity(`set priority of "${task.title}" to ${task.priority}`);
          commit();
        });
      }

      if (descInput) {
        descInput.addEventListener('blur', () => {
          if (descInput.value !== task.description) {
            task.description = descInput.value;
            commit();
          }
        });
      }

      if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
          state.tasks = state.tasks.filter((t) => t.id !== task.id);
          addActivity(`deleted task "${task.title}"`);
          ui.selectedTaskId = null;
          showToast(`Deleted "${task.title}"`);
          commit();
        });
      }

      // Remove attachment
      document.querySelectorAll('.remove-attachment-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const attId = btn.dataset.attachmentId;
          const removed = task.attachments.find((a) => a.id === attId);
          task.attachments = task.attachments.filter((a) => a.id !== attId);
          if (removed) {
            addActivity(`removed ${removed.name} from "${task.title}"`);
          }
          commit();
        });
      });

      // Dropzone & file upload
      const dropzone = document.getElementById('attachment-dropzone');
      const fileInput = document.getElementById('attachment-file-input');

      const handleFiles = (files) => {
        const maxBytes = 5 * 1024 * 1024;
        const allowed = ['image/png', 'image/jpeg'];
        ui.uploadError = '';

        Array.from(files).forEach((file) => {
          const isAllowedType =
            allowed.includes(file.type) || /\.(png|jpe?g)$/i.test(file.name);
          if (!isAllowedType) {
            ui.uploadError = `Unsupported file "${file.name}". Only PNG / JPG allowed.`;
            render();
            return;
          }
          if (file.size > maxBytes) {
            ui.uploadError = `"${file.name}" exceeds the 5 MB limit.`;
            render();
            return;
          }

          const reader = new FileReader();
          reader.onload = () => {
            task.attachments.push({
              id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: file.name,
              sizeText: formatBytes(file.size),
              sizeBytes: file.size,
              type: file.type || 'image/png',
              dataUrl: reader.result,
            });
            addActivity(`uploaded ${file.name} to "${task.title}"`);
            showToast(`Uploaded ${file.name}`);
            commit();
          };
          reader.readAsDataURL(file);
        });
      };

      if (dropzone && fileInput) {
        dropzone.addEventListener('click', () => fileInput.click());
        dropzone.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInput.click();
          }
        });
        dropzone.addEventListener('dragover', (e) => {
          e.preventDefault();
          dropzone.classList.add('drag-over');
        });
        dropzone.addEventListener('dragleave', () => {
          dropzone.classList.remove('drag-over');
        });
        dropzone.addEventListener('drop', (e) => {
          e.preventDefault();
          dropzone.classList.remove('drag-over');
          if (e.dataTransfer?.files?.length) {
            handleFiles(e.dataTransfer.files);
          }
        });
        fileInput.addEventListener('change', (e) => {
          if (e.target.files?.length) {
            handleFiles(e.target.files);
          }
        });
      }

      // AI Summary
      const summariseBtn = document.getElementById('summarise-btn');
      if (summariseBtn) {
        summariseBtn.addEventListener('click', () => {
          ui.summarising = true;
          render();
          setTimeout(() => {
            ui.summarising = false;
            task.aiSummary = generateAiSummary(task);
            addActivity(`generated AI summary for "${task.title}"`);
            showToast('AI summary generated');
            commit();
          }, 350);
        });
      }

      // Ask your documents
      const askForm = document.getElementById('ask-docs-form');
      if (askForm) {
        askForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const input = document.getElementById('ask-docs-input');
          const question = (input?.value || '').trim();
          if (!question) return;

          const result = answerTaskQuestion(task, question);
          task.lastQuestion = question;
          task.lastAnswer = result.answer;
          task.lastSources = result.sources;
          ui.askDraft = question;
          addActivity(`asked AI about "${task.title}"`);
          commit();
        });
      }
    }
  }

  // Settings form
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const wsName = (document.getElementById('settings-workspace-name')?.value || '').trim();
      const env = document.getElementById('settings-environment')?.value || 'development';
      if (wsName) state.workspaceName = wsName;
      state.environment = env;
      addActivity(`updated workspace settings (${env})`);
      showToast('Settings saved');
      commit();
    });
  }

  const resetBtn = document.getElementById('reset-demo-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const currentUser = state.currentUser;
      state = resetAllState();
      state.currentUser = currentUser;
      showToast('Demo data restored');
      commit();
    });
  }
}

document.addEventListener('click', (e) => {
  if (ui.userMenuOpen && !e.target.closest('.header-right')) {
    ui.userMenuOpen = false;
    render();
  }
});

render();
