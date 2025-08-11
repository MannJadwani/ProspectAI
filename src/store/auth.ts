import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getFirebaseAuth } from "@/lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

type AuthUser = {
  email: string;
  name?: string;
};

type AuthState = {
  user?: AuthUser;
  isAuthenticated: boolean;
  login: (email: string, _password: string) => Promise<boolean>;
  signup: (name: string, email: string, _password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: undefined,
      isAuthenticated: false,
      login: async (email, password) => {
        const auth = getFirebaseAuth();
        await signInWithEmailAndPassword(auth, email, password);
        const u = auth.currentUser;
        set({ user: u ? { email: u.email || email, name: u.displayName || undefined } : { email }, isAuthenticated: true });
        return true;
      },
      signup: async (name, email, password) => {
        const auth = getFirebaseAuth();
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (cred.user && name) {
          await updateProfile(cred.user, { displayName: name });
        }
        set({ user: { email, name }, isAuthenticated: true });
        return true;
      },
      loginWithGoogle: async () => {
        const auth = getFirebaseAuth();
        const provider = new GoogleAuthProvider();
        const cred = await signInWithPopup(auth, provider);
        const u = cred.user;
        set({ user: { email: u.email || "", name: u.displayName || undefined }, isAuthenticated: true });
        return true;
      },
      logout: async () => {
        const auth = getFirebaseAuth();
        await signOut(auth);
        set({ user: undefined, isAuthenticated: false });
      },
    }),
    { name: "prospectai_auth" }
  )
);


