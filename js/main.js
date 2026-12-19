const menuButton = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('#nav-menu a');
const themeButton = document.querySelector('.theme-toggle');
const header = document.querySelector('header');
const topButton = document.querySelector('#top-button');

const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const messageInput = document.querySelector('#message');
const nameError = document.querySelector('#name-error');
const emailError = document.querySelector('#email-error');
const messageError = document.querySelector('#message-error');
const formSuccess = document.querySelector('#form-success');

const projectList = document.querySelector('#project-list');
const projectStatus = document.querySelector('#project-status');
const retryButton = document.querySelector('#retry-button');
const githubUsername = 'ttoli54';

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
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeButton.textContent = '라이트 모드';
  } else {
    document.documentElement.removeAttribute('data-theme');
    themeButton.textContent = '다크 모드';
  }
};

applyTheme(localStorage.getItem('theme') || 'light');

themeButton.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', nextTheme);
  applyTheme(nextTheme);
});

const setError = (element, message) => {
  element.textContent = message;
};

const validateForm = () => {
  let isValid = true;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  setError(nameError, '');
  setError(emailError, '');
  setError(messageError, '');

  if (nameInput.value.trim() === '') {
    setError(nameError, '이름을 입력해주세요.');
    isValid = false;
  }
  if (!emailPattern.test(emailInput.value.trim())) {
    setError(emailError, '올바른 이메일을 입력해주세요.');
    isValid = false;
  }
  if (messageInput.value.trim() === '') {
    setError(messageError, '메시지를 입력해주세요.');
    isValid = false;
  }
  return isValid;
};

contactForm.addEventListener('input', (event) => {
  const errorElement = document.querySelector('#' + event.target.id + '-error');
  if (errorElement) {
    errorElement.textContent = '';
  }
  formSuccess.textContent = '';
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  formSuccess.textContent = '';
  if (!validateForm()) {
    return;
  }
  formSuccess.textContent = '메시지가 정상적으로 확인되었습니다.';
  contactForm.reset();
});

const projectCard = (name, description, language, stars, url) => `
  <article>
    <h3>${name}</h3>
    <p>${description}</p>
    <p>사용 언어: ${language}</p>
    <p>⭐ ${stars}</p>
    <a href="${url}" target="_blank" rel="noreferrer">GitHub에서 보기</a>
  </article>
`;

const renderProjects = (repos) => {
  projectList.innerHTML = repos
    .slice(0, 6)
    .map(({ name, description, language, stargazers_count: stars, html_url: url }) =>
      projectCard(name, description || '설명 없음', language || '정보 없음', stars, url)
        .replace('${name}', name)
        .replace('${description}', description || '설명 없음')
        .replace('${language}', language || '정보 없음')
        .replace('${stars}', stars)
        .replace('${url}', url)
    )
    .join('');
};

const loadProjects = async () => {
  projectStatus.textContent = '프로젝트를 불러오는 중...';
  projectList.innerHTML = '';
  retryButton.hidden = true;

  try {
    const response = await fetch('https://api.github.com/users/' + githubUsername + '/repos');
    if (!response.ok) {
      throw new Error('GitHub API 오류: ' + response.status);
    }

    const repos = await response.json();
    if (repos.length === 0) {
      projectStatus.textContent = '표시할 프로젝트가 없습니다.';
      return;
    }

    projectStatus.textContent = '';
    renderProjects(repos);
  } catch (error) {
    projectStatus.textContent = '프로젝트를 불러올 수 없습니다.';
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
