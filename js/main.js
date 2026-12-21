const menuButton = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('#nav-menu a');
const themeButton = document.querySelector('.theme-toggle');
const header = document.querySelector('header');
const topButton = document.querySelector('#top-button');
const typingText = document.querySelector('#typing-text');

const contactForm = document.querySelector('#contact-form');
const submitButton = document.querySelector('#submit-button');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const messageInput = document.querySelector('#message');
const nameError = document.querySelector('#name-error');
const emailError = document.querySelector('#email-error');
const messageError = document.querySelector('#message-error');
const formSuccess = document.querySelector('#form-success');

const projectList = document.querySelector('#project-list');
const projectStatus = document.querySelector('#project-status');
const projectFilters = document.querySelector('#project-filters');
const retryButton = document.querySelector('#retry-button');
const githubUsername = 'ttoli54';
const languageLabels = {
  portfolio: 'HTML · CSS · JavaScript',
  'python-quiz-game': 'Python',
  'dev-workspace': 'Markdown',
  'my-diary': 'Text',
  'my-files': 'Text',
  docker: 'Docker',
  first: 'PowerShell'
};

const STATE = {
  theme: 'light',
  repositories: [],
  selectedLanguage: 'all',
  typing: {
    phraseIndex: 0,
    characterIndex: 0,
    isDeleting: false
  }
};

const closeMobileMenu = () => {
  navMenu.classList.remove('active');
  menuButton.setAttribute('aria-expanded', 'false');
};

menuButton.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('active');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    target?.scrollIntoView({ behavior: 'smooth' });
    closeMobileMenu();
  });
});

const applyTheme = (theme) => {
  STATE.theme = theme;
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  themeButton.textContent = theme === 'dark' ? '라이트 모드' : '다크 모드';
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
};

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const savedTheme = localStorage.getItem('theme');
applyTheme(savedTheme || (systemTheme.matches ? 'dark' : 'light'));

themeButton.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', nextTheme);
  applyTheme(nextTheme);
});

const handleSystemThemeChange = (event) => {
  if (!localStorage.getItem('theme')) {
    applyTheme(event.matches ? 'dark' : 'light');
  }
};

if (typeof systemTheme.addEventListener === 'function') {
  systemTheme.addEventListener('change', handleSystemThemeChange);
} else {
  systemTheme.addListener(handleSystemThemeChange);
}

const typingPhrases = ['작동하는 웹', '배움의 기록', '작은 실험'];
const typingDuration = 60_000;
const typingStartedAt = performance.now();

const typeHeroPhrase = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typingText.textContent = typingPhrases[0];
    return;
  }

  const phrase = typingPhrases[STATE.typing.phraseIndex];
  if (performance.now() - typingStartedAt >= typingDuration) {
    typingText.textContent = phrase;
    return;
  }

  STATE.typing.characterIndex += STATE.typing.isDeleting ? -1 : 1;
  typingText.textContent = phrase.slice(0, STATE.typing.characterIndex);

  let delay = STATE.typing.isDeleting ? 160 : 220;
  if (!STATE.typing.isDeleting && STATE.typing.characterIndex === phrase.length) {
    delay = 4000;
    STATE.typing.isDeleting = true;
  } else if (STATE.typing.isDeleting && STATE.typing.characterIndex === 0) {
    STATE.typing.isDeleting = false;
    STATE.typing.phraseIndex = (STATE.typing.phraseIndex + 1) % typingPhrases.length;
    delay = 900;
  }
  window.setTimeout(typeHeroPhrase, delay);
};

typeHeroPhrase();

const setError = (element, message) => {
  element.textContent = message;
};

const fieldValidators = {
  name: () => nameInput.value.trim() === '' ? '이름을 입력해주세요.' : '',
  email: () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim()) ? '' : '올바른 이메일을 입력해주세요.',
  message: () => messageInput.value.trim() === '' ? '메시지를 입력해주세요.' : ''
};

const validateField = (fieldId) => {
  const errorElement = document.querySelector(`#${fieldId}-error`);
  const message = fieldValidators[fieldId]?.() || '';
  if (errorElement) {
    setError(errorElement, message);
  }
  return message === '';
};

const validateForm = () => ['name', 'email', 'message'].every(validateField);

contactForm.addEventListener('input', (event) => {
  if (fieldValidators[event.target.id]) {
    validateField(event.target.id);
  }
  formSuccess.textContent = '';
  formSuccess.classList.remove('form-status-error');
});

