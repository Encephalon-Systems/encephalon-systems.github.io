// Encephalon Systems — the site's behaviour, shared by every page.
//
// Everything here is an enhancement: with JavaScript off, a page shows
// the whole transcript, the plain commands and the usual links.
//
//  1. a Copy button on the install commands;
//  2. a project page's bar of sections marks the section in view;
//  3. a terminal transcript replays, turn by turn, the first time it
//     scrolls into view (not when the reader asked for reduced motion).

(function () {
  'use strict';

  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Copy the commands, without their comment lines. -----------------
  function addCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (box) {
      var pre = box.querySelector('pre');
      if (!pre || !navigator.clipboard) return;

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy';
      button.textContent = 'Copy';
      button.setAttribute('aria-label', 'Copy the commands');

      button.addEventListener('click', function () {
        var commands = pre.textContent
          .split('\n')
          .filter(function (line) { return line.trim() && line.trim()[0] !== '#'; })
          .join('\n');
        navigator.clipboard.writeText(commands + '\n').then(function () {
          button.textContent = 'Copied';
          button.classList.add('done');
          setTimeout(function () {
            button.textContent = 'Copy';
            button.classList.remove('done');
          }, 1800);
        }, function () {
          button.textContent = 'Press Ctrl+C';
        });
      });

      box.appendChild(button);
    });
  }

  // 2. Mark the section in view in the navigation. ----------------------
  function trackSections() {
    if (!('IntersectionObserver' in window)) return;
    var links = {};
    document.querySelectorAll('.page-nav a[href^="#"]').forEach(function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = links[entry.target.id];
        if (!link || !entry.isIntersecting) return;
        Object.keys(links).forEach(function (id) {
          links[id].removeAttribute('aria-current');
        });
        link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  // 3. Replay the transcript once. --------------------------------------
  function replayTranscript() {
    var transcript = document.querySelector('[data-replay]');
    if (!transcript || reducedMotion || !('IntersectionObserver' in window)) return;

    var turns = Array.prototype.slice.call(transcript.querySelectorAll('.turn'));
    transcript.classList.add('replaying');

    var observer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      turns.forEach(function (turn, i) {
        // The assistant's replies wait a little longer, as if thinking.
        var replies = turn.classList.contains('lexi') || turn.classList.contains('aeterna');
        var delay = i * 420 + (replies ? 260 : 0);
        setTimeout(function () { turn.classList.add('shown'); }, delay);
      });
    }, { threshold: 0.35 });

    observer.observe(transcript);
  }

  function start() {
    addCopyButtons();
    trackSections();
    replayTranscript();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
