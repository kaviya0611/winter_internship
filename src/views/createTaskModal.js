import { escapeHtml } from './auth.js';

export function renderCreateTaskModal(ui) {
  if (!ui.createModalOpen) return '';

  const draft = ui.newTaskDraft || {
    title: '',
    description: '',
    status: 'To do',
    priority: 'Medium',
    dueDate: '2026-12-05',
  };
  const titleError = ui.newTaskTitleError || '';

  return `
    <div class="modal-backdrop" id="create-task-backdrop" role="dialog" aria-modal="true" aria-labelledby="new-task-heading">
      <div class="modal-card">
        <h2 id="new-task-heading" class="modal-title">New Task</h2>
        <form id="create-task-form" novalidate>
          <div class="form-group">
            <label class="form-label" for="new-task-title">Title</label>
            <input
              id="new-task-title"
              name="title"
              type="text"
              class="form-input ${titleError ? 'is-error' : ''}"
              placeholder="e.g. Prepare Q4 report"
              value="${escapeHtml(draft.title)}"
              maxlength="140"
              autofocus
            />
            <div id="new-task-title-error" class="form-error" role="alert">${escapeHtml(titleError)}</div>
          </div>

          <div class="form-group">
            <label class="form-label" for="new-task-desc">Description</label>
            <textarea
              id="new-task-desc"
              name="description"
              rows="3"
              class="form-textarea"
              placeholder="Add context, acceptance criteria, or notes..."
            >${escapeHtml(draft.description)}</textarea>
          </div>

          <div class="form-row-3">
            <div>
              <label class="form-label" for="new-task-status">Status</label>
              <select id="new-task-status" name="status" class="form-select">
                <option value="To do" ${draft.status === 'To do' ? 'selected' : ''}>To do</option>
                <option value="Doing" ${draft.status === 'Doing' ? 'selected' : ''}>Doing</option>
                <option value="Done" ${draft.status === 'Done' ? 'selected' : ''}>Done</option>
              </select>
            </div>
            <div>
              <label class="form-label" for="new-task-priority">Priority</label>
              <select id="new-task-priority" name="priority" class="form-select">
                <option value="Low" ${draft.priority === 'Low' ? 'selected' : ''}>Low</option>
                <option value="Medium" ${draft.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                <option value="High" ${draft.priority === 'High' ? 'selected' : ''}>High</option>
              </select>
            </div>
            <div>
              <label class="form-label" for="new-task-due">Due date</label>
              <input
                id="new-task-due"
                name="dueDate"
                type="date"
                class="form-input"
                value="${escapeHtml(draft.dueDate)}"
              />
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" id="cancel-create-task" class="btn btn-ghost">Cancel</button>
            <button type="submit" class="btn btn-primary">Save task</button>
          </div>
        </form>
      </div>
    </div>
  `;
}
