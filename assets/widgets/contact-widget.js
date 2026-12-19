/**
 * MidwestHCI floating Contact widget
 * --------------------------------------------------------------
 * Easy organizer knobs (edit below):
 *  1) GOOGLE_SCRIPT_WEBHOOK_URL — paste your Apps Script Web App `/exec` URL
 *  2) WELCOME_* / TOPICS — copy and topic pills shown in the popup
 *
 * Setup: deploy google_apps_script.js as a Google Apps Script Web App
 * (Execute as: Me, Who has access: Anyone), then paste the Web App URL here.
 * Leave empty to test the UI in demo mode (no Sheet write).
 */
(function () {
  "use strict";

  // ─── Paste the deployed Apps Script Web App URL ending in /exec ───
  // Example: 'https://script.google.com/macros/s/AKfycb.../exec'
  var GOOGLE_SCRIPT_WEBHOOK_URL =
    "https://script.google.com/macros/s/AKfycbwTHH0xyEAyGUtIhZ3ijcHkcygk9xv8VkRTugEmbZpr5_gvV1YhtXJFXtF6IPxUqYLc/exec";

  // Editable welcome copy + topics (shown in the popup)
  var WELCOME_TITLE = "Hi there! 👋";
  var WELCOME_BODY =
    "Have a question for the MidwestHCI organizers? Or want to share ideas, event suggestions, or feedback for our regional HCI community? Drop your note below and our team will receive it directly!";
  var WELCOME_CAPTION = "Automated Reception";
  var TOPICS = ["General Q&A", "Events & Pods", "Join / Directory", "Feedback"];

  var STORAGE_LAST = "midwesthci_contact_last_submit";
  var STORAGE_HOUR = "midwesthci_contact_hour_submits";
  var MIN_OPEN_MS = 2500;
  var COOLDOWN_MS = 45 * 1000;
  var MAX_PER_HOUR = 5;
  var MAX_MESSAGE = 1200;

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (key === "className") node.className = val;
        else if (key === "htmlFor") node.htmlFor = val;
        else if (key === "text") node.textContent = val;
        else if (key === "html") node.innerHTML = val;
        else if (key === "style" && val && typeof val === "object") {
          Object.keys(val).forEach(function (prop) {
            node.style[prop] = val[prop];
          });
        } else if (val === false || val == null) {
          /* skip */
        } else if (val === true) {
          node.setAttribute(key, "");
        } else {
          node.setAttribute(key, String(val));
        }
      });
    }
    (children || []).forEach(function (child) {
      if (child == null) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function buildWidget() {
    var root = el("div", { id: "mwchi-contact-root", className: "mwchi-contact-root" });

    var launcher = el(
      "button",
      {
        id: "mwchiContactLauncher",
        className: "mwchi-contact-launcher",
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": "false",
        "aria-controls": "mwchiContactDrawer",
        "aria-label": "Contact us or leave feedback",
      },
      [
        el("div", { className: "mwchi-contact-launcher-bubble" }, [
          el("span", { className: "mwchi-contact-launcher-ping", "aria-hidden": "true" }),
          (function () {
            var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("class", "mwchi-contact-icon-msg");
            svg.setAttribute("width", "22");
            svg.setAttribute("height", "22");
            svg.setAttribute("viewBox", "0 0 24 24");
            svg.setAttribute("fill", "none");
            svg.setAttribute("stroke", "currentColor");
            svg.setAttribute("stroke-width", "2");
            svg.setAttribute("stroke-linecap", "round");
            svg.setAttribute("stroke-linejoin", "round");
            svg.setAttribute("aria-hidden", "true");
            var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z");
            svg.appendChild(path);
            return svg;
          })(),
          (function () {
            var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("class", "mwchi-contact-icon-close");
            svg.setAttribute("width", "22");
            svg.setAttribute("height", "22");
            svg.setAttribute("viewBox", "0 0 24 24");
            svg.setAttribute("fill", "none");
            svg.setAttribute("stroke", "currentColor");
            svg.setAttribute("stroke-width", "2");
            svg.setAttribute("stroke-linecap", "round");
            svg.setAttribute("stroke-linejoin", "round");
            svg.setAttribute("aria-hidden", "true");
            var line1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line1.setAttribute("x1", "18");
            line1.setAttribute("y1", "6");
            line1.setAttribute("x2", "6");
            line1.setAttribute("y2", "18");
            var line2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line2.setAttribute("x1", "6");
            line2.setAttribute("y1", "6");
            line2.setAttribute("x2", "18");
            line2.setAttribute("y2", "18");
            svg.appendChild(line1);
            svg.appendChild(line2);
            return svg;
          })(),
        ]),
        el("span", { className: "mwchi-contact-launcher-label", text: "Contact us" }),
      ]
    );

    var pills = TOPICS.map(function (topic, index) {
      return el(
        "button",
        {
          type: "button",
          className: "mwchi-contact-pill" + (index === 0 ? " active" : ""),
          "data-topic": topic,
          text: topic,
        }
      );
    });

    var form = el(
      "form",
      { id: "mwchiContactForm", className: "mwchi-contact-form", novalidate: true },
      [
        el("input", {
          type: "text",
          id: "mwchi_company_website",
          name: "company_website",
          tabindex: "-1",
          autocomplete: "off",
          "aria-hidden": "true",
          style: {
            display: "none",
            position: "absolute",
            left: "-9999px",
          },
        }),
        el("div", { className: "mwchi-contact-field" }, [
          el("label", { htmlFor: "mwchiContactName", text: "Name" }),
          el("input", {
            type: "text",
            id: "mwchiContactName",
            name: "name",
            placeholder: "e.g., Alex Chen",
            maxlength: "100",
            autocomplete: "name",
          }),
        ]),
        el("div", { className: "mwchi-contact-field" }, [
          el("label", { htmlFor: "mwchiContactEmail" }, [
            document.createTextNode("Email "),
            el("span", { className: "opt", text: "(for follow-up replies)" }),
          ]),
          el("input", {
            type: "email",
            id: "mwchiContactEmail",
            name: "email",
            placeholder: "alex@university.edu",
            maxlength: "120",
            autocomplete: "email",
          }),
        ]),
        el("div", { className: "mwchi-contact-field" }, [
          el("label", { htmlFor: "mwchiContactMessage" }, [
            document.createTextNode("Message "),
            el("span", { className: "req", text: "*" }),
          ]),
          el("textarea", {
            id: "mwchiContactMessage",
            name: "message",
            rows: "3",
            placeholder: "Type your message here...",
            required: true,
            maxlength: String(MAX_MESSAGE),
          }),
          el("div", { className: "mwchi-contact-char-counter" }, [
            el("span", { id: "mwchiCharCount", text: "0" }),
            document.createTextNode(" / " + MAX_MESSAGE),
          ]),
        ]),
        el("div", {
          id: "mwchiContactAlert",
          className: "mwchi-contact-alert",
          role: "alert",
          style: { display: "none" },
        }),
        el(
          "div",
          {
            id: "mwchiContactSendingStatus",
            className: "mwchi-contact-sending-status",
            role: "status",
            "aria-live": "polite",
            "aria-atomic": "true",
            "aria-hidden": "true",
          },
          [
            el("span", {
              className: "mwchi-contact-sending-dots",
              "aria-hidden": "true",
            }, [
              el("span"),
              el("span"),
              el("span"),
            ]),
            el("span", {
              className: "mwchi-contact-sending-status-text",
              text: "",
            }),
          ]
        ),
        el(
          "button",
          { type: "submit", id: "mwchiContactSubmit", className: "mwchi-contact-submit" },
          [
            el("span", {
              className: "mwchi-contact-submit-spinner",
              "aria-hidden": "true",
            }),
            el("span", { className: "mwchi-contact-submit-label", text: "Send" }),
            (function () {
              var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
              svg.setAttribute("class", "mwchi-contact-submit-icon");
              svg.setAttribute("width", "15");
              svg.setAttribute("height", "15");
              svg.setAttribute("viewBox", "0 0 24 24");
              svg.setAttribute("fill", "none");
              svg.setAttribute("stroke", "currentColor");
              svg.setAttribute("stroke-width", "2.2");
              svg.setAttribute("stroke-linecap", "round");
              svg.setAttribute("stroke-linejoin", "round");
              svg.setAttribute("aria-hidden", "true");
              var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
              line.setAttribute("x1", "22");
              line.setAttribute("y1", "2");
              line.setAttribute("x2", "11");
              line.setAttribute("y2", "13");
              var poly = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
              poly.setAttribute("points", "22 2 15 22 11 13 2 9 22 2");
              svg.appendChild(line);
              svg.appendChild(poly);
              return svg;
            })(),
          ]
        ),
      ]
    );

    var success = el(
      "div",
      {
        id: "mwchiContactSuccess",
        className: "mwchi-contact-success",
        style: { display: "none" },
      },
      [
        el("div", { className: "mwchi-contact-success-icon", "aria-hidden": "true" }, [
          (function () {
            var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("width", "24");
            svg.setAttribute("height", "24");
            svg.setAttribute("viewBox", "0 0 24 24");
            svg.setAttribute("fill", "none");
            svg.setAttribute("stroke", "currentColor");
            svg.setAttribute("stroke-width", "2.5");
            svg.setAttribute("stroke-linecap", "round");
            svg.setAttribute("stroke-linejoin", "round");
            var poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
            poly.setAttribute("points", "20 6 9 17 4 12");
            svg.appendChild(poly);
            return svg;
          })(),
        ]),
        el("h4", { text: "Thank you!" }),
        el("p", {
          id: "mwchiContactSuccessMsg",
          text: "Your message has been sent to the MidwestHCI team.",
        }),
        el("button", {
          type: "button",
          id: "mwchiContactReset",
          className: "mwchi-contact-reset",
          text: "Send another note",
        }),
      ]
    );

    var drawer = el(
      "div",
      {
        id: "mwchiContactDrawer",
        className: "mwchi-contact-drawer",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "mwchiContactTitle",
        hidden: true,
      },
      [
        el("div", {
          className: "mwchi-contact-progress",
          id: "mwchiContactProgress",
          "aria-hidden": "true",
        }, [
          el("div", { className: "mwchi-contact-progress-bar" }),
        ]),
        el("div", { className: "mwchi-contact-header" }, [
          el("div", { className: "mwchi-contact-header-info" }, [
            el("div", { className: "mwchi-contact-avatar", "aria-hidden": "true" }, [
              el("img", {
                src: "./favicon.svg",
                alt: "",
                width: "38",
                height: "38",
              }),
            ]),
            el("div", null, [
              el("h3", { id: "mwchiContactTitle", text: "Contact MidwestHCI" }),
              el("div", { className: "mwchi-contact-status" }, [
                el("span", { className: "mwchi-contact-status-dot", "aria-hidden": "true" }),
                el("span", { text: "Community Q&A & Feedback Desk" }),
              ]),
            ]),
          ]),
          el("button", {
            type: "button",
            className: "mwchi-contact-close-btn",
            id: "mwchiContactClose",
            "aria-label": "Close contact window",
            html: "&times;",
          }),
        ]),
        el("div", { className: "mwchi-contact-body", id: "mwchiContactBody" }, [
          el("div", { className: "mwchi-contact-msg" }, [
            el("div", { className: "mwchi-contact-msg-content" }, [
              el("p", null, [el("strong", { text: WELCOME_TITLE })]),
              el("p", { text: WELCOME_BODY }),
            ]),
            el("span", { className: "mwchi-contact-msg-time", text: WELCOME_CAPTION }),
          ]),
          el("div", { className: "mwchi-contact-pills-wrap" }, [
            el("span", { className: "mwchi-contact-pills-label", text: "Choose a topic:" }),
            el("div", { className: "mwchi-contact-pills", id: "mwchiContactTopics" }, pills),
          ]),
          form,
          success,
        ]),
      ]
    );

    root.appendChild(launcher);
    root.appendChild(drawer);
    document.body.appendChild(root);

    return {
      launcher: launcher,
      drawer: drawer,
      closeBtn: document.getElementById("mwchiContactClose"),
      form: form,
      successState: success,
      resetBtn: document.getElementById("mwchiContactReset"),
      alertEl: document.getElementById("mwchiContactAlert"),
      messageEl: document.getElementById("mwchiContactMessage"),
      charCountEl: document.getElementById("mwchiCharCount"),
      submitBtn: document.getElementById("mwchiContactSubmit"),
      submitLabel: document.querySelector("#mwchiContactSubmit .mwchi-contact-submit-label"),
      sendingStatus: document.getElementById("mwchiContactSendingStatus"),
      nameEl: document.getElementById("mwchiContactName"),
      emailEl: document.getElementById("mwchiContactEmail"),
      successMsg: document.getElementById("mwchiContactSuccessMsg"),
      themePills: pills,
      pillsWrap: document.querySelector(".mwchi-contact-pills-wrap"),
    };
  }

  function sanitizeFormulaInjection(str) {
    if (!str) return "";
    var trimmed = String(str).trim();
    if (/^[=+\-@]/.test(trimmed)) {
      return "'" + trimmed;
    }
    return trimmed;
  }

  function checkRateLimits() {
    var now = Date.now();
    var lastSubmit = parseInt(localStorage.getItem(STORAGE_LAST) || "0", 10);

    if (now - lastSubmit < COOLDOWN_MS) {
      var remainingSec = Math.ceil((COOLDOWN_MS - (now - lastSubmit)) / 1000);
      return "Please wait " + remainingSec + " seconds before submitting another note.";
    }

    var hourData = [];
    try {
      hourData = JSON.parse(localStorage.getItem(STORAGE_HOUR) || "[]");
      if (!Array.isArray(hourData)) hourData = [];
    } catch (err) {
      hourData = [];
    }
    var oneHourAgo = now - 60 * 60 * 1000;
    hourData = hourData.filter(function (ts) {
      return ts > oneHourAgo;
    });

    if (hourData.length >= MAX_PER_HOUR) {
      return "Submission limit reached for this hour (max " + MAX_PER_HOUR + " notes). Please try again later.";
    }

    return null;
  }

  function recordSubmission() {
    var now = Date.now();
    localStorage.setItem(STORAGE_LAST, String(now));
    var hourData = [];
    try {
      hourData = JSON.parse(localStorage.getItem(STORAGE_HOUR) || "[]");
      if (!Array.isArray(hourData)) hourData = [];
    } catch (err) {
      hourData = [];
    }
    var oneHourAgo = now - 60 * 60 * 1000;
    hourData = hourData.filter(function (ts) {
      return ts > oneHourAgo;
    });
    hourData.push(now);
    localStorage.setItem(STORAGE_HOUR, JSON.stringify(hourData));
  }

  function syncPanelLayoutFlags() {
    var spotlight = document.getElementById("researcher-spotlight");
    var directory = document.getElementById("directory-drawer");
    var spotlightOpen = !!(spotlight && !spotlight.hasAttribute("hidden"));
    var directoryOpen = !!(directory && directory.classList.contains("is-open"));
    document.documentElement.classList.toggle("mwchi-spotlight-open", spotlightOpen);
    document.documentElement.classList.toggle("mwchi-directory-open", directoryOpen);
  }

  function watchPanelLayout() {
    syncPanelLayoutFlags();

    var spotlight = document.getElementById("researcher-spotlight");
    var directory = document.getElementById("directory-drawer");
    if (!spotlight && !directory) return;

    if (typeof MutationObserver === "undefined") return;

    var observer = new MutationObserver(function () {
      syncPanelLayoutFlags();
    });

    if (spotlight) {
      observer.observe(spotlight, {
        attributes: true,
        attributeFilter: ["hidden", "class", "style"],
      });
    }
    if (directory) {
      observer.observe(directory, {
        attributes: true,
        attributeFilter: ["class", "aria-hidden"],
      });
    }
  }

  function init() {
    if (document.getElementById("mwchi-contact-root")) return;

    var ui = buildWidget();
    var selectedTopic = TOPICS[0] || "General Q&A";
    var formOpenTimestamp = 0;

    watchPanelLayout();

    function showAlert(msg, isInfo) {
      ui.alertEl.textContent = msg;
      ui.alertEl.classList.toggle("is-info", !!isInfo);
      ui.alertEl.style.display = "block";
    }

    function clearAlert() {
      ui.alertEl.textContent = "";
      ui.alertEl.classList.remove("is-info");
      ui.alertEl.style.display = "none";
    }

    function openChat() {
      ui.drawer.hidden = false;
      ui.launcher.classList.add("is-active");
      ui.launcher.setAttribute("aria-expanded", "true");
      document.documentElement.classList.add("mwchi-contact-open");
      formOpenTimestamp = Date.now();
      if (!GOOGLE_SCRIPT_WEBHOOK_URL) {
        showAlert(
          "Demo mode: GOOGLE_SCRIPT_WEBHOOK_URL is empty. Submissions will not reach the Sheet until organizers paste the deployed Apps Script /exec URL in contact-widget.js.",
          true
        );
      }
      setTimeout(function () {
        if (ui.messageEl) ui.messageEl.focus();
      }, 150);
    }

    function closeChat() {
      ui.drawer.hidden = true;
      ui.launcher.classList.remove("is-active");
      ui.launcher.setAttribute("aria-expanded", "false");
      document.documentElement.classList.remove("mwchi-contact-open");
    }

    ui.launcher.addEventListener("click", function () {
      if (ui.drawer.hidden) openChat();
      else closeChat();
    });

    ui.closeBtn.addEventListener("click", closeChat);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ui.drawer.hidden) {
        closeChat();
      }
    });

    ui.themePills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        if (pill.disabled || ui.form.classList.contains("is-sending")) return;
        ui.themePills.forEach(function (p) {
          p.classList.remove("active");
        });
        pill.classList.add("active");
        selectedTopic = pill.getAttribute("data-topic") || TOPICS[0];
      });
    });

    ui.messageEl.addEventListener("input", function () {
      ui.charCountEl.textContent = String(ui.messageEl.value.length);
      if (ui.alertEl.style.display === "block" && !ui.alertEl.classList.contains("is-info")) {
        clearAlert();
      }
    });

    function setFormInteractive(isSending) {
      var fields = [ui.nameEl, ui.emailEl, ui.messageEl, ui.submitBtn];
      fields.forEach(function (field) {
        if (!field) return;
        field.disabled = isSending;
      });

      ui.themePills.forEach(function (pill) {
        pill.disabled = isSending;
        pill.setAttribute("aria-disabled", isSending ? "true" : "false");
        pill.tabIndex = isSending ? -1 : 0;
      });

      if (ui.pillsWrap) {
        ui.pillsWrap.classList.toggle("is-disabled", isSending);
      }
    }

    function setSending(isSending) {
      ui.drawer.classList.toggle("is-sending", isSending);
      ui.form.classList.toggle("is-sending", isSending);
      ui.submitBtn.classList.toggle("is-sending", isSending);
      ui.form.setAttribute("aria-busy", isSending ? "true" : "false");
      setFormInteractive(isSending);

      if (ui.submitLabel) {
        ui.submitLabel.textContent = isSending ? "Sending…" : "Send";
      }

      if (ui.sendingStatus) {
        var statusText = ui.sendingStatus.querySelector(".mwchi-contact-sending-status-text");
        ui.sendingStatus.classList.toggle("is-visible", isSending);
        ui.sendingStatus.setAttribute("aria-hidden", isSending ? "false" : "true");
        if (statusText) {
          statusText.textContent = isSending ? "Sending your message…" : "";
        }
      }

      if (isSending) {
        ui.submitBtn.setAttribute("aria-label", "Sending message");
      } else {
        ui.submitBtn.removeAttribute("aria-label");
      }
    }

    function showSuccess(isDemo) {
      setSending(false);
      ui.form.style.display = "none";
      ui.successMsg.textContent = isDemo
        ? "Thank you! Your message has been sent to the MidwestHCI team. (Demo mode — configure GOOGLE_SCRIPT_WEBHOOK_URL to deliver to the Sheet.)"
        : "Thank you! Your message has been sent to the MidwestHCI team.";
      ui.successState.style.display = "flex";
      ui.successState.setAttribute("tabindex", "-1");
      try {
        ui.successState.focus({ preventScroll: true });
      } catch (err) {
        /* focus optional */
      }
    }

    ui.form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (ui.form.classList.contains("is-sending")) return;
      clearAlert();

      var honeypot = document.getElementById("mwchi_company_website");
      if (honeypot && honeypot.value) {
        showSuccess(false);
        return;
      }

      var timeSpent = Date.now() - formOpenTimestamp;
      if (timeSpent < MIN_OPEN_MS) {
        showAlert("Please take a moment before submitting.");
        return;
      }

      var rateLimitErr = checkRateLimits();
      if (rateLimitErr) {
        showAlert(rateLimitErr);
        return;
      }

      var messageRaw = ui.messageEl.value.trim();
      if (!messageRaw) {
        showAlert("Please enter your message.");
        ui.messageEl.focus();
        return;
      }
      if (messageRaw.length < 5) {
        showAlert("Please write a slightly more descriptive note (at least 5 characters).");
        ui.messageEl.focus();
        return;
      }

      var payload = {
        topic: selectedTopic,
        name: sanitizeFormulaInjection(ui.nameEl ? ui.nameEl.value : ""),
        email: sanitizeFormulaInjection(ui.emailEl ? ui.emailEl.value : ""),
        message: sanitizeFormulaInjection(messageRaw).slice(0, MAX_MESSAGE),
        user_agent: navigator.userAgent,
        submitted_at: new Date().toISOString(),
      };

      setSending(true);

      if (!GOOGLE_SCRIPT_WEBHOOK_URL) {
        setTimeout(function () {
          recordSubmission();
          showSuccess(true);
          console.log("MidwestHCI Contact Form submitted (Demo Mode). Payload:", payload);
          console.info(
            "To store responses in Google Sheets, deploy google_apps_script.js and set GOOGLE_SCRIPT_WEBHOOK_URL in contact-widget.js."
          );
        }, 900);
        return;
      }

      fetch(GOOGLE_SCRIPT_WEBHOOK_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
        .then(function () {
          recordSubmission();
          showSuccess(false);
        })
        .catch(function (err) {
          console.error("Submission error:", err);
          setSending(false);
          showAlert("We encountered a temporary network issue. Please try again in a moment.");
        });
    });

    ui.resetBtn.addEventListener("click", function () {
      setSending(false);
      ui.form.reset();
      ui.charCountEl.textContent = "0";
      clearAlert();
      ui.successState.style.display = "none";
      ui.form.style.display = "flex";
      formOpenTimestamp = Date.now();
      if (!GOOGLE_SCRIPT_WEBHOOK_URL) {
        showAlert(
          "Demo mode: GOOGLE_SCRIPT_WEBHOOK_URL is empty. Submissions will not reach the Sheet until organizers paste the deployed Apps Script /exec URL in contact-widget.js.",
          true
        );
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
