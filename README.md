# HB+ Authentication App

**Developer:** Utkarsh Singh

---

## Overview

HB+ Authentication App is a cross-platform React Native application built with Expo that implements Firebase Google OAuth 2.0 authentication with strict domain-restriction enforcement. The application enforces a security gateway that permits access exclusively to users with `@hbplus.fit` email addresses, immediately rejecting and revoking tokens for unauthorized domains.

---

## Deployment

* **Live Web App:** [https://hbplus-auth-utkarsh.netlify.app/]

---

## Tech Stack

* **React Native (Expo)** - Cross-platform mobile and web framework
* **Firebase Authentication** - Google OAuth 2.0 provider
* **Firestore** - NoSQL database for user data and role management

---

## Cross-Platform Compliance & Mobile Emulation

As requested, this project utilizes a single, universal codebase that compiles and runs successfully on Web, iOS, and Android platforms via Expo.

* **UI & Routing Architecture:** All React components, styling (`StyleSheet`), and routing logic are 100% cross-platform compatible. If run on an Android or iOS emulator, the application renders natively and responsively without crashing.

* **Authentication Scope (Web vs. Native):** Due to the scope of this assignment, Google OAuth was implemented using Firebase's `signInWithPopup` method, which is optimized for Web. 

* **Mobile Emulator Behavior:** To ensure app stability, if the "Continue with Google" button is pressed on a native mobile emulator, the application gracefully catches the platform limitation and displays an error state, rather than crashing. Fully supporting native Google Sign-In would require provisioning separate Android/iOS Client IDs in Google Cloud Platform and implementing `expo-auth-session`, which was deemed outside the scope of this web-focused Auth demonstration.

---

## Setup Instructions

1. Clone the repository:

`git clone [YOUR_REPO_URL]`

2. Navigate into the project:

`cd hbplus-auth-app`

3. Install dependencies:

`npm install`

4. **Configure Firebase (Required for Local Run):**
   - Create a new project at [console.firebase.google.com](https://console.firebase.google.com/).
   - Navigate to **Authentication** > **Sign-in method** > Enable **Google**.
   - Navigate to **Firestore Database** > **Create database** (Start in Test Mode).
   - Go to **Project Settings** > **General** > Add a "Web App" to generate your Firebase config keys.
   - Open `firebaseConfig.js` in this project and replace the placeholder credentials with your actual Firebase config object.
   - *Crucial:* Ensure `localhost` is added to your "Authorized domains" list within the Firebase Authentication settings.
   
5. Start the development server:

`npm run web`

---

## Authentication Flow & Security

The application implements a "Trust but Verify" security model:

1. **Login Screen Validation**: When a user attempts to sign in via Google OAuth, the `LoginScreen.js` component immediately validates the email domain.

2. **Instant Rejection**: If the email does not end with `@hbplus.fit` (e.g., `@gmail.com`), the application calls `signOut(auth)` to revoke the session token, blocks React state updates, and displays an error message.

3. **App-Level Route Protection**: The `App.js` component subscribes to Firebase's `onAuthStateChanged` listener and performs a secondary domain check. This ensures that even if a user bypasses the login screen, they cannot access the Dashboard route without a valid `@hbplus.fit` email.

---

## Bonus Features Implemented

* **Firestore Integration:** Upon successful authentication, user data is stored in Firestore with fields: `email`, `role`, and `createdAt`. Users can also update their display name via an in-app modal using `updateDoc()`.

* **Role-Based Access Control:** 
- **Admin Role:** Users with emails `people@hbplus.fit` or `admin@hbplus.fit` are automatically assigned the "Admin" role, revealing the Admin Control Panel.
- **User Role:** All other `@hbplus.fit` users receive the standard Dashboard view.

---

## Testing Instructions

### Testing Domain Restriction

1. Launch the application (`npm run web`) and click "Continue with Google".
2. Sign in using a non-`@hbplus.fit` email (e.g., `@gmail.com`).
3. **Expected Behavior**: The app will immediately revoke the token and display the restriction error. You will not be able to access the Dashboard.

### Testing Admin Role (Local Code Change)

By default, the system grants Admin access to `people@hbplus.fit` and `admin@hbplus.fit`. **To test the Admin UI locally using your own `@hbplus.fit` account:**

1. Open `screens/LoginScreen.js`.
2. Locate the role assignment logic:

`const role = (user.email === 'people@hbplus.fit' || user.email === 'admin@hbplus.fit') ? 'Admin' : 'User';`

3. Temporarily replace one of the emails with your own, save, and log in to view the Admin Control Panel.

### Testing User Role

1. Sign in using any standard `@hbplus.fit` email.
2. **Expected Behavior**: You will be redirected to the Dashboard, the role badge will display "User", and standard session metrics will be shown.

---

## Project Structure

```text
hbplus-auth-app/
├── App.js                    # Root component with auth state management
├── firebaseConfig.js         # Firebase initialization and exports
├── screens/
│   ├── LoginScreen.js        # Google OAuth login with domain validation
│   └── DashboardScreen.js    # Role-based dashboard with Firestore integration
├── package.json              # Dependencies and scripts
└── README.md
```
