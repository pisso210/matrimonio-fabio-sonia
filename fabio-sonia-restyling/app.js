/* global RSVP_CONFIG */
(() => {
  "use strict";

  const EVENT_DATE = new Date("2027-07-07T10:00:00+02:00");
  const MAX_GUESTS_PER_TYPE = 12;
  const config = window.RSVP_CONFIG || {};

  const invitation = document.querySelector("#invitation");
  const backgroundMusic = document.querySelector("#background-music");
  const form = document.querySelector("#rsvpForm");
  const guestStep = document.querySelector("#guestStep");
  const adultCount = document.querySelector("#adultCount");
  const childCount = document.querySelector("#childCount");
  const guests = document.querySelector("#guests");
  const guestTotal = document.querySelector("#guestTotal");
  const formMessage = document.querySelector("#formMessage");
  const submitButton = form.querySelector("button[type=submit]");

  // La partecipazione resta dietro la busta finché l'utente non la apre.
  // Il click avvia la stessa animazione della busta originale e poi le reveal.
  function startPage() {
    const cover = document.querySelector("#cover");

  function openCover() {
    if (!cover || document.body.classList.contains("is-open")) return;

      document.body.classList.add("is-open", "reveal-enabled");

      invitation.setAttribute("aria-hidden", "false");
      cover.setAttribute("aria-hidden", "true");

      if (backgroundMusic) {
        backgroundMusic.volume = 0.35;
        backgroundMusic.play().catch(error => {
          console.warn("Riproduzione musica non riuscita:", error);
        });
    }

    startRevealObserver();
  }

    if (cover) {
      cover.addEventListener("click", openCover, { once: true });
    } else {
      // Fallback accessibile nel caso in cui la copertina venga rimossa.
      document.body.classList.add("is-open", "reveal-enabled");
      invitation.setAttribute("aria-hidden", "false");
      startRevealObserver();
    }
  }

  function startRevealObserver() {
    const sections = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      sections.forEach(section => {
        section.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0,
      rootMargin: "0px 0px -50px 0px"
    });

    sections.forEach(section => {
      observer.observe(section);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startPage, { once: true });
  } else {
    startPage();
  }

  function updateCountdown() {
    const remaining = Math.max(0, EVENT_DATE.getTime() - Date.now());
    const seconds = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(seconds / 86400),
      hours: Math.floor((seconds % 86400) / 3600),
      minutes: Math.floor((seconds % 3600) / 60),
      seconds: seconds % 60,
    };

    Object.entries(values).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = String(value).padStart(2, "0");
    });
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);



  function normaliseCount(input) {
    const parsed = Number.parseInt(input.value, 10);
    const count = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), MAX_GUESTS_PER_TYPE) : 0;
    input.value = count;
    return count;
  }

  function readGuestDrafts() {
    const drafts = new Map();
    guests.querySelectorAll(".guest-card").forEach((card) => {
      const key = card.dataset.guestKey;
      drafts.set(key, {
        name: card.querySelector("[data-field=name]").value,
        restrictionKind: card.querySelector("[data-field=restrictionKind]").value,
        restrictionDetails: card.querySelector("[data-field=restrictionDetails]").value,
      });
    });
    return drafts;
  }

  function guestCard(type, index) {
    const label = type === "adult" ? "Adulto" : "Bambino";
    const key = `${type}-${index}`;
    const card = document.createElement("article");
    card.className = "guest-card";
    card.dataset.guestType = type;
    card.dataset.guestKey = key;
    card.innerHTML = `
      <div class="guest-card__header">
        <h4>${label} ${index + 1}</h4>
        <span>${type === "adult" ? "oltre 10 anni" : "sotto 10 anni"}</span>
      </div>
      <div class="guest-card__fields">
        <label>Nome e cognome
          <input data-field="name" name="${key}-name" autocomplete="name" required placeholder="Nome dell’invitato" />
        </label>
        <label>Allergie / intolleranze
          <select data-field="restrictionKind" name="${key}-restriction-kind">
            <option value="none">Nessuna</option>
            <option value="allergy">Allergia</option>
            <option value="intolerance">Intolleranza</option>
            <option value="both">Allergia e intolleranza</option>
          </select>
        </label>
        <label class="guest-card__restriction" hidden>Specificare alimento/i o esigenza
          <input data-field="restrictionDetails" name="${key}-restriction-details" placeholder="Es. celiachia, frutta a guscio..." disabled />
        </label>
      </div>
    `;

    const kind = card.querySelector("[data-field=restrictionKind]");
    kind.addEventListener("change", () => updateRestrictionField(card));
    return card;
  }

  function updateRestrictionField(card) {
    const kind = card.querySelector("[data-field=restrictionKind]");
    const label = card.querySelector(".guest-card__restriction");
    const details = card.querySelector("[data-field=restrictionDetails]");
    const required = kind.value !== "none";
    label.hidden = !required;
    details.disabled = !required;
    details.required = required;
    if (!required) details.value = "";
  }

  function renderGuests() {
    const drafts = readGuestDrafts();
    const adultTotal = normaliseCount(adultCount);
    const childTotal = normaliseCount(childCount);
    const fragment = document.createDocumentFragment();

    [
      ["adult", adultTotal],
      ["child", childTotal],
    ].forEach(([type, count]) => {
      for (let index = 0; index < count; index += 1) {
        const card = guestCard(type, index);
        const draft = drafts.get(`${type}-${index}`);
        if (draft) {
          card.querySelector("[data-field=name]").value = draft.name;
          card.querySelector("[data-field=restrictionKind]").value = draft.restrictionKind;
          card.querySelector("[data-field=restrictionDetails]").value = draft.restrictionDetails;
          updateRestrictionField(card);
        }
        fragment.appendChild(card);
      }
    });

    guests.replaceChildren(fragment);
    guestTotal.textContent = adultTotal + childTotal;
  }

  function attending() {
    return form.elements.attendance.value === "yes";
  }

  function syncAttendance() {
    const isAttending = attending();
    guestStep.hidden = !isAttending;
    guestStep.querySelectorAll("input, select").forEach((field) => {
      field.disabled = !isAttending;
    });
    if (isAttending) {
      adultCount.disabled = false;
      childCount.disabled = false;
      renderGuests();
    }
  }

  form.querySelectorAll("input[name=attendance]").forEach((radio) => {
    radio.addEventListener("change", syncAttendance);
  });
  adultCount.addEventListener("input", renderGuests);
  childCount.addEventListener("input", renderGuests);

  function formattedRestriction(kind) {
    return {
      none: "Nessuna",
      allergy: "Allergia",
      intolerance: "Intolleranza",
      both: "Allergia e intolleranza",
    }[kind] || "Nessuna";
  }

  function guestPayload() {
    return [...guests.querySelectorAll(".guest-card")].map((card) => {
      const type = card.dataset.guestType;
      const kind = card.querySelector("[data-field=restrictionKind]").value;
      return {
        category: type,
        ageGroup: type === "adult" ? "Oltre 10 anni" : "Sotto 10 anni",
        fullName: card.querySelector("[data-field=name]").value.trim(),
        dietaryType: formattedRestriction(kind),
        dietaryDetails: kind === "none" ? "" : card.querySelector("[data-field=restrictionDetails]").value.trim(),
      };
    });
  }

  function buildPayload() {
    const isAttending = attending();
    const guestsList = isAttending ? guestPayload() : [];
    return {
      type: "wedding-rsvp",
      version: 1,
      eventName: config.eventName || "Matrimonio Fabio e Sonia",
      submittedAt: new Date().toISOString(),
      attendance: isAttending ? "Conferma" : "Non partecipa",
      contact: {
        fullName: form.elements.contactName.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
      },
      totals: {
        adults: guestsList.filter((guest) => guest.category === "adult").length,
        children: guestsList.filter((guest) => guest.category === "child").length,
        guests: guestsList.length,
      },
      guests: guestsList,
      notes: form.elements.notes.value.trim(),
    };
  }

  function setMessage(message, type = "") {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type ? `is-${type}` : ""}`;
  }

  function validateAttendingGuests() {
    if (!attending()) return true;
    const total = normaliseCount(adultCount) + normaliseCount(childCount);
    if (total === 0) {
      setMessage("Indica almeno un adulto o un bambino per confermare la presenza.", "error");
      adultCount.focus();
      return false;
    }
    return true;
  }

  async function sendRsvp(payload) {
    const response = await fetch(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    const text = await response.text();
    let result = {};
    try { result = JSON.parse(text); } catch (_) { /* Google may return an empty response only on a bad deployment. */ }
    if (!response.ok || result.ok === false) {
      throw new Error(result.error || "Il servizio di raccolta non ha accettato la richiesta.");
    }
    return result;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setMessage("");

    if (!form.reportValidity() || !validateAttendingGuests()) return;
    if (!config.endpoint || config.endpoint.includes("INCOLLA") || config.endpoint.includes("IL_TUO_ID")) {
      setMessage("Il modulo è in anteprima: configura l’URL del Google Apps Script in rsvp-config.js prima di pubblicarlo.", "error");
      return;
    }

    const originalText = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.textContent = "Invio in corso…";
    try {
      await sendRsvp(buildPayload());
      form.reset();
      guests.replaceChildren();
      guestTotal.textContent = "0";
      guestStep.hidden = true;
      setMessage("Grazie! La vostra risposta è stata registrata. Non vediamo l’ora di festeggiare insieme.", "success");
    } catch (error) {
      console.error("RSVP error", error);
      setMessage("Non siamo riusciti a inviare la risposta. Riprova tra poco oppure contatta gli sposi.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = originalText;
    }
  });
})();
