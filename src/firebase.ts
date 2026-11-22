import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Public Firebase web app configuration for the "Gracebasket" app.
// These values are safe to ship to the browser; access is controlled
// by Firestore security rules (public read-only on /campaign).
const firebaseConfig = {
  apiKey: 'AIzaSyDABR07JfztGqg4Ciubnmt0SFubd0A0hOk',
  authDomain: 'gharestisland-cb5c0.firebaseapp.com',
  projectId: 'gharestisland-cb5c0',
  storageBucket: 'gharestisland-cb5c0.firebasestorage.app',
  messagingSenderId: '421876241338',
  appId: '1:421876241338:web:9dc3c40ea58c4184814383',
  measurementId: 'G-Q50P6MEQ6J',
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
