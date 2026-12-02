let ratings = {
    teaching: 0,
    communication: 0,
    interaction: 0
};

let feedbackList = JSON.parse(
    localStorage.getItem("feedbackList") || "[]"
);

// Star rating system
document.querySelectorAll(".stars").forEach(group => {

    let stars = group.querySelectorAll("span");
    let type = group.dataset.rating;

    stars.forEach((star, index) => {

        star.addEventListener("click", function() {

            ratings[type] = index + 1;

            stars.forEach((s, i) => {
                s.classList.toggle("active", i <= index);
            });

        });

    });

});

// Form submission
document.getElementById("feedbackForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    let student = document.getElementById("student").value;
    let regno = document.getElementById("regno").value;
    let course = document.getElementById("course").value;
    let faculty = document.getElementById("faculty").value;
    let suggestion = document.getElementById("suggestion").value;
    let anonymous = document.getElementById("anonymous").checked;

    let message = document.getElementById("message");

    if (Object.values(ratings).some(r => r === 0)) {
        message.style.color = "red";
        message.innerText = "Please select all star ratings.";
        return;
    }

    // Prevent duplicate submissions in this browser
    let duplicate = feedbackList.some(item =>
        item.regno === regno &&
        item.course === course &&
        item.faculty === faculty
    );

    if (duplicate) {
        message.style.color = "red";
        message.innerText = "You have already submitted this feedback.";
        return;
    }

    let average = (
        ratings.teaching +
        ratings.communication +
        ratings.interaction
    ) / 3;

    let feedback = {
        student: anonymous ? "Anonymous" : student,
        regno: regno,
        course: course,
        faculty: faculty,
        suggestion: suggestion,
        ratings: {...ratings},
        average: average
    };

    feedbackList.push(feedback);

    localStorage.setItem(
        "feedbackList",
        JSON.stringify(feedbackList)
    );

    message.style.color = "green";
    message.innerText = "Thank you! Feedback submitted successfully.";

    this.reset();

    ratings = {
        teaching: 0,
        communication: 0,
        interaction: 0
    };

    document.querySelectorAll(".stars span").forEach(star => {
        star.classList.remove("active");
    });

    showDashboard();
});

// Dashboard
function showDashboard() {

    document.getElementById("total").innerText =
        feedbackList.length;

    let average = 0;

    if (feedbackList.length > 0) {

        let total = feedbackList.reduce(
            (sum, item) => sum + item.average, 0
        );

        average = total / feedbackList.length;
    }

    document.getElementById("average").innerText =
        average.toFixed(1);

    let results = document.getElementById("results");

    if (feedbackList.length === 0) {
        results.innerText = "No feedback submitted yet.";
        return;
    }

    results.innerHTML = "";

    feedbackList.slice().reverse().forEach(item => {

        let div = document.createElement("div");
        div.className = "feedback-item";

        let title = document.createElement("strong");
        title.textContent = item.course + " - " + item.faculty;

        let detail = document.createElement("p");
        detail.textContent =
            item.student + " | Rating: " +
            item.average.toFixed(1) + "/5";

        let suggestion = document.createElement("p");
        suggestion.textContent =
            "Suggestion: " + (item.suggestion || "None");

        div.append(title, detail, suggestion);
        results.appendChild(div);

    });
}

showDashboard();
