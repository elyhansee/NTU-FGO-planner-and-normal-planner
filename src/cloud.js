import { initializeApp } from 'firebase/app';
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  reauthenticateWithPopup,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  deleteField,
  waitForPendingWrites,
  terminate,
  clearIndexedDbPersistence,
} from 'firebase/firestore';
import { diff } from './diff.js';
const app = initializeApp(window.PLANNER_CONFIG);
const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  popupRedirectResolver: browserPopupRedirectResolver,
});
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
const G = () => {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  return p;
};
window.PlannerWeb = {
  onUser: (f) => onAuthStateChanged(auth, (u) => f(u && { id: u.uid, email: u.email })),
  signIn: () =>
    signInWithPopup(auth, G()).catch((e) => {
      if (/popup-blocked|operation-not-supported/.test(e.code)) return signInWithRedirect(auth, G());
      throw e;
    }),
  // a one-hour pass for Google Calendar; it is kept in memory for this tab only
  async calendarPass() {
    const u = auth.currentUser,
      p = new GoogleAuthProvider();
    p.addScope('https://www.googleapis.com/auth/calendar.events');
    p.addScope('https://www.googleapis.com/auth/calendar.calendarlist.readonly');
    p.setCustomParameters({ login_hint: u.email, include_granted_scopes: 'true' });
    return GoogleAuthProvider.credentialFromResult(await reauthenticateWithPopup(u, p)).accessToken;
  },
  async signOut() {
    await Promise.race([
      waitForPendingWrites(db),
      new Promise((_, n) => setTimeout(() => n(Error('pending')), 8000)),
    ]);
    await signOut(auth);
    await terminate(db);
    await clearIndexedDbPersistence(db).catch(() => {});
  },
  // writes go into the on-device queue at once and reach the cloud when there is a connection
  store: (uid, fail) => ({
    watch: (name, f, err) =>
      onSnapshot(
        collection(db, 'users', uid, name),
        (s) =>
          f({
            fromCache: s.metadata.fromCache,
            docs: Object.fromEntries(s.docs.map((d) => [d.id, d.data()])),
          }),
        err,
      ),
    save(name, id, v, base) {
      const r = doc(db, 'users', uid, name, id);
      let p;
      if (!v) p = deleteDoc(r);
      else {
        const c = diff(base || {}, v, deleteField);
        if (!c) return;
        p = setDoc(r, c, { merge: true });
      }
      p.catch(fail);
    },
  }),
};
