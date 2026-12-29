/* ==========================================================================
   İNKA Danışmanlık & Medya - Root Application Script Proxy
   Single Source of Truth: js/app.js
   ========================================================================== */
(function() {
    const script = document.createElement('script');
    script.src = 'js/app.js';
    script.defer = true;
    document.head.appendChild(script);
})();
