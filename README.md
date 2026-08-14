# LibriVerse — Library Management System
### Semester Project for Software Validation & Verification

A full-stack, enterprise-grade **Library Management System** built with **React, TypeScript, Vite, Tailwind CSS**, and **Firebase (Authentication & Cloud Firestore Database)**.

---

## 🌟 Key Features & Implemented Modules

1. **Authentication Module**
   - User Registration with password confirmation, email format validation, and minimum character length enforcement.
   - User Login with real-time Firebase Authentication token verification and error feedback.
   - Protected Routes: unauthenticated users are restricted from viewing catalog and patron records.
   - 1-Click Demo Librarian login for rapid classroom and evaluator demonstration.
   - Synchronized User Profile in Firestore `users/{uid}` collection.

2. **Dashboard Module**
   - 5 Real-Time dynamically computed statistics from Firestore:
     - **Total Book Titles & Physical Inventory Copies**
     - **Available Copies in Stock**
     - **Active Issued Books Count**
     - **Registered Patrons (Students & Faculty)**
     - **Overdue Books Alert Counter**
   - Recent Circulation Activity list (latest issues & returns).
   - Recent Books Added feed.
   - Quick Action buttons: Add Book, Add Member, Issue Book, and Populate Demo Data.

3. **Books Management Module (Full CRUD)**
   - **Create**: Add new book with Title, Author, ISBN, Category, Publisher, Year, Quantity, Available Copies, Shelf Location, and Summary.
   - **Read**: Real-time reactive data table with responsive layout and live stock badges.
   - **Update**: Edit existing book document in Firestore with immediate UI synchronization.
   - **Delete**: Permanent deletion with two-step confirmation modal to prevent accidental data loss.
   - **Search & Filter**: Real-time search across Title, Author, ISBN, Category, and Shelf, plus category and availability filter dropdowns.
   - **Book Details**: Comprehensive modal displaying full catalog metadata and circulation history.

4. **Members Directory Module (Full CRUD)**
   - **Create**: Register new student, faculty, or general library patrons.
   - **Read**: View active and inactive members with custom ID badges.
   - **Update**: Modify patron contact details, department address, membership level, and status.
   - **Delete**: Safely delete member profiles after confirmation.
   - **Search**: Search across Name, Member ID, Email, Phone number, and Department.

5. **Issue & Return Circulation Module**
   - **Atomic Issue Transaction**:
     - Live stock verification (prevents issuing books with 0 available copies).
     - Decrements `availableCopies` in the `books` document.
     - Creates issue document in `issues` collection with `Issued` status.
     - Auto-calculates return due dates (14 days for Students, 30 days for Faculty).
   - **Atomic Return Transaction**:
     - Sets `returnDate` and updates status to `Returned`.
     - Automatically increments `availableCopies` in the `books` collection.
   - **Dynamic Overdue Tracking**: Real-time evaluation against current system calendar date.
   - **Tabbed Views**: Filter by Active Borrowings, Overdue Only, Returned History, and All Logs.

6. **Software V&V Test Panel (Academic Feature)**
   - Built-in automated verification runner testing IEEE-aligned test cases (Authentication Integrity, Stock Invariant, Transaction Conservation, Schema Validation, and Dynamic Overdue Computation) live against Cloud Firestore.

7. **Profile & System Module**
   - Update librarian display name.
   - Inspect Firebase project IDs, database configuration, and connection status.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Motion, Canvas-Confetti.
- **Backend / Database**: Google Firebase Authentication, Cloud Firestore Real-time Database.
- **Security**: Firestore Security Rules with authenticated access constraints.

---

## 🚀 Installation & Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18.0 or higher)
- `npm` or `bun`

### 1. Download & Open Project
Clone or extract the project repository into your local machine and open a terminal in the project root.

```bash
cd library-management-system
```

### 2. Install Dependencies
Run:
```bash
npm install
```

