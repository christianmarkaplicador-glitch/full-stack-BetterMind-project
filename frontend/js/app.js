const SESSION_KEY = 'mind_matters_current_user';
const TOKEN_KEY = 'mind_matters_auth_token';
const PUBLIC_PAGES = new Set(['login.html', 'register.html']);

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

function setAuthSession(user, token) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

function clearAuthSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

function getCurrentPageName() {
  const raw = window.location.pathname.split('/').pop();
  return raw || 'index.html';
}

function getNextPageFallback() {
  const current = getCurrentPageName();
  return current === 'login.html' || current === 'register.html' ? 'index.html' : current;
}

function redirectToLogin() {
  const next = encodeURIComponent(getNextPageFallback());
  window.location.replace(`login.html?next=${next}`);
}

function getPostAuthRedirect() {
  const params = new URLSearchParams(window.location.search);
  const next = (params.get('next') || '').trim();
  if (!next || PUBLIC_PAGES.has(next)) {
    return 'index.html';
  }
  return next;
}

function enforcePageAccess() {
  const currentUser = getCurrentUser();
  const page = getCurrentPageName();
  const isPublicPage = PUBLIC_PAGES.has(page);

  if (!currentUser && !isPublicPage) {
    redirectToLogin();
    return false;
  }

  if (currentUser && isPublicPage) {
    window.location.replace(getPostAuthRedirect());
    return false;
  }

  return true;
}

function renderAuthNav() {
  const authNav = document.querySelector('.auth-nav');
  if (!authNav) {
    return;
  }

  const currentUser = getCurrentUser();
  if (!currentUser) {
    return;
  }

  const firstName = (currentUser.fullName || 'User').trim().split(/\s+/)[0] || 'User';
  authNav.innerHTML = `
    <span class="auth-welcome">Welcome, ${firstName}!</span>
    <button class="btn btn-primary" type="button" data-auth-action="logout">Log Out</button>
  `;

  const logoutBtn = authNav.querySelector('[data-auth-action="logout"]');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuthSession();
      window.location.replace('login.html');
    });
  }
}

const canRenderPage = enforcePageAccess();
if (canRenderPage) {
  renderAuthNav();
}

async function apiRequest(url, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error((data && data.message) || `Request failed (${response.status})`);
  }

  return data;
}

const moodForm = document.getElementById('moodForm');

