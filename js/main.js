/* ============================================================
   NIVAAS REALTY - interactions & animation
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  gsap.registerPlugin(ScrollTrigger);

  var lenis = null;
  if (!reduceMotion) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function getElement(target) {
    return typeof target === 'string' ? document.querySelector(target) : target;
  }

  function scrollToTarget(target) {
    if (lenis) {
      lenis.scrollTo(target, { offset: -70 });
      return;
    }

    var el = getElement(target);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var id = link.getAttribute('href');
      if (id.length > 1 && document.querySelector(id)) {
        event.preventDefault();
        closeMenu();
        scrollToTarget(id);
      }
    });
  });

  if (!isTouch) {
    var cursor = document.getElementById('cursor');
    var cursorLabel = document.getElementById('cursorLabel');
    var mouseX = -100;
    var mouseY = -100;
    var currentX = -100;
    var currentY = -100;

    window.addEventListener('mousemove', function (event) {
      mouseX = event.clientX;
      mouseY = event.clientY;
    });

    gsap.ticker.add(function () {
      currentX += (mouseX - currentX) * 0.18;
      currentY += (mouseY - currentY) * 0.18;
      cursor.style.transform = 'translate(' + currentX + 'px,' + currentY + 'px) translate(-50%,-50%)';
    });

    window.addEventListener('mousedown', function () {
      cursor.classList.add('is-down');
    });

    window.addEventListener('mouseup', function () {
      cursor.classList.remove('is-down');
    });

    document.querySelectorAll('[data-hover], a, button').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        var label = el.getAttribute('data-cursor');
        if (label) {
          cursorLabel.textContent = label;
          cursor.classList.add('has-label');
        } else {
          cursor.classList.add('is-hover');
        }
      });

      el.addEventListener('mouseleave', function () {
        cursor.classList.remove('is-hover', 'has-label');
        cursorLabel.textContent = '';
      });
    });
  }

  if (!isTouch && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach(function (el) {
      var strength = 22;

      el.addEventListener('mousemove', function (event) {
        var box = el.getBoundingClientRect();
        var x = (event.clientX - box.left - box.width / 2) / (box.width / 2);
        var y = (event.clientY - box.top - box.height / 2) / (box.height / 2);

        gsap.to(el, {
          x: x * strength,
          y: y * strength * 0.6,
          duration: 0.4,
          ease: 'power2.out'
        });
      });

      el.addEventListener('mouseleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,0.4)' });
      });
    });
  }

  var nav = document.getElementById('nav');
  var lastY = 0;
  var menuOpen = false;
  var burger = document.getElementById('navBurger');
  var overlay = document.getElementById('menuOverlay');

  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: function (self) {
      var y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 60);

      if (y > 500 && y > lastY + 4 && !menuOpen) {
        nav.classList.add('is-hidden');
      } else if (y < lastY - 4 || y < 500) {
        nav.classList.remove('is-hidden');
      }

      lastY = y;
    }
  });

  function closeMenu() {
    if (!menuOpen) {
      return;
    }

    menuOpen = false;
    burger.classList.remove('is-open');
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');

    if (lenis) {
      lenis.start();
    }
  }

  burger.addEventListener('click', function () {
    menuOpen = !menuOpen;
    burger.classList.toggle('is-open', menuOpen);
    overlay.classList.toggle('is-open', menuOpen);
    overlay.setAttribute('aria-hidden', String(!menuOpen));

    if (lenis) {
      if (menuOpen) {
        lenis.stop();
      } else {
        lenis.start();
      }
    }
  });

  function splitWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (word) {
      return '<span class="word">' + word + '</span>';
    }).join(' ');
    return el.querySelectorAll('.word');
  }

  var preloader = document.getElementById('preloader');
  var countEl = document.getElementById('preloaderCount');
  var heroChars = document.querySelectorAll('.ht-char');
  var heroFades = document.querySelectorAll('[data-hero-fade]');

  function heroIntro() {
    if (reduceMotion) {
      return;
    }

    gsap.set(heroChars, {
      color: 'rgba(43,42,37,0)',
      webkitTextStroke: '1.2px rgba(43,42,37,0.9)'
    });

    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.fromTo(
      heroChars,
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.3, stagger: 0.07 },
      0.05
    ).to(
      heroChars,
      {
        color: 'rgba(43,42,37,1)',
        webkitTextStroke: '1.2px rgba(43,42,37,0)',
        duration: 0.9,
        stagger: 0.09,
        ease: 'power2.inOut'
      },
      0.95
    ).fromTo(
      heroFades,
      { y: 34, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, stagger: 0.09 },
      0.55
    );
  }

  function releasePage() {
    if (lenis) {
      lenis.start();
    }

    document.body.style.overflow = '';
    heroIntro();
    setTimeout(function () {
      ScrollTrigger.refresh();
    }, 200);
  }

  if (reduceMotion) {
    preloader.style.display = 'none';
    releasePage();
  } else {
    document.body.style.overflow = 'hidden';
    if (lenis) {
      lenis.stop();
    }

    var counter = { v: 0 };
    var loaded = false;
    var minTimeDone = false;
    var exited = false;

    var introTl = gsap.timeline();
    introTl
      .to('.preloader-stones', { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out' }, 0.1)
      .to('.preloader-word span', { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out' }, 0.35)
      .to('.preloader-sub', { opacity: 1, duration: 0.8 }, 1.0)
      .to(counter, {
        v: 100,
        duration: 1.6,
        ease: 'power2.inOut',
        onUpdate: function () {
          countEl.textContent = Math.round(counter.v);
        }
      }, 0.2)
      .call(function () {
        minTimeDone = true;
        maybeExit();
      });

    function exitPreloader() {
      gsap.timeline()
        .to('.preloader-inner, .preloader-count', {
          opacity: 0,
          y: -26,
          duration: 0.55,
          ease: 'power2.in',
          stagger: 0.05
        })
        .to(preloader, {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.9,
          ease: 'power4.inOut',
          onComplete: function () {
            preloader.style.display = 'none';
          }
        }, '-=0.15')
        .call(releasePage, null, '-=0.55');
    }

    function maybeExit() {
      if (loaded && minTimeDone && !exited) {
        exited = true;
        exitPreloader();
      }
    }

    function forceExit() {
      if (exited) {
        return;
      }

      exited = true;
      introTl.kill();
      preloader.style.display = 'none';
      countEl.textContent = '100';
      releasePage();
    }

    window.addEventListener('load', function () {
      loaded = true;
      maybeExit();
    });

    setTimeout(function () {
      if (document.hidden || gsap.ticker.time === 0) {
        forceExit();
      } else {
        loaded = true;
        minTimeDone = true;
        maybeExit();
      }
    }, 5000);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && !exited) {
        forceExit();
      }
    });
  }

  var stones = document.getElementById('heroStones');
  var shadow = document.getElementById('heroShadow');

  if (!reduceMotion) {
    gsap.to(stones, { y: -14, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(shadow, { scaleX: 0.82, opacity: 0.7, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });

    if (!isTouch) {
      var hero = document.getElementById('hero');
      hero.addEventListener('mousemove', function (event) {
        var x = event.clientX / window.innerWidth - 0.5;
        var y = event.clientY / window.innerHeight - 0.5;

        gsap.to('.hero-stones-wrap', { x: x * 26, y: y * 16, duration: 1.1, ease: 'power2.out' });
        gsap.to('.hero-watermark', { x: x * -34, duration: 1.4, ease: 'power2.out' });
      });
    }

    gsap.to('.hero-core, .hero-meta', {
      y: -60,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '75% top', scrub: true }
    });

    gsap.to('.hero-stones-wrap', {
      y: -110,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    gsap.to('.hero-watermark', {
      yPercent: 26,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  if (!reduceMotion && lenis) {
    var skewTargets = gsap.utils.toArray(
      '.h2, .service-row, .pillar, .step, .number, .founder-quote, .statement-line, .contact-form, .philosophy-copy, .signature-card'
    );
    var skewClamp = gsap.utils.clamp(-2.2, 2.2);
    var skewSetter = gsap.quickSetter(skewTargets, 'skewY', 'deg');
    var skewProxy = { v: 0 };

    lenis.on('scroll', function (event) {
      var target = skewClamp(event.velocity * 0.045);
      if (Math.abs(target) > Math.abs(skewProxy.v)) {
        skewProxy.v = target;
        gsap.to(skewProxy, {
          v: 0,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: true,
          onUpdate: function () {
            skewSetter(skewProxy.v);
          }
        });
      }
    });
  }

  (function initRail() {
    var railNum = document.getElementById('railNum');
    var railName = document.getElementById('railName');
    var sections = [
      { sel: '#hero', num: '01', name: 'Nivaas' },
      { sel: '#philosophy', num: '02', name: 'Philosophy' },
      { sel: '.founder', num: '03', name: 'Founder' },
      { sel: '#services', num: '04', name: 'Services' },
      { sel: '#localities', num: '05', name: 'Localities' },
      { sel: '.numbers', num: '06', name: 'Numbers' },
      { sel: '#process', num: '07', name: 'Process' },
      { sel: '#statement', num: '08', name: 'The Promise' },
      { sel: '#contact', num: '09', name: 'Contact' }
    ];

    function setRail(section) {
      if (railNum.textContent === section.num) {
        return;
      }

      railNum.textContent = section.num;
      railName.textContent = section.name;
      if (!reduceMotion) {
        gsap.fromTo('#rail', { opacity: 0.3 }, { opacity: 1, duration: 0.5 });
      }
    }

    sections.forEach(function (section) {
      if (!document.querySelector(section.sel)) {
        return;
      }

      ScrollTrigger.create({
        trigger: section.sel,
        start: 'top 55%',
        end: 'bottom 55%',
        onEnter: function () { setRail(section); },
        onEnterBack: function () { setRail(section); }
      });
    });
  })();

  if (!reduceMotion) {
    var bpLines = gsap.utils.toArray('#blueprint .bp-line, #blueprint circle');
    bpLines.forEach(function (path) {
      var len = path.getTotalLength ? path.getTotalLength() : 0;
      if (!len) {
        return;
      }
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
    });

    gsap.to(bpLines, {
      strokeDashoffset: 0,
      ease: 'none',
      stagger: 0.04,
      scrollTrigger: { trigger: '#statement', start: 'top 85%', end: 'center center', scrub: 0.5 }
    });

    gsap.to('#blueprint .bp-text', {
      opacity: 1,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power2.out',
      scrollTrigger: { trigger: '#statement', start: 'center 60%', once: true }
    });
  }

  if (!reduceMotion) {
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      gsap.fromTo(el, { y: 46, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 1.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });
  }

  if (!reduceMotion) {
    [['#founderQuote', '#founderQuote'], ['#statementLine', '.statement']].forEach(function (pair) {
      var el = document.querySelector(pair[0]);
      if (!el) {
        return;
      }

      var words = splitWords(el);
      gsap.fromTo(words, { opacity: 0.1 }, {
        opacity: 1,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: {
          trigger: pair[1],
          start: 'top 78%',
          end: 'top 30%',
          scrub: 0.4
        }
      });
    });
  }

  var mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', function () {
    if (reduceMotion) {
      return;
    }

    var track = document.getElementById('localTrack');
    var pin = document.getElementById('localitiesPin');
    var progress = document.getElementById('localProgress');

    function distance() {
      return Math.max(0, track.scrollWidth - window.innerWidth + window.innerWidth * 0.07);
    }

    var tween = gsap.to(track, {
      x: function () { return -distance(); },
      ease: 'none',
      scrollTrigger: {
        trigger: '.localities',
        pin: pin,
        scrub: 0.6,
        start: 'top top',
        end: function () { return '+=' + distance(); },
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          progress.style.transform = 'scaleX(' + self.progress + ')';
        }
      }
    });

    return function () {
      if (tween.scrollTrigger) {
        tween.scrollTrigger.kill();
      }
      tween.kill();
    };
  });

  document.querySelectorAll('.count').forEach(function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduceMotion) {
      el.textContent = target;
      return;
    }

    var obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: function () {
        gsap.to(obj, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: function () {
            el.textContent = Math.round(obj.v);
          }
        });
      }
    });
  });

  var WHATSAPP_NUMBER = '916357555357';
  var SUBTYPES = {
    Residential: ['Villa', 'Bungalow', 'Apartment', 'Farmhouse'],
    Commercial: ['Shop', 'Office', 'Showroom'],
    Land: []
  };
  var FORMSPREE_ENDPOINT = '';

  var toastTimer;
  function showToast(text) {
    var toast = document.getElementById('toast');
    toast.textContent = text;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-show');
    }, 3000);
  }

  function valueOf(id) {
    return (document.getElementById(id).value || '').trim();
  }

  (function initForm() {
    var form = document.getElementById('enquiryForm');
    var typeSel = document.getElementById('f-type');
    var subRow = document.getElementById('subTypeRow');
    var subSel = document.getElementById('f-subtype');
    var subLabel = document.getElementById('subTypeLabel');

    typeSel.addEventListener('change', function () {
      var options = SUBTYPES[typeSel.value] || [];
      if (options.length) {
        subLabel.textContent = typeSel.value === 'Residential' ? 'Residential Type' : 'Commercial Type';
        subSel.innerHTML =
          '<option value="" disabled selected>Select an option</option>' +
          options.map(function (option) {
            return '<option value="' + option + '">' + option + '</option>';
          }).join('');
        subSel.required = true;
        subRow.hidden = false;
        gsap.fromTo(subRow, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
      } else {
        subRow.hidden = true;
        subSel.required = false;
        subSel.value = '';
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = {
        name: valueOf('f-name'),
        phone: valueOf('f-phone'),
        intent: valueOf('f-intent'),
        type: valueOf('f-type'),
        subtype: valueOf('f-subtype'),
        price: valueOf('f-price'),
        area: valueOf('f-area'),
        details: valueOf('f-details')
      };

      var typeLine = data.subtype ? data.type + ' -> ' + data.subtype : data.type;
      var msg =
        'New Enquiry - NIVAAS Realty\n\n' +
        'Name: ' + data.name + '\n' +
        'Phone: ' + data.phone + '\n\n' +
        'Looking to: ' + data.intent + '\n' +
        'Property Type: ' + typeLine + '\n' +
        'Expected Price: ' + (data.price || '-') + '\n' +
        'Area in Vadodara: ' + (data.area || '-') + '\n' +
        'Details: ' + (data.details || '-');

      if (FORMSPREE_ENDPOINT) {
        fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            _subject: 'New Enquiry - ' + data.intent + ' ' + typeLine + ' (' + data.name + ')',
            Name: data.name,
            Phone: data.phone,
            'Looking to': data.intent,
            'Property Type': typeLine,
            'Expected Price': data.price || '-',
            'Area in Vadodara': data.area || '-',
            Details: data.details || '-'
          })
        }).catch(function () {});
      }

      showToast('Opening WhatsApp...');
      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
      setTimeout(function () {
        window.open(url, '_blank');
      }, 500);
    });
  })();
})();
