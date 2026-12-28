import { Capacitor } from '@capacitor/core';
import {
  Auth,
  GithubAuthProvider,
  GoogleAuthProvider,
  UserCredential,
  signInWithCredential,
  signInWithPopup,
} from 'firebase/auth';

/**
 * Signs in with a social provider using native Credential Manager / Google Sign-In
 * on Capacitor Android/iOS (avoiding blocked OAuth popups in WebViews), and falls back
 * to Firebase Auth popups on the web.
 */
export async function signInWithSocialProvider(
  auth: Auth,
  providerType: 'google' | 'github'
): Promise<UserCredential> {
  if (Capacitor.isNativePlatform() && providerType === 'google') {
    const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
    const result = await FirebaseAuthentication.signInWithGoogle();
    const idToken = result.credential?.idToken;
    if (!idToken) {
      throw new Error('Google Sign-In did not return an ID token.');
    }
    const credential = GoogleAuthProvider.credential(idToken);
    return signInWithCredential(auth, credential);
  }

  const provider = providerType === 'google'
    ? new GoogleAuthProvider()
    : new GithubAuthProvider();
  return signInWithPopup(auth, provider);
}
