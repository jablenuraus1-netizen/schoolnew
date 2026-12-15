import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, signOutUser, clearDriveAccessToken } from '../lib/firebase';

export type UserRole = 'admin' | 'staff' | 'teacher' | 'worker' | 'student' | 'parent';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  loading: boolean;
  signOut: () => Promise<void>;
  setRole: (role: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: 'admin',
  loading: true,
  signOut: async () => {},
  setRole: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRoleState] = useState<UserRole>('admin');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            const data = userSnap.data();
            if (data.role && ['admin', 'staff', 'teacher', 'worker', 'student', 'parent'].includes(data.role)) {
              setRoleState(data.role as UserRole);
            }
          } else {
            // Default new user to admin or allow test assignment
            const defaultRole: UserRole = 'admin';
            await setDoc(userDocRef, { role: defaultRole, email: currentUser.email, updatedAt: new Date().toISOString() }, { merge: true });
            setRoleState(defaultRole);
          }
        } catch (e) {
          console.error('Error fetching user role:', e);
          setRoleState('admin');
        }
      } else {
        setRoleState('admin');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      clearDriveAccessToken();
      localStorage.removeItem('gemrus_user_role');
      localStorage.removeItem('gemrus_drive_last_saved');
      // clear cached user language preference but keep device-level lang if desired
      localStorage.removeItem('gemrus_lang_user_override');
      await signOutUser();
      setUser(null);
      setRoleState('admin');
      window.location.reload();
    } catch (e) {
      console.error('Sign out error:', e);
    }
  };

  const updateRole = async (newRole: UserRole) => {
    setRoleState(newRole);
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid), { role: newRole, updatedAt: new Date().toISOString() }, { merge: true });
      } catch (e) {
        console.error('Failed to update role in firestore:', e);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, signOut: handleSignOut, setRole: updateRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
