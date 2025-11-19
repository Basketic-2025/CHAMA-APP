import {
  initState,
  createChama,
  updateChama,
  addMember,
  removeMember,
  addContribution,
  addLoan,
  markLoanRepaid,
  exportState,
  importState,
} from './state.js';
import {
  initUI,
  renderChamaList,
  renderChamaDashboard,
  showChamaListView,
  showDashboardView,
  setActiveTab,
  openChamaForm,
  closeChamaForm,
  setChamaFormError,
  showToast,
  showAlert,
  hideAlert,
  resetImportInput,
  confirmAction,
} from './ui.js';
import { bindEvents } from './events.js';

let appState = initState();
let activeChamaId = null;

const getActiveChama = () => appState.chamas.find((chama) => chama.id === activeChamaId);

function refreshViews() {
  renderChamaList(appState.chamas);
  const chama = getActiveChama();
  if (chama) {
    renderChamaDashboard(chama);
    showDashboardView();
  } else {
    showChamaListView();
  }
}

function setActiveChama(chamaId) {
  if (!chamaId) {
    activeChamaId = null;
    showChamaListView();
    return;
  }
  const exists = appState.chamas.find((chama) => chama.id === chamaId);
  if (!exists) {
    showAlert('Chama not found.', 'error');
    return;
  }
  hideAlert();
  activeChamaId = chamaId;
  setActiveTab('members');
  renderChamaDashboard(exists);
  showDashboardView();
}

function handleChamaFormSubmit(formValues, mode) {
  try {
    if (mode === 'edit' && !formValues.chamaId) {
      setChamaFormError('Unable to edit: missing chama ID.');
      return;
    }
    if (mode === 'edit') {
      appState = updateChama(formValues.chamaId, {
        name: formValues.name,
        description: formValues.description,
        contributionFrequency: formValues.frequency,
      });
      closeChamaForm();
      showToast('Chama updated', 'success');
      refreshViews();
      return;
    }
    appState = createChama({
      name: formValues.name,
      description: formValues.description,
      frequency: formValues.frequency,
    });
    const latest = appState.chamas[appState.chamas.length - 1];
    activeChamaId = latest?.id || null;
    closeChamaForm();
    showToast('Chama created', 'success');
    refreshViews();
  } catch (error) {
    setChamaFormError(error.message);
  }
}

function handleMemberSubmit(values, form) {
  if (!activeChamaId) {
    showAlert('Open a chama before adding members.', 'error');
    return;
  }
  const name = (values.memberName || '').trim();
  const phone = (values.memberPhone || '').trim();
  const joinedDate = values.memberJoined;
  if (!name || !phone || !joinedDate) {
    showAlert('Please fill out name, phone, and joined date.', 'error');
    return;
  }
  try {
    appState = addMember(activeChamaId, {
      name,
      phone,
      joinedDate,
    });
    form?.reset();
    refreshViews();
    showToast('Member added', 'success');
  } catch (error) {
    showAlert(error.message, 'error');
  }
}

async function handleMemberDelete(memberId) {
  if (!activeChamaId) return;
  const chama = getActiveChama();
  const outstandingLoans =
    chama?.loans.filter((item) => item.memberId === memberId && item.status !== 'repaid').length || 0;
  if (outstandingLoans > 0) {
    showAlert('Member has outstanding loans. Mark them as repaid before removing.', 'error');
    return;
  }
  const contributions = chama?.contributions.filter((item) => item.memberId === memberId).length || 0;
  const loans = chama?.loans.filter((item) => item.memberId === memberId).length || 0;
  const proceed = await confirmAction(
    contributions || loans
      ? 'This member has past transactions. Removing them will not delete their records. Continue?'
      : 'Remove this member?'
  );
  if (!proceed) return;
  try {
    appState = removeMember(activeChamaId, memberId);
    refreshViews();
    showToast('Member removed');
  } catch (error) {
    showAlert(error.message, 'error');
  }
}

function handleContributionSubmit(values, form) {
  if (!activeChamaId) {
    showAlert('Select a chama first.', 'error');
    return;
  }
  try {
    appState = addContribution(activeChamaId, {
      memberId: values.contributionMember,
      amount: values.contributionAmount,
      date: values.contributionDate,
      note: values.contributionNote,
    });
    form?.reset();
    refreshViews();
    showToast('Contribution saved', 'success');
  } catch (error) {
    showAlert(error.message, 'error');
  }
}

function handleLoanSubmit(values, form) {
  if (!activeChamaId) {
    showAlert('Select a chama first.', 'error');
    return;
  }
  try {
    appState = addLoan(activeChamaId, {
      memberId: values.loanMember,
      amount: values.loanAmount,
      dateIssued: values.loanDate,
      interestRate: values.loanInterest,
    });
    form?.reset();
    refreshViews();
    showToast('Loan recorded', 'success');
  } catch (error) {
    showAlert(error.message, 'error');
  }
}

async function handleLoanMarkRepaid(loanId) {
  if (!activeChamaId) return;
  try {
    appState = markLoanRepaid(activeChamaId, loanId);
    refreshViews();
    showToast('Loan marked as repaid', 'success');
  } catch (error) {
    showAlert(error.message, 'error');
  }
}

function handleExport() {
  try {
    const data = exportState();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `chama-lite-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showToast('Data exported', 'success');
  } catch (error) {
    showAlert(`Export failed: ${error.message}`, 'error');
  }
}

async function handleImport(text) {
  try {
    const confirm = await confirmAction('Importing will replace current data. Continue?');
    if (!confirm) {
      resetImportInput();
      return;
    }
    appState = importState(text);
    activeChamaId = null;
    resetImportInput();
    refreshViews();
    showToast('Data imported', 'success');
  } catch (error) {
    resetImportInput();
    showAlert(`Import failed: ${error.message}`, 'error');
  }
}

function main() {
  initUI();
  renderChamaList(appState.chamas);
  const closeBannerBtn = document.querySelector('.alert-close');
  if (closeBannerBtn) {
    closeBannerBtn.addEventListener('click', function () {
      const banner = this.closest('.alert-banner');
      if (!banner) return;
      banner.style.opacity = '0';
      setTimeout(() => {
        banner.style.display = 'none';
      }, 200);
    });
  }
  bindEvents({
    onCreateChama: () => openChamaForm('create'),
    onEditChama: () => {
      const chama = getActiveChama();
      if (!chama) {
        showAlert('Select a chama to edit first.', 'error');
        return;
      }
      openChamaForm('edit', chama);
    },
    onCancelChamaForm: () => closeChamaForm(),
    onSubmitChamaForm: handleChamaFormSubmit,
    onSelectChama: (id) => setActiveChama(id),
    onBackToList: () => {
      activeChamaId = null;
      hideAlert();
      setActiveTab('members');
      showChamaListView();
    },
    onTabChange: (tab) => setActiveTab(tab),
    onMemberSubmit: handleMemberSubmit,
    onMemberDelete: handleMemberDelete,
    onContributionSubmit: handleContributionSubmit,
    onLoanSubmit: handleLoanSubmit,
    onLoanMarkRepaid: handleLoanMarkRepaid,
    onExportData: handleExport,
    onImportData: handleImport,
  });
}

document.addEventListener('DOMContentLoaded', main);

