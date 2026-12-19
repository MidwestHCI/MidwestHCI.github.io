/**
 * MidwestHCI CHI Pod registration (in-modal)
 * --------------------------------------------------------------
 * Easy organizer knob (edit below):
 *  1) CHI_POD_REGISTRATION_WEBHOOK_URL — paste your webhook /exec URL
 *
 * Leave empty to test the UI in demo mode (no remote write).
 * Wiring a backend later is a single config change.
 */
(function () {
  "use strict";

  // ─── Paste the registration webhook URL (Apps Script /exec or similar) ───
  // Example: 'https://script.google.com/macros/s/AKfycb.../exec'
  var CHI_POD_REGISTRATION_WEBHOOK_URL =
    "https://script.google.com/macros/s/AKfycbwfOpzY5UoNAz6Vf7aKXwOlC4rb9Fy9_fYrZgb2i8tZy5DTAEHHuJRdFu_wP9F7udv0yA/exec";

  var ROLES = [
    "Faculty",
    "Grad Student",
    "Undergrad",
    "Industry / Practitioner",
    "Other",
  ];

  var VIEW_SCHEDULE = "schedule";
  var VIEW_REGISTER = "register";
  var VIEW_SUCCESS = "success";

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

  function field(id, labelText, control, required) {
    var label = el("label", { htmlFor: id, text: labelText });
    if (required) {
      label.appendChild(document.createTextNode(" "));
      label.appendChild(
        el("span", { className: "chi-pod-req", "aria-hidden": "true", text: "*" })
      );
    }
    var error = el("p", {
      id: id + "-error",
      className: "error-msg chi-pod-error-msg",
      role: "alert",
      hidden: true,
    });
    return el("div", { className: "form-field chi-pod-field" }, [label, control, error]);
  }

  function buildRegistrationPanel() {
    var roleOptions = [el("option", { value: "", text: "Select a role…" })].concat(
      ROLES.map(function (role) {
        return el("option", { value: role, text: role });
      })
    );

    var form = el(
      "form",
      {
        id: "chi-pod-registration-form",
        className: "chi-pod-reg-form join-form",
        novalidate: true,
      },
      [
        el("input", {
          type: "text",
          id: "chi-pod_company_website",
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
        el("div", { className: "form-section-group" }, [
          el("h3", {
            id: "chi-pod-reg-heading",
            className: "form-section-heading",
            text: "Pre-Register for Our first CHI Pod!",
          }),
          el("p", {
            className: "chi-pod-reg-lead",
            text: "Tell us a bit about yourself. Required fields are marked with an asterisk.",
          }),
          el(
            "aside",
            {
              className: "chi-pod-prereg-notice",
              role: "note",
              "aria-label": "Pre-registration notice",
            },
            [
              el("p", {
                text:
                  "This is a pre-registration form. Because seats are limited, submitting this form does not guarantee a seat — organizers will follow up by email to confirm attendance.",
              }),
            ]
          ),
        ]),
        field(
          "chi-pod-full-name",
          "Full Name",
          el("input", {
            id: "chi-pod-full-name",
            name: "fullName",
            type: "text",
            autocomplete: "name",
            required: true,
            maxlength: "120",
            "aria-required": "true",
            "aria-describedby": "chi-pod-full-name-error",
          }),
          true
        ),
        field(
          "chi-pod-email",
          "Email",
          el("input", {
            id: "chi-pod-email",
            name: "email",
            type: "email",
            autocomplete: "email",
            required: true,
            maxlength: "160",
            "aria-required": "true",
            "aria-describedby": "chi-pod-email-error",
            placeholder: "you@university.edu",
          }),
          true
        ),
        field(
          "chi-pod-affiliation",
          "Affiliation / University",
          el("input", {
            id: "chi-pod-affiliation",
            name: "affiliation",
            type: "text",
            autocomplete: "organization",
            required: true,
            maxlength: "160",
            "aria-required": "true",
            "aria-describedby": "chi-pod-affiliation-error",
            placeholder: "e.g., University of Illinois Urbana-Champaign",
          }),
          true
        ),
        field(
          "chi-pod-role",
          "Role",
          el(
            "select",
            {
              id: "chi-pod-role",
              name: "role",
              required: true,
              "aria-required": "true",
              "aria-describedby": "chi-pod-role-error",
            },
            roleOptions
          ),
          true
        ),
        field(
          "chi-pod-notes",
          "Notes / Questions (optional)",
          el("textarea", {
            id: "chi-pod-notes",
            name: "notes",
            rows: "3",
            maxlength: "800",
            "aria-describedby": "chi-pod-notes-error",
            placeholder: "Anything organizers should know?",
          }),
          false
        ),
        el("div", {
          id: "chi-pod-form-alert",
          className: "chi-pod-form-alert",
          role: "alert",
          hidden: true,
        }),
        el("div", { className: "chi-pod-form-actions" }, [
          el(
            "button",
            {
              type: "submit",
              id: "chi-pod-submit",
              className: "btn-primary chi-pod-submit-btn",
            },
            [
              el("span", { className: "chi-pod-submit-label", text: "Submit pre-registration" }),
              el("span", {
                className: "chi-pod-spinner",
                "aria-hidden": "true",
                hidden: true,
              }),
            ]
          ),
        ]),
      ]
    );

    var success = el(
      "div",
      {
        id: "chi-pod-reg-success",
        className: "chi-pod-reg-success",
        hidden: true,
        role: "status",
        "aria-live": "polite",
      },
      [
        el("div", { className: "chi-pod-success-icon", "aria-hidden": "true" }, [
          (function () {
            var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("width", "28");
            svg.setAttribute("height", "28");
            svg.setAttribute("viewBox", "0 0 24 24");
            svg.setAttribute("fill", "none");
            svg.setAttribute("stroke", "currentColor");
            svg.setAttribute("stroke-width", "2.4");
            svg.setAttribute("stroke-linecap", "round");
            svg.setAttribute("stroke-linejoin", "round");
            var poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
            poly.setAttribute("points", "20 6 9 17 4 12");
            svg.appendChild(poly);
            return svg;
          })(),
        ]),
        el("h3", { text: "Pre-registration received!" }),
        el("p", {
          id: "chi-pod-success-msg",
          text: "Thanks for pre-registering for Our first CHI Pod! Seats are limited and not guaranteed — organizers will follow up by email to confirm your spot.",
        }),
        el("button", {
          type: "button",
          className: "btn-secondary-sm chi-pod-back-success",
          text: "Back to Schedule",
        }),
      ]
    );

    return el(
      "section",
      {
        id: "chi-pod-registration-view",
        className: "chi-pod-registration-view",
        hidden: true,
        "aria-labelledby": "chi-pod-reg-heading",
      },
      [form, success]
    );
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }

  function init() {
    var dialog = document.getElementById("pod-schedule-dialog");
    if (!dialog || dialog.dataset.chiPodRegBound === "1") return;

    var state = {
      view: VIEW_SCHEDULE,
      panel: null,
      shell: null,
      canvas: null,
      toolbarActions: null,
      scheduleActionBtns: [],
      backBtn: null,
      registerBtn: null,
    };

    function ensurePanel() {
      state.shell = dialog.querySelector(".poster-shell");
      state.canvas = dialog.querySelector(".poster-canvas");
      state.toolbarActions = dialog.querySelector(".poster-toolbar-actions");
      state.registerBtn = dialog.querySelector(".js-gather-3d");
      if (!state.shell || !state.canvas) return false;

      if (!state.panel) {
        state.panel = buildRegistrationPanel();
        state.shell.appendChild(state.panel);
        wireForm(state.panel);
      } else if (!state.shell.contains(state.panel)) {
        state.shell.appendChild(state.panel);
      }

      if (state.registerBtn) {
        state.registerBtn.classList.add("js-register-event");
        state.registerBtn.setAttribute("aria-label", "Register the event");
        var label = state.registerBtn.querySelector("span:last-child");
        if (label) label.textContent = "Register the event";
      }

      if (state.toolbarActions && !state.backBtn) {
        state.backBtn = el(
          "button",
          {
            type: "button",
            className: "btn-secondary-sm chi-pod-back-btn",
            hidden: true,
          },
          [
            el("span", { "aria-hidden": "true", text: "←" }),
            el("span", { text: "Back to Schedule" }),
          ]
        );
        state.toolbarActions.insertBefore(state.backBtn, state.toolbarActions.firstChild);
        state.backBtn.addEventListener("click", function () {
          showScheduleView({ focusTitle: true });
        });
      }

      state.scheduleActionBtns = Array.prototype.slice.call(
        dialog.querySelectorAll(
          ".js-read-aloud, .js-toggle-expand, .js-print-poster, .js-gather-3d, .js-register-event"
        )
      );

      return true;
    }

    function setFieldError(id, message) {
      var input = document.getElementById(id);
      var err = document.getElementById(id + "-error");
      if (input) {
        input.classList.toggle("user-invalid-fallback", !!message);
        input.setAttribute("aria-invalid", message ? "true" : "false");
      }
      if (err) {
        err.textContent = message || "";
        err.hidden = !message;
      }
    }

    function clearFormErrors() {
      ["chi-pod-full-name", "chi-pod-email", "chi-pod-affiliation", "chi-pod-role", "chi-pod-notes"].forEach(
        function (id) {
          setFieldError(id, "");
        }
      );
      var alertEl = document.getElementById("chi-pod-form-alert");
      if (alertEl) {
        alertEl.hidden = true;
        alertEl.textContent = "";
        alertEl.classList.remove("is-info");
      }
    }

    function showFormAlert(msg, isInfo) {
      var alertEl = document.getElementById("chi-pod-form-alert");
      if (!alertEl) return;
      alertEl.textContent = msg;
      alertEl.classList.toggle("is-info", !!isInfo);
      alertEl.hidden = false;
    }

    function setSubmitting(isSubmitting) {
      var btn = document.getElementById("chi-pod-submit");
      if (!btn) return;
      var label = btn.querySelector(".chi-pod-submit-label");
      var spinner = btn.querySelector(".chi-pod-spinner");
      btn.disabled = !!isSubmitting;
      btn.classList.toggle("is-sending", !!isSubmitting);
      if (label) label.textContent = isSubmitting ? "Sending…" : "Submit pre-registration";
      if (spinner) spinner.hidden = !isSubmitting;
      btn.setAttribute("aria-busy", isSubmitting ? "true" : "false");
    }

    function resetFormState() {
      var form = document.getElementById("chi-pod-registration-form");
      if (form) form.reset();
      clearFormErrors();
      setSubmitting(false);
      var success = document.getElementById("chi-pod-reg-success");
      if (success) success.hidden = true;
      if (form) form.hidden = false;
    }

    function showScheduleView(opts) {
      opts = opts || {};
      if (!ensurePanel()) return;
      state.view = VIEW_SCHEDULE;
      dialog.classList.remove("is-registration-view");
      state.canvas.hidden = false;
      state.canvas.removeAttribute("aria-hidden");
      state.panel.hidden = true;
      state.panel.setAttribute("aria-hidden", "true");
      if (state.backBtn) state.backBtn.hidden = true;
      state.scheduleActionBtns.forEach(function (btn) {
        btn.hidden = false;
      });
      resetFormState();
      if (opts.focusTitle) {
        var title = dialog.querySelector("#pod-schedule-title");
        if (title) title.focus();
      }
    }

    function showRegisterView() {
      if (!ensurePanel()) return;
      state.view = VIEW_REGISTER;
      dialog.classList.add("is-registration-view");
      state.canvas.hidden = true;
      state.canvas.setAttribute("aria-hidden", "true");
      state.panel.hidden = false;
      state.panel.removeAttribute("aria-hidden");
      if (state.backBtn) state.backBtn.hidden = false;
      state.scheduleActionBtns.forEach(function (btn) {
        btn.hidden = true;
      });

      var form = document.getElementById("chi-pod-registration-form");
      var success = document.getElementById("chi-pod-reg-success");
      if (form) form.hidden = false;
      if (success) success.hidden = true;
      clearFormErrors();

      if (!CHI_POD_REGISTRATION_WEBHOOK_URL) {
        showFormAlert(
          "Demo mode: CHI_POD_REGISTRATION_WEBHOOK_URL is empty. Submissions stay on this device until organizers paste a webhook URL in chi-pod-registration.js.",
          true
        );
      }

      requestAnimationFrame(function () {
        var first = document.getElementById("chi-pod-full-name");
        if (first) first.focus();
      });
    }

    function showSuccessView(isDemo) {
      state.view = VIEW_SUCCESS;
      var form = document.getElementById("chi-pod-registration-form");
      var success = document.getElementById("chi-pod-reg-success");
      var msg = document.getElementById("chi-pod-success-msg");
      if (form) form.hidden = true;
      if (success) success.hidden = false;
      if (msg) {
        msg.textContent = isDemo
          ? "Thanks for pre-registering for Our first CHI Pod! Seats are limited and not guaranteed — organizers will follow up by email to confirm your spot. (Demo mode — set CHI_POD_REGISTRATION_WEBHOOK_URL to deliver registrations.)"
          : "Thanks for pre-registering for Our first CHI Pod! Seats are limited and not guaranteed — organizers will follow up by email to confirm your spot.";
      }
      var back = success && success.querySelector(".chi-pod-back-success");
      if (back) back.focus();
    }

    function validateForm() {
      clearFormErrors();
      var ok = true;
      var fullName = (document.getElementById("chi-pod-full-name").value || "").trim();
      var email = (document.getElementById("chi-pod-email").value || "").trim();
      var affiliation = (document.getElementById("chi-pod-affiliation").value || "").trim();
      var role = document.getElementById("chi-pod-role").value || "";

      if (!fullName) {
        setFieldError("chi-pod-full-name", "Please enter your full name.");
        ok = false;
      }
      if (!email) {
        setFieldError("chi-pod-email", "Please enter your email.");
        ok = false;
      } else if (!isValidEmail(email)) {
        setFieldError("chi-pod-email", "Please enter a valid email address.");
        ok = false;
      }
      if (!affiliation) {
        setFieldError("chi-pod-affiliation", "Please enter your affiliation or university.");
        ok = false;
      }
      if (!role) {
        setFieldError("chi-pod-role", "Please select your role.");
        ok = false;
      }

      if (!ok) {
        var firstInvalid = dialog.querySelector(".user-invalid-fallback");
        if (firstInvalid) firstInvalid.focus();
      }
      return ok;
    }

    function buildPayload() {
      var honeypot = document.getElementById("chi-pod_company_website");
      return {
        event: "chi-pod-registration",
        fullName: (document.getElementById("chi-pod-full-name").value || "").trim(),
        email: (document.getElementById("chi-pod-email").value || "").trim(),
        affiliation: (document.getElementById("chi-pod-affiliation").value || "").trim(),
        role: document.getElementById("chi-pod-role").value || "",
        notes: (document.getElementById("chi-pod-notes").value || "").trim(),
        company_website: honeypot ? honeypot.value || "" : "",
        user_agent: navigator.userAgent,
        submitted_at: new Date().toISOString(),
      };
    }

    function wireForm(panel) {
      var form = panel.querySelector("#chi-pod-registration-form");
      var successBack = panel.querySelector(".chi-pod-back-success");
      if (successBack) {
        successBack.addEventListener("click", function () {
          showScheduleView({ focusTitle: true });
        });
      }
      if (!form) return;

      form.addEventListener("submit", function (e) {
        e.preventDefault();

        // Bots that fill every input trip this; skip network and show success silently.
        var honeypot = document.getElementById("chi-pod_company_website");
        if (honeypot && String(honeypot.value || "").trim() !== "") {
          showSuccessView(false);
          return;
        }

        if (!validateForm()) return;

        var payload = buildPayload();
        setSubmitting(true);

        if (!CHI_POD_REGISTRATION_WEBHOOK_URL) {
          setTimeout(function () {
            setSubmitting(false);
            showSuccessView(true);
            console.log("MidwestHCI CHI Pod registration (Demo Mode). Payload:", payload);
            console.info(
              "To deliver registrations, set CHI_POD_REGISTRATION_WEBHOOK_URL in chi-pod-registration.js."
            );
          }, 700);
          return;
        }

        fetch(CHI_POD_REGISTRATION_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
          .then(function () {
            showSuccessView(false);
          })
          .catch(function (err) {
            console.error("CHI Pod registration error:", err);
            showFormAlert("We encountered a temporary network issue. Please try again in a moment.");
          })
          .finally(function () {
            setSubmitting(false);
          });
      });
    }

    function onRegisterClick(event) {
      var btn = event.target && event.target.closest && event.target.closest(".js-gather-3d, .js-register-event");
      if (!btn || !dialog.contains(btn)) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      showRegisterView();
    }

    function onDialogClose() {
      // Reset so reopen always lands on the schedule view.
      if (state.shell) showScheduleView();
    }

    function bindWhenReady() {
      if (!ensurePanel()) return false;
      dialog.addEventListener("click", onRegisterClick, true);
      dialog.addEventListener("close", onDialogClose);
      dialog.dataset.chiPodRegBound = "1";
      showScheduleView();
      return true;
    }

    if (bindWhenReady()) return;

    var observer = new MutationObserver(function () {
      if (bindWhenReady()) observer.disconnect();
    });
    observer.observe(dialog, { childList: true, subtree: true });

    // Fallback if the map bundle renders slightly later.
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (bindWhenReady() || tries > 40) clearInterval(timer);
    }, 125);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