contactForm.querySelectorAll('input, textarea').forEach((field) => {
  field.addEventListener('blur', () => {
    if (fieldValidators[field.id]) {
      validateField(field.id);
    }
  });
});

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formSuccess.textContent = '';
  formSuccess.classList.remove('form-status-error');
  if (!validateForm()) {
    return;
  }

  const endpoint = contactForm.dataset.formEndpoint?.trim();
  if (!endpoint) {
    formSuccess.classList.add('form-status-error');
    formSuccess.textContent = '실제 전송을 위해 contact-form의 data-form-endpoint에 Formspree 주소를 연결해주세요.';
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = '전송 중...';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { Accept: 'application/json' }
    });

    if (!response.ok) {
      throw new Error('Formspree 전송 오류: ' + response.status);
    }

    formSuccess.textContent = '메시지가 성공적으로 전송되었습니다. 감사합니다.';
    contactForm.reset();
  } catch (error) {
    formSuccess.classList.add('form-status-error');
    formSuccess.textContent = '전송에 실패했습니다. 잠시 후 다시 시도해주세요.';
    console.error(error);
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = '메시지 보내기 <span aria-hidden="true">→</span>';
  }
});

const escapeHTML = (value) => String(value).replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  "'": '&#39;',
  '"': '&quot;'
}[character]));

const projectCard = ({ name, description, language, stars, url }) => `
  <article>
    <h3>${escapeHTML(name)}</h3>
    <p>${escapeHTML(description)}</p>
    <p>사용 언어: ${escapeHTML(language)}</p>
    <p>⭐ ${stars}</p>
    <a href="${escapeHTML(url)}" target="_blank" rel="noreferrer">GitHub에서 보기</a>
  </article>
`;

const renderLanguageFilters = (repos) => {
  const languages = [...new Set(repos.map((repo) => repo.language).filter(Boolean))].sort();
  projectFilters.innerHTML = ['all', ...languages].map((language) => {
    const label = language === 'all' ? '전체' : language;
    const isActive = language === STATE.selectedLanguage;
    return `<button class="filter-button${isActive ? ' is-active' : ''}" type="button" data-language="${escapeHTML(language)}" aria-pressed="${isActive}">${escapeHTML(label)}</button>`;
  }).join('');
};

const renderProjects = () => {
  const filteredRepositories = STATE.selectedLanguage === 'all'
    ? STATE.repositories
    : STATE.repositories.filter((repository) => repository.language === STATE.selectedLanguage);

  if (filteredRepositories.length === 0) {
    projectList.innerHTML = '<p class="project-empty">선택한 언어의 프로젝트가 없습니다.</p>';
    return;
  }

  projectList.innerHTML = filteredRepositories
    .slice(0, 6)
    .map(({ name, description, language, stargazers_count: stars, html_url: url }) => projectCard({
      name,
      description: description || '프로젝트 설명이 아직 작성되지 않았습니다.',
      language: languageLabels[name] || language || '문서/기타',
      stars,
      url
    }))
    .join('');
};

const getProjectErrorMessage = (error) => {
  if (!error.message.startsWith('GitHub API 오류')) {
    return '프로젝트를 불러올 수 없습니다. 네트워크 상태를 확인하고 다시 시도해주세요.';
  }

  const status = error.message.split(': ').pop();
  const messages = {
    403: 'GitHub API 요청 한도에 도달했습니다. 잠시 후 다시 시도해주세요.',
    404: 'GitHub 사용자 또는 저장소 주소를 확인해주세요.',
    500: 'GitHub 서버에 일시적인 문제가 있습니다. 잠시 후 다시 시도해주세요.'
  };
  return messages[status] || `프로젝트를 불러올 수 없습니다. GitHub API 오류(${status})입니다.`;
};

projectFilters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-language]');
  if (!button) {
    return;
  }

  STATE.selectedLanguage = button.dataset.language;
  projectFilters.querySelectorAll('[data-language]').forEach((filterButton) => {
    const isActive = filterButton === button;
    filterButton.classList.toggle('is-active', isActive);
    filterButton.setAttribute('aria-pressed', String(isActive));
  });
  renderProjects();
});

const loadProjects = async () => {
  projectStatus.textContent = '프로젝트를 불러오는 중...';
  projectList.innerHTML = '';
  retryButton.hidden = true;

  try {
    const response = await fetch('https://api.github.com/users/' + githubUsername + '/repos');
    if (!response.ok) {
      throw new Error('GitHub API 오류: ' + response.status);
    }

    STATE.repositories = await response.json();
    if (STATE.repositories.length === 0) {
      projectStatus.textContent = '표시할 프로젝트가 없습니다.';
      renderLanguageFilters([]);
      return;
    }

    projectStatus.textContent = '';
    renderLanguageFilters(STATE.repositories);
    renderProjects();
  } catch (error) {
    projectStatus.textContent = getProjectErrorMessage(error);
    retryButton.hidden = false;
    console.error(error);
  }
};

retryButton.addEventListener('click', loadProjects);
loadProjects();

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY >= 60);
  topButton.classList.toggle('show', window.scrollY >= 300);
});

topButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const revealSections = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

revealSections.forEach((section) => revealObserver.observe(section));
