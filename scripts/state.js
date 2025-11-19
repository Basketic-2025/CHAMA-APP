const STORAGE_KEY = 'chamaLiteDataV1';

const createEmptyState = () => ({
  version: 1,
  lastUpdated: new Date().toISOString(),
  chamas: [],
});

let stateCache = createEmptyState();

const clone = (data) => JSON.parse(JSON.stringify(data));

const safeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const todayISO = () => new Date().toISOString().split('T')[0];

const generateId = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const createSampleChamas = () => {
  const buildChama = ({ name, description, frequency, memberSeeds, contributionsSeeds, loansSeeds }) => {
    const members = memberSeeds.map((seed) => ({
      id: generateId('member'),
      name: seed.name,
      phone: seed.phone || '',
      joinedDate: seed.joinedDate || todayISO(),
    }));
    const memberMap = Object.fromEntries(members.map((member, index) => [index, member.id]));
    const contributions = (contributionsSeeds || []).map((seed) => ({
      id: generateId('contrib'),
      memberId: memberMap[seed.memberIndex],
      amount: seed.amount,
      date: seed.date || todayISO(),
      note: seed.note || '',
    }));
    const loans = (loansSeeds || []).map((seed) => ({
      id: generateId('loan'),
      memberId: memberMap[seed.memberIndex],
      amount: seed.amount,
      interestRate: seed.interestRate || 0,
      dateIssued: seed.dateIssued || todayISO(),
      status: seed.status || 'outstanding',
      repaidDate: seed.repaidDate || null,
    }));
    return {
      id: generateId('chama'),
      name,
      description,
      contributionFrequency: frequency,
      members,
      contributions,
      loans,
    };
  };

  return [
    buildChama({
      name: 'Imarika Savings',
      description: 'Saturday welfare kitty',
      frequency: 'Weekly',
      memberSeeds: [
        { name: 'Amina W.', phone: '+254700000001' },
        { name: 'Brian O.', phone: '+254711000222' },
        { name: 'Chichi N.', phone: '+254722110033' },
      ],
      contributionsSeeds: [
        { memberIndex: 0, amount: 1500, note: 'Week 1' },
        { memberIndex: 1, amount: 1500, note: 'Week 1' },
        { memberIndex: 2, amount: 1500, note: 'Week 1' },
        { memberIndex: 0, amount: 1500, note: 'Week 2' },
      ],
      loansSeeds: [
        { memberIndex: 2, amount: 5000, interestRate: 5, status: 'outstanding' },
      ],
    }),
    buildChama({
      name: 'Tamasha Hustle Fund',
      description: 'Monthly merry-go-round',
      frequency: 'Monthly',
      memberSeeds: [
        { name: 'Diana K.', phone: '+254733444555' },
        { name: 'Evans M.', phone: '+254712666777' },
      ],
      contributionsSeeds: [
        { memberIndex: 0, amount: 3000, note: 'January' },
        { memberIndex: 1, amount: 3000, note: 'January' },
      ],
      loansSeeds: [
        { memberIndex: 0, amount: 4000, interestRate: 3, status: 'repaid', repaidDate: todayISO() },
      ],
    }),
  ];
};

function writeState() {
  stateCache.lastUpdated = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stateCache));
}

export function initState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      stateCache = createEmptyState();
      stateCache.chamas = createSampleChamas();
      writeState();
      return getState();
    }

    const parsed = JSON.parse(stored);
    if (!parsed || !Array.isArray(parsed.chamas)) {
      throw new Error('Invalid stored data');
    }

    stateCache = { ...createEmptyState(), ...parsed };
  } catch (error) {
    console.warn('Resetting state due to load error', error);
    stateCache = createEmptyState();
    writeState();
  }
  return getState();
}

export function getState() {
  return clone(stateCache);
}

function getMutableChama(chamaId) {
  const chama = stateCache.chamas.find((item) => item.id === chamaId);
  if (!chama) throw new Error('Chama not found');
  return chama;
}

export function createChama({ name, description = '', frequency = '' }) {
  const cleanedName = (name || '').trim();
  if (!cleanedName) throw new Error('Chama name is required');
  const chama = {
    id: generateId('chama'),
    name: cleanedName,
    description: (description || '').trim(),
    contributionFrequency: (frequency || '').trim(),
    members: [],
    contributions: [],
    loans: [],
  };
  stateCache.chamas.push(chama);
  writeState();
  return getState();
}

export function updateChama(chamaId, updates = {}) {
  const chama = getMutableChama(chamaId);
  if (typeof updates.name === 'string' && !updates.name.trim()) {
    throw new Error('Chama name is required');
  }
  if (typeof updates.name === 'string') chama.name = updates.name.trim();
  if (typeof updates.description === 'string') chama.description = updates.description.trim();
  if (typeof updates.contributionFrequency === 'string') {
    chama.contributionFrequency = updates.contributionFrequency.trim();
  }
  writeState();
  return getState();
}

