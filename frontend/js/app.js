// ═══════════════════════════════════════
// ÉTAT GLOBAL
// ═══════════════════════════════════════
let currentUser    = null;
let timerInterval  = null;
let currentCommand = null;
let currentLevel   = null;

// Utilisateurs de démonstration
const USERS = {
  'op.alami':   {
    password: 'motdepasse123',
    role: 'OPERATOR',
    name: 'ALAMI Mohamed'
  },
  'sup.benali': {
    password: 'motdepasse123',
    role: 'SUPERVISOR',
    name: 'BENALI Sara'
  },
  'enroll.off': {
    password: 'motdepasse123',
    role: 'ENROLLMENT_OFFICER',
    name: 'Agent Enrôlement'
  },
  'auditor': {
    password: 'motdepasse123',
    role: 'AUDITOR',
    name: 'Auditeur'
  }
};

// Noms lisibles des commandes
const COMMAND_NAMES = {
  dashboard:            'Tableau de bord',
  pump_speed:           'Vitesse des pompes',
  alarm_threshold:      "Seuils d'alarme",
  chlorine_dose:        'Dosage chlore',
  disable_disinfection: 'Arrêt désinfection',
  bypass:               'Activation bypass'
};

// ═══════════════════════════════════════
// CONNEXION
// ═══════════════════════════════════════
function doLogin() {
  const username = document.getElementById('login-user').value.trim();
  const password = document.getElementById('login-pass').value;
  const msgEl    = document.getElementById('login-msg');

  if (!username || !password) {
    showMsgEl(msgEl, '⚠️ Veuillez remplir tous les champs.', 'msg-error');
    return;
  }

  if (!USERS[username] || USERS[username].password !== password) {
    showMsgEl(msgEl, '❌ Identifiants incorrects.', 'msg-error');
    return;
  }

  currentUser = { username, ...USERS[username] };

  // Mettre à jour la navbar
  document.getElementById('nav-user').style.display   = 'inline';
  document.getElementById('nav-username').textContent =
    currentUser.name + ' (' + currentUser.role + ')';
  document.getElementById('btn-logout').style.display = 'inline';

  // Afficher la sidebar
  document.getElementById('sidebar').classList.add('visible');

  // Mettre à jour le hero
  document.getElementById('hero-name').textContent = currentUser.name;
  document.getElementById('hero-role').textContent = currentUser.role;

  showMsgEl(msgEl, '✅ Connexion réussie ! Redirection...', 'msg-success');
  setTimeout(() => showScreen('screen-console'), 1000);
}

// ═══════════════════════════════════════
// DÉCONNEXION
// ═══════════════════════════════════════
function logout() {
  currentUser = null;

  document.getElementById('nav-user').style.display   = 'none';
  document.getElementById('btn-logout').style.display = 'none';
  document.getElementById('sidebar').classList.remove('visible');
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-msg').style.display = 'none';

  showScreen('screen-login');
}

// ═══════════════════════════════════════
// COMMANDES SCADA
// ═══════════════════════════════════════
function execCommand(level, command) {
  if (level === 'READ') {
    showMsg('console-msg',
      '✅ Tableau de bord consulté — aucune vérification biométrique requise.',
      'msg-success');
    return;
  }

  currentCommand = command;
  currentLevel   = level;
  openModal(level, command);
}

// ═══════════════════════════════════════
// MODAL STEP-UP
// ═══════════════════════════════════════
function openModal(level, command) {
  document.getElementById('modal-command-name').textContent =
    COMMAND_NAMES[command] || command;
  document.getElementById('modal-level').textContent = level;

  // Réinitialiser les étapes
  document.getElementById('step-face-status').textContent        = '';
  document.getElementById('step-fingerprint-status').textContent = '';
  document.getElementById('step-device-status').textContent      = '';
  document.getElementById('stepup-msg').style.display = 'none';

  document.getElementById('modal-stepup').classList.add('active');
  startTimer();
}

function closeModal() {
  document.getElementById('modal-stepup').classList.remove('active');
  clearInterval(timerInterval);
}

