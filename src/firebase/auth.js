import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
} from 'firebase/auth';
import { get, ref, set } from 'firebase/database';
import { auth, db } from './config';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Register a new user with email/password.
 * Sends email verification and creates user profile in RTDB.
 */
export async function registerUser({ email, password, name, phone, college, year }) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  await updateProfile(user, { displayName: name });

  // Send email verification link
  try {
    await sendEmailVerification(user);
  } catch (verifyErr) {
    console.warn('Failed to send verification email during registration:', verifyErr);
  }

  // Write user profile to RTDB safely
  try {
    await set(ref(db, `users/${user.uid}`), {
      name,
      email,
      phone: phone || '',
      college: college || '',
      year: year || '',
      role: 'participant',
      teamId: null,
      lastReadAnnouncements: 0,
      createdAt: Date.now(),
    });
  } catch (dbErr) {
    console.warn('Could not save user profile to RTDB:', dbErr);
  }

  return user;
}

/**
 * Resend email verification link.
 */
export async function sendVerificationEmail(currentUser = auth.currentUser) {
  if (!currentUser) throw new Error('No user is currently signed in');
  await sendEmailVerification(currentUser);
}

/**
 * Reload current user from Firebase auth to refresh verification state.
 */
export async function reloadCurrentUser() {
  if (auth.currentUser) {
    await auth.currentUser.reload();
    return auth.currentUser;
  }
  return null;
}

/**
 * Login with email/password.
 */
export async function loginUser(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

/**
 * Sign in or register using Google OAuth popup.
 * Creates an RTDB participant profile if missing, without overwriting existing role/team data.
 */
export async function signInWithGoogle() {
  const userCredential = await signInWithPopup(auth, googleProvider);
  const user = userCredential.user;

  try {
    const userRef = ref(db, `users/${user.uid}`);
    const snap = await get(userRef);
    if (!snap.exists()) {
      await set(userRef, {
        name: user.displayName || user.email?.split('@')[0] || 'Participant',
        email: user.email || '',
        phone: '',
        college: '',
        year: '',
        role: 'participant',
        teamId: null,
        lastReadAnnouncements: 0,
        createdAt: Date.now(),
      });
    }
  } catch (dbErr) {
    console.warn('Could not sync Google user profile to RTDB:', dbErr);
  }

  return user;
}

/**
 * Logout the current user.
 */
export async function logoutUser() {
  await signOut(auth);
}

/**
 * Send password reset email.
 */
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Map Firebase auth error codes to friendly, descriptive messages.
 */
export function getAuthErrorMessage(error) {
  const code = typeof error === 'string' ? error : (error?.code || '');
  const rawMessage = error?.message || (typeof error === 'string' ? error : '');

  const messages = {
    'auth/email-already-in-use': 'This email is already registered. Try logging in.',
    'auth/invalid-email': 'Invalid email address.',
    'auth/operation-not-allowed': 'Google Sign-In is disabled. Enable "Google" in Firebase Console > Authentication > Sign-in method.',
    'auth/configuration-not-found': 'Google provider not configured in Firebase. Enable it in Firebase Console > Authentication > Sign-in method.',
    'auth/unauthorized-domain': 'Domain not authorized. Add your current domain in Firebase Console > Authentication > Settings > Authorized domains.',
    'auth/popup-blocked': 'Sign-in popup was blocked by your browser. Please allow popups for this site.',
    'auth/popup-closed-by-user': 'Sign-in popup was closed before completing. Please try again.',
    'auth/cancelled-popup-request': 'Popup sign-in was cancelled.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/invalid-credential': 'Invalid credentials. Please check your email and password.',
    'auth/network-request-failed': 'Network error. Please check your internet connection.',
    'auth/internal-error': 'Firebase configuration error. Check your Firebase settings.',
  };

  if (code && messages[code]) {
    return messages[code];
  }

  if (rawMessage) {
    return rawMessage.replace(/^Firebase:\s*/i, '');
  }

  return 'An unexpected error occurred. Please try again.';
}
