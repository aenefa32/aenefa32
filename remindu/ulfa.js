// Karakter Mini Ulfa, gaya stiker chibi. ulfa(mood, gaya) mengembalikan SVG; gerakannya diatur CSS di index.html.
const GAYA=[
 {n:'Fennel',h:'#EBDEC0',d:'#CFBE98',k:'#768E78',kd:'#5F7762'},
 {n:'Peony',h:'#F0B3AF',d:'#D98B8A',k:'#FFF6E6',kd:'#E6D6B8'},
 {n:'Honey',h:'#FCD9A6',d:'#E8B06B',k:'#E79897',kd:'#CC7977'},
 {n:'Fern',h:'#9DB29E',d:'#768E78',k:'#FCC88A',kd:'#E2A65F'},
 {n:'Peach',h:'#FFC6A6',d:'#EF9A70',k:'#C6C09C',kd:'#A8A27B'}];
let uid=0;
function ulfa(m,gi=0){
 const G=GAYA[gi]||GAYA[0],id='u'+uid++,K='#2a1d18',S='#FFE3CF',SD='#FBC3A8';
 const L=(d,c=K,w=5,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
 const P=(d,f,w=0,c=K)=>`<path d="${d}" fill="${f}"${w?` stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`;
 const HEAD='M440 246C326 242 232 338 230 470C229 540 250 588 268 624C262 650 276 672 300 684Q430 712 562 682C584 668 592 642 598 620C650 580 672 530 670 470C666 340 566 250 440 246Z';
 const FACE='M261 480C264 402 318 342 386 339C470 337 543 428 548 520C552 604 498 652 402 655C322 654 270 618 267 574C262 542 259 510 261 480Z';
 const BODY='M292 700C274 764 268 832 264 892Q419 936 574 892C570 832 562 764 546 700Z';
 const DADA='M292 664C262 684 270 716 300 716C346 722 366 764 394 768C436 768 470 738 528 728C560 730 574 752 580 796C614 766 610 698 566 672C520 644 338 642 292 664Z';
 const ARM={
  dada:['M306 752C262 806 306 826 346 778',354,768,-42,374,738,0],dadaR:['M536 754C586 812 508 826 448 780',440,770,40,418,738,0],
  naik:['M302 762C236 752 204 706 200 660',199,648,-4,197,616,0],naikR:['M540 764C628 754 668 706 674 660',675,648,4,677,616,0],
  pipi:['M302 764C214 744 206 676 236 640',243,632,38,268,606,0],pipiR:['M540 766C640 744 630 672 590 636',583,629,-40,556,602,0]};
 const pose={siap:['dada','dadaR'],sapa:['naik','dadaR'],santai:['dada','dadaR'],tidur:['dada','dadaR'],cemas:['dada','pipiR'],panik:['pipi','pipiR'],heboh:['pipi','pipiR'],hore:['naik','naikR']}[m];
 const cls={naik:m==='sapa'?'lambai':'soraK',naikR:'soraN'};
 const lengan=n=>{const[d,cx,cy,r,hx,hy]=ARM[n];return`<g class="${cls[n]||''}">${L(d,K,76)}${L(d,G.k,62)}<circle cx="${hx}" cy="${hy}" r="27" fill="${S}" stroke="${K}" stroke-width="7"/><path d="M${hx-9} ${hy-12}q8 -6 16 0" fill="none" stroke="${K}" stroke-width="3.500" stroke-linecap="round"/><g transform="translate(${cx} ${cy}) rotate(${r})"><rect x="-36" y="-9" width="72" height="24" rx="8" fill="${G.k}" stroke="${K}" stroke-width="6"/><circle cx="18" cy="3" r="4.500" fill="${G.kd}" stroke="${K}" stroke-width="2.500"/></g></g>`};
 const sil=n=>{const[d,,,,x,y]=ARM[n];return`<g class="${cls[n]||''}">${L(d,'#fff',108)}<circle cx="${x}" cy="${y}" r="46" fill="#fff"/></g>`};
 const besar=m==='panik'||m==='heboh',tutup=m==='santai'||m==='hore';
 const mata=(x,y,s)=>{
  if(m==='tidur')return L(`M${x-32} ${y}Q${x} ${y+26} ${x+32} ${y}`,K,8);
  if(tutup)return L(`M${x-34} ${y+10}Q${x} ${y-36} ${x+34} ${y+10}`,K,9);
  const dx=m==='cemas'?-9:0,r=besar?23:33,ry=besar?27:41;
  return`<g class="kedip"><ellipse cx="${x}" cy="${y}" rx="40" ry="${besar?46:43}" fill="#fff"/><g class="lirik"><ellipse cx="${x+dx}" cy="${y+1}" rx="${r}" ry="${ry}" fill="${K}"/><circle cx="${x+dx-r*.4}" cy="${y-ry*.36}" r="${r*.37}" fill="#fff"/><circle cx="${x+dx+r*.27}" cy="${y+ry*.5}" r="${r*.3}" fill="#C89A6A"/></g>${L(`M${x-37} ${y-15}C${x-26} ${y-56} ${x+26} ${y-56} ${x+37} ${y-15}`,K,9)}${L(`M${x+s*37} ${y-16}l${s*13} -10M${x+s*39} ${y-6}l${s*11} -3`,K,5)}${besar?L(`M${x-34} ${y+26}Q${x} ${y+58} ${x+34} ${y+26}`,K,4):''}</g>`};
 const alis={siap:'M292 446Q308 438 326 447M446 437Q462 428 482 435',cemas:'M288 450Q304 434 328 432M444 424Q470 424 488 440',panik:'M286 444Q302 422 328 418M444 412Q472 412 490 434'};
 alis.heboh=alis.panik;
 const mulut={siap:L('M372 580Q391 606 410 580',K,6),tidur:`<ellipse cx="391" cy="590" rx="8" ry="10" fill="#B24F55" stroke="${K}" stroke-width="4"/>`,cemas:L('M364 594q9-13 18 0t18 0 18 0',K,6),
  panik:P('M366 606C362 576 376 568 392 568S422 576 418 606C414 624 370 624 366 606Z','#B24F55',6)+P('M377 612Q392 598 407 612Q401 618 392 618T377 612Z','#F6A2A0'),
  sapa:P('M362 574Q391 584 420 574Q418 616 391 616T362 574Z','#B24F55',6)+P('M376 606Q391 594 406 606Q400 612.500 391 612.500T376 606Z','#F6A2A0')};
 mulut.santai=mulut.siap;mulut.hore=mulut.sapa;mulut.heboh=mulut.panik;
 const tape=d=>L(d,K,30)+L(d,'#FCC88A',20)+L(d,'#9A6527',11,'stroke-dasharray="3 13" style="stroke-linecap:butt"');
 const bint=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path class="kilau" d="M0-32Q5-5 28 0Q5 5 0 32Q-5 5-28 0Q-5-5 0-32Z" fill="#fff" stroke="${K}" stroke-width="7" stroke-linejoin="round"/></g>`;
 const depan=n=>n.startsWith('pipi');
 let o=`<ellipse cx="419" cy="944" rx="170" ry="13" fill="#43553f" opacity=".16"/><g class="bd"><g fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"><path d="${HEAD}"/><path d="${BODY}"/><path d="${DADA}"/></g>${pose.map(sil).join('')}`;
 o+=P(BODY,G.k,11)+L('M378 760V914M406 760V915',K,4)+[806,858].map(y=>`<circle cx="392" cy="${y}" r="7" fill="${G.kd}" stroke="${K}" stroke-width="4"/>`).join('');
 o+=pose.filter(n=>n.startsWith('naik')).map(lengan).join('');
 o+=P(DADA,G.h,9)+P('M300 676C350 704 430 712 500 690C450 730 420 742 392 742C366 716 330 706 300 676Z',G.d)+L('M312 690C350 702 372 722 384 742M352 684C400 706 470 700 520 676M540 690Q566 704 574 730',K,4.5);
 o+='<g class="kp">'+P(HEAD,G.h,11)+P('M648 398C676 500 632 600 560 640C530 664 430 690 350 676C480 664 556 620 566 520C600 560 646 480 648 398Z',G.d,0)+P(FACE,S,8);
 o+=`<clipPath id="${id}"><path d="${FACE}"/></clipPath><g clip-path="url(#${id})">${P('M240 500C260 390 330 356 392 356C470 356 530 440 552 540L580 400L400 300L240 380Z',SD)}</g>`+L(FACE,K,8);
 o+=P('M285 392C302 330 344 300 386 310C424 318 444 340 458 364C400 324 334 340 285 392Z',G.d,7)+L('M296 352Q318 306 362 290M576 408C592 474 578 540 546 588M628 556C604 622 536 664 462 676',K,5);
 o+=`<g fill="#F58F88" opacity=".42"><ellipse cx="296" cy="580" rx="33" ry="18"/><ellipse cx="500" cy="573" rx="33" ry="18"/></g>`+L('M278 587l6-13M292 588l6-13M306 588l6-13M482 580l6-13M496 581l6-13M510 580l6-13','#EC7F78',4);
 o+=mata(313,520,-1)+mata(483,512,1)+(alis[m]||m==='sapa'||tutup||m==='tidur'?L(alis[m]||'M290 440Q308 428 328 440M444 430Q463 418 484 428',K,6.5):'')+L('M374 550v4','#C98568',5)+mulut[m]+'</g>';
 if(m==='heboh')o+='<g class="lilit">'+tape('M230 800C200 868 640 780 606 854S230 846 250 912')+tape('M606 854C664 832 686 780 660 736')+'</g>';
 if(m==='santai'||m==='tidur')o+=`<g class="uap">${L('M382 690q-10-12 0-24M408 690q-10-12 0-24','#fff',7)}</g>`+P('M356 708H436V750C436 780 418 792 396 792S356 780 356 750Z','#fff',7)+`<ellipse cx="396" cy="709" rx="38" ry="7" fill="#B9794A" stroke="${K}" stroke-width="5"/>`+P('M396 764c-14-9-15-21-6-22 3 0 6 3 6 6 0-3 3-6 6-6 9 1 8 13-6 22z','#E79897');
 o+=pose.filter(n=>!n.startsWith('naik')).map(n=>(m==='santai'||m==='tidur')?lengan(n).replaceAll('cx="374"','cx="352"').replaceAll('cx="418"','cx="440"'):lengan(n)).join('');
 if(m==='cemas'||besar)o+='<g class="tetes">'+P('M640 330c24 32 16 52 0 52s-24-20 0-52z','#A9D3DE',6)+(besar?P('M252 322c24 32 16 52 0 52s-24-20 0-52z','#A9D3DE',6):'')+'</g>';
 o+='</g>';
 if(m==='siap'||m==='santai')o+=bint(206,700)+bint(660,706);
 if(m==='hore')o+=bint(196,420)+bint(712,470,1.1)+bint(150,520,.6);
 if(m==='sapa')o+=L('M142 590q-12 18-8 38M150 556q12-16 30-18',K,7)+bint(660,706);
 if(m==='heboh')o+=L('M206 300l-34-26M182 352l-40-10M672 280l32-28M700 334l40-12','#D9656A',13);
 return`<svg viewBox="110 210 645 760" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${o}</svg>`}
