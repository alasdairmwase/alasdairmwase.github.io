(() => {
  "use strict";

  // Keep the footer year current.
  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  // Short branded page transition. Content remains accessible if JS is unavailable.
  const loader = document.querySelector(".page-loader");
  // Shown once per visit (see the inline script in <head>); never waits for images.
  window.setTimeout(() => loader?.classList.add("is-hidden"), 500);

  // Shareable employer link: index.html?for=role opens with "Fill a role" selected.
  if (new URLSearchParams(window.location.search).get("for") === "role") {
    const role = document.querySelector('input[name="audience"][value="role"]');
    if (role) role.checked = true;
  }

  // Mobile navigation.
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const closeMenu = () => {
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation");
    nav?.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };

  menuButton?.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    nav?.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
  });

  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  // Reveal elements as they enter the viewport. Respect reduced-motion preferences.
  const revealItems = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // Portfolio category filter.
  const filterButtons = document.querySelectorAll("[data-filter]");
  const workCards = document.querySelectorAll(".work-card[data-category]");
  const applyFilter = (selected) => {
    filterButtons.forEach((item) => {
      const active = item.dataset.filter === selected;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    // A project can sit in several categories, e.g. data-category="design marketing".
    workCards.forEach((card) => {
      const show = selected === "all" || card.dataset.category.split(" ").includes(selected);
      card.classList.toggle("is-hidden", !show);
    });
  };
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyFilter(button.dataset.filter);
      window.history.replaceState(null, "", button.dataset.filter === "all" ? window.location.pathname : "#" + button.dataset.filter);
    });
  });
  // work.html#design opens with that category already chosen.
  const filterFromHash = () => {
    const wanted = window.location.hash.slice(1);
    if (!Array.from(filterButtons).some((item) => item.dataset.filter === wanted)) return;
    applyFilter(wanted);
    document.querySelector("#projects")?.scrollIntoView({ behavior: "instant" });
  };
  if (filterButtons.length) {
    filterFromHash();
    window.addEventListener("hashchange", filterFromHash);
  }

  // Contact form: static hosting has no backend, so the message opens in WhatsApp or the email app.
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    const note = document.querySelector("#form-note");
    const read = () => {
      const data = new FormData(contactForm);
      const value = (key) => String(data.get(key) || "").trim();
      return { name: value("name"), email: value("email"), reason: value("reason"), message: value("message") };
    };
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const { name, email, reason, message } = read();
      const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      if (note) note.textContent = "Your email app should open with the message ready. Press Send there to deliver it. Nothing opened? Use WhatsApp instead.";
      window.location.href = `mailto:alasdairmwase@gmail.com?subject=${encodeURIComponent(`${reason} from ${name}`)}&body=${encodeURIComponent(body)}`;
    });
    document.querySelector("#send-whatsapp")?.addEventListener("click", () => {
      // WhatsApp already identifies the sender, so an email address is optional here.
      const needed = [contactForm.elements.name, contactForm.elements.message];
      if (!needed.every((field) => field.reportValidity())) return;
      const { name, email, reason, message } = read();
      const text = [`Hi Ronn, I'm ${name}.`, `*${reason}*`, "", message, email ? `\nEmail: ${email}` : ""].join("\n").trim();
      if (note) note.textContent = "WhatsApp should open with the message ready. Press Send there to deliver it.";
      window.open(`https://wa.me/265994517222?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });
  }
})();

// Gallery lightbox on project pages.
(() => {
  const items = Array.from(document.querySelectorAll(".gallery-item"));
  if (!items.length) return;
  const box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.innerHTML = '<button class="lb-close" type="button" aria-label="Close">CLOSE ✕</button><button class="lb-prev" type="button" aria-label="Previous">←</button><img alt=""><button class="lb-next" type="button" aria-label="Next">→</button><span class="lb-count"></span>';
  document.body.appendChild(box);
  const img = box.querySelector("img"), count = box.querySelector(".lb-count");
  let i = 0;
  const show = (n) => { i = (n + items.length) % items.length; img.src = items[i].getAttribute("href"); img.alt = items[i].querySelector("img").alt; count.textContent = (i + 1) + " / " + items.length; };
  const open = (n) => { show(n); box.classList.add("is-open"); document.body.style.overflow = "hidden"; };
  const close = () => { box.classList.remove("is-open"); document.body.style.overflow = ""; };
  items.forEach((a, n) => a.addEventListener("click", (e) => { e.preventDefault(); open(n); }));
  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", () => show(i - 1));
  box.querySelector(".lb-next").addEventListener("click", () => show(i + 1));
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
})();

/* Theme toggle (sun/moon switch) */
(function(){
  const root=document.documentElement;
  document.querySelectorAll('.theme-switch__checkbox').forEach(cb=>{
    cb.checked = root.dataset.theme==='dark';
    cb.addEventListener('change',()=>{
      root.dataset.theme = cb.checked ? 'dark' : 'light';
      try{ localStorage.setItem('theme', root.dataset.theme); }catch(e){}
    });
  });
})();

/* Instagram-style carousels (BlackHOMIES feed) */
(function(){
  document.querySelectorAll('.ig-post').forEach(function(post){
    var track=post.querySelector('.ig-track'); if(!track) return;
    var slides=track.children, n=slides.length, count=post.querySelector('.ig-count'), dots=post.querySelectorAll('.ig-dots i');
    var prev=post.querySelector('.ig-prev'), next=post.querySelector('.ig-next');
    function idx(){ return Math.round(track.scrollLeft/track.clientWidth); }
    function sync(){ var i=idx(); if(count) count.textContent=(i+1)+'/'+n; dots.forEach(function(d,k){ d.classList.toggle('on', k===Math.min(i,dots.length-1)); }); if(prev) prev.hidden=i===0; if(next) next.hidden=i>=n-1; }
    function go(d){ track.scrollTo({left:(idx()+d)*track.clientWidth, behavior:'smooth'}); }
    if(prev) prev.addEventListener('click',function(){go(-1);}); if(next) next.addEventListener('click',function(){go(1);});
    var t; track.addEventListener('scroll',function(){ clearTimeout(t); t=setTimeout(sync,60); },{passive:true});
    sync();
  });
  var bar=document.querySelector('.ig-filters');
  if(bar) bar.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    bar.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
    var y=b.dataset.yr; document.querySelectorAll('.ig-post').forEach(function(p){ p.hidden = y!=='all' && p.dataset.yr!==y; });
  });
})();

/* Segmented filter tabs — sliding pill (pattern from Uiverse.io by Yaya12085, MIT) */
(function () {
  document.querySelectorAll(".filters, .ig-filters").forEach(function (bar) {
    bar.classList.add("seg");
    var pill = document.createElement("span"); pill.className = "seg-pill"; pill.setAttribute("aria-hidden", "true"); bar.prepend(pill);
    function move() {
      var a = bar.querySelector(".filter-button.active") || bar.querySelector(".filter-button"); if (!a) return;
      pill.style.width = a.offsetWidth + "px"; pill.style.height = a.offsetHeight + "px";
      pill.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
    }
    new MutationObserver(move).observe(bar, { subtree: true, attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", move); if (document.fonts) document.fonts.ready.then(move); move();
    requestAnimationFrame(function () { bar.classList.add("seg-ready"); });
  });
})();
