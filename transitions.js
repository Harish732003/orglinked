/**
 * Cross-Page Shutter Transition Engine
 * Intercepts local navigation and coordinates smooth page change animations
 */

(function() {
  'use strict';

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Create transition overlay
  function createOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'shutter-transition-root';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: linear-gradient(135deg, #05070b 0%, #0D1F3C 50%, #05070b 100%);
      z-index: 99999;
      pointer-events: none;
      transform: translateY(100%);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    `;
    document.body.appendChild(overlay);
    return overlay;
  }

  // Initialize transitions
  function initTransitions() {
    if (prefersReducedMotion) {
      // Skip animations for users who prefer reduced motion
      return;
    }

    const overlay = createOverlay();

    // Intercept local page links
    document.addEventListener('click', (e) => {
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      
      // Skip external links, anchors, and blank targets
      if (!href || href.startsWith('#') || anchor.target === '_blank') {
        return;
      }

      try {
        const url = new URL(anchor.href);
        
        // Only handle same-origin links
        if (url.origin === window.location.origin) {
          // Check if it's a different page
          const currentPath = window.location.pathname.replace(/\/$/, '');
          const newPath = url.pathname.replace(/\/$/, '');
          
          if (currentPath !== newPath) {
            e.preventDefault();
            
            // Slide curtain up
            overlay.style.pointerEvents = 'auto';
            overlay.style.transform = 'translateY(0%)';
            
            setTimeout(() => {
              // Store flag for next page load
              sessionStorage.setItem('transition-active', 'true');
              window.location.href = href;
            }, 300);
          }
        }
      } catch (err) {
        // Invalid URL, let default behavior handle it
      }
    });

    // Slide out when loading a new page
    if (sessionStorage.getItem('transition-active') === 'true') {
      requestAnimationFrame(() => {
        overlay.style.transform = 'translateY(-100%)';
        overlay.style.pointerEvents = 'none';
        sessionStorage.removeItem('transition-active');
      });
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTransitions);
  } else {
    initTransitions();
  }
})();
