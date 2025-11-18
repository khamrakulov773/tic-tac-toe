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
const menuPlayCpuBtn = document.getElementById('menuPlayCpu');
const menuContinueBtn = document.getElementById('menuContinue');
const menuResetBtn = document.getElementById('menuReset');
const byeView = document.getElementById('byeView');
const byeBackBtn = document.getElementById('byeBack');
const byeCloseBtn = document.getElementById('byeClose');
const modeSelect = document.getElementById('modeSelect');
const roleControls = document.getElementById('roleControls');
const roleToggleBtn = document.getElementById('roleToggle');

const MODE_KEY = 'ttt-mode';
const ROLE_KEY = 'ttt-role';

let board = Array(9).fill(null);
let current = 'X';
let gameOver = false;
let score = { X: 0, O: 0, D: 0 };
let mode = (localStorage.getItem(MODE_KEY) === 'cpu') ? 'cpu' : 'pvp';
let humanPlayer = (localStorage.getItem(ROLE_KEY) === 'O') ? 'O' : 'X';
let computerMoveTimer = null;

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

function getComputerPlayer() {
  return humanPlayer === 'X' ? 'O' : 'X';
}

function getTurnLabel(symbol) {
  if (mode !== 'cpu') return symbol;
  return symbol === humanPlayer ? `${symbol} — Вы` : `${symbol} — Компьютер`;
}

function updateRoleButton() {
  if (!roleToggleBtn) return;
  roleToggleBtn.textContent = humanPlayer;
  roleToggleBtn.title = `Вы играете за ${humanPlayer}`;
}

function syncModeControls() {
  if (modeSelect) {
    modeSelect.value = mode;
  }
  if (roleControls) {
    if (mode === 'cpu') {
      roleControls.removeAttribute('hidden');
    } else {
      roleControls.setAttribute('hidden', '');
    }
  }
  updateRoleButton();
}
syncModeControls();

function setStatus(text) {
  statusEl.textContent = text;
}
setStatus(`Ход: ${getTurnLabel(current)}`);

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
  if (mode === 'cpu' && current !== humanPlayer) return;
  const idx = Number(e.currentTarget.dataset.index);
  if (board[idx]) return;
  const ended = applyMove(idx);
  if (!ended && mode === 'cpu') {
    queueComputerMove();
  }
}

function applyMove(idx) {
  board[idx] = current;
  render();
  const result = checkWinner();
  if (result) {
    concludeGame(result);
    return true;
  }
  current = current === 'X' ? 'O' : 'X';
  setStatus(`Ход: ${getTurnLabel(current)}`);
  return false;
}

function concludeGame(result) {
  gameOver = true;
  if (result.player) {
    if (result.line) {
      highlight(result.line);
    }
    if (result.player === 'X') {
      score.X++;
    } else if (result.player === 'O') {
      score.O++;
    }
    const isHumanWinner = mode === 'cpu' && result.player === humanPlayer;
    const statusText = mode === 'cpu'
      ? (isHumanWinner ? 'Вы победили!' : 'Компьютер победил!')
      : `Победа: ${result.player}!`;
    setStatus(statusText);
    const overlayText = mode === 'cpu'
      ? `${result.player} — ${isHumanWinner ? 'Вы' : 'Компьютер'}`
      : result.player;
    showWinner(overlayText);
  } else {
    setStatus('Ничья!');
    score.D++;
    showWinner('Ничья');
  }
  render();
}

function queueComputerMove() {
  if (mode !== 'cpu' || gameOver || current !== getComputerPlayer()) return;
  if (computerMoveTimer) {
    clearTimeout(computerMoveTimer);
  }
  computerMoveTimer = setTimeout(() => {
    computerMoveTimer = null;
    makeComputerMove();
  }, 450);
}

function makeComputerMove() {
  if (mode !== 'cpu' || gameOver || current !== getComputerPlayer()) return;
  const move = getBestComputerMove();
  if (move === null || board[move]) return;
  applyMove(move);
}

function getBestComputerMove() {
  const available = board
    .map((value, idx) => (value ? null : idx))
    .filter((value) => value !== null);
  if (!available.length) return null;
  const { move } = minimax(board.slice(), getComputerPlayer(), 0);
  return typeof move === 'number' ? move : available[0];
}

function minimax(state, player, depth) {
  const evaluation = evaluateState(state);
  const computerSymbol = getComputerPlayer();
  if (evaluation === computerSymbol) return { score: 10 - depth };
  if (evaluation === humanPlayer) return { score: depth - 10 };
  if (evaluation === 'draw') return { score: 0 };

  const maximizing = player === computerSymbol;
  let bestScore = maximizing ? -Infinity : Infinity;
  let bestMove = null;

  for (let i = 0; i < state.length; i++) {
    if (state[i]) continue;
    state[i] = player;
    const { score } = minimax(state, player === 'X' ? 'O' : 'X', depth + 1);
    state[i] = null;
    if (maximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    } else if (score < bestScore) {
      bestScore = score;
      bestMove = i;
    }
  }

  return { score: bestScore, move: bestMove };
}

function evaluateState(state) {
  for (const [a, b, c] of wins) {
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return state[a];
    }
  }
  if (state.every(Boolean)) return 'draw';
  return null;
}

function resetGame() {
  // Полный сброс: обнуляем счёт и запускаем новый раунд
  score = { X: 0, O: 0, D: 0 };
  newRound();
}

cells.forEach(cell => cell.addEventListener('click', handleClick));
resetBtn.addEventListener('click', resetGame);
modeSelect?.addEventListener('change', (event) => {
  const target = event.target;
  const selected = (target && target.value === 'cpu') ? 'cpu' : 'pvp';
  if (mode === selected) return;
  mode = selected;
  localStorage.setItem(MODE_KEY, mode);
  syncModeControls();
  newRound();
});

roleToggleBtn?.addEventListener('click', () => {
  humanPlayer = humanPlayer === 'X' ? 'O' : 'X';
  localStorage.setItem(ROLE_KEY, humanPlayer);
  updateRoleButton();
  if (mode === 'cpu') {
    newRound();
  }
});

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

newRound();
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
  if (computerMoveTimer) {
    clearTimeout(computerMoveTimer);
    computerMoveTimer = null;
  }
  board = Array(9).fill(null);
  current = 'X';
  gameOver = false;
  clearHighlights();
  setStatus(`Ход: ${getTurnLabel(current)}`);
  render();
  hideWinner();
  if (mode === 'cpu' && current !== humanPlayer) {
    queueComputerMove();
  }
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

menuPlayCpuBtn?.addEventListener('click', () => {
  if (mode !== 'cpu') {
    mode = 'cpu';
    localStorage.setItem(MODE_KEY, mode);
    syncModeControls();
  }
  newRound();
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