export function deleteChama(chamaId) {
  stateCache.chamas = stateCache.chamas.filter((chama) => chama.id !== chamaId);
  writeState();
  return getState();
}

export function addMember(chamaId, { name, phone = '', joinedDate }) {
  const chama = getMutableChama(chamaId);
  const cleanedName = (name || '').trim();
  if (!cleanedName) throw new Error('Member name is required');
  const member = {
    id: generateId('member'),
    name: cleanedName,
    phone: (phone || '').trim(),
    joinedDate: joinedDate || todayISO(),
  };
  chama.members.push(member);
  writeState();
  return getState();
}

export function removeMember(chamaId, memberId) {
  const chama = getMutableChama(chamaId);
  const before = chama.members.length;
  chama.members = chama.members.filter((member) => member.id !== memberId);
  if (before === chama.members.length) throw new Error('Member not found');
  writeState();
  return getState();
}

export function addContribution(chamaId, data) {
  const chama = getMutableChama(chamaId);
  const memberExists = chama.members.some((member) => member.id === data.memberId);
  if (!memberExists) throw new Error('Member not found');
  const amount = safeNumber(data.amount);
  if (amount <= 0) throw new Error('Contribution amount must be greater than 0');
  const contribution = {
    id: generateId('contrib'),
    memberId: data.memberId,
    amount,
    date: data.date || todayISO(),
    note: (data.note || '').trim(),
  };
  chama.contributions.push(contribution);
  writeState();
  return getState();
}

export function addLoan(chamaId, data) {
  const chama = getMutableChama(chamaId);
  const memberExists = chama.members.some((member) => member.id === data.memberId);
  if (!memberExists) throw new Error('Member not found');
  const amount = safeNumber(data.amount);
  if (amount <= 0) throw new Error('Loan amount must be greater than 0');
  const loan = {
    id: generateId('loan'),
    memberId: data.memberId,
    amount,
    interestRate: safeNumber(data.interestRate),
    dateIssued: data.dateIssued || todayISO(),
    status: 'outstanding',
    repaidDate: null,
  };
  chama.loans.push(loan);
  writeState();
  return getState();
}

export function markLoanRepaid(chamaId, loanId) {
  const chama = getMutableChama(chamaId);
  const loan = chama.loans.find((item) => item.id === loanId);
  if (!loan) throw new Error('Loan not found');
  loan.status = 'repaid';
  loan.repaidDate = todayISO();
  writeState();
  return getState();
}

export function getChamaById(chamaId) {
  return clone(stateCache.chamas.find((chama) => chama.id === chamaId));
}

export function getChamaTotals(chama) {
  if (!chama) return { totalContributions: 0, totalLoans: 0, outstandingLoans: 0, memberCount: 0 };
  const totalContributions = chama.contributions.reduce((sum, item) => sum + safeNumber(item.amount), 0);
  const totalLoans = chama.loans.reduce((sum, item) => sum + safeNumber(item.amount), 0);
  const outstandingLoans = chama.loans
    .filter((loan) => loan.status !== 'repaid')
    .reduce((sum, loan) => sum + safeNumber(loan.amount), 0);
  return {
    totalContributions,
    totalLoans,
    outstandingLoans,
    memberCount: chama.members.length,
  };
}

export function buildMemberReports(chama) {
  if (!chama) return [];
  const map = new Map();
  const ensureEntry = (memberId, fallbackName = 'Former member') => {
    if (!map.has(memberId)) {
      const member = chama.members.find((m) => m.id === memberId);
      map.set(memberId, {
        memberId,
        name: member?.name || fallbackName,
        phone: member?.phone || '',
        totalContributed: 0,
        totalBorrowed: 0,
        net: 0,
      });
    }
    return map.get(memberId);
  };

  chama.members.forEach((member) => ensureEntry(member.id, member.name));
  chama.contributions.forEach((contribution) => {
    const entry = ensureEntry(contribution.memberId);
    entry.totalContributed += safeNumber(contribution.amount);
  });
  chama.loans.forEach((loan) => {
    const entry = ensureEntry(loan.memberId);
    entry.totalBorrowed += safeNumber(loan.amount);
  });
  map.forEach((entry) => {
    entry.net = entry.totalContributed - entry.totalBorrowed;
  });
  return Array.from(map.values());
}

export function exportState() {
  return JSON.stringify(getState(), null, 2);
}

export function importState(data) {
  let parsed = data;
  if (typeof data === 'string') {
    parsed = JSON.parse(data);
  }
  if (!parsed || !Array.isArray(parsed.chamas)) {
    throw new Error('Invalid import file');
  }
  stateCache = {
    ...createEmptyState(),
    ...parsed,
    version: 1,
  };
  writeState();
  return getState();
}
