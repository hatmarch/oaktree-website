// Renders events from GET /posts into .events-list containers (desktop + mobile).
(function () {
  "use strict";

  var CATEGORIES = ["What's On This Week", "Upcoming Events"];

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function normalizeCategory(value) {
    var v = String(value || "").trim().toLowerCase();
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].toLowerCase() === v) return CATEGORIES[i];
    }
    return null;
  }

  function ctaHtml(event, isMobile) {
    var actionLabel = esc(event.actionLabel);
    var actionUrl = String(event.actionUrl || "").trim();
    if (!actionLabel || !actionUrl) return "";
    var external = /^https?:\/\//i.test(actionUrl);
    return '<div data-pencil-name="CTA" style="align-items: center; background-color: #c8e3dc; border-radius: 24px; box-shadow: 0px 6px 16px #ffffff; box-sizing: border-box; display: flex; flex-direction: row; flex-shrink: 0; gap: 4px; height: 48px; justify-content: center; padding: 8px 16px; width: fit-content">' +
      '<div style=\'box-sizing: border-box; color: #3b473f; font-family: "Work Sans", system-ui, sans-serif; font-size: 16px; font-style: normal; font-weight: 700; letter-spacing: 0px; line-height: 19px; text-align: left; white-space: nowrap\'>' +
        '<a class="proto-link events-cta" href="' + esc(actionUrl) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : "") + '>' + actionLabel + '</a>' +
      '</div>' +
    '</div>';
  }

  function desktopCardHtml(event) {
    var dateRange = esc(event.dateRange);
    var timeDetails = esc(event.timeDetails);
    var title = esc(event.title);
    var summary = esc(event.summary);
    var cta = ctaHtml(event, false);

    return '<div data-pencil-name="Event Card" style="align-items: flex-start; border-color: #D8ED4C; border-style: solid; border-width: 1px 0px 0px 0px; box-sizing: border-box; display: flex; flex-direction: column; flex-shrink: 0; gap: 8px; height: fit-content; justify-content: flex-start; padding: 16px 0px; width: 100%">' +
      '<div data-pencil-name="Wrap" style="align-items: center; box-sizing: border-box; display: flex; flex-direction: row; flex-shrink: 0; gap: 16px; height: fit-content; justify-content: flex-start; width: 100%">' +
        '<div data-pencil-name="Meta" style="align-items: flex-start; box-sizing: border-box; display: flex; flex-direction: column; flex-shrink: 0; gap: 4px; height: fit-content; justify-content: flex-start; width: 312px">' +
          (dateRange ? '<div data-pencil-name="Date" style=\'box-sizing: border-box; color: #302f2b; font-family: "Work Sans", system-ui, sans-serif; font-size: 18px; font-style: normal; font-weight: 400; letter-spacing: 0px; line-height: 22px; text-align: left; white-space: nowrap\'>' + dateRange + '</div>' : '') +
          (timeDetails ? '<div data-pencil-name="Time" style=\'box-sizing: border-box; color: #302f2b; font-family: "Work Sans", system-ui, sans-serif; font-size: 18px; font-style: normal; font-weight: 400; letter-spacing: 0px; line-height: 22px; text-align: left; white-space: nowrap\'>' + timeDetails + '</div>' : '') +
        '</div>' +
        '<div data-pencil-name="Details" style="align-items: flex-start; box-sizing: border-box; display: flex; flex-direction: column; flex: 1 1 0; gap: 8px; height: fit-content; justify-content: flex-start">' +
          '<div data-pencil-name="Title" style=\'box-sizing: border-box; color: #302f2b; font-family: "Work Sans", system-ui, sans-serif; font-size: 21px; font-style: normal; font-weight: 700; letter-spacing: 0px; line-height: 26px; text-align: left; width: 100%\'>' + title + '</div>' +
          (summary ? '<div data-pencil-name="Summary" style=\'box-sizing: border-box; color: #302f2b; font-family: "Work Sans", system-ui, sans-serif; font-size: 18px; font-style: normal; font-weight: 400; letter-spacing: 0px; line-height: normal; text-align: left; width: 100%\'>' + summary + '</div>' : '') +
        '</div>' +
        (cta ? '<div data-pencil-name="Actions" style="align-items: center; box-sizing: border-box; display: flex; flex-direction: row; flex-shrink: 0; gap: 16px; height: fit-content; justify-content: flex-end; width: fit-content">' + cta + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  function mobileCardHtml(event) {
    var dateRange = esc(event.dateRange);
    var timeDetails = esc(event.timeDetails);
    var title = esc(event.title);
    var summary = esc(event.summary);
    var cta = ctaHtml(event, true);

    return '<div data-pencil-name="What\'s on item - v2" style="align-items: flex-start; border-color: #D8ED4C; border-style: solid; border-width: 1px 0px 0px 0px; box-sizing: border-box; display: flex; flex-direction: column; flex-shrink: 0; gap: 8px; height: fit-content; justify-content: flex-start; padding: 16px 0px; width: 100%">' +
      '<div data-pencil-name="Wrap" style="align-items: flex-start; box-sizing: border-box; display: flex; flex-direction: column; flex-shrink: 0; gap: 0px; height: fit-content; justify-content: flex-start; width: 100%">' +
        '<div data-pencil-name="Details" style="align-items: center; box-sizing: border-box; display: flex; flex-direction: column; flex-shrink: 0; gap: 8px; height: fit-content; justify-content: flex-start; width: 303px">' +
          '<div data-pencil-name="Date" style="align-items: center; box-sizing: border-box; display: flex; flex-direction: column; flex-shrink: 0; gap: 4px; height: fit-content; justify-content: flex-start; width: 100%">' +
            (dateRange ? '<div data-pencil-name="Date" style=\'box-sizing: border-box; color: #302f2b; font-family: "Work Sans", system-ui, sans-serif; font-size: 16px; font-style: normal; font-weight: 400; letter-spacing: 0px; line-height: 19px; text-align: left; white-space: nowrap\'>' + dateRange + '</div>' : '') +
            (timeDetails ? '<div data-pencil-name="Time" style=\'box-sizing: border-box; color: #302f2b; font-family: "Work Sans", system-ui, sans-serif; font-size: 16px; font-style: normal; font-weight: 400; letter-spacing: 0px; line-height: 19px; text-align: left; white-space: nowrap\'>' + timeDetails + '</div>' : '') +
          '</div>' +
          '<div data-pencil-name="Description" style=\'box-sizing: border-box; color: #302f2b; font-family: "Work Sans", system-ui, sans-serif; font-size: 21px; font-style: normal; font-weight: 700; letter-spacing: 0px; line-height: normal; text-align: center; width: 100%\'>' + title + '</div>' +
          (summary ? '<div data-pencil-name="Summary" style=\'box-sizing: border-box; color: #302f2b; font-family: "Work Sans", system-ui, sans-serif; font-size: 16px; font-style: normal; font-weight: 400; letter-spacing: 0px; line-height: normal; text-align: center; width: 100%\'>' + summary + '</div>' : '') +
        '</div>' +
        (cta ? '<div data-pencil-name="Actions" style="align-items: flex-start; box-sizing: border-box; display: flex; flex-direction: column; flex-shrink: 0; gap: 10px; height: fit-content; justify-content: flex-start; padding: 16px 0px 8px 0px; width: 100%">' + cta + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  function emptyHtml() {
    return '<div style="color:#6b6a66; font-family:\"Work Sans\", system-ui, sans-serif; font-size:16px; padding:16px 0px">No events right now.</div>';
  }

  function render(container) {
    var category = container.getAttribute("data-category");
    var isMobile = !!container.closest(".artboard-mobile");
    fetch("/posts")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (rows) {
        var list = Array.isArray(rows) ? rows : [];
        var events = [];
        for (var i = 0; i < list.length; i++) {
          var row = list[i] || {};
          var cat = normalizeCategory(row.category);
          if (!cat) {
            console.warn("Ignoring event with unknown category:", row.category);
            continue;
          }
          if (cat !== category) continue;
          if (!row.title || !String(row.title).trim()) {
            console.warn("Skipping event with missing title:", row);
            continue;
          }
          events.push(row);
        }
        if (events.length === 0) {
          container.innerHTML = emptyHtml();
          return;
        }
        container.innerHTML = events.map(function (e) {
          return isMobile ? mobileCardHtml(e) : desktopCardHtml(e);
        }).join("");
      })
      .catch(function (err) {
        console.warn("Failed to load events:", err);
        container.innerHTML = emptyHtml();
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var containers = document.querySelectorAll(".events-list[data-category]");
    for (var i = 0; i < containers.length; i++) render(containers[i]);
  });
})();
