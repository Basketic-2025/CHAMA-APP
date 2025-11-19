const toObject = (formData) => Object.fromEntries(formData.entries());

const callHandler = (handler, ...args) => {
  if (typeof handler === 'function') handler(...args);
};

export function bindEvents(handlers = {}) {
  const {
    onCreateChama,
    onEditChama,
    onCancelChamaForm,
    onSubmitChamaForm,
    onSelectChama,
    onBackToList,
    onTabChange,
    onMemberSubmit,
    onMemberDelete,
    onContributionSubmit,
    onLoanSubmit,
    onLoanMarkRepaid,
    onExportData,
    onImportData,
  } = handlers;

  const registerCreateTrigger = (elementId) => {
    document.getElementById(elementId)?.addEventListener('click', () => callHandler(onCreateChama));
  };
  registerCreateTrigger('openChamaFormBtn');
  registerCreateTrigger('openChamaFormBtnList');
  document.getElementById('editChamaBtn')?.addEventListener('click', () => callHandler(onEditChama));
  document.getElementById('cancelChamaForm')?.addEventListener('click', () => callHandler(onCancelChamaForm));
  document.getElementById('backToList')?.addEventListener('click', () => callHandler(onBackToList));
  document.getElementById('exportDataBtn')?.addEventListener('click', () => callHandler(onExportData));

  document.getElementById('chamaForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    callHandler(onSubmitChamaForm, toObject(new FormData(form)), form.dataset.mode || 'create');
  });

  document.getElementById('chamaList')?.addEventListener('click', (event) => {
    const card = event.target.closest('[data-chama-id]');
    if (!card) return;
    callHandler(onSelectChama, card.dataset.chamaId);
  });

  document.querySelector('.dashboard-tabs')?.addEventListener('click', (event) => {
    const tab = event.target.closest('.tab');
    if (!tab) return;
    callHandler(onTabChange, tab.dataset.tab);
  });

  document.addEventListener('submit', (event) => {
    if (event.target.matches('#memberForm')) {
      event.preventDefault();
      callHandler(onMemberSubmit, toObject(new FormData(event.target)), event.target);
    }
    if (event.target.matches('#contributionForm')) {
      event.preventDefault();
      callHandler(onContributionSubmit, toObject(new FormData(event.target)), event.target);
    }
    if (event.target.matches('#loanForm')) {
      event.preventDefault();
      callHandler(onLoanSubmit, toObject(new FormData(event.target)), event.target);
    }
  });

  document.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('[data-action="delete-member"]');
    if (deleteBtn) {
      callHandler(onMemberDelete, deleteBtn.dataset.memberId);
      return;
    }
    const markLoanBtn = event.target.closest('[data-action="mark-loan"]');
    if (markLoanBtn) {
      callHandler(onLoanMarkRepaid, markLoanBtn.dataset.loanId);
    }
  });

  const importInput = document.getElementById('importDataInput');
  importInput?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => callHandler(onImportData, reader.result);
    reader.onerror = () => console.error('Failed to read file');
    reader.readAsText(file);
  });
}