### 3. Firebase Configuration
The project is pre-configured with Google AI Studio Cloud Firestore integration.
If running independently on your own Firebase project:
1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password provider).
3. Create a **Firestore Database** in test/production mode.
4. Copy your web app config and paste the values into `.env` (copied from `.env.example`):

```env
VITE_FIREBASE_API_KEY="your_api_key"
VITE_FIREBASE_AUTH_DOMAIN="your_project_id.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your_project_id"
VITE_FIREBASE_STORAGE_BUCKET="your_project_id.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your_messaging_sender_id"
VITE_FIREBASE_APP_ID="your_app_id"
VITE_FIREBASE_DATABASE_ID="(default)"
```

### 4. Deploy Firestore Security Rules
Deploy the included `firestore.rules` file to your Firebase project:
```bash
firebase deploy --only firestore:rules
```

### 5. Start the Development Server
```bash
npm run dev
```
Open your browser and navigate to: **`http://localhost:3000`**

---

## 🎓 University Live Demonstration Guide (10 Demo Flows)

Follow this sequence during your university presentation:

1. **Demo Flow 1 — Registration**: Click "Register an account", fill in a name, email, password, and click "Create Account". Show user authenticated in Firebase.
2. **Demo Flow 2 — Login**: Log in using your registered credentials or the 1-click Demo Librarian button to enter the Dashboard.
3. **Demo Flow 3 — Add Book**: Navigate to **Books Catalog** → Click **Add New Book** → Enter title (e.g., *"Software Validation & Testing"*), author, ISBN, and quantity (e.g. 5) → Save. Notice immediate appearance in table and Dashboard statistics update.
4. **Demo Flow 4 — Search**: In the Books search bar, type the book title or ISBN → Verify instant filtering.
5. **Demo Flow 5 — Edit Book**: Click the **Edit** icon on the book → Change the shelf location or title → Save → Notice real-time update in Firestore.
6. **Demo Flow 6 — Member Management**: Go to **Members Directory** → Add a new member (e.g., student *"Ali Khan"*) → View member details.
7. **Demo Flow 7 — Issue Book**: Go to **Issue / Return** (or click Issue on a book) → Select the book and member → Confirm → Watch confetti and notice **Available Copies** decrement by 1 in the book catalog.
8. **Demo Flow 8 — Return Book**: In the **Active Borrowings** tab, click **Return Book** → Confirm return → Notice status change to `Returned` and **Available Copies** increment by 1 in the books table.
9. **Demo Flow 9 — Automated V&V Test Suite**: Open **V&V Test Suite** in the sidebar → Click **Run Live Verification Tests** → Watch test cases execute against the live database with green PASS indicators.
10. **Demo Flow 10 — Logout & Persistence**: Click **Sign Out** → Refresh the browser → Log back in → Verify all records, books, members, and issue transactions remain intact in Cloud Firestore.

---

## 🔒 Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }

    match /users/{userId} {
      allow read, write: if isAuthenticated();
    }

    match /books/{bookId} {
      allow read, write: if isAuthenticated();
    }

    match /members/{memberId} {
      allow read, write: if isAuthenticated();
    }

    match /issues/{issueId} {
      allow read, write: if isAuthenticated();
    }
  }
}
```

---

## 🧪 Manual Testing & Validation Checklist

- [x] **Client-Side Form Validation**: Empty fields, malformed emails, and invalid numbers are flagged with clear messages.
- [x] **Zero-Stock Prevention**: Books with 0 copies cannot be issued.
- [x] **Negative Quantity Prevention**: Quantities cannot be negative or lower than issued counts.
- [x] **Real-Time Data Sync**: Multi-tab updates reflect without manual page refreshes.
- [x] **Two-Step Deletions**: Deletion requires explicit user confirmation via dialogs.
- [x] **Mobile Responsiveness**: Adaptive layouts across desktop, tablet, and mobile screens.
