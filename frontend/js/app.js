// ═══════════════════════════════════════
// ÉTAT GLOBAL
// ═══════════════════════════════════════
let currentUser   = null;
let timerInterval = null;
let currentCommand = null;
let currentLevel  = null;

// Phrases aléatoires pour le défi vocal
const PHRASES = [
  '7 · 3 · 9 · 1',
  '4 · 2 · 8 · 5',
  '1 · 6 · 3 · 7',
  '9 · 5 · 2 · 4',
  '3 · 8 · 1 · 6'
];

// Utilisateurs de démonstration
const USERS = {
  'op.alami':   { password: 'motdepasse123', role: 'OPERATOR',            name: 'ALAMI Mohamed' },
  'sup.benali': { password: 'motdepasse123', role: 'SUPERVISOR',          name: 'BENALI Sara' },
  'enroll.off': { password: 'motdepasse123', role: 'ENROLLMENT_OFFICER',  name: 'Agent Enrôlement' },
  'auditor':    { password: 'motdepasse123', role: 'AUDITOR',             name: 'Auditeur' }
};

// Noms lisibles des commandes
const COMMAND_NAMES = {
  dashboard:            'Tableau de bord',
  pump_speed:           'Vitesse des pompes',
  alarm_threshold:      'Seuils d\'alarme',
  chlorine_dose:        'Dosage chlore',
  disable_disinfection: 'Arrêt désinfection',
  bypass:               'Activation bypass'
};

// ═══════════════════════════════════════
// CONNEXION / DÉCONNEXION
// ═══════════════════════════════════════
function doLogin() {
  const username = document.getElementById('login-user').value.trim();
  const password = document.getElementById('login-pass').value;
  const msgEl    = document.getElementById('login-msg');

  // Validation des champs
  if (!username || !password) {
    showMsgEl(msgEl, '⚠️ Veuillez remplir tous les champs.', 'msg-error');
    return;
  }

  // Vérification des identifiants
  if (!USERS[username] || USERS[username].password !== password) {
    showMsgEl(msgEl, '❌ Identifiants incorrects. Réessayez.', 'msg-error');
    return;
  }

  // Connexion réussie
  currentUser = { username, ...USERS[username] };

  // Mettre à jour la navbar
  document.getElementById('nav-user').style.display    = 'inline';
  document.getElementById('nav-username').textContent  =
    currentUser.name + ' (' + currentUser.role + ')';
  document.getElementById('btn-logout').style.display  = 'inline';

  // Afficher la sidebar
  document.getElementById('sidebar').classList.add('visible');

  showMsgEl(msgEl, '✅ Connexion réussie ! Redirection...', 'msg-success');
  setTimeout(() => showScreen('screen-console'), 1000);
}

function logout() {
  currentUser = null;

  // Réinitialiser la navbar
  document.getElementById('nav-user').style.display   = 'none';
  document.getElementById('btn-logout').style.display = 'none';

  // Masquer la sidebar
  document.getElementById('sidebar').classList.remove('visible');

  // Réinitialiser le formulaire
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-msg').style.display = 'none';

  showScreen('screen-login');
}

// ═══════════════════════════════════════
// COMMANDES SCADA
// ═══════════════════════════════════════
function execCommand(level, command) {
  // READ : pas d'authentification supplémentaire
  if (level === 'READ') {
    showMsg('console-msg',
      '✅ Tableau de bord consulté — aucune vérification biométrique requise.',
      'msg-success');
    return;
  }

  // Autres niveaux : ouvrir le modal biométrique
  currentCommand = command;
  currentLevel   = level;
  openModal(level, command);
}

// ═══════════════════════════════════════
// MODAL STEP-UP BIOMÉTRIQUE
// ═══════════════════════════════════════
function openModal(level, command) {
  // Remplir les infos du modal
  document.getElementById('modal-command-name').textContent =
    COMMAND_NAMES[command] || command;
  document.getElementById('modal-level').textContent = level;

  // Phrase aléatoire
  const phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
  document.getElementById('modal-phrase').textContent = phrase;

  // Réinitialiser les étapes
  document.getElementById('step-face-status').textContent  = '';
  document.getElementById('step-voice-status').textContent = '';
  document.getElementById('step-device-status').textContent = '';
  document.getElementById('stepup-msg').style.display = 'none';

  // Afficher le modal et démarrer le timer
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

    // Timer expiré
    if (seconds <= 0) {
      clearInterval(timerInterval);
      showMsgEl(
        document.getElementById('stepup-msg'),
        '⏱️ Délai expiré — défi annulé. Recommencez.',
        'msg-error'
      );
      setTimeout(closeModal, 2500);
    }
  }, 1000);
}

