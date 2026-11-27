(() => {
  'use strict';
  const {Game, SIZE} = window.FruitGame;
  const game = new Game();
  const board = document.getElementById('board'), score = document.getElementById('score'), best = document.getElementById('best'), restart = document.getElementById('restart'), soundButton = document.getElementById('sound'), message = document.getElementById('message');
  const frame = document.querySelector('.board-frame'), effects = document.getElementById('effects'), missionFruit = document.getElementById('mission-fruit'), missionLabel = document.getElementById('mission-label'), missionCount = document.getElementById('mission-count'), missionBonus = document.getElementById('mission-bonus'), missionFill = document.getElementById('mission-fill'), missionBar = document.querySelector('.mission-progress'), missionNotice = document.getElementById('mission-notice');
  const names = ['사과','오렌지','포도','딸기','레몬','블루베리'];
  const shapes = [
    '<path d="M25 22C19 17 9 20 8 31c-1 10 6 18 12 18 3 0 4-2 7-2s4 2 7 2c6 0 12-8 11-18-1-11-11-14-17-9z" fill="#f47778"/><path d="M27 23c-1-7 1-11 4-14" fill="none" stroke="#80543f" stroke-width="3" stroke-linecap="round"/><path d="M29 17c1-7 8-9 12-7-1 6-5 9-12 7" fill="#7bb66f"/><ellipse cx="15" cy="29" rx="3" ry="5" fill="#fff" opacity=".35" transform="rotate(28 15 29)"/>',
    '<circle cx="27" cy="30" r="19" fill="#f5ad55"/><path d="M27 13c0-6 4-9 7-10" fill="none" stroke="#80543f" stroke-width="3" stroke-linecap="round"/><path d="M29 13c2-6 8-7 12-5-2 5-6 7-12 5" fill="#78b871"/><circle cx="21" cy="24" r="5" fill="#ffdb9c" opacity=".6"/><path d="M17 36q10 8 20 0" fill="none" stroke="#e58e43" stroke-width="1.5" opacity=".5"/>',
    '<path d="M27 15c0-5 2-8 5-10" fill="none" stroke="#80543f" stroke-width="3" stroke-linecap="round"/><path d="M29 13c2-6 8-7 12-5-2 5-6 7-12 5" fill="#79b975"/><g fill="#ab8bd4"><circle cx="21" cy="22" r="7"/><circle cx="33" cy="22" r="7"/><circle cx="16" cy="32" r="7"/><circle cx="27" cy="32" r="7"/><circle cx="38" cy="32" r="7"/><circle cx="22" cy="42" r="7"/><circle cx="33" cy="42" r="7"/><circle cx="27" cy="49" r="5"/></g><circle cx="19" cy="19" r="2.3" fill="#e9d9ff" opacity=".8"/>',
    '<path d="M9 25c0-8 8-12 18-12s18 4 18 12c0 11-13 25-18 27C22 50 9 36 9 25z" fill="#f27e88"/><path d="M12 15l9 2 6-7 5 7 10-2-5 7-10-3-9 3z" fill="#75b776"/><g fill="#ffe5a4"><ellipse cx="18" cy="27" rx="1.2" ry="2"/><ellipse cx="28" cy="25" rx="1.2" ry="2"/><ellipse cx="37" cy="27" rx="1.2" ry="2"/><ellipse cx="23" cy="34" rx="1.2" ry="2"/><ellipse cx="33" cy="34" rx="1.2" ry="2"/><ellipse cx="28" cy="41" rx="1.2" ry="2"/></g>',
    '<path d="M9 28c2-10 10-16 18-15 8-1 16 5 18 15l4 2-4 3c-2 10-10 16-18 15-8 1-16-5-18-15l-4-3z" fill="#f1cf63"/><path d="M28 13c2-6 8-8 12-6-1 6-5 9-12 8" fill="#7ab875"/><path d="M15 26c1-5 5-8 9-9" fill="none" stroke="#fff5b5" stroke-width="3" stroke-linecap="round"/>',
    '<circle cx="27" cy="31" r="19" fill="#829fdb"/><path d="M20 14l3-4 4 3 4-3 3 4-3 4h-8z" fill="#627fc3"/><ellipse cx="19" cy="26" rx="4" ry="6" fill="#d0e3ff" opacity=".65" transform="rotate(30 19 26)"/><circle cx="33" cy="38" r="2" fill="#687fc1" opacity=".45"/>'
  ];
  const svg = (tile) => tile.type === -1 ? '<svg viewBox="0 0 54 54" aria-hidden="true"><defs><linearGradient id="rainbowGrad" x2="1" y2="1"><stop stop-color="#f48a93"/><stop offset=".35" stop-color="#f5c879"/><stop offset=".65" stop-color="#98c997"/><stop offset="1" stop-color="#a49cdb"/></linearGradient></defs><circle cx="27" cy="28" r="19" fill="url(#rainbowGrad)"/><path d="M27 12l3.4 10.5 10.6.1-8.5 6.5 3.2 10.2-8.7-6.2-8.7 6.2 3.2-10.2-8.5-6.5 10.6-.1z" fill="#fff9d8"/><circle cx="19" cy="19" r="3" fill="white" opacity=".5"/></svg>' : '<svg viewBox="0 0 54 54" aria-hidden="true">'+shapes[tile.type]+'</svg>';
  let selected=null, busy=false, soundOn=true, audio=null, pointer=null;
  let high=0; try { high=Number(localStorage.getItem('fruit-match-best')) || 0; } catch (_) {}
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function play(freq=660, duration=.12) {
    if(!soundOn) return;
    try {audio ||= new (window.AudioContext || window.webkitAudioContext)(); if(audio.state==='suspended') audio.resume(); const osc=audio.createOscillator(), gain=audio.createGain(); osc.type='sine'; osc.frequency.setValueAtTime(freq,audio.currentTime); osc.frequency.exponentialRampToValueAtTime(freq*1.4,audio.currentTime+duration); gain.gain.setValueAtTime(.08,audio.currentTime); gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration); osc.connect(gain); gain.connect(audio.destination); osc.start(); osc.stop(audio.currentTime+duration); } catch (_) {}
  }
  function label(tile) { return tile.type === -1 ? '무지개 과일' : names[tile.type]+(tile.special==='row'?' 가로줄 제거':tile.special==='column'?' 세로줄 제거':''); }
  function render(moves=[]) {
    board.replaceChildren();
    const movement = new Map(moves.map(move => [move.r * SIZE + move.c, move]));
    const gap = parseFloat(getComputedStyle(board).rowGap) || 0;
    const step = (board.clientWidth + gap) / SIZE;
    for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++) {
      const tile=game.board[r][c], button=document.createElement('button'), move=movement.get(r*SIZE+c); button.type='button'; button.className='cell'+(move?' falling':'')+(selected && selected.r===r && selected.c===c?' selected':''); if(move) button.style.setProperty('--fall-distance', `${(move.from-r)*step}px`); button.dataset.r=r; button.dataset.c=c; button.setAttribute('role','gridcell'); button.setAttribute('aria-label',`${r+1}행 ${c+1}열 ${label(tile)}`); button.setAttribute('aria-selected',Boolean(selected && selected.r===r && selected.c===c)); button.innerHTML=svg(tile);
      if(tile.special) {const mark=document.createElement('span'); mark.className='special-mark'+(tile.special==='color'?' color':''); mark.textContent=tile.special==='row'?'↔':tile.special==='column'?'↕':'✦'; mark.setAttribute('aria-hidden','true'); button.append(mark);}
      board.append(button);
    }
    score.textContent=game.score.toLocaleString('ko-KR'); if(game.score>high) {high=game.score;try{localStorage.setItem('fruit-match-best',String(high));}catch(_){}} best.textContent=high.toLocaleString('ko-KR');
    const mission=game.mission; missionFruit.innerHTML=svg({type:mission.type}); missionLabel.textContent=`${names[mission.type]} ${mission.target}개 모으기`; missionCount.textContent=`${mission.progress} / ${mission.target}`; missionBonus.textContent=`+${mission.bonus.toLocaleString('ko-KR')}점`; missionFill.style.width=`${100*mission.progress/mission.target}%`; missionBar.setAttribute('aria-valuemax',mission.target); missionBar.setAttribute('aria-valuenow',mission.progress); missionBar.setAttribute('aria-valuetext',`${names[mission.type]} ${mission.progress}개, 목표 ${mission.target}개`);
  }
  function announce(text) {message.textContent=text; message.classList.remove('show'); void message.offsetWidth; message.classList.add('show');}
  function melody(notes) { notes.forEach((note, i) => setTimeout(() => play(note,.13), i * 80)); }
  let noticeTimer;
  function celebrateMission(completed) {
    missionNotice.textContent=`✦ ${names[completed.type]} 미션 완료! +${completed.bonus.toLocaleString('ko-KR')}점`;
    missionNotice.classList.remove('show'); void missionNotice.offsetWidth; missionNotice.classList.add('show');
    clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>{missionNotice.classList.remove('show');missionNotice.textContent='';},2600);
    melody([660,830,990]);
  }
  function showEffects(result, isRainbow, chain) {
    const frameRect=frame.getBoundingClientRect(), boardRect=board.getBoundingClientRect();
    const palette=['#ef6c70','#f5a349','#a685d1','#ef7889','#e8bc48','#829fdb'];
    const add=(element)=>{effects.append(element);setTimeout(()=>element.remove(),700);};
    const sample=result.clearing.filter((_,i)=>i % Math.max(1,Math.ceil(result.clearing.length/14))===0);
    for(const p of sample) {
      const cell=board.children[p.r*SIZE+p.c], rect=cell.getBoundingClientRect(), tile=game.board[p.r][p.c];
      for(let i=0;i<3;i++) {const spark=document.createElement('span');spark.className='particle';spark.style.left=`${rect.left-frameRect.left+rect.width/2}px`;spark.style.top=`${rect.top-frameRect.top+rect.height/2}px`;spark.style.background=palette[tile.type] || '#f7bf66';const angle=(i*120+Math.random()*40)*Math.PI/180, distance=15+Math.random()*20;spark.style.setProperty('--dx',`${Math.cos(angle)*distance}px`);spark.style.setProperty('--dy',`${Math.sin(angle)*distance}px`);add(spark);}
    }
    for(const p of result.clearing) {
      const tile=game.board[p.r][p.c]; if(!tile || (tile.special!=='row' && tile.special!=='column')) continue;
      const rect=board.children[p.r*SIZE+p.c].getBoundingClientRect(), beam=document.createElement('span');beam.className=`beam ${tile.special}`;
      if(tile.special==='row') {beam.style.left=`${boardRect.left-frameRect.left}px`;beam.style.top=`${rect.top-frameRect.top+rect.height/2}px`;beam.style.width=`${boardRect.width}px`;}
      else {beam.style.left=`${rect.left-frameRect.left+rect.width/2}px`;beam.style.top=`${boardRect.top-frameRect.top}px`;beam.style.height=`${boardRect.height}px`;}
      add(beam);
    }
    if(isRainbow || chain>1) {frame.classList.remove('excited');void frame.offsetWidth;frame.classList.add('excited');setTimeout(()=>frame.classList.remove('excited'),550);}
  }
  async function swap(a,b) {
    busy=true; restart.disabled=true; selected=null; game.swap(a,b); render(); play(440,.07); await sleep(150);
    const extra=game.colorSwap(a,b); let groups=game.groups();
    if(!extra && !groups.length) {
      board.children[a.r*SIZE+a.c].classList.add('invalid'); board.children[b.r*SIZE+b.c].classList.add('invalid'); play(190,.12); await sleep(260); game.swap(a,b); render(); busy=false;restart.disabled=false;return;
    }
    let chain=0, first=true;
    while(groups.length || (first && extra)) {
      chain++; const result=game.resolve(groups,first?b:null,first && extra ? extra : []);
      const rainbow=first && Boolean(extra);
      const lineEffect=result.clearing.some(p=>['row','column'].includes(game.board[p.r][p.c].special));
      showEffects(result,rainbow,chain);
      for(const p of result.clearing) board.children[p.r*SIZE+p.c].classList.add('clearing');
      if(chain>1) {announce(`${chain} COMBO!`);melody([520+Math.min(chain,5)*75,700+Math.min(chain,5)*75]);}
      else if(rainbow) {announce('무지개 팡!');melody([550,700,880]);}
      else if(lineEffect) {announce('한 줄 팡!');melody([460,700]);}
      else if(result.creations.length) {announce('특수 과일!');melody([540,720]);}
      else play(590,.16);
      await sleep(300); const completed=game.remove(result,chain); if(completed) celebrateMission(completed); const moves=game.refill(); render(moves); await sleep(280); groups=game.groups(); first=false;
    }
    if(!game.hasMove()) {announce('다시 섞어요!'); await sleep(600); game.newBoard(); render();}
    busy=false;restart.disabled=false;
  }
  function choose(p) {
    if(busy) return;
    if(!selected) {selected=p;play(520,.05);render();return;}
    if(selected.r===p.r && selected.c===p.c) {selected=null;render();return;}
    if(game.adjacent(selected,p)) {void swap(selected,p);return;}
    selected=p;play(520,.05);render();
  }
  function pos(target){const cell=target && target.closest('.cell');return cell && board.contains(cell)?{r:Number(cell.dataset.r),c:Number(cell.dataset.c)}:null;}
  board.addEventListener('pointerdown', e => {if(busy)return;const p=pos(e.target);if(p){pointer={...p,x:e.clientX,y:e.clientY};e.preventDefault();}});
  board.addEventListener('pointerup',e=>{if(!pointer)return;const start=pointer;pointer=null;const end=pos(document.elementFromPoint(e.clientX,e.clientY));if(end && (end.r!==start.r || end.c!==start.c)) {selected={r:start.r,c:start.c};choose(end);} else if(end) choose(start);});
  board.addEventListener('pointercancel',()=>{pointer=null;});
  board.addEventListener('click',e=>{if(e.detail===0){const p=pos(e.target);if(p)choose(p);}});
  restart.addEventListener('click',()=>{if(busy)return;game.reset();selected=null;clearTimeout(noticeTimer);missionNotice.classList.remove('show');missionNotice.textContent='';message.classList.remove('show');message.textContent='';frame.classList.remove('excited');effects.replaceChildren();render();play(550,.1);});
  soundButton.addEventListener('click',()=>{soundOn=!soundOn;soundButton.textContent=soundOn?'♫':'♪';soundButton.setAttribute('aria-label',soundOn?'효과음 끄기':'효과음 켜기');soundButton.title=soundOn?'효과음 끄기':'효과음 켜기'; if(soundOn)play();});
  render();
})();
