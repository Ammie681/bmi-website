// ======================================
// BULLETPROOF PAGE PROTECTION
// ======================================

(function () {

    // get current page filename
    let currentPage = window.location.pathname.split("/").pop();

    // fix Netlify root path
    if (!currentPage || currentPage === "") {
        currentPage = "index.html";
    }

    // allowed public pages
    const publicPages = ["index.html", "register.html"];

    // check login status
    const loggedInUser = localStorage.getItem("username");

    // ONLY redirect if NOT logged in AND trying to access private page
    if (!loggedInUser && !publicPages.includes(currentPage)) {

        window.location.href = "index.html";
        return;

    }

})();

// Run protection AFTER page loads
protectPage();

// ======================================
// REGISTER USER
// ======================================

function registerUser() {

    let usernameInput = document.getElementById("regUsername");
    let passwordInput = document.getElementById("regPassword");
    let displayInput = document.getElementById("regDisplayName");
    let errorMsg = document.getElementById("regError");

    if (!usernameInput) return;

    let newUsername = usernameInput.value.trim();
    let password = passwordInput.value;
    let displayName = displayInput.value.trim() || newUsername;

    if (!newUsername || !password) {
        errorMsg.innerText = "Username and password are required.";
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.includes(newUsername)) {
        errorMsg.innerText = "Username already exists.";
        return;
    }

    users.push(newUsername);

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("password_" + newUsername, password);
    localStorage.setItem("displayName_" + newUsername, displayName);

    alert("Account created successfully! Please login.");

    window.location.href = "index.html";
}


// ======================================
// LOGIN USER
// ======================================

function loginUser() {

    let usernameInput = document.getElementById("loginUsername");
    let passwordInput = document.getElementById("loginPassword");
    let errorMsg = document.getElementById("loginError");

    if (!usernameInput) return;

    let loginUsername = usernameInput.value.trim();
    let password = passwordInput.value;

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (!users.includes(loginUsername)) {

        errorMsg.innerText = "User not found.";
        return;

    }

    let storedPassword = localStorage.getItem("password_" + loginUsername);

    if (storedPassword !== password) {

        errorMsg.innerText = "Incorrect password.";
        return;

    }

    localStorage.setItem("username", loginUsername);

    let displayName =
        localStorage.getItem("displayName_" + loginUsername)
        || loginUsername;

    localStorage.setItem("displayName", displayName);

    window.location.href = "bmi.html";
}


// ======================================
// SHOW WELCOME MESSAGE (BMI PAGE)
// ======================================

let welcomeElement = document.getElementById("welcomeUser");

if (welcomeElement) {

    let displayName =
        localStorage.getItem("displayName")
        || username;

    welcomeElement.innerText =
        "Hello " + displayName + ", let’s check your health balance.";

}


// ======================================
// CALCULATE BMI
// ======================================

function calculateBMI() {

    let weight = parseFloat(document.getElementById("weight").value);
    let height = parseFloat(document.getElementById("height").value);

    if (!weight || !height) {

        alert("Enter valid weight and height.");
        return;

    }

    let bmi =
        (weight / (height * height)).toFixed(2);

    let numericBMI = parseFloat(bmi);

    let category = "";
    let encouragement = "";
    let color = "";


    if (numericBMI < 18.5) {

        category = "Underweight";
        color = "#ef6c00";
        encouragement =
        "Your BMI is below the healthy range. With proper nutrition and care, balance is achievable.";

    }
    else if (numericBMI <= 25) {

        category = "Normal Weight";
        color = "#2e7d32";
        encouragement =
        "Excellent! Your BMI is within the healthy range. Keep maintaining your lifestyle.";

    }
    else if (numericBMI <= 30) {

        category = "Overweight";
        color = "#f9a825";
        encouragement =
        "Your BMI is slightly above the healthy range. Small consistent habits can help.";

    }
    else {

        category = "Obese";
        color = "#c62828";
        encouragement =
        "Your BMI is above the healthy range. Progress happens step by step.";

    }


    // Save result
    localStorage.setItem("bmiValue", bmi);
    localStorage.setItem("category", category);
    localStorage.setItem("encouragement", encouragement);
    localStorage.setItem("color", color);


    // Save user history
    let username = localStorage.getItem("username");
    let historyKey = "history_" + username;

    let history =
        JSON.parse(localStorage.getItem(historyKey)) || [];

    history.push({

        bmi: bmi,
        category: category,
        date: new Date().toLocaleString()

    });

    localStorage.setItem(historyKey, JSON.stringify(history));


    window.location.href = "result.html";

}


// ======================================
// DISPLAY RESULT PAGE
// ======================================

let categoryElement =
document.getElementById("category");

if (categoryElement) {

    let bmi =
        localStorage.getItem("bmiValue");

    let category =
        localStorage.getItem("category");

    let encouragement =
        localStorage.getItem("encouragement");

    let color =
        localStorage.getItem("color");


    categoryElement.innerText =
        "Category: " + category;

    categoryElement.style.color = color;


    document.getElementById("bmiValue").innerText =
        "Your BMI is: " + bmi;

    document.getElementById("encouragement").innerText =
        encouragement;

}


// ======================================
// DASHBOARD TOGGLE
// ======================================

function toggleDashboard() {

    let dash =
        document.getElementById("dashboard");

    if (dash)
        dash.classList.toggle("open");

}


// ======================================
// LOAD DASHBOARD DATA
// ======================================

function loadDashboard() {

    let dashDisplay =
        document.getElementById("dashDisplayName");

    let dashProfile =
        document.getElementById("dashProfileBMI");

    if (!dashDisplay) return;

    let displayName =
        localStorage.getItem("displayName")
        || username;

    dashDisplay.innerText =
        "Hi, " + displayName;


    let historyKey =
        "history_" + username;

    let history =
        JSON.parse(localStorage.getItem(historyKey)) || [];

    if (dashProfile) {

        if (history.length > 0) {

            let latest =
                history[history.length - 1];

            dashProfile.innerText =
                "Latest BMI: " +
                latest.bmi +
                " (" +
                latest.category +
                ")";

        }
        else {

            dashProfile.innerText =
                "No BMI records yet.";

        }

    }

}


// Run dashboard automatically
if (document.getElementById("dashboard")) {

    loadDashboard();

}


// ======================================
// HISTORY PAGE LOAD
// ======================================

let historyList =
document.getElementById("historyList");

if (historyList) {

    let historyKey =
        "history_" + username;

    let history =
        JSON.parse(localStorage.getItem(historyKey)) || [];

    let html = "";

    for (let i = history.length - 1; i >= 0; i--) {

        html +=

        "<div class='historyItem'>" +
        "BMI: " +
        history[i].bmi +
        " (" +
        history[i].category +
        ")<br>" +
        "<small>" +
        history[i].date +
        "</small>" +
        "</div>";

    }

    historyList.innerHTML = html;

}


// ======================================
// NAVIGATION FUNCTIONS
// ======================================

function logout() {

    let name =
        localStorage.getItem("displayName");

    localStorage.removeItem("username");
    localStorage.removeItem("displayName");

    alert("Goodbye " + name);

    window.location.href = "index.html";

}

function goBack() {

    window.location.href = "bmi.html";

}

function goToHistory() {

    window.location.href =
        "userHistory.html";

}