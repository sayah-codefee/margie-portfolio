
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    getDocs,
    query,
    orderBy,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyCwPT7C1m_9T3C-dVgyBcQIEOobgyLh9hc",
    authDomain: "margie-portfolio.firebaseapp.com",
    projectId: "margie-portfolio",
    storageBucket: "margie-portfolio.firebasestorage.app",
    messagingSenderId: "733043664430",
    appId: "1:733043664430:web:6ca59844c17586bfdee1bf",
    measurementId: "G-0L5Q3DE5ZQ"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// AUTHORIZED ADMIN UID
const ADMIN_UID = "LrvMEpcY5tP8EMy7jzCM3qdvLfV2";

// HTML ELEMENTS
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const loginForm = document.getElementById("loginForm");
const loginStatus = document.getElementById("loginStatus");
const logoutButton = document.getElementById("logoutButton");
const feedbackList = document.getElementById("adminFeedbackList");
const dashboardStatus = document.getElementById("dashboardStatus");

// ADMIN LOGIN
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    const button = loginForm.querySelector("button");

    button.disabled = true;
    loginStatus.textContent = "Logging in...";

    try {
        const result = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        if (result.user.uid !== ADMIN_UID) {
            await signOut(auth);
            loginStatus.textContent = "This account is not authorized.";
            return;
        }

        loginStatus.textContent = "Login successful!";

    } catch (error) {
        console.error("Login error:", error);
        loginStatus.textContent = "Invalid email or password.";
    } finally {
        button.disabled = false;
    }
});

// CHECK ADMIN LOGIN STATUS
onAuthStateChanged(auth, async function(user) {

    if (user && user.uid === ADMIN_UID) {
        loginSection.hidden = true;
        dashboardSection.hidden = false;

        await loadAdminFeedback();

    } else {
        loginSection.hidden = false;
        dashboardSection.hidden = true;

        if (user) {
            await signOut(auth);
            loginStatus.textContent = "Unauthorized account.";
        }
    }
});

// LOAD FEEDBACK FROM FIRESTORE
async function loadAdminFeedback() {

    feedbackList.textContent = "Loading feedback...";
    dashboardStatus.textContent = "";

    try {
        const feedbackQuery = query(
            collection(db, "feedback"),
            orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(feedbackQuery);

        feedbackList.replaceChildren();

        const total = snapshot.size;
        let ratingTotal = 0;

        snapshot.forEach(function(item) {
            const feedback = item.data();
            ratingTotal += Number(feedback.rating) || 0;
        });

        const average = total > 0
            ? (ratingTotal / total).toFixed(1)
            : "0.0";

        document.getElementById("totalFeedback").textContent = total;
        document.getElementById("averageRating").textContent =
            average + " ★";

        if (snapshot.empty) {
            feedbackList.textContent = "No feedback submitted yet.";
            return;
        }

        snapshot.forEach(function(item) {

            const feedback = item.data();

            const cardColumn = document.createElement("div");
            cardColumn.className = "col-md-6";

            const card = document.createElement("div");
            card.className = "admin-feedback-card";

            const name = document.createElement("h5");
            name.textContent = feedback.name || "Anonymous";

            const stars = document.createElement("div");
            stars.className = "admin-stars mb-2";

            const ratingValue = Math.max(
                0,
                Math.min(5, Number(feedback.rating) || 0)
            );

            stars.textContent =
                "★".repeat(ratingValue) +
                "☆".repeat(5 - ratingValue);

            const comment = document.createElement("p");
            comment.className = "admin-comment";
            comment.textContent = feedback.message || "";

            const date = document.createElement("small");
            date.className = "admin-date d-block mb-3";

            date.textContent = feedback.createdAt
                ? feedback.createdAt.toDate().toLocaleString()
                : "Date unavailable";

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async function() {

                const confirmed = confirm(
                    "Are you sure you want to delete this feedback?"
                );

                if (!confirmed) return;

                deleteButton.disabled = true;

                try {
                    await deleteDoc(doc(db, "feedback", item.id));
                    await loadAdminFeedback();

                } catch (error) {
                    console.error("Delete error:", error);
                    dashboardStatus.textContent =
                        "Unable to delete feedback. Please try again.";
                    deleteButton.disabled = false;
                }
            });

            card.append(
                name,
                stars,
                comment,
                date,
                deleteButton
            );

            cardColumn.appendChild(card);
            feedbackList.appendChild(cardColumn);
        });

    } catch (error) {
        console.error("Error loading feedback:", error);
        feedbackList.textContent = "Unable to load feedback.";
        dashboardStatus.textContent =
            "Please check your Firebase connection and Firestore rules.";
    }
}

// ADMIN LOGOUT
logoutButton.addEventListener("click", async function() {

    try {
        await signOut(auth);
        loginForm.reset();
        loginStatus.textContent = "You have logged out.";

    } catch (error) {
        console.error("Logout error:", error);
    }
});