function startTimer() {
  let seconds = 60;
  document.getElementById('modal-timer').textContent = seconds;
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    seconds--;
    document.getElementById('modal-timer').textContent = seconds;

    if (seconds <= 0) {
      clearInterval(timerInterval);
      showMsgEl(
        document.getElementById('stepup-msg'),
        '⏱️ Délai expiré — défi annulé.',
        'msg-error'
      );
      setTimeout(closeModal, 2000);
    }
  }, 1000);
}

function simulateVerification() {
  clearInterval(timerInterval);
  const msgEl = document.getElementById('stepup-msg');

  // Étape 1 — visage
  document.getElementById('step-face-status').textContent = ' ✅';

  setTimeout(() => {
    // Étape 2 — empreinte
    document.getElementById('step-fingerprint-status').textContent = ' ✅';

    setTimeout(() => {
      // Étape 3 — signature dispositif
      document.getElementById('step-device-status').textContent = ' ✅';

      showMsgEl(msgEl,
        '✅ Vérification réussie ! Commande autorisée.',
        'msg-success');

      setTimeout(() => {
        closeModal();
        showMsg('console-msg',
          '✅ Commande "' + COMMAND_NAMES[currentCommand] +
          '" exécutée — journalisée dans l\'audit.',
          'msg-success');
      }, 1500);
    }, 800);
  }, 800);
}

// ═══════════════════════════════════════
// ADMINISTRATION — ONGLETS
// ═══════════════════════════════════════
function switchTab(tabId) {
  document.getElementById('tab-users').style.display  = 'none';
  document.getElementById('tab-enroll').style.display = 'none';
  document.getElementById(tabId).style.display = 'block';

  document.querySelectorAll('.tab').forEach((tab, index) => {
    tab.classList.toggle('active',
      (tabId === 'tab-users'  && index === 0) ||
      (tabId === 'tab-enroll' && index === 1)
    );
  });
}

// ═══════════════════════════════════════
// ENRÔLEMENT
// ═══════════════════════════════════════
function startEnroll() {
  if (!document.getElementById('consent-check').checked) {
    showMsg('enroll-msg',
      "⚠️ Vous devez accepter la note d'information CNDP.",
      'msg-error');
    return;
  }

  showMsg('enroll-msg',
    '📷 Enrôlement démarré — collecte de 3 échantillons...',
    'msg-info');

  document.getElementById('enroll-progress').style.display = 'block';

  let done  = 0;
  const boxes = document.querySelectorAll('.sample-box');

  const interval = setInterval(() => {
    if (done < boxes.length) {
      boxes[done].classList.add('done');
      boxes[done].textContent = '✅';
      done++;
    } else {
      clearInterval(interval);
      showMsg('enroll-msg',
        '✅ Enrôlement terminé — descripteurs chiffrés (AES-256-GCM). ' +
        'Données brutes supprimées.',
        'msg-success');
    }
  }, 1000);
}

// ═══════════════════════════════════════
// AUDIT
// ═══════════════════════════════════════
function verifyChain() {
  const result = document.getElementById('chain-result');
  result.style.display = 'block';
}

// ═══════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s =>
    s.classList.remove('active')
  );
  document.getElementById(screenId).classList.add('active');

  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.classList.toggle('active',
      item.dataset.screen === screenId
    );
  });
}

// ═══════════════════════════════════════
// UTILITAIRES MESSAGES
// ═══════════════════════════════════════
function showMsg(elementId, text, cssClass) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.className     = 'msg ' + cssClass;
  el.textContent   = text;
  el.style.display = 'block';
}

function showMsgEl(element, text, cssClass) {
  element.className     = 'msg ' + cssClass;
  element.textContent   = text;
  element.style.display = 'block';
}

// ═══════════════════════════════════════
// ÉVÉNEMENTS AU CHARGEMENT
// ═══════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-pass')
    .addEventListener('keydown', e => {
      if (e.key === 'Enter') doLogin();
    });
});