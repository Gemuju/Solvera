(function () {
  "use strict";
  var API = "/.netlify/functions";
  var loginPanel = document.getElementById("login-panel");
  var inboxPanel = document.getElementById("inbox-panel");
  var loginForm = document.getElementById("login-form");
  var loginError = document.getElementById("login-error");
  var loginSubmit = document.getElementById("login-submit");
  var signOut = document.getElementById("sign-out");
  var list = document.getElementById("inquiry-list");
  var notice = document.getElementById("inbox-notice");
  var filter = document.getElementById("status-filter");
  var inquiries = [];

  function setView(signedIn) {
    loginPanel.hidden = signedIn;
    inboxPanel.hidden = !signedIn;
    signOut.hidden = !signedIn;
  }

  function showLoginError(message) {
    loginError.textContent = message;
    loginError.hidden = !message;
  }

  function request(path, options) {
    options = options || {};
    options.credentials = "same-origin";
    options.headers = Object.assign({}, options.headers || {});
    return fetch(API + path, options).then(function (response) {
      return response.json().then(function (body) {
        if (response.status === 401) setView(false);
        if (!response.ok) throw new Error(body.error || "Something went wrong. Please try again.");
        return body;
      });
    });
  }

  function addText(parent, tag, className, value) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value || "";
    parent.appendChild(element);
    return element;
  }

  function render() {
    list.replaceChildren();
    var selected = filter.value;
    var visible = inquiries.filter(function (item) { return selected === "all" || item.status === selected; });
    if (!visible.length) {
      addText(list, "p", "empty-state", selected === "all" ? "No enquiries yet. New website messages will appear here." : "There are no " + selected + " enquiries.");
      return;
    }
    visible.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "inquiry-card";
      var top = document.createElement("div");
      top.className = "inquiry-top";
      var identity = document.createElement("div");
      addText(identity, "h2", "", item.name);
      addText(identity, "p", "inquiry-meta", item.company);
      top.appendChild(identity);
      addText(top, "p", "inquiry-meta", new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at)));
      card.appendChild(top);

      var details = document.createElement("div");
      details.className = "inquiry-details";
      addText(details, "span", "", "Service: " + item.service);
      if (item.budget) addText(details, "span", "", "Budget: " + item.budget);
      card.appendChild(details);
      addText(card, "p", "inquiry-message", item.message);

      var actions = document.createElement("div");
      actions.className = "inquiry-actions";
      var email = document.createElement("a");
      email.href = "mailto:" + encodeURIComponent(item.email);
      email.textContent = item.email;
      actions.appendChild(email);

      var label = document.createElement("label");
      label.textContent = "Status";
      var select = document.createElement("select");
      select.setAttribute("aria-label", "Status for enquiry from " + item.name);
      [["new","New"],["contacted","Contacted"],["archived","Archived"]].forEach(function (optionData) {
        var option = document.createElement("option");
        option.value = optionData[0];
        option.textContent = optionData[1];
        select.appendChild(option);
      });
      select.value = item.status;
      select.addEventListener("change", function () { updateStatus(item.id, select.value, select); });
      label.appendChild(select);
      actions.appendChild(label);
      card.appendChild(actions);
      list.appendChild(card);
    });
  }

  function loadInquiries() {
    notice.textContent = "Loading enquiries…";
    return request("/inquiries", { method: "GET" }).then(function (data) {
      inquiries = data;
      notice.textContent = "";
      render();
    }).catch(function (error) {
      notice.className = "notice error";
      notice.textContent = error.message;
    });
  }

  function updateStatus(id, status, select) {
    select.disabled = true;
    notice.className = "notice";
    notice.textContent = "Saving status…";
    request("/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, status: status })
    }).then(function () {
      var item = inquiries.find(function (entry) { return entry.id === id; });
      if (item) item.status = status;
      notice.textContent = "Status saved.";
      render();
    }).catch(function (error) {
      notice.className = "notice error";
      notice.textContent = error.message;
      select.disabled = false;
    });
  }

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    showLoginError("");
    loginSubmit.disabled = true;
    loginSubmit.textContent = "Signing in…";
    var values = new FormData(loginForm);
    fetch(API + "/admin-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ email: values.get("email"), password: values.get("password") })
    }).then(function (response) {
      return response.json().then(function (body) {
        if (!response.ok) throw new Error(body.error || "Sign-in failed. Check your details.");
        return body;
      });
    }).then(function () {
      loginForm.reset();
      notice.className = "notice";
      notice.textContent = "";
      setView(true);
      return loadInquiries();
    }).catch(function (error) {
      showLoginError(error.message);
    }).finally(function () {
      loginSubmit.disabled = false;
      loginSubmit.textContent = "Sign in";
    });
  });

  signOut.addEventListener("click", function () {
    fetch(API + "/admin-auth", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" })
    }).finally(function () {
      inquiries = [];
      setView(false);
      showLoginError("");
    });
  });
  filter.addEventListener("change", render);

  setView(true);
  loadInquiries();
})();