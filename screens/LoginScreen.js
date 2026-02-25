import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Linking } from 'react-native';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    if (Platform.OS !== 'web') {
      setError('Google Sign-In with popup is only supported on web. Please use Expo Go or configure native authentication.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (!user.email || !user.email.endsWith('@hbplus.fit')) {
        await signOut(auth);
        setError('Access restricted. Please login using your official domain email.');
        setLoading(false);
        return;
      }

      // Calculate role immediately
      const role = (user.email === 'people@hbplus.fit' || user.email === 'admin@hbplus.fit') ? 'Admin' : 'User';

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        // Create user document with calculated role
        await setDoc(userDocRef, {
          email: user.email,
          role: role,
          createdAt: new Date().toISOString(),
        });
      }

      // Wait a moment to ensure Firestore write completes before navigation
      await new Promise(resolve => setTimeout(resolve, 100));
      
      setLoading(false);
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'An error occurred during login.');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <Text style={styles.logo}>HB+</Text>
      </View>

      <View style={styles.centerContent}>
        <Text style={styles.heading}>Welcome to HB+</Text>
        <Text style={styles.subtext}>Your journey to better health starts here</Text>

        <View style={styles.actionArea}>
          {loading ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="#9D4A30" />
              <Text style={styles.loadingText}>Authenticating...</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.loginButton} onPress={handleGoogleLogin}>
              <Text style={styles.loginButtonText}>Continue with Google</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.noteText}>
            Note: Only @hbplus.fit emails are allowed{'\n'}
          </Text>

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerHelp}>
          Need Help?{' '}
          <TouchableOpacity onPress={() => Linking.openURL('mailto:info@hbplus.fit')}>
            <Text style={styles.footerLink}>Contact Support</Text>
          </TouchableOpacity>
        </Text>
        <Text style={styles.footerTerms}>
          By continuing, you accept our Terms of Service{'\n'}
          and{' '}
          <TouchableOpacity onPress={() => Linking.openURL('https://hbplus.fit/privacy')}>
            <Text style={styles.footerLink}>Privacy Policy</Text>
          </TouchableOpacity>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    justifyContent: 'space-between',
  },
  topSection: {
    paddingTop: 80,
    alignItems: 'center',
  },
  logo: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#9D4A30',
    letterSpacing: 2,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#222222',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtext: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 40,
  },
  actionArea: {
    width: '100%',
    alignItems: 'center',
  },
  loginButton: {
    backgroundColor: '#9D4A30',
    borderRadius: 12,
    paddingVertical: 16,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
    marginBottom: 16,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loaderContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666666',
  },
  noteText: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 18,
  },
  errorBanner: {
    backgroundColor: '#FCE8E6',
    borderColor: '#D93025',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
    marginTop: 10,
  },
  errorText: {
    color: '#D93025',
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center',
  },
  footer: {
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  footerHelp: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
    textAlign: 'center',
  },
  footerLink: {
    color: '#9D4A30',
    fontWeight: '600',
  },
  footerTerms: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 18,
  },
});
