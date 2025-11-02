import { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  updateProfile,
  fetchSignInMethodsForEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const AuthContext = createContext({});

const SIGN_IN_METHOD_LABELS = {
  password: 'email y contraseña',
  'google.com': 'Google',
  'facebook.com': 'Facebook',
  'github.com': 'GitHub',
  'apple.com': 'Apple'
};

const getSignInMethodLabel = (method) => SIGN_IN_METHOD_LABELS[method] || method;

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Registrar usuario
  const signup = async (email, password, displayName) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Actualizar perfil
      await updateProfile(user, { displayName });

      // Crear documento de usuario en Firestore
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        displayName: displayName,
        createdAt: new Date(),
        settings: {
          currency: 'MXN',
          locale: 'es-MX',
          theme: 'light',
          notifications: true
        },
        stats: {
          totalExpenses: 0,
          totalIncome: 0,
          level: 1,
          xp: 0,
          currentStreak: 0,
          longestStreak: 0
        }
      });

      // Las categorías predeterminadas ya están en el código
      // No necesitamos guardarlas en Firestore

      return user;
    } catch (error) {
      console.error('Error en signup:', error);
      throw error;
    }
  };

  // Login con email
  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  // Login con Google
  const loginWithGoogle = async (useRedirect = false) => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });

      let user;

      if (useRedirect) {
        // Use redirect method (more reliable on mobile)
        await signInWithRedirect(auth, provider);
        return; // The redirect will happen, user data will be handled in useEffect
      } else {
        // Use popup method (better UX on desktop)
        const result = await signInWithPopup(auth, provider);
        user = result.user;
      }

      // Verificar si es usuario nuevo
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        // Crear documento para usuario nuevo
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          createdAt: new Date(),
          settings: {
            currency: 'MXN',
            locale: 'es-MX',
            theme: 'light',
            notifications: true
          },
          stats: {
            totalExpenses: 0,
            totalIncome: 0,
            level: 1,
            xp: 0,
            currentStreak: 0,
            longestStreak: 0
          }
        });
      }

      return user;
    } catch (error) {
      console.error('Error en login con Google:', error);

      // Handle popup blocked error
      if (error.code === 'auth/popup-blocked') {
        console.log('Popup bloqueado, intentando con redirect...');
        return loginWithGoogle(true);
      }

      if (error.code === 'auth/account-exists-with-different-credential') {
        const email = error.customData?.email;
        let friendlyMessage =
          'Este correo ya está registrado con otro método. Inicia sesión con ese método y añade Google como proveedor adicional desde tu configuración.';

        if (email) {
          try {
            const signInMethods = await fetchSignInMethodsForEmail(auth, email);
            if (signInMethods.length > 0) {
              const primaryMethod = signInMethods[0];
              const methodLabel = getSignInMethodLabel(primaryMethod);
              friendlyMessage =
                primaryMethod === 'password'
                  ? `Este correo ya está registrado con ${methodLabel}. Inicia sesión con tu email y contraseña y después añade Google como proveedor adicional desde tu configuración.`
                  : `Este correo ya está registrado con ${methodLabel}. Inicia sesión con ese método y después añade Google como proveedor adicional desde tu configuración.`;
            }
          } catch (methodError) {
            console.error('Error obteniendo métodos de inicio de sesión:', methodError);
          }
        }

        const friendlyError = new Error(friendlyMessage);
        friendlyError.code = error.code;
        friendlyError.customData = error.customData;
        throw friendlyError;
      }

      throw error;
    }
  };

  // Cerrar sesión
  const logout = () => {
    return signOut(auth);
  };

  // Listener de cambios de autenticación
  useEffect(() => {
    // Handle redirect result
    const handleRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          const user = result.user;
          // Check if user document exists
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (!userDoc.exists()) {
            // Create document for new user
            await setDoc(doc(db, 'users', user.uid), {
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              createdAt: new Date(),
              settings: {
                currency: 'MXN',
                locale: 'es-MX',
                theme: 'light',
                notifications: true
              },
              stats: {
                totalExpenses: 0,
                totalIncome: 0,
                level: 1,
                xp: 0,
                currentStreak: 0,
                longestStreak: 0
              }
            });
          }
        }
      } catch (error) {
        console.error('Error handling redirect result:', error);
      }
    };

    handleRedirectResult();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        // Cargar perfil del usuario
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserProfile(userDoc.data());
        }
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    loading,
    signup,
    login,
    loginWithGoogle,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
