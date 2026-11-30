
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
    getStorage
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";


const firebaseConfig = {
  apiKey: "AIzaSyDfBEXu-yhJzMTwX0SsG6sCbFKnfin2Pq4",
  authDomain: "ihburd-store.firebaseapp.com",
  projectId: "ihburd-store",
  storageBucket: "ihburd-store.firebasestorage.app",
  messagingSenderId: "710171287225",
  appId: "1:710171287225:web:d9c700a82249c8ec9c8568",
  measurementId: "G-P269NL5ZD5"
};
;

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);

export const storage = getStorage(app);
