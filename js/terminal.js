/**
 * terminal.js
 * Typewriter-style terminal animation for the hero section.
 * Lines are revealed sequentially with staggered CSS transitions.
 * Stays within 500ms TTI — first line visible within 100ms.
 */
(function () {
  'use strict';

  const body = document.getElementById('terminal-body');
  if (!body) return;

  const LINES = [
    { delay: 80,  html: '<span class="prompt">armory</span><span class="dim"> ~ </span><span class="cmd">init workflow --name="data-pipeline"</span>' },
    { delay: 240, html: '<span class="ok">✓</span><span class="dim"> Workspace initialized</span>' },
    { delay: 380, html: '<span class="prompt">armory</span><span class="dim"> ~ </span><span class="cmd">agent spawn --type="transformer" --instances=3</span>' },
    { delay: 540, html: '<span class="info">→</span><span class="dim"> Spawning agents [</span><span class="ok">■■■</span><span class="dim">]  3/3 ready</span>' },
    { delay: 720, html: '<span class="prompt">armory</span><span class="dim"> ~ </span><span class="cmd">connect --source=postgres --sink=bigquery</span>' },
    { delay: 880, html: '<span class="ok">✓</span><span class="dim"> 142M records/day pipeline active</span>' },
    { delay: 1040,html: '<span class="info">›</span><span class="dim"> Latency: </span><span class="ok">2.3ms p99</span><span class="dim">  Throughput: </span><span class="ok">99.9%</span>' },
    { delay: 1200,html: '<span class="cursor-line"><span class="prompt">armory</span><span class="dim"> ~ </span><span class="terminal-cursor"></span></span>' },
  ];

  function renderLine(lineData) {
    const span = document.createElement('span');
    span.className  = 'terminal-line';
    span.innerHTML  = lineData.html;
    body.appendChild(span);

    // Force reflow so transition fires
    span.getBoundingClientRect();
    requestAnimationFrame(() => {
      span.classList.add('visible');
    });
  }

  LINES.forEach((line) => {
    setTimeout(() => renderLine(line), line.delay);
  });

})();
