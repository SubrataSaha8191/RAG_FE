/* RAGBOT website chat. <script src="https://YOUR-APP/widget.js" data-assistant="KEY" async></script> */
(function () {
  var script = document.currentScript;
  var key = script && script.getAttribute("data-assistant");
  if (!key || window.__ragbot) return;
  window.__ragbot = true;
  var origin = new URL(script.src).origin;

  function start() {
    var frame = document.createElement("iframe");
    frame.src = origin + "/embed/" + encodeURIComponent(key);
    frame.title = "Chat";
    frame.allow = "clipboard-write";
    var button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Open chat");
    button.setAttribute("aria-expanded", "false");
    button.innerHTML =
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/></svg>';
    var base = "position:fixed;z-index:2147483000;border:0;";
    button.style.cssText =
      base + "right:20px;bottom:20px;width:56px;height:56px;border-radius:12px;color:#fff;cursor:pointer;display:none;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.25)";
    var open = false;

    function place() {
      var small = window.innerWidth < 480;
      // full screen on a phone: the launcher would sit on top of Send, and the chat has its own close
      button.style.visibility = open && small ? "hidden" : "visible";
      frame.style.cssText =
        base +
        "background:#fff;box-shadow:0 16px 48px rgba(0,0,0,.28);visibility:" + (open ? "visible" : "hidden") + ";" +
        (small
          ? "inset:0;width:100%;height:100%;border-radius:0"
          : "right:20px;bottom:88px;width:380px;height:min(600px,calc(100vh - 108px));border-radius:14px");
    }
    function set(next) {
      open = next;
      button.setAttribute("aria-expanded", String(open));
      place();
      if (open) frame.focus();
    }

    button.addEventListener("click", function () { set(!open); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) set(false); });
    window.addEventListener("resize", place);
    // the button appears only once the chat has loaded, so a switched-off or unlisted site shows nothing
    window.addEventListener("message", function (e) {
      if (e.origin !== origin || e.source !== frame.contentWindow || !e.data) return;
      if (e.data.ragbot === "ready") {
        button.style.background = e.data.color;
        button.style.display = "flex";
      }
      if (e.data.ragbot === "close") {
        set(false);
        button.focus();
      }
    });

    place();
    document.body.appendChild(frame);
    document.body.appendChild(button);
  }

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