function simulateVerification() {
  // Arrêter le timer
  clearInterval(timerInterval);
  const msgEl = document.getElementById('stepup-msg');

  // Simuler les 3 vérifications une par une
  document.getElementById('step-face-status').textContent = ' ✅';

  setTimeout(() => {
    document.getElementById('step-voice-status').textContent = ' ✅';

    setTimeout(() => {
      document.getElementById('step-device-status').textContent = ' ✅';
      showMsgEl(msgEl, '✅ Vérification réussie ! Commande autorisée.', 'msg-success');

      // Fermer et afficher le résultat
      setTimeout(() => {
        closeModal();
        showMsg(
          'console-msg',
          '✅ Commande "' + COMMAND_NAMES[currentCommand] + '" exécutée — journalisée dans l\'audit.',
          'msg-success'
        );
      }, 1800);
    }, 800);
  }, 800);
}

// ═══════════════════════════════════════
// ADMINISTRATION — ONGLETS
// ═══════════════════════════════════════
function switchTab(tabId) {
  // Masquer tous les onglets
  document.getElementById('tab-users').style.display  = 'none';
  document.getElementById('tab-enroll').style.display = 'none';

  // Afficher l'onglet demandé
  document.getElementById(tabId).style.display = 'block';

  // Mettre à jour les boutons d'onglets
  document.querySelectorAll('.tab').forEach((tab, index) => {
    tab.classList.toggle('active',
      (tabId === 'tab-users'  && index === 0) ||
      (tabId === 'tab-enroll' && index === 1)
    );
  });
}

// ═══════════════════════════════════════
// ENRÔLEMENT BIOMÉTRIQUE
// ═══════════════════════════════════════
function startEnroll() {
  // Vérifier le consentement CNDP
  if (!document.getElementById('consent-check').checked) {
    showMsg('enroll-msg',
      '⚠️ Vous devez accepter la note d\'information CNDP avant de continuer.',
      'msg-error');
    return;
  }

  showMsg('enroll-msg',
    '📷 Enrôlement démarré — collecte de 3 échantillons en cours...',
    'msg-info');

  // Afficher la progression
  document.getElementById('enroll-progress').style.display = 'block';

  let done = 0;
  const boxes = document.querySelectorAll('.sample-box');

  const interval = setInterval(() => {
    if (done < boxes.length) {
      boxes[done].classList.add('done');
      boxes[done].textContent = '✅';
      done++;
    } else {
      clearInterval(interval);
      showMsg('enroll-msg',
        '✅ Enrôlement terminé — descripteurs chiffrés (AES-256-GCM). Données brutes supprimées.',
        'msg-success');
    }
  }, 1000);
}

// ═══════════════════════════════════════
// AUDIT — VÉRIFICATION DE LA CHAÎNE
// ═══════════════════════════════════════
function verifyChain() {
  const result = document.getElementById('chain-result');
  result.style.display = 'flex';
  result.scrollIntoView({ behavior: 'smooth' });
}

// ═══════════════════════════════════════
// NAVIGATION ENTRE ÉCRANS
// ═══════════════════════════════════════
function showScreen(screenId) {
  // Masquer tous les écrans
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

  // Afficher l'écran demandé
  document.getElementById(screenId).classList.add('active');

  // Mettre à jour la sidebar
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.classList.toggle('active', item.dataset.screen === screenId);
  });
}

// ═══════════════════════════════════════
// UTILITAIRES — MESSAGES
// ═══════════════════════════════════════
function showMsg(elementId, text, cssClass) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.className   = 'msg ' + cssClass;
  el.textContent = text;
  el.style.display = 'block';
}

function showMsgEl(element, text, cssClass) {
  element.className   = 'msg ' + cssClass;
  element.textContent = text;
  element.style.display = 'block';
}

// ═══════════════════════════════════════
// ÉVÉNEMENTS AU CHARGEMENT
// ═══════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  // Connexion avec la touche Entrée
  document.getElementById('login-pass').addEventListener('keydown', e => {
    if (e.key === 'Enter') doLogin();
  });
});