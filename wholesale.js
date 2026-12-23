
const form=document.querySelector('#range-builder');
if(form){
 const inputs=[...form.querySelectorAll('input[type=number]')];
 const fmt=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
 const detail=document.querySelector('#order-detail');
 const sum=document.querySelector('#order-cost');
 const message=document.querySelector('#order-message');
 const button=document.querySelector('#export-order');
 function calculate(){
  const terms=inputs.map(n=>({name:n.dataset.name,sku:n.dataset.sku,cases:Math.max(0,Math.min(100,Math.trunc(Number(n.value)||0)))}));
  const cases=terms.reduce((a,b)=>a+b.cases,0);
  const units=cases*12, cost=cases*27.6;
  detail.textContent=cases+' '+(cases===1?'case':'cases')+' / '+units+' cartons';
  sum.textContent=fmt.format(cost);
  button.disabled=cases===0;
  return {cases,units,cost,terms};
 }
 for(const n of inputs){n.addEventListener('input',()=>{calculate();message.textContent='';});n.addEventListener('change',()=>{if(n.value!=='')n.value=String(Math.max(0,Math.min(100,Math.trunc(Number(n.value)||0))));calculate();});}
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const q=calculate(); if(!q.cases)return;
  const lines=['BRINDLE HOUR BAKEHOUSE | SAMPLE TRADE ENQUIRY','','Portfolio concept only. This draft does not place an order.','','I would like to discuss a shelf trial for the following estimated quantities:',''];
  for(const x of q.terms.filter(r=>r.cases))lines.push(x.sku+' '+x.name+': '+x.cases+' case(s), '+(x.cases*12)+' cartons');
  lines.push('','Sample net trade subtotal: '+fmt.format(q.cost)+' (before delivery and taxes).','','Before confirming a real order, ask for availability, lead time, delivery cost and current terms.');
  const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='brindle-hour-sample-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  message.textContent='Sample enquiry downloaded. Nothing was sent.';
 });
 calculate();
}


// Add one restrained change of focus as each scene enters the reader's view.
if (typeof IntersectionObserver === "function" && typeof matchMedia === "function") {
  const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!calmMotion.matches) {
    const shots = Array.from(document.querySelectorAll("main > section, .project-guide-body > section"));
    const visibleArea = document.documentElement.clientHeight || window.innerHeight;
    const firstLook = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.shot = "clear";
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.03, rootMargin: "0px 0px -3% 0px" });
    shots.forEach((shot) => {
      if (shot.getBoundingClientRect().top < visibleArea) return;
      shot.dataset.shot = "verge";
      firstLook.observe(shot);
    });
    const stopMotion = (event) => {
      if (!event.matches) return;
      firstLook.disconnect();
      shots.forEach((shot) => { delete shot.dataset.shot; });
    };
    if (typeof calmMotion.addEventListener === "function") calmMotion.addEventListener("change", stopMotion);
  }
}



const filmScene = document.querySelector("[data-bakery-film]");
if (filmScene) {
  const film = filmScene.querySelector("video");
  const filmButton = filmScene.querySelector("[data-film-toggle]");
  const filmLabel = filmScene.querySelector("[data-film-label]");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const conserveData = Boolean(navigator.connection && navigator.connection.saveData);
  let inView = typeof IntersectionObserver !== "function";
  let chosenPlayback = null;
  let unavailable = false;

  function renderFilmState(playing) {
    filmScene.toggleAttribute("data-film-playing", playing);
    filmLabel.textContent = playing ? "Pause bakery film" : "Play bakery film";
  }

  function syncFilm() {
    if (unavailable) return;
    const wantsMotion = chosenPlayback === true ||
      (chosenPlayback === null && !motionPreference.matches && !conserveData);
    if (document.hidden || !inView || !wantsMotion) {
      film.pause();
      renderFilmState(false);
      return;
    }
    if (!film.paused) return;
    const attempt = film.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(() => {
        // Some browsers wait for an explicit tap. Keep the poster and Play button.
        if (film.paused) renderFilmState(false);
      });
    }
  }

  film.muted = true;
  filmButton.hidden = false;
  film.addEventListener("playing", () => {
    filmScene.setAttribute("data-film-ready", "");
    renderFilmState(true);
  });
  film.addEventListener("pause", () => renderFilmState(false));
  film.addEventListener("error", () => {
    unavailable = true;
    filmScene.removeAttribute("data-film-ready");
    renderFilmState(false);
    filmButton.hidden = true;
  });
  filmButton.addEventListener("click", () => {
    chosenPlayback = film.paused;
    if (chosenPlayback) inView = true;
    syncFilm();
  });
  document.addEventListener("visibilitychange", syncFilm);
  if (typeof motionPreference.addEventListener === "function") {
    motionPreference.addEventListener("change", (event) => {
      if (event.matches) {
        chosenPlayback = null;
        filmScene.removeAttribute("data-film-ready");
      }
      syncFilm();
    });
  }
  if (typeof IntersectionObserver === "function") {
    const movieObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .18;
      syncFilm();
    }, { threshold: .18 });
    movieObserver.observe(filmScene);
  } else {
    syncFilm();
  }
}