if (canRenderPage && moodForm) {
  const questionnaireEl = document.getElementById('questionnaire');
  const currentDateTimeEl = document.getElementById('currentDateTime');
  const recentEntries = document.getElementById('recentEntries');
  const clearEntriesBtn = document.getElementById('clearEntriesBtn');
  const trackerStatus = document.getElementById('trackerStatus');
  const saveMoodBtn = document.getElementById('saveMoodBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');

  const questions = [
    { id: 'q1', text: 'I felt calm and emotionally steady today.' },
    { id: 'q2', text: 'I was able to focus on my tasks.' },
    { id: 'q3', text: 'I felt overwhelmed by stress.' },
    { id: 'q4', text: 'I had enough motivation to do what I needed.' },
    { id: 'q5', text: 'I felt connected and supported by others.' },
    { id: 'q6', text: 'I felt mentally tired or drained.' },
  ];

  const choices = [
    { label: 'Strongly Agree', value: 5 },
    { label: 'Agree', value: 4 },
    { label: 'Neutral', value: 3 },
    { label: 'Disagree', value: 2 },
    { label: 'Strongly Disagree', value: 1 },
  ];

  const state = {
    editingId: null,
  };

  function setStatus(message, type) {
    trackerStatus.textContent = message;
    trackerStatus.classList.remove('status-success', 'status-error');
    trackerStatus.classList.add(type === 'error' ? 'status-error' : 'status-success');
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleString();
  }

  function getTimeOfDay(date) {
    const hour = date.getHours();
    if (hour >= 5 && hour < 12) {
      return 'Morning';
    }
    if (hour >= 12 && hour < 17) {
      return 'Afternoon';
    }
    if (hour >= 17 && hour < 21) {
      return 'Evening';
    }
    return 'Night';
  }

  function getMoodLabel(score, maxScore) {
    const ratio = score / maxScore;
    if (ratio >= 0.75) {
      return 'Positive';
    }
    if (ratio >= 0.45) {
      return 'Balanced';
    }
    return 'Needs Attention';
  }

  function parseDetails(entry) {
    try {
      const parsed = JSON.parse(entry.notes || '{}');
      if (!parsed || typeof parsed !== 'object') {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function buildQuestionnaire() {
    questionnaireEl.innerHTML = '';

    for (const question of questions) {
      const block = document.createElement('fieldset');
      block.className = 'q-item';

      const legend = document.createElement('legend');
      legend.textContent = question.text;
      block.appendChild(legend);

      const options = document.createElement('div');
      options.className = 'q-options';

      for (const choice of choices) {
        const id = `${question.id}_${choice.value}`;
        const label = document.createElement('label');
        label.className = 'q-choice';
        label.htmlFor = id;

        const input = document.createElement('input');
        input.type = 'radio';
        input.id = id;
        input.name = question.id;
        input.value = String(choice.value);
        input.required = true;

        const span = document.createElement('span');
        span.textContent = choice.label;

        label.append(input, span);
        options.appendChild(label);
      }

      block.appendChild(options);
      questionnaireEl.appendChild(block);
    }
  }

  function collectAnswers() {
    const answers = [];

    for (const question of questions) {
      const checked = moodForm.querySelector(`input[name="${question.id}"]:checked`);
      if (!checked) {
        return null;
      }

      answers.push({
        id: question.id,
        question: question.text,
        score: Number(checked.value),
      });
    }

    return answers;
  }

  function applyAnswers(answers) {
    for (const answer of answers || []) {
      const input = moodForm.querySelector(`input[name="${answer.id}"][value="${answer.score}"]`);
      if (input) {
        input.checked = true;
      }
    }
  }

  function resetFormMode() {
    state.editingId = null;
    moodForm.reset();
    saveMoodBtn.textContent = 'Save Entry';
    cancelEditBtn.hidden = true;
    currentDateTimeEl.textContent = `Current Check-In Time: ${new Date().toLocaleString()}`;
  }

  function setEditMode(entry, details) {
    state.editingId = entry.id;
    saveMoodBtn.textContent = 'Update Entry';
    cancelEditBtn.hidden = false;
    applyAnswers(details && details.answers ? details.answers : []);
  }

  function renderEntries(entries) {
    recentEntries.innerHTML = '';

    if (!entries.length) {
      recentEntries.innerHTML = `
        <article class="card small">
          <h3>No entries yet</h3>
          <p>Saved questionnaire check-ins will appear here.</p>
        </article>
      `;
      return;
    }

    for (const entry of entries) {
      const details = parseDetails(entry);
      const scoreText = details ? `${details.score}/${details.maxScore}` : 'N/A';
      const timeOfDay = details ? details.timeOfDay : 'Unknown';
      const timestamp = details && details.submittedAt ? details.submittedAt : entry.createdAt;

      const item = document.createElement('article');
      item.className = 'card small';
      item.innerHTML = `
        <h3>${entry.mood}</h3>
        <p class="entry-meta">${formatDate(timestamp)} | ${timeOfDay} | Score: ${scoreText}</p>
        <p>Questionnaire-based mood check-in.</p>
        <div class="entry-actions cta-row">
          <button class="btn secondary" type="button" data-action="edit" data-id="${entry.id}">Edit</button>
          <button class="btn danger" type="button" data-action="delete" data-id="${entry.id}">Delete</button>
        </div>
      `;
      recentEntries.appendChild(item);
    }
  }

  async function loadEntries() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      renderEntries([]);
      setStatus('Please log in first to use the tracker.', 'error');
      return;
    }

    try {
      const entries = await apiRequest('/api/moods');
      renderEntries(entries);
      setStatus(`Loaded ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}.`, 'success');
    } catch (error) {
      setStatus(error.message, 'error');
    }
  }

  function buildSubmissionPayload() {
    const answers = collectAnswers();
    if (!answers) {
      return null;
    }

    const score = answers.reduce((sum, answer) => sum + answer.score, 0);
    const maxScore = questions.length * 5;
    const now = new Date();

    return {
      mood: getMoodLabel(score, maxScore),
      notes: JSON.stringify({
        score,
        maxScore,
        timeOfDay: getTimeOfDay(now),
        submittedAt: now.toISOString(),
        answers,
      }),
    };
  }

  moodForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const currentUser = getCurrentUser();
    if (!currentUser) {
      setStatus('Please log in first to save entries.', 'error');
      return;
    }

    const payload = buildSubmissionPayload();
    if (!payload) {
      setStatus('Please answer all questions.', 'error');
      return;
    }

    try {
      if (state.editingId) {
        await apiRequest(`/api/moods/${state.editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setStatus('Entry updated.', 'success');
      } else {
        await apiRequest('/api/moods', {
          method: 'POST',
          body: JSON.stringify({
            mood: payload.mood,
            notes: payload.notes,
          }),
        });
        setStatus('Entry saved to server.', 'success');
      }

      resetFormMode();
      await loadEntries();
    } catch (error) {
      setStatus(error.message, 'error');
    }
  });

  cancelEditBtn.addEventListener('click', () => {
    resetFormMode();
    setStatus('Edit cancelled.', 'success');
  });

  recentEntries.addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-id]');
    if (!btn) {
      return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser) {
      setStatus('Please log in first.', 'error');
      return;
    }

    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');

    if (action === 'edit') {
      try {
        const entries = await apiRequest('/api/moods');
        const entry = entries.find((item) => String(item.id) === String(id));
        if (!entry) {
          setStatus('Entry not found.', 'error');
          return;
        }

        const details = parseDetails(entry);
        if (!details || !details.answers) {
          setStatus('This entry cannot be edited because questionnaire data is missing.', 'error');
          return;
        }

        setEditMode(entry, details);
        setStatus('Editing entry.', 'success');
      } catch (error) {
        setStatus(error.message, 'error');
      }
      return;
    }

    if (action === 'delete') {
      try {
        await apiRequest(`/api/moods/${id}`, { method: 'DELETE' });
        if (String(state.editingId) === String(id)) {
          resetFormMode();
        }
        await loadEntries();
        setStatus('Entry deleted.', 'success');
      } catch (error) {
        setStatus(error.message, 'error');
      }
    }
  });

  clearEntriesBtn.addEventListener('click', async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      setStatus('Please log in first.', 'error');
      return;
    }

    try {
      await apiRequest('/api/moods', { method: 'DELETE' });
      resetFormMode();
      await loadEntries();
      setStatus('All entries cleared from server.', 'success');
    } catch (error) {
      setStatus(error.message, 'error');
    }
  });

  buildQuestionnaire();
  resetFormMode();
  loadEntries();
}

const registerForm = document.getElementById('registerForm');

if (canRenderPage && registerForm) {
  const registerStatus = document.getElementById('registerStatus');

  function setRegisterStatus(message, type) {
    registerStatus.textContent = message;
    registerStatus.classList.remove('status-success', 'status-error');
    registerStatus.classList.add(type === 'error' ? 'status-error' : 'status-success');
  }

  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const confirmPasswordEl = document.getElementById('confirmPassword');
    const confirmPassword = confirmPasswordEl ? confirmPasswordEl.value : password;
    const termsAcceptedEl = document.getElementById('termsAccepted');
    const termsAccepted = termsAcceptedEl ? termsAcceptedEl.checked : true;

    if (password !== confirmPassword) {
      setRegisterStatus('Passwords do not match.', 'error');
      return;
    }

    if (!termsAccepted) {
      setRegisterStatus('Please accept the terms to continue.', 'error');
      return;
    }

    try {
      const result = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password }),
      });

      setAuthSession(
        {
          id: result.user.id,
          fullName: result.user.fullName,
          email: result.user.email,
          signedInAt: new Date().toISOString(),
        },
        result.token
      );

      registerForm.reset();
      setRegisterStatus('Account created. You are now logged in.', 'success');
      window.location.replace(getPostAuthRedirect());
    } catch (error) {
      setRegisterStatus(error.message, 'error');
    }
  });
}

const loginForm = document.getElementById('loginForm');

if (canRenderPage && loginForm) {
  const loginStatus = document.getElementById('loginStatus');

  function setLoginStatus(message, type) {
    loginStatus.textContent = message;
    loginStatus.classList.remove('status-success', 'status-error');
    loginStatus.classList.add(type === 'error' ? 'status-error' : 'status-success');
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;

    try {
      const result = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      setAuthSession(
        {
          id: result.user.id,
          fullName: result.user.fullName,
          email: result.user.email,
          signedInAt: new Date().toISOString(),
        },
        result.token
      );

      loginForm.reset();
      setLoginStatus(`Welcome back, ${result.user.fullName}.`, 'success');
      window.location.replace(getPostAuthRedirect());
    } catch (error) {
      setLoginStatus(error.message, 'error');
    }
  });
}
