const cells = Array.from(document.querySelectorAll('.cell'));
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');
const themeToggleBtn = document.getElementById('themeToggle');

const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreDEl = document.getElementById('scoreD');
const winnerOverlay = document.getElementById('winnerOverlay');
const winnerLetterEl = document.getElementById('winnerLetter');
const overlayResetBtn = document.getElementById('overlayReset');
const overlayContinueBtn = document.getElementById('overlayContinue');
const overlayMenuBtn = document.getElementById('overlayMenuBtn');
const overlayMenu = document.getElementById('overlayMenu');
const menuView = document.getElementById('menuView');
const appRoot = document.querySelector('.app');
const menuBackBtn = document.getElementById('menuBack');
const menuNewGameBtn = document.getElementById('menuNewGame');
const menuExitBtn = document.getElementById('menuExit');
const overlayMenuThemeBtn = document.getElementById('menuTheme');
const menuViewThemeBtn = document.getElementById('menuViewTheme');
const menuContinueBtn = document.getElementById('menuContinue');
const menuResetBtn = document.getElementById('menuReset');
const byeView = document.getElementById('byeView');
const byeBackBtn = document.getElementById('byeBack');
const byeCloseBtn = document.getElementById('byeClose');

let board = Array(9).fill(null);
let current = 'X';
let gameOver = false;
let score = { X: 0, O: 0, D: 0 };

const wins = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function setStatus(text) {
  statusEl.textContent = text;
}

function render() {
  board.forEach((val, i) => {
    const c = cells[i];
    c.textContent = val ?? '';
    c.classList.toggle('x', val === 'X');
    c.classList.toggle('o', val === 'O');
  });
  scoreXEl.textContent = String(score.X);
  scoreOEl.textContent = String(score.O);
  scoreDEl.textContent = String(score.D);
}

function checkWinner() {
  for (const [a, b, c] of wins) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line: [a, b, c] };
    }
  }
  if (board.every(Boolean)) return { player: null, line: null }; // draw
  return null;
}

function highlight(line) {
  line.forEach(i => cells[i].classList.add('win'));
}

function clearHighlights() {
  cells.forEach(c => c.classList.remove('win'));
}

function handleClick(e) {
  if (gameOver) return;
  const idx = Number(e.currentTarget.dataset.index);
  if (board[idx]) return; // cell already taken
  board[idx] = current;
  render();

  const result = checkWinner();
  if (result) {
    gameOver = true;
    if (result.player) {
      setStatus(`Победа: ${result.player}!`);
      if (result.player === 'X') {
        score.X++;
      } else {
        score.O++;
      }
      highlight(result.line);
      showWinner(result.player);
    } else {
      setStatus('Ничья!');
      score.D++;
      showWinner('Ничья');
    }
    render();
    return;
  }

  current = current === 'X' ? 'O' : 'X';
  setStatus(`Ход: ${current}`);
}

function resetGame() {
  // Полный сброс: обнуляем счёт и запускаем новый раунд
  score = { X: 0, O: 0, D: 0 };
  newRound();
}

cells.forEach(cell => cell.addEventListener('click', handleClick));
resetBtn.addEventListener('click', resetGame);

// Тема (dark/light)
const THEME_KEY = 'ttt-theme';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = themeToggleBtn?.querySelector('.icon');
  if (icon) icon.textContent = theme === 'light' ? '☀️' : '🌙';
  const menuIcon = menuViewThemeBtn?.querySelector('.icon');
  if (menuIcon) menuIcon.textContent = theme === 'light' ? '☀️' : '🌙';
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(saved);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = currentTheme === 'light' ? 'dark' : 'light';
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next);
}

themeToggleBtn?.addEventListener('click', toggleTheme);
initTheme();

const RESET_KEY = 'ttt-reset';
const NEWROUND_KEY = 'ttt-newround';
function initResetIfNeeded() {
  const flag = localStorage.getItem(RESET_KEY);
  if (flag) {
    localStorage.removeItem(RESET_KEY);
    resetGame();
  }
}

initResetIfNeeded();

function initNewRoundIfNeeded() {
  const flag = localStorage.getItem(NEWROUND_KEY);
  if (flag) {
    localStorage.removeItem(NEWROUND_KEY);
    newRound();
  }
}

initNewRoundIfNeeded();

render();
function showWinner(letter) {
  if (!winnerOverlay) return;
  winnerLetterEl.textContent = letter;
  winnerOverlay.classList.add('show');
  winnerOverlay.removeAttribute('hidden');
}

function hideWinner() {
  if (!winnerOverlay) return;
  winnerOverlay.classList.remove('show');
  winnerOverlay.setAttribute('hidden', '');
  overlayMenu?.setAttribute('hidden', '');
}

overlayResetBtn?.addEventListener('click', () => {
  resetGame();
});

overlayContinueBtn?.addEventListener('click', () => {
  newRound();
});
function newRound() {
  board = Array(9).fill(null);
  current = 'X';
  gameOver = false;
  clearHighlights();
  setStatus('Ход: X');
  render();
  hideWinner();
}

// Меню в оверлее
function showMenuView() {
  hideWinner();
  appRoot?.setAttribute('hidden', '');
  menuView?.removeAttribute('hidden');
}

function hideMenuView() {
  menuView?.setAttribute('hidden', '');
  appRoot?.removeAttribute('hidden');
}

function showByeView() {
  appRoot?.setAttribute('hidden', '');
  menuView?.setAttribute('hidden', '');
  byeView?.removeAttribute('hidden');
}

function hideByeView() {
  byeView?.setAttribute('hidden', '');
  appRoot?.removeAttribute('hidden');
}

overlayMenuBtn?.addEventListener('click', showMenuView);

menuBackBtn?.addEventListener('click', () => {
  newRound();
  hideMenuView();
});

menuNewGameBtn?.addEventListener('click', () => {
  resetGame();
  hideMenuView();
});

menuExitBtn?.addEventListener('click', () => {
  showByeView();
});

menuViewThemeBtn?.addEventListener('click', () => {
  toggleTheme();
});

menuContinueBtn?.addEventListener('click', () => {
  overlayMenu?.setAttribute('hidden', '');
  newRound();
});

menuResetBtn?.addEventListener('click', () => {
  overlayMenu?.setAttribute('hidden', '');
  resetGame();
});

overlayMenuThemeBtn?.addEventListener('click', () => {
  overlayMenu?.setAttribute('hidden', '');
  toggleTheme();
});
byeBackBtn?.addEventListener('click', () => {
  hideByeView();
  showMenuView();
});

byeCloseBtn?.addEventListener('click', () => {
  alert('Закройте текущую вкладку браузера вручную (например, Ctrl+W).');
});
// Показать меню при старте
showMenuView();