import { formatDueDate } from '../store.js';
import { escapeHtml } from './auth.js';
import { priorityBadgeClass, statusBadgeClass } from './dashboard.js';

export function renderTaskDetail(task, ui) {
  if (!task) {
    return `
      <div class="detail-page">
        <button type="button" id="back-to-tasks-btn" class="btn btn-secondary">← Back to Tasks</button>
        <div class="empty-state" style="margin-top: 20px;">Task not found.</div>
      </div>
    `;
  }

  return `
    <div class="detail-page">
      <div class="detail-breadcrumb">
        <button type="button" id="back-to-tasks-btn" class="btn btn-secondary">← Back to Tasks</button>
      </div>

      <div class="detail-layout">
        <div class="detail-main">
          <div>
            <div class="detail-title-row">
              <h1 class="detail-title">${escapeHtml(task.title)}</h1>
              <button type="button" id="delete-task-btn" class="btn btn-danger-ghost" title="Delete task">
                Delete
              </button>
            </div>

            <div class="detail-controls" style="margin-top: 12px;">
              <span class="badge ${statusBadgeClass(task.status)}">${escapeHtml(task.status)}</span>
              <span class="badge ${priorityBadgeClass(task.priority)}">${escapeHtml(task.priority)}</span>
              <span class="task-card-due" style="margin: 0 6px;">${escapeHtml(formatDueDate(task.dueDate))}</span>

              <select id="detail-status-select" class="inline-select" aria-label="Change status">
                <option value="To do" ${task.status === 'To do' ? 'selected' : ''}>Status: To do</option>
                <option value="Doing" ${task.status === 'Doing' ? 'selected' : ''}>Status: Doing</option>
                <option value="Done" ${task.status === 'Done' ? 'selected' : ''}>Status: Done</option>
              </select>

              <select id="detail-priority-select" class="inline-select" aria-label="Change priority">
                <option value="Low" ${task.priority === 'Low' ? 'selected' : ''}>Priority: Low</option>
                <option value="Medium" ${task.priority === 'Medium' ? 'selected' : ''}>Priority: Medium</option>
                <option value="High" ${task.priority === 'High' ? 'selected' : ''}>Priority: High</option>
              </select>
            </div>
          </div>

          <div class="detail-desc-box">
            <label class="form-label" for="detail-desc-input">Description</label>
            <textarea
              id="detail-desc-input"
              class="detail-desc-textarea"
              placeholder="Add task details..."
            >${escapeHtml(task.description || '')}</textarea>
          </div>

          <section aria-label="Attachments">
            <h2 class="section-heading">Attachments</h2>

            <div class="attachments-list">
              ${
                task.attachments.length === 0
                  ? `<div class="attachment-size">No attachments yet.</div>`
                  : task.attachments
                      .map(
                        (att) => `
                  <div class="attachment-item">
                    <div class="attachment-info">
                      ${
                        att.dataUrl
                          ? `<img class="attachment-thumb" src="${att.dataUrl}" alt="${escapeHtml(att.name)}" />`
                          : ''
                      }
                      <span class="attachment-name">${escapeHtml(att.name)}</span>
                      <span class="attachment-size">${escapeHtml(att.sizeText)}</span>
                    </div>
                    <button
                      type="button"
                      class="btn-danger-ghost remove-attachment-btn"
                      data-attachment-id="${escapeHtml(att.id)}"
                      aria-label="Remove ${escapeHtml(att.name)}"
                      title="Remove attachment"
                    >
                      x
                    </button>
                  </div>
                `
                      )
                      .join('')
              }
            </div>

            <div id="attachment-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Upload PNG or JPG up to 5 MB">
              <input
                id="attachment-file-input"
                type="file"
                accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                multiple
                hidden
              />
              Drop PNG / JPG here (max 5 MB) — or click to browse
            </div>
            ${
              ui.uploadError
                ? `<div class="form-error" role="alert">${escapeHtml(ui.uploadError)}</div>`
                : ''
            }
          </section>
        </div>

        <div class="detail-side">
          <section class="ai-card" aria-label="AI summary">
            <h2 class="ai-card-title">AI summary</h2>
            <button type="button" id="summarise-btn" class="btn btn-primary" ${ui.summarising ? 'disabled' : ''}>
              ${ui.summarising ? 'Summarising...' : 'Summarise'}
            </button>
            ${
              task.aiSummary
                ? `<div class="ai-output-box">${escapeHtml(task.aiSummary)}</div>`
                : `<div class="ai-output-box" style="color: var(--text-muted);">Click Summarise to generate an executive summary of this task and its attachments.</div>`
            }
          </section>

          <section class="ai-card" aria-label="Ask your documents">
            <h2 class="ai-card-title">Ask your documents</h2>
            <form id="ask-docs-form" class="ask-row">
              <input
                id="ask-docs-input"
                type="text"
                class="form-input"
                placeholder="Question"
                value="${escapeHtml(ui.askDraft || task.lastQuestion || '')}"
                required
              />
              <button type="submit" class="btn btn-primary">Ask</button>
            </form>
            ${
              task.lastAnswer
                ? `
              <div class="ai-output-box">${escapeHtml(task.lastAnswer)}</div>
              <div class="sources-line">Sources: ${escapeHtml(task.lastSources || 'report.pdf, p.2')}</div>
            `
                : `
              <div class="ai-output-box" style="color: var(--text-muted);">Ask a question about due dates, priority, or attached documents.</div>
              <div class="sources-line">Sources: ${escapeHtml(task.lastSources || 'report.pdf, p.2')}</div>
            `
            }
          </section>
        </div>
      </div>
    </div>
  `;
}
