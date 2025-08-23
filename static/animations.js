// Spawn background stars and occasional flying brooms/owls for magical effect
(function(){
  function rand(min,max){return Math.random()*(max-min)+min}

  function spawnStar(){
    const s = document.createElement('div');
    s.className = 'star';
    const size = rand(2,6);
    s.style.width = size + 'px'; s.style.height = size + 'px';
    s.style.left = rand(0,100) + 'vw';
    s.style.top = rand(0,100) + 'vh';
    s.style.animation = 'starTwinkle ' + rand(3,8) + 's infinite';
    document.body.appendChild(s);
    setTimeout(()=>{ s.remove(); }, 1000*rand(6,20));
  }

  function spawnBroom(){
    const b = document.createElement('div');
    b.className = 'broom';
    b.style.top = rand(20,80) + 'vh';
    b.style.left = '-10%';
    b.style.transform = 'rotate(' + rand(-15,15) + 'deg)';
    b.style.animation = 'broomFly ' + rand(6,12) + 's linear forwards';
    document.body.appendChild(b);
    setTimeout(()=> b.remove(), 14000);
  }

  // occasional owls (if image available)
  function spawnOwl(){
    const o = document.createElement('div');
    o.className = 'owl';
    o.style.top = rand(10,70) + 'vh';
    o.style.left = '-5%';
    o.style.animation = 'broomFly ' + rand(8,14) + 's linear forwards';
    document.body.appendChild(o);
    setTimeout(()=> o.remove(), 16000);
  }

  // spawn many small stars initially
  for(let i=0;i<18;i++) setTimeout(spawnStar, i*200);
  setInterval(spawnStar, 1500);
  setInterval(()=>{ if(Math.random()<0.45) spawnBroom(); }, 4000);
  setInterval(()=>{ if(Math.random()<0.25) spawnOwl(); }, 7000);
  
  // Snitch: flies across the screen once per page load (only one at a time)
  let snitchActive = false;
  function spawnSnitch(){
    if (snitchActive) return;
    snitchActive = true;
    const s = document.createElement('div');
    s.className = 'snitch';
    // start off left (we will use translateX in the animation)
    s.style.left = '-10vw';
    s.style.top = (Math.random()*50 + 10) + 'vh';
    document.body.appendChild(s);

    // click handler -> toast and stop
    let finished = false;
    const onClick = function(){
      if (finished) return;
      // POST to server to increment points and get updated total
      fetch('/snitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ add: 100 })
      }).then(r => r.json()).then(data => {
        const total = (data && data.points) ? data.points : null;
  const house = (data && data.house) ? data.house : (window.PP_HOUSE || 'Gryffindor');
  showToast('Super, 100 Punkte für ' + house + (total !== null ? (' — Gesamt: ' + total) : ''));
        // update any badge on the page
        const badge = document.querySelector('.snitch-badge');
        if (badge) badge.textContent = total;
      }).catch(()=>{
        showToast('Super, 100 Punkte!');
      });
      anim.cancel();
      if (s.parentNode) s.remove();
      finished = true;
      snitchActive = false;
    };
    s.addEventListener('click', onClick);

    // create a slightly curved/random path using multiple keyframes
    const amp = Math.round(Math.random()*120 + 40); // vertical amplitude px
    const dir = Math.random() < 0.5 ? 1 : -1;
    const keyframes = [
      { offset: 0, transform: 'translateX(0px) translateY(0px) rotate(0deg)', opacity: 1 },
      { offset: 0.25, transform: `translateX(30vw) translateY(${dir * amp * 0.4}px) rotate(180deg)`, opacity: 1 },
      { offset: 0.5, transform: `translateX(60vw) translateY(${ -dir * amp }px) rotate(360deg)`, opacity: 1 },
      { offset: 0.75, transform: `translateX(100vw) translateY(${dir * amp * 0.3}px) rotate(540deg)`, opacity: 1 },
      { offset: 1, transform: 'translateX(140vw) translateY(0px) rotate(720deg)', opacity: 1 }
    ];

    const anim = s.animate(keyframes, { duration: 5000, easing: 'cubic-bezier(.2,.9,.2,1)' });

    anim.onfinish = function(){
      if (finished) return;
      if (s.parentNode) s.remove();
      finished = true;
      snitchActive = false;
    };
  }

  // spawn snitch shortly after load and repeat every 15s
  setTimeout(spawnSnitch, 900);
  setInterval(spawnSnitch, 15000);

  // Bonus targets (for thanks page): spawn small golden targets inside #bonusArea
  function spawnBonusTarget(){
    const area = document.getElementById('bonusArea');
    if (!area) return;
    const t = document.createElement('div');
    t.className = 'bonus-target';
    // random position inside area
    t.style.left = Math.random() * 80 + '%';
    t.style.top = Math.random() * 80 + '%';
    area.appendChild(t);

    const onClick = function(e){
      e.stopPropagation();
      // POST +50 points
      fetch('/snitch', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ add: 50 }) })
        .then(r => r.json()).then(data => {
          const total = (data && data.points) ? data.points : null;
          // small flyup
          const f = document.createElement('div'); f.className='flyup'; f.textContent = '+50';
          document.body.appendChild(f);
          const rect = t.getBoundingClientRect();
          f.style.left = (rect.left + rect.width/2) + 'px'; f.style.top = (rect.top) + 'px';
          setTimeout(()=> f.classList.add('visible'), 10);
          setTimeout(()=>{ if (f.parentNode) f.remove(); }, 1000);
          // update badge
          const badge = document.querySelector('.snitch-badge');
          if (badge && total !== null) badge.textContent = total;
        }).catch(()=>{});
      // remove target
      t.remove();
    };
    t.addEventListener('click', onClick);
    // auto remove after 3s
    setTimeout(()=>{ if (t.parentNode) t.remove(); }, 3000);
  }

  // spawn occasional bonus targets (only on pages with bonusArea)
  setInterval(spawnBonusTarget, 4500);

  // Toast helper
  function showToast(msg){
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    const close = document.createElement('button');
    close.className = 'toast-close';
    close.textContent = '✕';
    close.addEventListener('click', ()=> t.remove());
    t.appendChild(close);
    document.body.appendChild(t);
    setTimeout(()=>{ if (t.parentNode) t.classList.add('visible'); }, 50);
  }
})();
