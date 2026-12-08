// ============================================================================
// JAMBATAN API PINTAR (API BRIDGE) eKOKUM SKSB — VERCEL KE GOOGLE APPS SCRIPT
// ============================================================================
const EKOKUM_GAS_API_URL = "https://script.google.com/macros/s/AKfycbwkEgS2OlHjJAbY6xuSTio-vYbBlIdc8sVjeOp_CDxFf_nZ5eAr8iavi_kNhR-WgO2a1g/exec";

(function () {
  function createRunner(successHandler, failureHandler) {
    return new Proxy(
      {},
      {
        get: function (_, prop) {
          if (prop === "withSuccessHandler") {
            return function (fn) {
              return createRunner(fn, failureHandler);
            };
          }
          if (prop === "withFailureHandler") {
            return function (fn) {
              return createRunner(successHandler, fn);
            };
          }

          // Sebarang panggilan fungsi backend (cth: getCalendarActivities2027, submitGerkoReport)
          return function () {
            const args = Array.prototype.slice.call(arguments);
            // Gunakan text/plain bagi mengelakkan sekatan CORS Preflight pada Google Apps Script
            fetch(EKOKUM_GAS_API_URL, {
              method: "POST",
              headers: {
                "Content-Type": "text/plain;charset=utf-8"
              },
              body: JSON.stringify({
                action: prop,
                args: args
              }),
              redirect: "follow"
            })
              .then(function (response) {
                if (!response.ok) {
                  throw new Error("Ralat HTTP: " + response.status);
                }
                return response.json();
              })
              .then(function (data) {
                if (typeof successHandler === "function") {
                  successHandler(data);
                }
              })
              .catch(function (err) {
                console.error("Ralat Sambungan API [" + prop + "]:", err);
                if (typeof failureHandler === "function") {
                  failureHandler(err);
                }
              });
          };
        }
      }
    );
  }

  // Wujudkan objek global google.script.run supaya serasi 100% dengan semua modul sedia ada
  window.google = window.google || {};
  window.google.script = {
    run: createRunner(null, null)
  };
})();