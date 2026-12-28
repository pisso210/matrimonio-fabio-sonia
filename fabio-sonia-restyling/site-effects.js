/* Effetti decorativi indipendenti dalla logica RSVP.
   La raccolta delle conferme continua a essere gestita da app.js. */
(() => {
  "use strict";

  const audio = document.querySelector("#weddingMusic");
  const musicButton = document.querySelector("#musicToggle");

  // Mostra il pulsante solo se il file audio è presente e leggibile.
  if (audio && musicButton) {
    audio.addEventListener("loadedmetadata", () => { musicButton.hidden = false; }, { once: true });
    audio.addEventListener("error", () => { musicButton.hidden = true; });
    musicButton.addEventListener("click", async () => {
      if (audio.paused) {
        try {
          await audio.play();
          musicButton.classList.add("is-playing");
          musicButton.setAttribute("aria-label", "Metti in pausa la musica");
          musicButton.querySelector(".music-toggle__label").textContent = "Pausa";
        } catch (error) {
          console.warn("Riproduzione audio non disponibile:", error);
        }
      } else {
        audio.pause();
        musicButton.classList.remove("is-playing");
        musicButton.setAttribute("aria-label", "Attiva la musica");
        musicButton.querySelector(".music-toggle__label").textContent = "Musica";
      }
    });
  }
})();
