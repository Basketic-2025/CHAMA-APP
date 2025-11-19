import { getChamaTotals, buildMemberReports } from './state.js';

const refs = {};
let currentTab = 'members';
let toastTimer;

const formatCurrency = (value = 0) => {
  const amount = Number(value) || 0;
  return `KES ${amount.toLocaleString('en-KE', { minimumFractionDigits: 0 })}`;
};

const formatDate = (value) => {
  if (!value) return '--';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' });
};

const todayISO = () => new Date().toISOString().split('T')[0];

const memberName = (chama, memberId) => {
  const member = chama.members.find((item) => item.id === memberId);
  return member?.name || 'Former member';
};

export function initUI() {
  refs.listView = document.getElementById('view-chama-list');
  refs.dashboardView = document.getElementById('view-dashboard');
  refs.chamaList = document.getElementById('chamaList');
  refs.summary = document.getElementById('chamaSummary');
  refs.tabPanels = document.querySelectorAll('.tab-panel');
  refs.tabs = document.querySelectorAll('.dashboard-tabs .tab');
  refs.dashboardName = document.getElementById('dashboardChamaName');
  refs.dashboardDescription = document.getElementById('dashboardChamaDescription');
  refs.dashboardFrequency = document.getElementById('dashboardChamaFrequency');
  refs.toast = document.getElementById('toast');
  refs.alert = document.getElementById('alertBar');
  refs.alertMessage = document.getElementById('alertMessage');
  refs.chamaFormDialog = document.getElementById('chamaFormDialog');
  refs.chamaForm = document.getElementById('chamaForm');
  refs.chamaFormError = document.getElementById('chamaFormError');
  refs.confirmDialog = document.getElementById('confirmDialog');
  refs.confirmMessage = document.getElementById('confirmMessage');
  refs.dismissAlertBtn = document.getElementById('dismissAlert');
  refs.importInput = document.getElementById('importDataInput');
  setActiveTab('members');
  showChamaListView();
  renderChamaList([]);
}

export function showChamaListView() {
  refs.listView?.removeAttribute('hidden');
  refs.dashboardView?.setAttribute('hidden', 'true');
}

export function showDashboardView() {
  refs.dashboardView?.removeAttribute('hidden');
  refs.listView?.setAttribute('hidden', 'true');
}

export function setActiveTab(tabName) {
  currentTab = tabName;
  refs.tabs?.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.tab === tabName);
  });
  refs.tabPanels?.forEach((panel) => {
    const isActive = panel.dataset.tabPanel === tabName;
    panel.classList.toggle('hidden', !isActive);
  });
}

export function renderChamaList(chamas = []) {
  if (!refs.chamaList) return;
  if (!chamas.length) {
    refs.chamaList.innerHTML = '<div class="empty-state">No chamas yet. Use "Create New Chama" to get started.</div>';
    return;
  }
  refs.chamaList.innerHTML = chamas
    .map((chama) => {
      const totals = getChamaTotals(chama);
      return `
        <article class="card chama-card" data-chama-id="${chama.id}">
          <header>
            <h3>${chama.name}</h3>
            <p class="muted">${chama.description || 'No description yet'}</p>
          </header>
          <dl>
            <div>
              <dt class="stat-label">Members</dt>
              <dd class="stat-value">${totals.memberCount}</dd>
            </div>
            <div>
              <dt class="stat-label">Total contributions</dt>
              <dd class="stat-value">${formatCurrency(totals.totalContributions)}</dd>
            </div>
            <div>
              <dt class="stat-label">Outstanding loans</dt>
              <dd class="stat-value">${formatCurrency(totals.outstandingLoans)}</dd>
            </div>
          </dl>
        </article>
      `;
    })
    .join('');
}

export function renderChamaDashboard(chama) {
  if (!chama) return;
  refs.dashboardName.textContent = chama.name;
  refs.dashboardDescription.textContent = chama.description || 'No description yet';
  refs.dashboardFrequency.textContent = chama.contributionFrequency
    ? `Contribution cycle: ${chama.contributionFrequency}`
    : '';
  renderSummary(chama);
  renderMembersPanel(chama);
  renderContributionsPanel(chama);
  renderLoansPanel(chama);
  renderReportsPanel(chama);
  showDashboardView();
  setActiveTab(currentTab);
}

