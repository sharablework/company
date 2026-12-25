/**
 * Sharable documentation runtime:
 * - Client-side syntax highlighting (zero external deps, matching website/developers pattern)
 * - Copy-to-clipboard button on code blocks + deep-link copy on reference entries
 * - Scroll spy on sticky sidebar navigation
 * - Instant sidebar search/filter
 * - Mobile "On this page" drawer toggle
 */
(function () {
  // ---- 1. Single-pass Lightweight Syntax Highlighter (safe HTML escaping, zero nested tokens)
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function span(cls, text) {
    return '<span class="tok-' + cls + '">' + esc(text) + '</span>';
  }
  function scan(str, re, format) {
    var out = '';
    var last = 0;
    var m;
    re.lastIndex = 0;
    while ((m = re.exec(str)) !== null) {
      if (m.index > last) out += esc(str.slice(last, m.index));
      out += format(m);
      last = re.lastIndex;
      if (m[0].length === 0) re.lastIndex += 1;
    }
    if (last < str.length) out += esc(str.slice(last));
    return out;
  }

  function highlight(raw, lang) {
    if (lang === 'json') {
      return scan(
        raw,
        /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g,
        function (m) {
          if (m[1]) return m[2] ? span('key', m[1]) + esc(m[2]) : span('st', m[1]);
          if (m[3]) return span('kw', m[3]);
          return span('num', m[0]);
        }
      );
    }
    if (lang === 'bash' || lang === 'sh') {
      return scan(
        raw,
        /(#[^\n]*)|('[^']*'|"(?:\\.|[^"\\])*")|\b(curl|sharable|claude|npx|pnpm|export)\b|(\s)(--?[a-zA-Z0-9-]+)/g,
        function (m) {
          if (m[1]) return span('cm', m[1]);
          if (m[2]) return span('st', m[2]);
          if (m[3]) return span('fn', m[3]);
          if (m[5]) return esc(m[4]) + span('kw', m[5]);
          return esc(m[0]);
        }
      );
    }
    if (lang === 'yaml' || lang === 'yml') {
      return raw.split('\n').map(function (line) {
        if (/^\s*#/.test(line)) return span('cm', line);
        var km = line.match(/^(\s*(?:-\s+)?)([a-zA-Z0-9_$-]+)(:)(.*)$/);
        if (!km) return esc(line);
        var restHtml = scan(
          km[4],
          /(#[^\n]*)|('[^']*'|"(?:\\.|[^"\\])*")|\b(true|false|null)\b|\b(\d+(?:\.\d+)?)\b/g,
          function (rm) {
            if (rm[1]) return span('cm', rm[1]);
            if (rm[2]) return span('st', rm[2]);
            if (rm[3]) return span('kw', rm[3]);
            if (rm[4]) return span('num', rm[4]);
            return esc(rm[0]);
          }
        );
        return esc(km[1]) + span('key', km[2]) + esc(km[3]) + restHtml;
      }).join('\n');
    }
    if (lang === 'ts' || lang === 'js') {
      return scan(
        raw,
        /(\/\/[^\n]*)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|\b(import|export|from|const|let|var|async|await|return|if|else|for|of|new|throw|try|catch|type|interface|true|false|null|undefined)\b|\b(defineFunction|defineRenderer|defineComponent|defineConnector|respond|ValidationError|createTestHost|connectorRoutes)\b|\b(\d+(?:\.\d+)?)\b/g,
        function (m) {
          if (m[1]) return span('cm', m[1]);
          if (m[2]) return span('st', m[2]);
          if (m[3]) return span('kw', m[3]);
          if (m[4]) return span('fn', m[4]);
          if (m[5]) return span('num', m[5]);
          return esc(m[0]);
        }
      );
    }
    return esc(raw);
  }

  document.querySelectorAll('.code pre code').forEach(function (el) {
    var m = (el.className || '').match(/lang-([a-z]+)/);
    var raw = el.textContent || '';
    el.setAttribute('data-raw', raw);
    if (m) el.innerHTML = highlight(raw, m[1]);
  });

  // ---- 2. Copy button on every .code block
  document.querySelectorAll('.code').forEach(function (box) {
    var bar = box.querySelector('.code-bar');
    var codeEl = box.querySelector('pre code');
    if (!bar || !codeEl || bar.querySelector('.code-copy')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code snippet');
    btn.addEventListener('click', function () {
      var text = codeEl.getAttribute('data-raw') || codeEl.textContent || '';
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(function () {
        if (typeof window.sharableTrack === 'function') {
          var langMatch = (codeEl.className || '').match(/lang-([a-z]+)/);
          window.sharableTrack('docs_code_copied', { lang: langMatch ? langMatch[1] : 'text' });
        }
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(function () {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 1600);
      }).catch(function () {});
    });
    bar.appendChild(btn);
  });

  // ---- 2b. Copy button on every .prompt-card (/docs/prompts)
  document.querySelectorAll('.prompt-card').forEach(function (card) {
    var textEl = card.querySelector('.prompt-text');
    if (!textEl || card.querySelector('.prompt-copy')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'prompt-copy';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy prompt');
    btn.addEventListener('click', function () {
      var raw = (textEl.getAttribute('data-prompt') || textEl.textContent || '')
        .trim()
        .replace(/^[\u201c"]|[\u201d"]$/g, '');
      if (!navigator.clipboard || !raw) return;
      navigator.clipboard.writeText(raw).then(function () {
        if (typeof window.sharableTrack === 'function') {
          var entry = card.closest('article.ref-entry');
          window.sharableTrack('docs_prompt_copied', {
            section: entry ? entry.id : 'prompts',
          });
        }
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(function () {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 1600);
      }).catch(function () {});
    });
    card.appendChild(btn);
  });

  // ---- 3. Copy deep-link anchor on Reference entries
  document.querySelectorAll('.anchor-btn').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      var url = location.origin + location.pathname + href;
      if (navigator.clipboard) {
        e.preventDefault();
        history.replaceState(null, '', href);
        var target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        navigator.clipboard.writeText(url).then(function () {
          var prev = link.textContent;
          link.textContent = 'Copied link';
          setTimeout(function () { link.textContent = prev; }, 1400);
        }).catch(function () {});
      }
    });
  });

  // ---- 4. Sidebar Scroll Spy
  var sidenav = document.querySelector('nav.doc-sidenav');
  if (sidenav) {
    var navLinks = Array.prototype.slice.call(sidenav.querySelectorAll('a[href^="#"]'));
    var byId = new Map();
    navLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (id) byId.set(id, a);
    });

    var current = null;
    function setActive(a) {
      if (!a || a === current) return;
      if (current) current.classList.remove('on');
      current = a;
      current.classList.add('on');
      if (sidenav.offsetParent !== null) {
        current.scrollIntoView({ block: 'nearest' });
      }
    }

    if ('IntersectionObserver' in window && byId.size > 0) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var a = byId.get(entry.target.id);
            if (a) setActive(a);
          }
        });
      }, { rootMargin: '-12% 0px -76% 0px', threshold: 0 });

      byId.forEach(function (_a, id) {
        var el = document.getElementById(id);
        if (el) io.observe(el);
      });
    }

    // ---- 5. Sidebar Search Filter
    var searchInput = document.getElementById('docNavSearch');
    if (searchInput) {
      var groups = Array.prototype.slice.call(sidenav.querySelectorAll('.doc-nav-group'));
      var searchTrackTimer = null;
      searchInput.addEventListener('input', function () {
        var q = searchInput.value.trim().toLowerCase();
        var totalShown = 0;
        groups.forEach(function (group) {
          var links = Array.prototype.slice.call(group.querySelectorAll('a'));
          var shown = 0;
          links.forEach(function (a) {
            var text = (a.textContent || '').toLowerCase();
            var match = !q || text.indexOf(q) !== -1;
            a.hidden = !match;
            if (match) shown += 1;
          });
          totalShown += shown;
          group.hidden = shown === 0;
        });
        if (searchTrackTimer) clearTimeout(searchTrackTimer);
        if (q.length >= 2) {
          searchTrackTimer = setTimeout(function () {
            if (typeof window.sharableTrack === 'function') {
              window.sharableTrack('docs_search_used', { query_len: q.length, results_count: totalShown });
            }
          }, 700);
        }
      });
    }

    // ---- 6. Mobile TOC Toggle
    var tocBtn = document.getElementById('docTocToggle');
    if (tocBtn) {
      var setTocOpen = function (open) {
        sidenav.classList.toggle('open', open);
        tocBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        tocBtn.textContent = open ? 'Close contents' : 'On this page';
        document.body.style.overflow = open ? 'hidden' : '';
      };
      tocBtn.addEventListener('click', function () {
        setTocOpen(!sidenav.classList.contains('open'));
      });
      sidenav.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('a') && sidenav.classList.contains('open')) {
          setTocOpen(false);
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && sidenav.classList.contains('open')) setTocOpen(false);
      });
    }
  }

  // ---- 7. Course-Style Guides Progress Tracking (localStorage)
  var PROGRESS_KEY = 'sharable-guides-progress';
  var GUIDE_LIST = [
    { slug: 'getting-started', num: '01', title: 'Getting started' },
    { slug: 'design-mode', num: '02', title: 'Shaping your app in Design Mode' },
    { slug: 'data-and-rules', num: '03', title: 'Organizing data, formulas & rules' },
    { slug: 'dashboards-and-forms', num: '04', title: 'Dashboards, forms & public pages' },
    { slug: 'sharing-and-roles', num: '05', title: 'Sharing, roles & team access' },
    { slug: 'ai-and-mcp', num: '06', title: 'Working with AI assistants (MCP)' },
    { slug: 'connections-and-flows', num: '07', title: 'Connected systems & Data flows' },
    { slug: 'library-and-reuse', num: '08', title: 'Shared building blocks & scaling' },
    { slug: 'governance-and-inspect', num: '09', title: 'Governance, 3D Inspect & enterprise setup' }
  ];

  function loadProgress() {
    try {
      var raw = localStorage.getItem(PROGRESS_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress(map) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function countDone(map) {
    return GUIDE_LIST.reduce(function (acc, g) {
      return acc + (map[g.slug] ? 1 : 0);
    }, 0);
  }

  function renderCourseUI() {
    var map = loadProgress();
    var total = GUIDE_LIST.length;
    var done = countDone(map);
    var pct = Math.round((done / total) * 100);

    // Update sidebar guide links & compact progress bar
    document.querySelectorAll('[data-guide-nav]').forEach(function (link) {
      var slug = link.getAttribute('data-guide-nav');
      var num = link.getAttribute('data-guide-num') || '';
      var isDone = Boolean(map[slug]);
      link.classList.toggle('is-done', isDone);
      var badge = link.querySelector('.nav-step-num');
      if (badge) badge.textContent = isDone ? '✓' : num;
    });

    var sideCount = document.getElementById('sidenavProgressCount');
    var sideFill = document.getElementById('sidenavProgressFill');
    if (sideCount) sideCount.textContent = done + ' / ' + total;
    if (sideFill) sideFill.style.width = pct + '%';

    // Update Curriculum Hub (/docs/guides)
    var hubCard = document.getElementById('courseProgressCard');
    if (hubCard) {
      hubCard.classList.toggle('is-all-done', done === total);
      var hubCount = document.getElementById('cpCount');
      var hubFill = document.getElementById('cpFill');
      var hubSub = document.getElementById('cpSub');
      var hubCta = document.getElementById('cpCta');
      var hubReset = document.getElementById('cpReset');

      if (hubCount) {
        hubCount.textContent = done === total
          ? 'All ' + total + ' guides completed'
          : done + ' of ' + total + ' guides completed';
      }
      if (hubFill) hubFill.style.width = pct + '%';

      var nextGuide = GUIDE_LIST.find(function (g) { return !map[g.slug]; });
      if (hubSub) {
        if (done === 0) {
          hubSub.textContent = 'Work through the guides in order, or jump straight to the topic your team needs today.';
        } else if (done === total) {
          hubSub.textContent = 'You have finished the full Sharable learning path. Your workspace is ready for Monday morning.';
        } else {
          hubSub.textContent = 'Up next: Guide ' + nextGuide.num + ' - ' + nextGuide.title + '.';
        }
      }
      if (hubCta) {
        if (done === 0) {
          hubCta.href = '/docs/guides/' + GUIDE_LIST[0].slug;
          hubCta.innerHTML = 'Start Guide 01 <span aria-hidden="true">&rarr;</span>';
        } else if (nextGuide) {
          hubCta.href = '/docs/guides/' + nextGuide.slug;
          hubCta.innerHTML = 'Continue: Guide ' + nextGuide.num + ' <span aria-hidden="true">&rarr;</span>';
        } else {
          hubCta.href = '/docs/reference';
          hubCta.innerHTML = 'Browse Feature Reference <span aria-hidden="true">&rarr;</span>';
        }
      }
      if (hubReset) hubReset.hidden = done === 0;

      document.querySelectorAll('[data-course-card]').forEach(function (card) {
        var slug = card.getAttribute('data-course-card');
        var num = card.getAttribute('data-course-num') || '';
        var isDone = Boolean(map[slug]);
        card.classList.toggle('is-done', isDone);
        var numEl = card.querySelector('.cc-num');
        var stateEl = card.querySelector('.cc-state');
        if (numEl) numEl.textContent = isDone ? '✓' : num;
        if (stateEl) stateEl.textContent = isDone ? 'Completed - review guide' : 'Start guide';
      });
    }

    // Update Individual Guide Page completion card & header pill
    var guideCard = document.getElementById('guideCompleteCard');
    if (guideCard) {
      var slug = guideCard.getAttribute('data-guide-slug');
      var num = guideCard.getAttribute('data-guide-num');
      var nextUrl = guideCard.getAttribute('data-next-url');
      var nextLabel = guideCard.getAttribute('data-next-label');
      var isDone = Boolean(map[slug]);

      guideCard.classList.toggle('is-done', isDone);
      var pill = document.getElementById('guideDonePill');
      if (pill) pill.hidden = !isDone;

      var statusEl = document.getElementById('gcStatus');
      var headingEl = document.getElementById('gcHeading');
      var bodyEl = document.getElementById('gcBody');
      var toggleBtn = document.getElementById('gcToggleBtn');
      var nextBtn = document.getElementById('gcNextBtn');

      if (statusEl) {
        statusEl.textContent = isDone
          ? 'Completed · ' + done + ' of ' + total + ' guides done'
          : 'Guide ' + num + ' of 0' + total + ' · ' + done + ' completed so far';
      }
      if (headingEl) {
        if (done === total && isDone) {
          headingEl.textContent = 'You completed all ' + total + ' Sharable guides.';
        } else if (isDone) {
          headingEl.textContent = 'Guide ' + num + ' complete.';
        } else {
          headingEl.textContent = 'Ready to mark Guide ' + num + ' complete?';
        }
      }
      if (bodyEl) {
        if (done === total && isDone) {
          bodyEl.textContent = 'You now have the full playbook - from first prompt to enterprise governance. Keep the Feature Reference handy whenever you need a quick lookup.';
        } else if (isDone) {
          bodyEl.textContent = nextLabel
            ? 'Nice work. Continue to ' + nextLabel + ' whenever you are ready.'
            : 'Nice work. Head back to the curriculum overview or explore the Feature Reference.';
        } else {
          bodyEl.textContent = 'Mark this guide done to keep track of where you are in the learning path.';
        }
      }
      if (toggleBtn) {
        toggleBtn.textContent = isDone ? 'Completed ✓ (click to undo)' : 'Mark complete';
        toggleBtn.className = isDone ? 'btn btn-done' : 'btn btn-default';
        toggleBtn.setAttribute('aria-pressed', isDone ? 'true' : 'false');
      }
      if (nextBtn && nextUrl) {
        nextBtn.innerHTML = isDone
          ? 'Continue to ' + nextLabel + ' <span aria-hidden="true">&rarr;</span>'
          : 'Complete &amp; continue to ' + nextLabel + ' <span aria-hidden="true">&rarr;</span>';
      }
    }
  }

  // Bind buttons once
  var resetBtn = document.getElementById('cpReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      saveProgress({});
      renderCourseUI();
    });
  }

  var guideCardEl = document.getElementById('guideCompleteCard');
  if (guideCardEl) {
    var currentSlug = guideCardEl.getAttribute('data-guide-slug');
    var toggleBtnEl = document.getElementById('gcToggleBtn');
    var nextBtnEl = document.getElementById('gcNextBtn');

    if (toggleBtnEl) {
      toggleBtnEl.addEventListener('click', function () {
        var map = loadProgress();
        if (map[currentSlug]) {
          delete map[currentSlug];
        } else {
          map[currentSlug] = new Date().toISOString().slice(0, 10);
          if (typeof window.sharableTrack === 'function') {
            window.sharableTrack('docs_guide_completed', {
              guide_slug: currentSlug,
              completed_count: countDone(map),
            });
          }
        }
        saveProgress(map);
        renderCourseUI();
      });
    }

    if (nextBtnEl) {
      nextBtnEl.addEventListener('click', function () {
        var map = loadProgress();
        if (!map[currentSlug]) {
          map[currentSlug] = new Date().toISOString().slice(0, 10);
          saveProgress(map);
        }
      });
    }
  }

  if (document.getElementById('courseProgressCard') || document.getElementById('guideCompleteCard') || document.querySelector('[data-guide-nav]')) {
    renderCourseUI();
    window.addEventListener('storage', function (e) {
      if (e.key === PROGRESS_KEY) renderCourseUI();
    });
  }
})();
