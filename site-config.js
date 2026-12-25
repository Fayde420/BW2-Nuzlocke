// Einstellungen der SOLO-Seite (Solo/index.html + solo-core.js).
const SITE = {
  key: 'solo',
  title: 'Solo Tracker',
  storage: 'solo',              // Vorsilbe fuer localStorage
  players: [{ slot: 'solo', label: 'Du', color: '#4fc3f7' }],
  paths: { runs: 'slt_9k3xq7m2/runs', folders: 'slt_9k3xq7m2/folders', global: 'slt_9k3xq7m2/_global',
           active: 'slt_9k3xq7m2/_active_run', data: 'slt_9k3xq7m2/data/' },
  runPrefix: 'solo_run_',
  firebase: {
    apiKey: "AIzaSyDpb4vbA0FSgPN1rYIzZHv0vHJjZtuFVTI",
    authDomain: "bw2-nuzlocke.firebaseapp.com",
    databaseURL: "https://bw2-nuzlocke-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "bw2-nuzlocke",
    storageBucket: "bw2-nuzlocke.firebasestorage.app",
    messagingSenderId: "717538726180",
    appId: "1:717538726180:web:299cb2f37de87e008fa3b1",
  },
  // active: true  = jeder meldet sich mit eigenem Namen und Passwort an
  //                 (Konten einrichten: firebase/ANLEITUNG.md)
  // active: false = ein Passwort fuer alle; es steht hier lesbar und haelt
  //                 niemanden auf, der es darauf anlegt.
  login: { active: false, names: ['Linus'], password: 'Stinker' },
};
