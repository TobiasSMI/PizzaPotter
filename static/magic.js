// Small magic animation when order form is submitted
document.addEventListener('DOMContentLoaded', function(){
  const form = document.getElementById('orderForm');
  const btn = document.getElementById('orderBtn');
  const magic = document.getElementById('magic');
  if (!form || !btn || !magic) return;

  function spawnSpark(x, y, color) {
    const s = document.createElement('div');
    s.className = 'spark';
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    magic.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }

  form.addEventListener('submit', function(e){
    // play quick animation, then allow form to submit
    e.preventDefault();
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width/2;
    const cy = rect.top + rect.height/2;
    for (let i=0;i<12;i++) {
      setTimeout(() => spawnSpark(cx + (Math.random()*80-40), cy + (Math.random()*40-20)), i*40);
    }
    setTimeout(() => form.submit(), 700);
  });
});
