
/* =========================================
   CHANGE MAKER ACADEMY
   STUDENT ACCOUNT & AUTHENTICATION
========================================= */

(function () {
  "use strict";

  const supabaseClient = window.cmaSupabase;

  const LOGIN_ERROR =
    "Login Error! Please go back to homepage, select Account, sign up your account and sign in to continue.";

  window.cmaStudentSession = null;

  function getPageContent() {
    return document.getElementById("pageContent");
  }

  function showMessage(message, type) {
    const box = document.getElementById("cmaAccountMessage");
    if (!box) return;

    box.textContent = message;
    box.style.color = type === "success" ? "#16996B" : "#D63044";
  }

  function accountStyles() {
    return `
      <style>
        .cma-account-wrap {
          position: relative;
          max-width: 480px;
          margin: 20px auto;
          padding: 22px;
          background: var(--card, #FFFFFF);
          border: 1px solid var(--border, #F6DEDD);
          border-radius: 26px;
          box-shadow: 0 18px 40px -24px rgba(40,30,50,.38);
          color: var(--white, #1C2236);
        }

        .cma-account-wrap h2 {
          margin: 0 0 8px;
          font-size: 23px;
          font-weight: 800;
          color: #1C2236;
        }

        .cma-account-subtitle {
          color: var(--muted, #69728A);
          font-size: 14px;
          margin-bottom: 22px;
        }

        .cma-account-wrap label {
          display: block;
          margin: 14px 0 7px;
          font-size: 14px;
        }

        .cma-account-wrap input {
          box-sizing: border-box;
          width: 100%;
          padding: 13px;
          border: 1.5px solid var(--border, #F6DEDD);
          border-radius: 14px;
          outline: none;
          background: var(--deep, #FFF2F1);
          color: #1C2236;
          font: inherit;
        }

        .cma-account-wrap input:focus {
          border-color: #EF4A52;
          background: #FFFFFF;
        }

        .cma-account-btn {
          width: 100%;
          padding: 13px;
          margin-top: 17px;
          border: 0;
          border-radius: 16px;
          background: linear-gradient(135deg, #EF4A52, #C92A44);
          box-shadow: 0 14px 30px -10px rgba(214,48,68,.55);
          color: #FFFFFF;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }

        .cma-account-switch {
          margin-top: 18px;
          text-align: center;
          color: var(--muted, #69728A);
          font-size: 14px;
        }

        .cma-account-link {
          color: var(--mint, #C92A44);
          font-weight: 700;
          cursor: pointer;
          border: 0;
          background: none;
          font: inherit;
        }

        .cma-login-notice {
          display: flex;
          flex-direction: column;
          gap: 3px;
          margin-bottom: 18px;
          padding: 13px 15px;
          border: 1.5px solid #EF4A52;
          border-radius: 14px;
          background: #FFF2F1;
          color: #C92A44;
          font-size: 14px;
          line-height: 1.5;
        }

        .cma-login-notice span {
          font-size: 12.5px;
          opacity: .85;
        }

        #cmaAccountMessage {
          min-height: 20px;
          margin-top: 14px;
          font-size: 13px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .cma-account-info {
          padding: 15px;
          background: var(--deep, #FFF2F1);
          border: 1px solid #F6DEDD;
          border-radius: 16px;
          margin-top: 18px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .cma-push-bell-card {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid #f4bcc2;
          background: #fff;
          color: #c92a44;
          box-shadow: 0 6px 16px -6px rgba(125,24,48,.35);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .cma-push-bell-card.cma-push-on {
          background: #c92a44;
          color: #fff;
          border-color: #c92a44;
        }

        .cma-push-status {
          margin-top: 12px;
          font-size: 13px;
          line-height: 1.5;
          color: #7a5a60;
        }
      </style>
    `;
  }

  function loginNoticeHTML() {
    const n = window.cmaLoginNotice;
    if (!n) return "";
    return `
      <div class="cma-login-notice" role="alert">
        <strong>${escapeHTML(n.text)}</strong>
        <span>${escapeHTML(n.sub || "")}</span>
      </div>
    `;
  }

  function renderLogin() {
    const content = getPageContent();
    if (!content) return;

    content.innerHTML = accountStyles() + `
      <div class="cma-account-wrap">
        ${loginNoticeHTML()}
        <h2>Student Login</h2>
        <div class="cma-account-subtitle">
          Sign in to continue your learning journey.
        </div>

        <form id="cmaLoginForm">
          <label for="cmaLoginEmail">Email Address</label>
          <input
            id="cmaLoginEmail"
            type="email"
            placeholder="Enter your email"
            autocomplete="email"
            required
          >

          <label for="cmaLoginPassword">Password</label>
          <input
            id="cmaLoginPassword"
            type="password"
            placeholder="Enter your password"
            autocomplete="current-password"
            required
          >

          <button class="cma-account-btn" type="submit">
            Login
          </button>
        </form>

        <div id="cmaAccountMessage" role="status"></div>

        <div class="cma-account-switch">
          Don't have an account?
          <button class="cma-account-link" id="cmaShowSignup">
            Sign Up
          </button>
        </div>
      </div>
    `;

    document.getElementById("cmaLoginForm").addEventListener(
      "submit",
      handleLogin
    );

    document.getElementById("cmaShowSignup").addEventListener(
      "click",
      renderSignup
    );
  }

  function renderSignup() {
    const content = getPageContent();
    if (!content) return;

    content.innerHTML = accountStyles() + `
      <div class="cma-account-wrap">
        <h2>Create Student Account</h2>
        <div class="cma-account-subtitle">
          Register your account to access student features.
        </div>

        <form id="cmaSignupForm">
          <label for="cmaSignupName">Full Name</label>
          <input
            id="cmaSignupName"
            type="text"
            placeholder="Enter your full name"
            autocomplete="name"
            maxlength="100"
            required
          >

          <label for="cmaSignupEmail">Email Address</label>
          <input
            id="cmaSignupEmail"
            type="email"
            placeholder="Enter your email"
            autocomplete="email"
            required
          >

          <label for="cmaSignupPassword">Password</label>
          <input
            id="cmaSignupPassword"
            type="password"
            placeholder="Create a password"
            autocomplete="new-password"
            minlength="6"
            required
          >

          <button class="cma-account-btn" type="submit">
            Create Account
          </button>
        </form>

        <div id="cmaAccountMessage" role="status"></div>

        <div class="cma-account-switch">
          Already have an account?
          <button class="cma-account-link" id="cmaShowLogin">
            Login
          </button>
        </div>
      </div>
    `;

    document.getElementById("cmaSignupForm").addEventListener(
      "submit",
      handleSignup
    );

    document.getElementById("cmaShowLogin").addEventListener(
      "click",
      renderLogin
    );
  }

  async function handleLogin(event) {
    event.preventDefault();

    if (!supabaseClient) {
      showMessage("Supabase connection is not ready.", "error");
      return;
    }

    const email = document.getElementById("cmaLoginEmail").value.trim();
    const password = document.getElementById("cmaLoginPassword").value;
    const button = event.submitter;

    button.disabled = true;
    button.textContent = "Please wait...";

    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      window.cmaStudentSession = data.session;
      document.body.classList.add("logged-in");

      const notice = window.cmaLoginNotice;
      window.cmaLoginNotice = null;

      if (notice && notice.next && typeof window.openPage === "function") {
        const url = notice.next === "community" ? "?page=community" : "?page=" + notice.next;
        try { history.pushState({}, "", url); } catch (e) {}
        window.openPage(notice.next);
        return;
      }

      renderAccountPage();

    } catch (error) {
      showMessage(error.message || "Login failed.", "error");
      button.disabled = false;
      button.textContent = "Login";
    }
  }

  async function handleSignup(event) {
    event.preventDefault();

    if (!supabaseClient) {
      showMessage("Supabase connection is not ready.", "error");
      return;
    }

    const fullName = document.getElementById("cmaSignupName").value.trim();
    const email = document.getElementById("cmaSignupEmail").value.trim();
    const password = document.getElementById("cmaSignupPassword").value;
    const button = event.submitter;

    if (!fullName) {
      showMessage("Please enter your full name.", "error");
      return;
    }

    button.disabled = true;
    button.textContent = "Creating account...";

    try {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        window.cmaStudentSession = data.session;
        renderAccountPage();
      } else {
        renderLogin();
        showMessage(
          "Account created! Please verify your email, then log in.",
          "success"
        );
      }

    } catch (error) {
      showMessage(error.message || "Account creation failed.", "error");
      button.disabled = false;
      button.textContent = "Create Account";
    }
  }

  async function renderAccountPage() {
    const content = getPageContent();
    if (!content) return;

    if (!supabaseClient) {
      content.innerHTML = accountStyles() + `
        <div class="cma-account-wrap">
          <h2>Account</h2>
          <p id="cmaAccountMessage">
            Supabase connection is not ready. Please check the configuration.
          </p>
        </div>
      `;
      return;
    }

    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
      renderLogin();
      return;
    }

    window.cmaLoginNotice = null;
    const user = data.user;
    const fullName =
      user.user_metadata?.full_name || "Student";

    content.innerHTML = accountStyles() + `
      <div class="cma-account-wrap">
        <button id="cmaPushBell" class="cma-push-bell-card" type="button" aria-label="Notification on koro" title="Notification ON koro"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg></button>
        <h2>My Account</h2>
        <div class="cma-account-subtitle">
          Your student account information.
        </div>

        <div class="cma-account-info">
          <strong>Name:</strong> ${escapeHTML(fullName)}<br>
          <strong>Email:</strong> ${escapeHTML(user.email || "")}<br>
          <strong>Account:</strong> Student
        </div>

        <div class="cma-push-status" id="cmaPushStatus">Notification: bell chap diye ON/OFF koro.</div>

        <button class="cma-account-btn" id="cmaLogoutBtn">
          Logout
        </button>

        <div id="cmaAccountMessage" role="status"></div>
      </div>
    `;

    document.getElementById("cmaLogoutBtn").addEventListener(
      "click",
      handleLogout
    );
  }

  async function handleLogout() {
    if (!supabaseClient) return;

    const button = document.getElementById("cmaLogoutBtn");
    if (button) {
      button.disabled = true;
      button.textContent = "Logging out...";
    }

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      if (button) {
        button.disabled = false;
        button.textContent = "Logout";
      }
      showMessage(error.message, "error");
      return;
    }

    window.cmaStudentSession = null;
    renderLogin();
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  window.cmaRequireStudentLogin = async function () {
    if (!supabaseClient) {
      alert("Student login system is not connected yet.");
      return false;
    }

    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
      alert(LOGIN_ERROR);
      return false;
    }

    window.cmaStudentSession = data.session;
    return true;
  };

  window.renderAccountPage = renderAccountPage;

  if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange(function (_event, session) {
      window.cmaStudentSession = session;
      document.body.classList.toggle("logged-in", !!session);
    });
  }

})();
      
