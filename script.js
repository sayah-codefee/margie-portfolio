
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp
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
const db = getFirestore(app);

const feedbackForm = document.getElementById("feedbackForm");
const feedbackList = document.getElementById("feedbackList");
const feedbackStatus = document.getElementById("feedbackStatus");

// SAVE FEEDBACK
feedbackForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("visitorName").value.trim();
    const rating = Number(document.getElementById("visitorRating").value);
    const message = document.getElementById("visitorMessage").value.trim();

    if (!name || !rating || !message) {
        feedbackStatus.textContent = "Please complete all fields.";
        return;
    }

    const submitButton = feedbackForm.querySelector("button[type='submit']");
    submitButton.disabled = true;
    feedbackStatus.textContent = "Submitting feedback...";

    try {
        await addDoc(collection(db, "feedback"), {
            name: name,
            rating: rating,
            message: message,
            createdAt: serverTimestamp()
        });

        feedbackStatus.textContent = "Thank you! Your feedback has been saved.";
        feedbackForm.reset();

        await loadFeedback();

    } catch (error) {
        console.error("Error saving feedback:", error);
        feedbackStatus.textContent = "Unable to submit feedback. Please try again.";
    } finally {
        submitButton.disabled = false;
    }
});

// DISPLAY FEEDBACK
async function loadFeedback() {
    feedbackList.innerHTML = "<p class='text-center'>Loading comments...</p>";

    try {
        const feedbackQuery = query(
            collection(db, "feedback"),
            orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(feedbackQuery);

        feedbackList.innerHTML = "";

        if (snapshot.empty) {
            feedbackList.innerHTML =
                "<p class='text-center'>No comments yet. Be the first to leave feedback!</p>";
            return;
        }

        snapshot.forEach(function(documentSnapshot) {
            const feedback = documentSnapshot.data();

            const date = feedback.createdAt
                ? feedback.createdAt.toDate().toLocaleString()
                : "Just now";

            const stars = "★".repeat(feedback.rating) +
                          "☆".repeat(5 - feedback.rating);

            const card = document.createElement("div");
            card.className = "col-md-6";

            const box = document.createElement("div");
            box.className = "card custom-card h-100";

            const body = document.createElement("div");
            body.className = "card-body p-4";

            const name = document.createElement("h5");
            name.className = "mb-2";
            name.textContent = feedback.name;

            const rating = document.createElement("div");
            rating.className = "feedback-stars mb-2";
            rating.textContent = stars;

            const comment = document.createElement("p");
            comment.className = "feedback-comment mb-3";
            comment.textContent = feedback.message;

            const time = document.createElement("small");
            time.className = "feedback-date";
            time.textContent = date;

            body.append(name, rating, comment, time);
            box.appendChild(body);
            card.appendChild(box);
            feedbackList.appendChild(card);
        });

    } catch (error) {
        console.error("Error loading feedback:", error);
        feedbackList.innerHTML =
            "<p class='text-center'>Unable to load comments. Please try again.</p>";
    }
}

// LOAD SAVED COMMENTS WHEN THE WEBSITE OPENS
loadFeedback();
