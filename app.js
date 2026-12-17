const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  nav.classList.toggle('open', !expanded);
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}));

if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.magnetic').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const bounds = element.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) * .08;
      const y = (event.clientY - bounds.top - bounds.height / 2) * .12;
      element.style.translate = `${x}px ${y}px`;
    });
    element.addEventListener('pointerleave', () => { element.style.translate = ''; });
  });
}

const bot = document.querySelector('.idea-bot');
const thought = bot.querySelector('.thought');
const ideas = [thought.textContent, 'Could a bin sort its own recycling?', 'What if shoes powered streetlights?', 'Could a garden ask for water?', 'What if desks translated sign language?'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let idea = 0, lastIdea = performance.now();
function nextIdea() {
  lastIdea = performance.now();
  idea = (idea + 1) % ideas.length;
  thought.textContent = ideas[idea];
  if (!reduced.matches) thought.animate([{scale: .85, opacity: .3}, {scale: 1, opacity: 1}], {duration: 300});
}
bot.addEventListener('click', nextIdea);

const ctx = bot.querySelector('canvas').getContext('2d');
const shell = ['#fffef8','#e6e8df','#929993','#444945'];
const dark = ['#505958','#252d30','#101416','#060808'];
const green = ['#f5ffbb','#c8ff55','#82ad26','#365613'];
const glow = ['#faffdf','#d6ff70','#bcfc44','#98e134'];

// Project each ellipsoid's three local axes onto the camera plane.
// The eigenvectors of the projected covariance give its silhouette.
function renderBot(now) {
  const t = reduced.matches ? 0 : now / 1000;
  if (!reduced.matches && now - lastIdea > 5200) nextIdea();
  const yaw = -.15 + .32*Math.sin(t*1.25);
  const pitch = .13 + .08*Math.cos(t*1.25);
  const c = Math.cos(yaw), s = Math.sin(yaw), p = Math.cos(pitch), q = Math.sin(pitch);
  const parts = [];
  function part(x,y,z,w,h,d,paint,head=false,layer) {
    let a=w*w, b=0, f=h*h;
    if (head) {
      const depth = -s*x+c*z;
      a = (c*w)**2+(s*d)**2;
      b = c*s*q*(w*w-d*d);
      f = (s*q*w)**2+(p*h)**2+(c*q*d)**2;
      [x,y,z] = [x*c+s*z, -28+p*y-q*depth, q*y+p*depth];
    }
    const delta = Math.hypot(a-f,2*b);
    parts.push({x,y,z:layer ?? z,rx:Math.sqrt((a+f+delta)/2),ry:Math.sqrt((a+f-delta)/2),angle:Math.atan2(2*b,a-f)/2,paint});
  }
  const head = (...args) => part(...args,true);
  part(0,73,0,58,63,51,shell);
  part(0,26,2,39,20,35,dark);
  part(0,80,53,28,20,5,dark);
  for(let i=-1;i<=1;i++) part(i*11,80,59,3,7-i*i*3,3,glow);
  for(const side of [-1,1]){
    part(side*59,59,-4,17,18,17,dark);
    part(side*78,77,4,20,31,20,shell);
    part(side*84,102,8,14,14,14,dark);
    part(side*85,114,10,17,15,16,green);
    part(side*97,1,0,21,34,29,dark,true,29);
    part(side*108,1,1,13,24,22,green,true,30);
  }
  head(0,-79,-8,4,26,4,dark);
  head(0,-104,-8,12,12,12,green);
  part(0,0,0,103,74,79,shell,true,28);
  head(0,4,49,89,56,43,dark);
  const blink = t%4.2 > 4 ? Math.abs(t%4.2-4.1)*10 : 1;
  for(const side of [-1,1]){
    head(side*34,0,89,9,Math.max(2,18*blink),5,glow);
    head(side*54,21,81,8,2,3,green);
  }
  for(let i=-10;i<=10;i++) head(i,28-i*i*.045,90,2,2,2,glow);
  ctx.setTransform(2.25,0,0,2.25,450,450);
  ctx.clearRect(-200,-200,400,400);
  ctx.translate(0,7*Math.sin(t*2));
  for(const {x,y,rx,ry,angle,paint} of parts.sort((a,b)=>a.z-b.z)){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(rx,ry);
    const light = -2.15-angle;
    const gradient = ctx.createRadialGradient(.58*Math.cos(light),.58*Math.sin(light),0,0,0,1);
    paint.forEach((color,i)=>gradient.addColorStop([0,.55,.91,1][i],color));
    ctx.fillStyle=gradient;
    if(paint===glow){ctx.shadowColor='#baff49';ctx.shadowBlur=15;}
    ctx.beginPath();
    ctx.arc(0,0,1,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
  }
  if (!reduced.matches && visible) frame = requestAnimationFrame(renderBot);
}
let visible = false, frame;
function refreshBot(){
  cancelAnimationFrame(frame);
  if(visible) renderBot(performance.now());
}
new IntersectionObserver(([entry])=>{
  visible = entry.isIntersecting;
  refreshBot();
}).observe(bot);
reduced.addEventListener('change',refreshBot);
