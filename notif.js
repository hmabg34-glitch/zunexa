// Point rouge sur l'onglet Membres quand un message privé n'a pas été lu.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, collection, query, where, onSnapshot }
  from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAPLaEU-_h2nzlROt-hM_ucey64jDR2-HY",
  authDomain: "zunexa-3b816.firebaseapp.com",
  projectId: "zunexa-3b816",
  storageBucket: "zunexa-3b816.firebasestorage.app",
  messagingSenderId: "899170188584",
  appId: "1:899170188584:web:cf7050457773a716d6e41d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const onglet = document.querySelector('nav a[href="membres.html"]');

let arret;
onAuthStateChanged(getAuth(app), user => {
  if (arret) arret();
  if (!user) return;
  const mes = query(collection(db, "conversations"), where("membres", "array-contains", user.uid));
  let liste;
  const verifier = () => {
    if (!liste) return;
    const nonLu = liste.docs.some(d => {
      const c = d.data({ serverTimestamps: "estimate" });
      const autre = c.membres.find(m => m !== user.uid);
      let vu = 0;
      try { vu = Number(localStorage.getItem("vu_" + user.uid + "_" + autre)); } catch (e) {}
      return c.date.toMillis() > vu;
    });
    onglet.classList.toggle("nouveau", nonLu);
  };
  arret = onSnapshot(mes, l => { liste = l; verifier(); }, e => console.error(e));
  // Une conversation vient d'être lue sur cette page ou une autre.
  addEventListener("vu", verifier);
  addEventListener("pageshow", verifier);
});

// Ajoute l'onglet Services sur les pages qui ne l'ont pas encore.
if (!document.querySelector('nav a[href="services.html"]')) {
  const lien = document.createElement("a");
  lien.href = "services.html";
  const texte = document.createElement("span");
  texte.textContent = "Services";
  lien.append("💼", texte);
  onglet.before(lien);
}
