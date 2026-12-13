import {backdrop, catGraphic, lockGraphic, objectGraphic, footprints, pairGraphic, catConstellation, stableRandom} from './arte.js';
import {createAudio, createSky} from './ambiente.js';
import {openStory, calendarElapsed} from './datos.js';

const $=id=>document.getElementById(id);
const app=$('app'), dialog=$('dialog'), dialogBody=$('dialog-body');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const svgNS='http://www.w3.org/2000/svg';
const symbols=['I','II','III','IV','V','VI','VII','VIII'];
const settings=['october','letter','gallery','book','distance','tribute','alps','gift'];
const points=[[50,35],[36,22],[19,36],[24,56],[50,76],[76,56],[81,36],[64,22]];
const guardianName=()=>data.guardian;
const sky=createSky($('sky')), audio=createAudio();
const request=openStory();
let data, loadImage, page=-1, unlocked=false, entering=false;
let bookPage=0, travel=0, attempts=0, taps=0, photoNumber=0, photoBack=false;
let tributeOpen=false, envelopeOpen=false, boxOpen=false, sleeping=false;
let firstLine=0, typing, timer, sceneObserver, walkTimer, returnPage, pendingStar;
const readOrder=new Map();
const byChapter=()=>data.chapters[page];

function node(tag, className, content) {
  const element=document.createElement(tag);
  if(className) element.className=className;
  if(content!=null) element.textContent=content;
  return element;
}
function button(label, action, className='') {
  const result=node('button',className,label);
  result.type='button';
  result.addEventListener('click',action);
  return result;
}
function graphic(source) {
  const wrapper=node('div');
  wrapper.innerHTML=source;
  return wrapper.firstElementChild;
}
function say(message) {$('announcement').textContent=message;}
function setSky(name) {
  $('landscape').replaceChildren(graphic(backdrop(name)));
  document.body.dataset.scene=name;
  sky.scene(name);
}
function dialogOpen(title,content) {
  $('dialog-title').textContent=title;
  dialogBody.replaceChildren(content);
  if(!dialog.open) dialog.showModal();
}
function message(title, copy) {
  dialogOpen(title,node('p','dialog-copy',copy));
}
$('close-dialog').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{
  if(pendingStar==null || page!==2)return;
  const target=$('constellation')?.querySelector('[data-memory="'+pendingStar+'"]');
  const cat=app.querySelector('.scene .guardian');
  pendingStar=undefined;
  if(!target || !cat || motion.matches)return;
  const a=cat.getBoundingClientRect(),b=target.getBoundingClientRect();
  const spark=node('span','flight','✦');spark.setAttribute('aria-hidden','true');
  spark.style.left=a.left+a.width*.76+'px';spark.style.top=a.top+a.height*.52+'px';
  document.body.append(spark);
  const dx=b.left+b.width*.5-a.left-a.width*.76,dy=b.top+b.height*.5-a.top-a.height*.52;
  spark.animate([
    {transform:'translate(0,0) scale(.55)'},
    {transform:'translate('+dx*.45+'px,'+(dy*.45-31)+'px)'},
    {transform:'translate('+dx+'px,'+dy+'px) scale(.33)',opacity:.28}
  ],{duration:630,easing:'ease-out'}).finished.then(()=>{spark.remove();pulse(target);},()=>spark.remove());
});
$('credits').onclick=()=>{
  const content=node('div','dialog-list');
  for(const [name,slug] of audio.credits) {
    const line=node('p');
    const link=node('a','',name+' — Scott Buckley');
    link.href='https://www.scottbuckley.com.au/library/'+slug+'/';
    link.target='_blank';link.rel='noreferrer noopener';
    line.append(link);content.append(line);
  }
  const license=node('a','','Creative Commons Atribución 4.0 Internacional');
  license.href='https://creativecommons.org/licenses/by/4.0/';
  license.rel='noreferrer noopener';license.target='_blank';
  content.append(license,node('p','','Reproducción en bucle y fundidos de tres segundos entre pistas.'));
  dialogOpen('Créditos musicales',content);
};
function secretWish() {
  const form=node('form');
  const copy=node('p','dialog-copy','Piensa en un deseo. Si quieres escribirlo, se borrará al cerrar.');
  const input=node('textarea','wish');
  input.setAttribute('aria-label','Tu deseo privado');input.autocomplete='off';input.maxLength=600;
  const send=button('Pedir mi deseo',()=>{
    input.value='';
    audio.sound('star');
    sky.burst(innerWidth*.68,innerHeight*.25);
    dialog.close();
    say('Tu deseo se queda contigo.');
  },'primary');
  form.addEventListener('submit',event=>event.preventDefault());
  dialog.addEventListener('close',()=>{input.value='';},{once:true});
  form.append(copy,input,node('div','actions'));
  form.lastElementChild.append(send);
  dialogOpen('Una estrella fugaz',form);
}
function hold(element, callback, duration=680) {
  let pending, held=false, position;
  function begin() {
    clearTimeout(pending);held=false;
    pending=setTimeout(()=>{held=true;callback();},duration);
  }
  function end() {clearTimeout(pending);pending=undefined;}
  element.addEventListener('pointerdown',event=>{
    if(event.button!==0) return;
    position=[event.clientX,event.clientY];begin();
  });
  element.addEventListener('pointermove',event=>{
    if(!pending || !position) return;
    if(Math.hypot(event.clientX-position[0],event.clientY-position[1])>14) end();
  });
  for(const type of ['pointerup','pointercancel','pointerleave','blur']) element.addEventListener(type,end);
  element.addEventListener('keydown',event=>{
    if(![' ','Enter'].includes(event.key)) return;
    event.preventDefault();if(!event.repeat) begin();
  });
  element.addEventListener('keyup',event=>{
    if(![' ','Enter'].includes(event.key)) return;
    event.preventDefault();end();
    if(!held) element.click();
  });
  return ()=>held;
}
function pet() {
  sleeping=true;
  app.querySelectorAll('.guardian').forEach(cat=>cat.classList.add('sleep'));
  audio.sound('purr');
  say(guardianName()+' ronronea y se queda dormida.');
  if(page===5 && tributeOpen && !$('cat-stars')) {
    const outline=graphic(catConstellation());outline.id='cat-stars';
    $('tribute-tools')?.after(outline);
  }
}
function guardian(pose='') {
  const wrap=node('div','guardian-wrap');
  const cat=button('',()=>{
    if(wasHeld()) return;
    sleeping=false;cat.classList.remove('sleep');
    audio.sound('cat');
    if(!unlocked)return;
    taps++;
    if(taps===5){taps=0;audio.sound('heart');message('Una cartita secreta',data.secrets.taps);}
  },'guardian '+pose+(unlocked?' scarfed':'')+(sleeping?' sleep':''));
  cat.setAttribute('aria-label',guardianName()+'. Mantén pulsado para acariciar.');
  cat.append(graphic(catGraphic()));
  const wasHeld=hold(cat,pet,650);
  wrap.append(cat,node('span','cat-label',guardianName()));
  if(pose==='walk') {
    const marks=node('div','tracks');marks.append(graphic(footprints()));wrap.append(marks);
  }
  return wrap;
}
function effectsPanel() {
  const tools=node('div','scene-tools');
  const moon=button('☾',()=>message('La luna',data.secrets.moon));
  moon.setAttribute('aria-label','Mirar la luna');
  if(page>=5) moon.classList.add('lit-moon');
  const heart=button('♡',()=>say('Mantén pulsado el corazón un instante.'));
  heart.setAttribute('aria-label','Corazón. Mantén pulsado para descubrirlo.');
  hold(heart,()=>{audio.sound('heart');message('Un secreto del corazón',data.secrets.heart);},850);
  const star=button('✧',secretWish);
  star.classList.add('comet');
  star.setAttribute('aria-label','Pedir un deseo a la estrella fugaz');
  tools.append(moon,heart,star);
  return tools;
}
function tributeStar() {
  const star=button('✦',()=>{
    if(page>5){returnPage=page;go(5);}
  },'lasting-star');
  star.setAttribute('aria-label','Visitar la estrella de '+guardianName());
  return star;
}
function chapterShell() {
  const layout=node('div','layout');
  const story=node('article','story');
  const heading=node('header','story-header');
  heading.append(node('p','kicker','Capítulo '+symbols[page]),node('h1','',byChapter().title));
  story.append(heading);
  const scene=node('aside','scene'+([0,3,4,6].includes(page)?' above':''));
  scene.setAttribute('aria-label','Escenario interactivo');
  scene.append(effectsPanel());
  if(page>5 && tributeOpen) scene.append(tributeStar());
  layout.append(story,scene);
  app.replaceChildren(layout);
  return {story,scene};
}
function bodyText(text,className='letter') {
  const result=node('div',className);
  let paragraphs=text.split(/\n+/u);
  if(paragraphs.length===1 && text.length>650) {
    paragraphs=text.split(/(?<=[.!?…]) (?=[A-ZÁÉÍÓÚ])/u).reduce((groups,sentence,index)=>{
      if(index%3===0)groups.push(sentence);
      else groups[groups.length-1]+=' '+sentence;
      return groups;
    },[]);
  }
  for(const paragraph of paragraphs) {
    const part=node('p',/^(Con amor|Siempre tuyo|Con todo mi amor|Siempre estaré contigo)/u.test(paragraph.trim())?'signature':'',paragraph.trim());
    result.append(part);
  }
  return result;
}
function actions(...buttons) {
  const result=node('div','actions');
  result.append(...buttons);
  return result;
}
function pulse(element) {
  const box=element.getBoundingClientRect();
  sky.burst(box.x+box.width/2,box.y+box.height/2);
}
function watchScene(scene) {
  sceneObserver?.disconnect();
  sky.active(true);
  if(!scene || !window.IntersectionObserver) return;
  sceneObserver=new IntersectionObserver(([entry])=>{
    scene.classList.toggle('offscreen',!entry.isIntersecting);
    sky.active(entry.isIntersecting);
  },{root:app,threshold:.04});
  sceneObserver.observe(scene);
}
document.addEventListener('visibilitychange',()=>{
  document.body.classList.toggle('effects-paused',document.hidden);
  if(document.hidden) finishLine();
});
function stopTimers() {
  clearInterval(timer);clearTimeout(walkTimer);
  finishLine();
}
function go(next,{focus=true}={}) {
  if(!unlocked || next<0 || next>=symbols.length) return;
  stopTimers();
  if(dialog.open) dialog.close();
  page=next;
  if(page===7) returnPage=undefined;
  $('chapter').textContent=symbols[page]+' de VIII';
  document.body.dataset.chapter=String(page+1);
  $('navigation').hidden=false;
  $('back').disabled=page===0;
  $('forward').hidden=page===7;
  $('forward').firstElementChild.textContent=byChapter().next || 'Continuar';
  $('progress').replaceChildren(...symbols.map((_,i)=>node('span',i===page?'current':'')));
  $('progress').setAttribute('aria-label','Capítulo '+symbols[page]+' de VIII');
  setSky(page===6&&travel?'aurora':settings[page]);
  audio.chapter(byChapter().music);
  const {story,scene}=chapterShell();
  [october,letter,gallery,literature,distance,tribute,travelChapter,finale][page](story,scene);
  if(returnPage!=null && page!==returnPage){
    const destination=returnPage;
    story.append(actions(button(destination===7?'Volver al final':'Volver al capítulo VII',()=>{
      returnPage=undefined;go(destination);
    })));
  }
  watchScene(scene);
  if(focus){app.scrollTo(0,0);app.focus({preventScroll:true});}
}
function openContents() {
  const list=node('div','dialog-list');
  data.chapters.forEach((chapter,index)=>list.append(button(symbols[index]+' · '+chapter.title,()=>go(index))));
  dialogOpen('Capítulos',list);
}
$('contents').onclick=openContents;
$('back').onclick=()=>go(page-1);
$('forward').onclick=()=>go(page+1);
function swipe(element,callback) {
  let start;
  element.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse' || event.target.closest('input,textarea,button,a'))return;
    start=[event.clientX,event.clientY];
  });
  element.addEventListener('pointercancel',()=>{start=undefined;});
  element.addEventListener('pointerup',event=>{
    if(!start)return;
    const dx=event.clientX-start[0],dy=event.clientY-start[1];
    start=undefined;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5)callback(dx<0?1:-1);
  });
}
swipe(app,direction=>{if(!dialog.open&&unlocked)go(page+direction);});
document.addEventListener('keydown',event=>{
  if(!unlocked || event.altKey || event.ctrlKey || event.metaKey) return;
  if(event.target instanceof Element && event.target.closest('input,textarea,button,a,[contenteditable]')) return;
  if(!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  const direction=event.key==='ArrowRight'?1:-1;
  if(dialog.open) {
    if(!dialogBody.querySelector('.polaroid-dialog'))return;
    event.preventDefault();stepPhoto(direction);
  } else {
    event.preventDefault();go(page+direction);
  }
});
function gate() {
  setSky('dawn');
  const cover=node('section','cover');
  cover.append(node('div','emblem','✦'),node('h1','',data.lock.title),node('p','',data.lock.question));
  const cat=guardian('wave');
  cover.append(cat,node('p','quote',data.lock.greeting));
  const form=node('form');
  const lock=node('div','lock');lock.append(graphic(lockGraphic()));
  const wheels=node('div','wheels');
  const inputs=[];
  const format=['Día','Mes','Año'];
  function nudge(input,delta){input.value=String((Number(input.value||0)+delta+10)%10);input.select();}
  [2,2,4].forEach((length,groupIndex)=>{
    const group=node('div','wheel-group');
    group.setAttribute('role','group');group.setAttribute('aria-label',format[groupIndex]);
    for(let position=0;position<length;position++){
      const index=inputs.length, input=node('input');
      input.type='text';input.inputMode='numeric';input.autocomplete='off';input.value='0';
      input.setAttribute('aria-label',format[groupIndex]+', cifra '+(position+1));
      input.onfocus=()=>input.select();
      input.oninput=()=>{
        const digits=input.value.replace(/\D/gu,'');
        input.value=digits.at(-1)||'0';
        if(digits.length)inputs[index+1]?.focus();
      };
      input.onpaste=event=>{
        event.preventDefault();
        const digits=event.clipboardData.getData('text').replace(/\D/gu,'').slice(0,8-index);
        [...digits].forEach((digit,offset)=>{inputs[index+offset].value=digit;});
        if(digits.length)inputs[Math.min(7,index+digits.length)]?.focus();
      };
      input.onkeydown=event=>{
        const delta={ArrowUp:1,ArrowDown:-1}[event.key];
        if(delta){event.preventDefault();nudge(input,delta);}
        if(event.key==='ArrowLeft'){event.preventDefault();inputs[index-1]?.focus();}
        if(event.key==='ArrowRight'){event.preventDefault();inputs[index+1]?.focus();}
      };
      input.addEventListener('wheel',event=>{
        if(document.activeElement!==input)return;
        event.preventDefault();nudge(input,event.deltaY<0?1:-1);
      },{passive:false});
      let y;
      input.addEventListener('pointerdown',event=>{y=event.clientY;input.setPointerCapture(event.pointerId);});
      input.addEventListener('pointermove',event=>{
        if(y==null || !input.hasPointerCapture(event.pointerId))return;
        const delta=Math.trunc((y-event.clientY)/16);
        if(delta){nudge(input,delta%10);y-=delta*16;}
      });
      for(const type of ['pointerup','pointercancel','lostpointercapture'])input.addEventListener(type,()=>{y=undefined;});
      inputs.push(input);group.append(input);
    }
    wheels.append(group);
  });
  lock.append(wheels);
  const help=node('p','wheel-help','DD · MM · AAAA. Desliza las ruedas o escribe la fecha.');
  const response=node('p','feedback');response.setAttribute('role','status');
  const unlock=node('button','primary','Desbloquear');unlock.type='submit';
  form.append(lock,help,unlock,response);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(entering)return;
    if(inputs.map(input=>input.value).join('')!==data.lock.code){
      response.textContent=data.lock.misses[Math.min(attempts++,data.lock.misses.length-1)];
      audio.sound('cat');
      return;
    }
    entering=true;unlocked=true;sleeping=false;
    audio.show();audio.chapter(data.chapters[0].music,true);audio.sound('star');
    unlock.disabled=true;inputs.forEach(input=>{input.disabled=true;});
    const catButton=cat.querySelector('.guardian');
    catButton.classList.remove('wave','sleep');
    catButton.classList.add('scarfed','jump');cover.classList.add('unlocked');
    response.textContent=data.lock.success;
    pulse(lock);
    setTimeout(()=>{
      $('top').hidden=false;
      $('brand').textContent=data.title;
      go(0);
    },motion.matches?70:1050);
  });
  cover.append(form);app.replaceChildren(cover);
}
function finishLine() {
  if(!typing)return;
  const active=typing;typing=undefined;
  clearInterval(active.clock);
  active.line.textContent=active.text;
  active.control.textContent=firstLine>=byChapter().lines.length?'Imagina aquel momento':'Siguiente frase';
  active.control.disabled=firstLine>=byChapter().lines.length;
}
function revealLine(lines,control) {
  if(typing){finishLine();return;}
  const text=byChapter().lines[firstLine];
  if(!text)return;
  firstLine++;
  const line=node('p','line'+([4,5,7].includes(firstLine)?' highlight':''));
  lines.append(line);
  if(motion.matches){
    line.textContent=text;
    control.textContent=firstLine===byChapter().lines.length?'Imagina aquel momento':'Siguiente frase';
    control.disabled=firstLine===byChapter().lines.length;
    return;
  }
  let cursor=0;
  control.textContent='Completar frase';
  typing={line,text,control,clock:setInterval(()=>{
    line.textContent=text.slice(0,cursor+=2);
    if(cursor>=text.length)finishLine();
  },24)};
}
function october(story,scene) {
  const lines=node('div','lines');
  const control=button('Siguiente frase',()=>revealLine(lines,control),'primary');
  for(let i=0;i<firstLine;i++)lines.append(node('p','line'+([3,4,6].includes(i)?' highlight':''),byChapter().lines[i]));
  story.append(lines,actions(control));
  lines.addEventListener('click',()=>{if(typing)finishLine();});
  if(firstLine===0)revealLine(lines,control);
  if(firstLine>=byChapter().lines.length){control.textContent='Imagina aquel momento';control.disabled=true;}
  scene.append(guardian('walk'));
  walkTimer=setTimeout(()=>audio.sound('step'),360);
}
function letter(story,scene) {
  scene.append(guardian('letter-cat'));
  story.append(node('blockquote','',byChapter().blisa));
  const packageView=node('div','envelope'+(envelopeOpen?' opened':''));
  packageView.append(graphic(objectGraphic('envelope')));
  const seal=button('Abrir la carta',()=>{
    if(envelopeOpen)return;
    envelopeOpen=true;packageView.classList.add('opened');seal.hidden=true;
    const note=bodyText(byChapter().body);story.append(note,actions(button(byChapter().next,()=>go(2),'primary')));
    audio.sound('paper');pulse(packageView);
    note.tabIndex=-1;note.focus({preventScroll:true});
  },'primary');
  packageView.append(seal);story.append(packageView);
  if(envelopeOpen){seal.hidden=true;story.append(bodyText(byChapter().body),actions(button(byChapter().next,()=>go(2),'primary')));}
}
function photoView(memory,large=false) {
  const className=large?'picture photo-large':'picture';
  let picture, image;
  if(memory.rotation===270) {
    picture=document.createElementNS(svgNS,'svg');
    picture.setAttribute('viewBox','0 0 1280 720');
    picture.setAttribute('role','img');
    picture.setAttribute('aria-label','Fotografía '+memory.number);
    picture.setAttribute('class',className);
    image=document.createElementNS(svgNS,'image');
    image.setAttribute('width','720');image.setAttribute('height','1280');
    image.setAttribute('transform','translate(0 720) rotate(-90)');
    picture.append(image);
  } else {
    picture=node('img',className);image=picture;
    picture.decoding='async';picture.alt='Fotografía '+memory.number;
    if(!large)picture.loading='lazy';
  }
  loadImage(memory.asset,'image/jpeg').then(url=>{
    image.setAttribute(image===picture?'src':'href',url);
  }).catch(()=>picture.replaceWith(node('p','','No se pudo abrir la fotografía.')));
  return picture;
}
function constellation() {
  const panel=node('div','constellation');
  panel.id='constellation';
  panel.setAttribute('aria-label','Constelación de los recuerdos');
  fillConstellation(panel);
  return panel;
}
function fillConstellation(panel,latest=-1) {
  const count=readOrder.size;
  panel.dataset.count=String(count);
  const random=stableRandom(750);
  const sparkles=Array.from({length:count>=3?49:18},()=>{
    const x=random()*100,y=random()*91,size=random()*.5+.08;
    return `<circle cx="${x}" cy="${y}" r="${size}" fill="#ffe9b0" opacity="${random()*.68+.18}"/>`;
  }).join('');
  const segments=count>=6?points.map(([x,y],i)=>{
    const j=(i+1)%points.length;
    if(count===6&&(!readOrder.has(i)||!readOrder.has(j)))return '';
    if(count===7&&i===7)return '';
    return `<line x1="${x}" y1="${y}" x2="${points[j][0]}" y2="${points[j][1]}" stroke="#ffe1a1" stroke-width=".37"/>`;
  }).join(''):'';
  panel.replaceChildren(graphic(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${sparkles}${count>=5?'<path d="M19 13l11 5m40 49 10 4" stroke="#ffe8b7" stroke-width=".3" opacity=".75"/>':''}${segments}</svg>`));
  points.forEach(([x,y],i)=>{
    if(!readOrder.has(i))return;
    const star=button('✦',()=>openPhoto(i),'node'+(i===latest?' lit':''));
    star.style.left=x+'%';star.style.top=y+'%';star.dataset.memory=String(i);
    star.setAttribute('aria-label','Estrella '+data.memories[i].number+' · '+data.memories[i].title);
    panel.append(star);
  });
  panel.append(node('p','legend',count+' de 8 recuerdos'));
}
function gallery(story,scene) {
  const grid=node('div','polaroids');grid.id='photos';
  data.memories.forEach((memory,i)=>{
    const photo=button('',()=>openPhoto(i),'polaroid'+(readOrder.has(i)?' read':''));
    photo.setAttribute('aria-label','Fotografía '+memory.number+' · '+memory.title);
    photo.append(photoView(memory),node('span','',memory.number+(readOrder.has(i)?' ✦':'')));
    grid.append(photo);
  });
  const status=node('p','',readOrder.size+' de 8 recuerdos');status.id='gallery-status';
  const completed=node('div');completed.id='gallery-completed';
  story.append(grid,status,completed);
  scene.classList.add('gallery-layout');
  scene.append(constellation(),guardian('reach'));
  if(readOrder.size===8)completed.append(node('p','',byChapter().summary),node('blockquote','',byChapter().blisa));
  sky.count(readOrder.size);
}
function lightMemory(index) {
  if(readOrder.has(index))return;
  readOrder.set(index,true);
  const panel=$('constellation');
  if(panel && page===2){
    pendingStar=index;
    fillConstellation(panel,index);
    const status=$('gallery-status');status.textContent=readOrder.size+' de 8 recuerdos';
    const photo=$('photos').children[index];photo.classList.add('read');
    photo.lastElementChild.textContent=data.memories[index].number+' ✦';
    if(readOrder.size===8){
      $('gallery-completed').append(node('p','',data.chapters[2].summary),node('blockquote','',data.chapters[2].blisa));
    }
    sky.count(readOrder.size);
  }
  audio.sound('star');
  say('Una estrella más. '+readOrder.size+' de 8 recuerdos.');
}
function openPhoto(index) {photoNumber=index;photoBack=false;drawPhoto();}
function stepPhoto(direction) {
  photoNumber=(photoNumber+direction+data.memories.length)%data.memories.length;
  photoBack=false;drawPhoto('step');
}
function drawPhoto(change='') {
  const memory=data.memories[photoNumber];
  const content=node('div','polaroid-dialog'+(change?' flipping':''));
  content.tabIndex=-1;
  if(photoBack){
    const back=node('div','memory-back');
    back.tabIndex=0;back.setAttribute('aria-label','Reverso de la fotografía');
    back.append(bodyText(memory.body,'dialog-copy'),node('blockquote','quote',memory.comment));
    content.append(back);
  }else content.append(photoView(memory,true));
  const flip=button(photoBack?'Ver fotografía':'Girar y leer',()=>{
    photoBack=!photoBack;
    if(photoBack){lightMemory(photoNumber);pulse(flip);}else audio.sound('paper');
    drawPhoto('flip');
  },'primary');
  content.append(actions(button('‹ Anterior',()=>stepPhoto(-1)),flip,button('Siguiente ›',()=>stepPhoto(1))));
  swipe(content,stepPhoto);
  content.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.stopPropagation();event.preventDefault();stepPhoto(event.key==='ArrowRight'?1:-1);
  });
  dialogOpen(memory.number+' · '+memory.title,content);
  if(change==='flip')flip.focus();
  if(change==='step')content.focus();
}
function literature(story,scene) {
  scene.append(guardian('walk'));
  const book=node('div','book');
  book.setAttribute('aria-live','polite');
  const prev=button('‹ Volver página',()=>turn(-1));
  const next=button('Pasar página ›',()=>turn(1),'primary');
  function fill() {
    book.replaceChildren(node('h2','','Página '+(bookPage+1)+' de '+byChapter().pages.length),node('p','',byChapter().pages[bookPage]));
    prev.disabled=bookPage===0;next.disabled=bookPage===byChapter().pages.length-1;
  }
  function turn(change){
    bookPage+=change;fill();audio.sound('paper');
    book.classList.remove('turning');void book.offsetWidth;book.classList.add('turning');
    (change>0&&next.disabled?prev:change<0&&prev.disabled?next:change>0?next:prev).focus({preventScroll:true});
  }
  fill();
  const tickets=node('div','tickets');
  for(const number of ['01','02']) {
    const ticket=node('div','ticket');
    ticket.append(node('strong','',byChapter().ticket),node('span','','Entrada de cine · '+number));
    tickets.append(ticket);
  }
  story.append(book,actions(prev,next),tickets);
}
function distance(story,scene) {
  const pair=graphic(pairGraphic(true));
  pair.setAttribute('role','img');
  pair.setAttribute('aria-label','Dos siluetas bajo la luna siguen un hilo rojo hasta abrazarse.');
  const stage=node('div','pair-stage');
  const moon=node('span','moon-disc');moon.setAttribute('aria-hidden','true');
  stage.append(moon,pair);scene.append(stage,guardian());
  story.append(bodyText(byChapter().body),node('blockquote','',byChapter().blisa));
}
function tribute(story,scene) {
  const cat=guardian('reach');scene.append(cat);
  const note=node('div');story.append(node('blockquote','',byChapter().blisa),note);
  function showTribute() {
    const art=node('img','tribute-image');
    art.alt='Ilustración de una gatita negra con bufanda roja que toca una estrella dorada.';
    art.decoding='async';
    loadImage(data.tribute,'image/png').then(url=>{art.src=url;}).catch(()=>art.replaceWith(node('p','','No se pudo abrir la ilustración.')));
    const tool=actions(button('Acariciar a '+guardianName(),pet,'primary'));tool.id='tribute-tools';
    note.replaceChildren(art,tool,bodyText(byChapter().body));
    if(sleeping)pet();
  }
  if(tributeOpen){showTribute();return;}
  const star=button('',()=>{
    tributeOpen=true;showTribute();audio.sound('star');pulse(cat);
    $('tribute-tools').querySelector('button').focus({preventScroll:true});
  },'tribute-button primary');
  star.append(node('span','spark','✦'),node('span','','Tocar la estrella dorada'));
  star.firstElementChild.setAttribute('aria-hidden','true');
  star.firstElementChild.append(graphic(`<svg class="paw-mark" viewBox="0 0 30 30"><g fill="currentColor"><circle cx="5" cy="11" r="3"/><circle cx="12" cy="7" r="3"/><circle cx="20" cy="7" r="3"/><circle cx="26" cy="12" r="3"/><path d="M7 22c0-3 5-9 8-9s8 6 8 9c0 5-5 5-8 3-4 2-8 1-8-3Z"/></g></svg>`));
  note.append(star);
}
function travelChapter(story,scene) {
  const stage=node('div','travel');
  const name=node('div','cat-label center',byChapter().places[travel]);
  const pair=graphic(pairGraphic());
  pair.classList.add('holding');
  pair.setAttribute('role','img');pair.setAttribute('aria-label','Una pareja de la mano con su gatita.');
  stage.append(pair,name);
  scene.append(stage,guardian());
  const cycle=button(travel?'Regresar a los Alpes':'Mirar las auroras',()=>{
    travel=1-travel;setSky(travel?'aurora':'alps');
    name.textContent=byChapter().places[travel];
    cycle.textContent=travel?'Regresar a los Alpes':'Mirar las auroras';
    stage.classList.remove('arriving');void stage.offsetWidth;stage.classList.add('arriving');
    audio.sound('star');pulse(stage);
  },'primary');
  story.append(bodyText(byChapter().body),actions(cycle));
}
function counter() {
  const grid=node('div','time-counter');
  grid.setAttribute('aria-label','Tiempo juntos desde el comienzo de la historia');
  const labels=['años','meses','días','horas','minutos','segundos'];
  const values=labels.map(label=>{
    const field=node('span'), value=node('strong');
    field.append(value,document.createTextNode(label));grid.append(field);return value;
  });
  const tick=()=>calendarElapsed(data.from).forEach((value,index)=>{values[index].textContent=String(value);});
  tick();timer=setInterval(tick,1000);
  return grid;
}
function shortcut(index) {returnPage=7;go(index);}
function resetStory() {
  firstLine=0;bookPage=0;travel=0;taps=0;
  envelopeOpen=false;boxOpen=false;tributeOpen=false;sleeping=false;
  readOrder.clear();sky.count(0);returnPage=undefined;go(0);
}
function finale(story,scene) {
  const chapter=byChapter();
  const delivery=node('div','delivery');
  const gift=graphic(objectGraphic('gift'));
  delivery.append(guardian('push'),gift);
  scene.append(delivery,constellation());
  story.append(node('p','kicker',data.celebration),counter(),node('blockquote','',chapter.blisa));
  const box=node('div','gift'+(boxOpen?' opened':''));
  box.append(graphic(objectGraphic('gift')));
  const open=button('Abrir el regalo',()=>{
    boxOpen=true;box.classList.add('opened');open.hidden=true;
    delivery.classList.add('opened');
    story.insertBefore(bodyText(chapter.body),song);
    audio.sound('star');pulse(box);
    const note=box.nextElementSibling;note.tabIndex=-1;note.focus({preventScroll:true});
  },'primary');
  box.append(open);story.append(box);
  if(boxOpen){open.hidden=true;delivery.classList.add('opened');story.append(bodyText(chapter.body));}
  const song=node('div','song');
  const link=node('a','disc','♪');
  link.href=chapter.songUrl;link.target='_blank';link.rel='noopener noreferrer';
  link.setAttribute('aria-label','Buscar '+chapter.song+' en YouTube, en otra pestaña');
  const songCopy=node('div');
  songCopy.append(node('strong','',chapter.song),node('p','',chapter.songText));
  song.append(link,songCopy);
  story.append(song,actions(button(chapter.repeat,resetStory),button(chapter.gallery,()=>shortcut(2)),button(chapter.visit,()=>shortcut(5))));
}
setSky('neutral');
try {
  const result=await request;
  if(result){data=result.data;loadImage=result.picture;gate();}
}catch {
  $('status').textContent='El enlace no se pudo abrir. Usa el enlace privado completo en una conexión segura.';
}

