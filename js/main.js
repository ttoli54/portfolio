const menuButton = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');

menuButton.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

const navLinks = document.querySelectorAll('.nav-menu a');

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('active');
  });
});
const themeButton = document.querySelector('.theme-toggle');

const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeButton.textContent = '라이트 모드';
}

themeButton.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');

  if (currentTheme === 'dark') {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    themeButton.textContent = '다크 모드';
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    themeButton.textContent = '라이트 모드';
  }
});
const contactForm = document.querySelector('#contact-form');

const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const messageInput = document.querySelector('#message');

const nameError = document.querySelector('#name-error');
const emailError = document.querySelector('#email-error');
const messageError = document.querySelector('#message-error');
const formSuccess = document.querySelector('#form-success');

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();

  let isValid = true;

  nameError.textContent = '';
  emailError.textContent = '';
  messageError.textContent = '';
  formSuccess.textContent = '';

  if (nameInput.value.trim() === '') {
    nameError.textContent = '이름을 입력해주세요.';
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(emailInput.value.trim())) {
    emailError.textContent = '올바른 이메일을 입력해주세요.';
    isValid = false;
  }

  if (messageInput.value.trim() === '') {
    messageError.textContent = '메시지를 입력해주세요.';
    isValid = false;
  }

  if (isValid) {
    formSuccess.textContent = '메시지가 정상적으로 확인되었습니다.';
    contactForm.reset();
  }
});
const projectList = document.querySelector('#project-list');

const githubUsername = 'ttoli54';

fetch(`https://api.github.com/users/${githubUsername}/repos`)
  .then((response) => response.json())
  .then((repos) => {
    projectList.innerHTML = '';

    repos.slice(0, 6).forEach((repo) => {
      projectList.innerHTML += `
        <article>
          <h3>${repo.name}</h3>
          <p>${repo.description || '설명 없음'}</p>
          <a href="${repo.html_url}" target="_blank">
            GitHub에서 보기
          </a>
        </article>
      `;
    });
  });