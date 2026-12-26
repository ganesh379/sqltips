/*
 * Minimal stand-in for Essential Blocks' frontend-controls.js, which was not
 * included in the static export. The post-carousel and table-of-contents
 * blocks read their helpers from window.eb_frontend and crash without it.
 */
(function () {
  if (window.eb_frontend) return;

  function sanitizeIconValue(value) {
    return String(value || '').replace(/[^\w\s:-]/g, '');
  }

  function iconHTML(value, extraClass) {
    var cls = sanitizeIconValue(value) + (extraClass ? ' ' + sanitizeIconValue(extraClass) : '');
    return '<i aria-hidden="true" class="' + cls.trim() + '"></i>';
  }

  window.eb_frontend = {
    sanitizeIconValue: sanitizeIconValue,
    sanitizeHTML: function (html) { return html; },
    generateArrowHTML: function (value, direction) {
      return '<div class="slick-' + direction + '">' + iconHTML(value) + '</div>';
    },
    EBRenderIconWithSVG: iconHTML,
    loadSvgIcons: function () {}
  };
})();