function renderSummary(chama) {
  if (!refs.summary) return;
  const totals = getChamaTotals(chama);
  const cards = [
    {
      label: 'Total contributions',
      value: formatCurrency(totals.totalContributions),
      icon: 'ph-bold ph-money',
      color: 'bg-lime',
    },
    {
      label: 'Loans issued',
      value: formatCurrency(totals.totalLoans),
      icon: 'ph-bold ph-hand-coins',
      color: 'bg-cyan',
    },
    {
      label: 'Outstanding loans',
      value: formatCurrency(totals.outstandingLoans),
      icon: 'ph-bold ph-warning-circle',
      color: 'bg-yellow',
    },
    {
      label: 'Members',
      value: totals.memberCount,
      icon: 'ph-bold ph-users',
      color: 'bg-pink',
    },
  ];
  refs.summary.innerHTML = cards
    .map(
      (card) => `
        <article class="summary-card ${card.color}">
          <div class="stat-icon"><i class="${card.icon}"></i></div>
          <p class="stat-label">${card.label}</p>
          <p class="stat-value">${card.value}</p>
        </article>
      `
    )
    .join('');
}

function wrapPanel(content) {
  return `<div class="panel-card">${content}</div>`;
}

export function renderMembersPanel(chama) {
  const panel = document.getElementById('tab-members');
  if (!panel) return;
  const form = `
    <h3>Add Member</h3>
    <form id="memberForm" class="stack-form">
      <label>
        <span>Full name *</span>
        <input type="text" name="memberName" required />
      </label>
      <label>
        <span>Phone</span>
        <input type="tel" name="memberPhone" placeholder="e.g. +2547..." required />
      </label>
      <label>
        <span>Joined date</span>
        <input type="date" name="memberJoined" value="${todayISO()}" required />
      </label>
      <button type="submit" class="btn primary-btn btn-block">Add Member</button>
    </form>
  `;

  const list = chama.members.length
    ? `
      <table class="table-list">
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>Joined</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${chama.members
            .map(
              (member) => `
                <tr>
                  <td>${member.name}</td>
                  <td>${member.phone || '—'}</td>
                  <td>${formatDate(member.joinedDate)}</td>
                  <td>
                    <button type="button" class="ghost danger-text" data-action="delete-member" data-member-id="${member.id}">
                      Remove
                    </button>
                  </td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    `
    : '<div class="empty-state">No members added yet.</div>';

  panel.innerHTML = `
    <div class="panel-grid">
      ${wrapPanel(form)}
      ${wrapPanel(`<h3>Members (${chama.members.length})</h3>${list}`)}
    </div>
  `;
}

export function renderContributionsPanel(chama) {
  const panel = document.getElementById('tab-contributions');
  if (!panel) return;
  const disabled = chama.members.length === 0;
  const memberOptions = chama.members
    .map((member) => `<option value="${member.id}">${member.name}</option>`)
    .join('');
  const form = `
    <h3>Record Contribution</h3>
    <form id="contributionForm" class="stack-form">
      <label>
        <span>Member *</span>
        <select name="contributionMember" ${disabled ? 'disabled' : ''} required>
          <option value="" disabled selected>Select member</option>
          ${memberOptions}
        </select>
      </label>
      <label>
        <span>Amount (KES) *</span>
        <input type="number" name="contributionAmount" min="1" ${disabled ? 'disabled' : ''} required />
      </label>
      <label>
        <span>Date</span>
        <input type="date" name="contributionDate" value="${todayISO()}" ${disabled ? 'disabled' : ''} />
      </label>
      <label>
        <span>Note</span>
        <input type="text" name="contributionNote" ${disabled ? 'disabled' : ''} placeholder="Optional" />
      </label>
      <button type="submit" class="btn primary-btn btn-block" ${disabled ? 'disabled' : ''}>Save Contribution</button>
      ${disabled ? '<p class="muted small">Add at least one member to enable this form.</p>' : ''}
    </form>
  `;

  const list = chama.contributions.length
    ? `
      <table class="table-list">
        <thead>
          <tr>
            <th>Date</th>
            <th>Member</th>
            <th>Amount</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          ${chama.contributions
            .map(
              (item) => `
                <tr>
                  <td>${formatDate(item.date)}</td>
                  <td>${memberName(chama, item.memberId)}</td>
                  <td>${formatCurrency(item.amount)}</td>
                  <td>${item.note || '—'}</td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    `
    : '<div class="empty-state">No contributions recorded yet.</div>';

  const totals = getChamaTotals(chama);
  panel.innerHTML = `
    <div class="panel-grid">
      ${wrapPanel(form)}
      ${wrapPanel(`<div class="section-header"><h3>All Contributions</h3><p class="muted">Total: ${formatCurrency(totals.totalContributions)}</p></div>${list}`)}
    </div>
  `;
}

export function renderLoansPanel(chama) {
  const panel = document.getElementById('tab-loans');
  if (!panel) return;
  const disabled = chama.members.length === 0;
  const memberOptions = chama.members
    .map((member) => `<option value="${member.id}">${member.name}</option>`)
    .join('');
  const form = `
    <h3>Record Loan</h3>
    <form id="loanForm" class="stack-form">
      <label>
        <span>Member *</span>
        <select name="loanMember" ${disabled ? 'disabled' : ''} required>
          <option value="" disabled selected>Select member</option>
          ${memberOptions}
        </select>
      </label>
      <label>
        <span>Amount (KES) *</span>
        <input type="number" name="loanAmount" min="1" ${disabled ? 'disabled' : ''} required />
      </label>
      <label>
        <span>Date issued</span>
        <input type="date" name="loanDate" value="${todayISO()}" ${disabled ? 'disabled' : ''} />
      </label>
      <label>
        <span>Interest rate (%)</span>
        <input type="number" name="loanInterest" min="0" step="0.1" placeholder="Optional" ${disabled ? 'disabled' : ''} />
      </label>
      <button type="submit" class="btn primary-btn btn-block" ${disabled ? 'disabled' : ''}>Save Loan</button>
      ${disabled ? '<p class="muted small">Add at least one member to enable this form.</p>' : ''}
    </form>
  `;

  const list = chama.loans.length
    ? `
      <table class="table-list">
        <thead>
          <tr>
            <th>Member</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${chama.loans
            .map((loan) => {
              const isOutstanding = loan.status !== 'repaid';
              return `
                <tr>
                  <td>${memberName(chama, loan.memberId)}</td>
                  <td>${formatCurrency(loan.amount)}</td>
                  <td>${formatDate(loan.dateIssued)}</td>
                  <td><span class="status-badge ${isOutstanding ? '' : 'repaid'}">${isOutstanding ? 'Outstanding' : 'Repaid'}</span></td>
                  <td class="action-cell">
                    ${
                      isOutstanding
                        ? `<button type="button" class="btn-sm" data-action="mark-loan" data-loan-id="${loan.id}">
                            <i class="ph ph-check-circle"></i>
                            <span>Mark as repaid</span>
                          </button>`
                        : '<span class="status-note">Repaid</span>'
                    }
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `
    : '<div class="empty-state">No loans issued yet.</div>';

  const totals = getChamaTotals(chama);
  panel.innerHTML = `
    <div class="panel-grid">
      ${wrapPanel(form)}
      ${wrapPanel(`<div class="section-header"><h3>Loans</h3><p class="muted">Outstanding: ${formatCurrency(totals.outstandingLoans)}</p></div>${list}`)}
    </div>
  `;
}

export function renderReportsPanel(chama) {
  const panel = document.getElementById('tab-reports');
  if (!panel) return;
  const reports = buildMemberReports(chama);
  if (!reports.length) {
    panel.innerHTML = wrapPanel('<div class="empty-state">Reports will appear once members record contributions or loans.</div>');
    return;
  }

  panel.innerHTML = wrapPanel(`
    <table class="table-list">
      <thead>
        <tr>
          <th>Member</th>
          <th>Contributed</th>
          <th>Borrowed</th>
          <th>Net position</th>
        </tr>
      </thead>
      <tbody>
        ${reports
          .map((report) => {
            const positive = report.net >= 0;
            return `
              <tr>
                <td>
                  <div>
                    <strong>${report.name}</strong>
                    <p class="muted small">${report.phone || ''}</p>
                  </div>
                </td>
                <td>${formatCurrency(report.totalContributed)}</td>
                <td>${formatCurrency(report.totalBorrowed)}</td>
                <td class="${positive ? 'net-positive' : 'net-negative'}">${formatCurrency(report.net)}</td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    </table>
  `);
}

export function openChamaForm(mode = 'create', chama) {
  if (!refs.chamaFormDialog) return;
  refs.chamaForm.reset();
  refs.chamaForm.dataset.mode = mode;
  document.getElementById('chamaFormTitle').textContent = mode === 'edit' ? 'Edit Chama' : 'Create Chama';
  document.getElementById('chamaIdInput').value = chama?.id || '';
  document.getElementById('chamaNameInput').value = chama?.name || '';
  document.getElementById('chamaDescriptionInput').value = chama?.description || '';
  document.getElementById('chamaFrequencyInput').value = chama?.contributionFrequency || '';
  setChamaFormError('');
  if (typeof refs.chamaFormDialog.showModal === 'function') {
    refs.chamaFormDialog.showModal();
  } else {
    refs.chamaFormDialog.removeAttribute('hidden');
  }
}

export function closeChamaForm() {
  if (!refs.chamaFormDialog) return;
  if (typeof refs.chamaFormDialog.close === 'function') {
    refs.chamaFormDialog.close();
  } else {
    refs.chamaFormDialog.setAttribute('hidden', 'true');
  }
  refs.chamaForm.reset();
  setChamaFormError('');
}

export function setChamaFormError(message = '') {
  if (!refs.chamaFormError) return;
  if (!message) {
    refs.chamaFormError.textContent = '';
    refs.chamaFormError.setAttribute('hidden', 'true');
    return;
  }
  refs.chamaFormError.textContent = message;
  refs.chamaFormError.removeAttribute('hidden');
}

export function resetImportInput() {
  if (refs.importInput) refs.importInput.value = '';
}

export function showToast(message, variant = 'info') {
  if (!refs.toast) return;
  refs.toast.textContent = message;
  refs.toast.dataset.variant = variant;
  refs.toast.removeAttribute('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    refs.toast.setAttribute('hidden', 'true');
  }, 3500);
}

export function showAlert(message, variant = 'info') {
  if (!refs.alert) return;
  refs.alert.dataset.variant = variant;
  refs.alertMessage.textContent = message;
  refs.alert.style.display = 'flex';
  requestAnimationFrame(() => {
    refs.alert.style.opacity = '1';
  });
  refs.alert.removeAttribute('hidden');
}

export function hideAlert() {
  if (!refs.alert) return;
  refs.alert.style.opacity = '0';
  setTimeout(() => {
    refs.alert.style.display = 'none';
    refs.alert.setAttribute('hidden', 'true');
  }, 200);
}

export function confirmAction(message) {
  if (!refs.confirmDialog || typeof refs.confirmDialog.showModal !== 'function') {
    return Promise.resolve(window.confirm(message));
  }
  return new Promise((resolve) => {
    refs.confirmMessage.textContent = message;
    const okBtn = document.getElementById('confirmOk');
    const cancelBtn = document.getElementById('confirmCancel');

    const cleanup = () => {
      okBtn.removeEventListener('click', handleConfirm);
      cancelBtn.removeEventListener('click', handleCancel);
      refs.confirmDialog.close();
    };

    const handleConfirm = () => {
      cleanup();
      resolve(true);
    };

    const handleCancel = () => {
      cleanup();
      resolve(false);
    };

    okBtn.addEventListener('click', handleConfirm);
    cancelBtn.addEventListener('click', handleCancel);
    refs.confirmDialog.showModal();
  });
}
