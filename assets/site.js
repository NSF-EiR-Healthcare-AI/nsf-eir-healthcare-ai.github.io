const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const narrow = matchMedia('(max-width: 760px)');

function syncMenu() {
  menu.hidden = !narrow.matches;
  nav.hidden = narrow.matches && menu.getAttribute('aria-expanded') !== 'true';
}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  syncMenu();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && narrow.matches && !nav.hidden) {
    menu.setAttribute('aria-expanded', 'false');
    syncMenu();
    menu.focus();
  }
});

narrow.addEventListener('change', syncMenu);
syncMenu();
