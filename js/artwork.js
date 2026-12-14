'use strict';

// The wheel owns one live canvas. The poster remains underneath as a still
// fallback. Illustration coordinates are the original 1024 x 1536 print.
const CardArt = (() => {
  const W = 1024, H = 1536, TAU = Math.PI * 2;
  const {sin, cos} = Math;
  const paths = new Map();
  function path(d) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  }
  function layer(c, x, y, angle, draw) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.translate(-x,-y);
    draw();
    c.restore();
  }
  function sprite(c, image, d) {
    c.save();
    c.clip(path(d));
    c.drawImage(image,0,0,W,H);
    c.restore();
  }
  function fill(c,d,color) {
    c.fillStyle=color;
    c.fill(typeof d === 'string' ? path(d) : d);
  }
  function line(c,d,color,width) {
    c.strokeStyle=color;
    c.lineWidth=width;
    c.stroke(typeof d === 'string' ? path(d) : d);
  }
  function oval(c,x,y,w,h,color,rotation=0) {
    c.beginPath();
    c.ellipse(x,y,w,h,rotation,0,TAU);
    c.fillStyle=color;
    c.fill();
  }
  function glow(c,x,y,r,color) {
    const gradient=c.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=gradient;
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  function glint(c,x,y,size,color='#fff6b9') {
    if (size<.8) return;
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    glow(c,0,0,1.65,color+'88');
    fill(c,'M0 -1.3 Q.07 -.08 1 0 Q.07 .08 0 1.3 Q-.07 .08 -1 0 Q-.07 -.08 0 -1.3','#fffef2');
    c.restore();
  }
  function fract(n) { return n-Math.floor(n); }
  function twinkles(c,t,spots,color) {
    spots.forEach(([x,y,r],i)=>glint(c,x,y,r*Math.pow(.5+.5*sin(t*3.2+i*4.6),3),color));
  }

  // Space: the suit moves between the distant planet and tumbling rocks.
  const suit='M-3 595L45 577 75 584 59 547Q43 480 49 450L59 438Q76 299 209 212C302 160 390 151 492 182Q607 219 655 329C747 456 723 590 665 686L680 700 674 720 681 732 671 768 651 779 687 791 732 806 750 837Q885 882 928 1002L1026 1061V1538H-3Z';
  const rock='M834 540Q838 513 858 502L893 475 928 469 943 480 935 511 907 536 859 552 839 548Z';
  function stem(c,img,t) {
    const orbit=t*1.62;
    twinkles(c,t,[[205,112,26],[938,380,34],[711,147,18],[860,764,16]],'#8afaff');
    // Meteor trail behind the helmet.
    const f=fract(t/3.8+.04);
    c.save();
    c.globalAlpha=Math.min(1,6*f,6*(1-f));
    c.translate(1030-990*f,154+610*f);
    const tail=c.createLinearGradient(0,0,186,-115);
    tail.addColorStop(0,'#edffff'); tail.addColorStop(1,'#8bf4ff00');
    line(c,'M0 0L186 -115',tail,5);
    glint(c,0,0,17,'#8dffff');
    c.restore();
    c.save();
    c.translate(-20+8*sin(orbit*.5),-44*sin(orbit)+5);
    layer(c,420,750,.031*sin(orbit+.75),()=>{
      sprite(c,img,suit);
      glint(c,624,321,60*(.6+.4*cos(orbit*1.7)),'#c4ffff');
      glow(c,636,488,36+10*sin(21*t),'#ffba46b3');
      c.save();
      c.clip(path('M223 384Q288 178 495 234Q696 264 697 491Q698 607 645 672L288 610Z'));
      const x=fract(t/5)*1080-120;
      const flare=c.createLinearGradient(x,220,x+118,266);
      flare.addColorStop(0,'#c4faff00'); flare.addColorStop(.5,'#c4faff4a'); flare.addColorStop(1,'#c4faff00');
      c.fillStyle=flare; c.fillRect(200,190,530,500);
      c.restore();
    });
    c.restore();
    c.save();
    c.translate(-12+49*cos(t*.92),70*sin(t*.92));
    layer(c,887,510,t*.48,()=>sprite(c,img,rock));
    c.restore();
    c.save();
    c.translate(30*sin(t*.8),24*cos(t*.9));
    layer(c,75,148,-t*.34,()=>sprite(c,img,'M22 170L32 141 64 113 114 108 121 123 104 157 75 177 36 185Z'));
    c.restore();
  }

  // ICT: a small display replaces only the pixels in the original visor.
  const bot='M189 292Q217 234 282 198L287 179 263 94A27 27 0 1 1 289 87L323 170 327 176Q465 107 619 216L641 150A23 23 0 1 1 659 151L648 223 655 245Q699 295 707 370Q741 495 578 551L566 564 578 578Q612 560 638 584Q696 502 751 495L768 477 785 450Q818 410 834 440Q845 456 811 485L819 500 865 495Q887 472 908 479Q931 443 954 464Q973 480 933 514Q915 553 833 591Q822 643 753 672Q691 699 633 669L608 676 585 679Q557 766 507 800L470 810Q454 857 372 845Q280 830 275 779L249 751Q240 716 250 635L236 635Q204 701 160 711Q148 788 123 757L120 716 105 712Q58 787 52 742L53 730Q22 749 29 716Q8 698 78 661L92 651Q114 587 199 576L244 554 290 539Q217 508 199 468Q127 455 147 347Q155 305 189 292Z';
  function ict(c,img,t) {
    const drift=sin(t*2.15);
    c.save();
    c.translate(12*sin(t*1.1),43+29*drift);
    layer(c,443,454,.033*cos(t*2.15),()=>{
      sprite(c,img,bot);
      // Blink, then a delayed double blink with a brief sideways glance.
      const phase=t%4.7;
      const blink = Math.min(1,...[.87,3.15,3.47].map(b=>Math.max(0,(Math.abs(phase-b)-.042)/.115)));
      const glance=9*sin(t*2.1);
      for (const [x,y,factor] of [[445,383,1],[605,409,.81]]) {
        glow(c,x,y,110,'#100f2bff');
        c.save(); c.translate(x,y); c.rotate(.157); c.scale(factor,1);
        const face=c.createRadialGradient(0,0,51,0,0,91);
        face.addColorStop(0,'#100f28');face.addColorStop(1,'#100f2800');
        c.fillStyle=face; c.fillRect(-92,-92,184,184);
        c.translate(glance,0);
        glow(c,0,0,76,'#00bfff55');
        for (let i=0;i<6;i++) {
          const row=Math.abs(i-2.5)-.5;
          const yy=(row*18-20)*blink+7*(1-blink);
          const h=6+12*blink;
          const xx=(i-3)*15;
          c.fillStyle='#47ecff'; c.fillRect(xx,yy-h/2,15,h);
          c.fillStyle='#c3ffff'; c.fillRect(xx,yy-h/2,14,2.5);
        }
        c.restore();
      }
      glow(c,270,65,60+16*sin(6*t),'#42f8ffae');
      glow(c,655,130,52+16*cos(6*t),'#42f8ffae');
      glow(c,365,827,90+16*sin(t*13),'#55faffc9');
      for (let i=0;i<3;i++){
        const f=fract(t*1.65+i/3);
        c.strokeStyle='rgba(102,243,255,'+(1-f)*.9+')';c.lineWidth=5;
        c.beginPath();c.ellipse(373-f*20,840+106*f,67-41*f,12,-.1,0,TAU);c.stroke();
      }
    });
    c.restore();
    for(const [x,y,mask,sign] of [[868,302,'M764 256L872 191 959 241 973 358 872 414 777 376Z',1],[86,502,'M45 478L83 456 124 474 126 520 87 547 47 529Z',-1]]){
      c.save(); c.translate(11*cos(t*2)*sign,-22*drift*sign);
      layer(c,x,y,t*.29*sign,()=>{
        glow(c,x,y,sign>0?170:77,'#9aeaff6b');
        sprite(c,img,mask);
      });
      c.restore();
    }
  }

  // ABM: project a short gold cylinder. Its edge grows as its face turns away.
  function coin(c,x,y,r,angle,phase) {
    c.save();
    c.translate(x,y); c.rotate(angle); c.scale(r,r);
    const slope=cos(phase), face=Math.max(.025,Math.abs(slope));
    const depth=.28*sin(phase)*Math.sign(slope);
    const rim=c.createLinearGradient(-1,0,1,0);
    const colors=['#7a3711','#fff18f','#a44c00','#f8b52a','#ffdc5c','#8a4507','#fff79f','#af5600'];
    colors.forEach((color,i)=>rim.addColorStop(i/(colors.length-1),color));
    c.translate(0,-depth/2);
    oval(c,0,depth,1,face,rim);
    c.fillStyle=rim; c.fillRect(-1,0,2,depth);
    for(let i=-18;i<=18;i++) {
      const u=i/19,v=Math.sqrt(1-u*u)*face*Math.sign(depth);
      c.fillStyle='#6932005c';c.fillRect(u,v,.011,depth);
    }
    c.scale(1,face);
    const light=sin(phase*2)*.42;
    const gold=c.createLinearGradient(-1+light,-.6,1+light,.6);
    ['#d88a0a','#ffd953','#fff7b8','#ffc02b','#c6760c','#fff48f'].forEach((color,i)=>gold.addColorStop(i/5,color));
    oval(c,0,0,1,1,gold);
    c.lineWidth=.032; c.strokeStyle='#fff8ac'; c.stroke();
    oval(c,0,0,.87,.87,gold);
    c.strokeStyle='#bd680c';c.stroke();
    fill(c,'M0 -.67 Q.09 -.11 .58 0 Q.08 .12 0 .67 Q-.08 .12 -.58 0 Q-.09 -.11 0 -.67','#cb791c');
    c.translate(-.02,-.05);
    fill(c,'M0 -.67 Q.09 -.11 .58 0 Q.08 .12 0 .67 Q-.08 .12 -.58 0 Q-.09 -.11 0 -.67','#fff1a4');
    c.restore();
    glint(c,x+.78*r,y-.56*r,9+35*(.5+.5*cos(phase*3)),'#ffef85');
  }
  function abm(c,img,t) {
    twinkles(c,t,[[544,231,53],[712,142,24],[145,443,31],[927,488,25]],'#ffde68');
    for(let i=0;i<16;i++) {
      const f=fract(t*.38+i/16);
      const x=508+300*sin(f*TAU*1.24+1);
      const y=921-675*f;
      glow(c,x,y,24,'#ffcb399d');oval(c,x,y,5,5,'#fff9bc');
    }
    coin(c,737+25*cos(t*2),305+32*sin(t*2),55,-.56,.95+t*1.81);
    coin(c,339+55*sin(t*1.4),497-52*sin(t*1.82),119,-.64+.17*sin(t),1.18+t*1.64);
    coin(c,690+39*sin(t*1.6),675+57*sin(t*1.82),195,-.55+.12*cos(t*2),1.1-t*1.18);
  }

  // Move individual berries and spice pods through the sugar dust.
  const treats=[
    [328,110,'M284 107L260 104 286 88 267 69 300 67 306 32 327 61 352 35 344 59 365 52 352 67Q390 69 380 135Q383 192 331 168Q277 152 284 107Z'],
    [205,308,'M156 298L150 273 173 282 168 253 195 264 211 249 207 266Q243 261 253 337Q253 367 206 346Q148 337 168 296L154 305Z'],
    [705,231,'M654 254Q659 201 697 203L694 183 706 197 713 178 727 212 751 193 742 211 764 231 741 226 759 245 743 238Q745 278 676 290Q638 299 654 254Z'],
    [257,215,'M213 207L240 201 228 183 250 190 263 175 270 204 293 197 278 216 295 222 279 225 288 252 266 237 253 258 245 232 220 240 236 219Z'],
    [780,313,'M736 323L763 309 762 291 778 302 784 276 796 299 822 290 809 307 826 316 808 326 812 343 786 331 781 358 768 334 748 351 756 326Z']
  ];
  function he(c,img,t) {
    for(let i=0;i<44;i++) {
      const f=fract(t*.32+i*.618);
      const x=120+794*fract(i*.382+t*.025)+sin(f*6+i)*32;
      const y=85+f*485;
      c.save();c.globalAlpha=sin(f*Math.PI);
      if(i%5===0) glint(c,x,y,14,'#ffca6d');
      else oval(c,x,y,3+i%4,2+i%4,'#fffbdc',t+i);
      c.restore();
    }
    treats.forEach(([x,y,mask],i)=>{
      c.save();
      const beat=t*2.17+i*2.47;
      c.translate(22*cos(beat*.7),i===0 ? 22+37*sin(beat) : 22*sin(beat));
      const rotation=i>2?t*(i===3 ? 1.2 : -.92):.39*sin(beat+.3);
      layer(c,x,y,rotation,()=>sprite(c,img,mask));
      c.restore();
    });
    for (const [x,y,speed] of [[412,635,.4],[694,616,.35],[227,642,.45]]) {
      const f=fract(t*speed+x*.03);
      const r=11*Math.min(1,5*f);
      c.save();c.globalAlpha=Math.min(1,6*(1-f));
      const drop=y+47*f*f+128*Math.max(0,f-.7)**2*6;
      c.strokeStyle='#57210d'; c.lineCap='round';c.lineWidth=Math.max(1,12-10*f);
      if (f<.72) { c.beginPath();c.moveTo(x,y-6);c.lineTo(x,drop);c.stroke(); }
      oval(c,x,drop,r,1.32*r,'#4b1b0d');oval(c,x-3,drop-4,r*.23,r*.41,'#f4ac6f');
      c.restore();
    }
    twinkles(c,t,[[461,178,27],[700,105,39],[265,430,19],[798,163,30],[567,429,19]],'#ffdb7e');
  }

  // Ribbon segments are anchored at the collar. A gust travels along the
  // loose end, then carries a few leaves past the foreground.
  const hiker='M260 959L270 864 255 844 270 806 297 757 290 721 305 654 295 631 310 583 290 573 286 624 299 662 293 674 271 665 268 627 264 573 253 532 262 520 261 502 286 456 282 447 305 415 320 414 309 391 355 371 350 361Q305 370 290 346L276 362 293 335Q329 313 346 322Q361 280 401 285Q430 304 416 376L456 398 448 408 475 473 468 498 482 513 478 548 490 611 500 655 527 698 521 775 515 820 535 851 557 858 554 877 470 885 478 817 466 784 474 701 385 646 348 771 323 846 302 893 321 953 315 968Z';
  function gas(c,img,t) {
    glow(c,520,320,300+80*sin(t*1.4),'#ffdb694a');
    const upper=[], lower=[];
    for(let i=0;i<=35;i++) {
      const u=i/35;
      const x=357-347*u;
      const y=404-58*u+u*(27*sin(t*4-u*8)+16*cos(t*2.7-u*5));
      upper.push([x,y]);lower.unshift([x,y+40-13*u+5*cos(10*u-t*4)]);
    }
    c.beginPath();
    for(const [x,y] of [...upper,...lower]) c.lineTo(x,y);
    c.closePath();
    const cloth=c.createLinearGradient(0,0,360,0);
    ['#ff7160','#ca1736','#ff4b3f','#8a0d31','#de2932'].forEach((col,i)=>cloth.addColorStop(i/4,col));
    c.fillStyle=cloth;c.fill();c.strokeStyle='#ffad67';c.lineWidth=2;c.stroke();
    sprite(c,img,hiker);
    for(let i=0;i<13;i++) {
      const f=fract(t*(.16+i%4*.035)+i*.347);
      const x=1104-1184*f, y=166+(i*181%634)-75*sin(f*6+i)+36*cos(i+f*12);
      c.save();c.translate(x,y);c.rotate(i+f*7);
      c.scale(.65+i%3*.3,.36+.5*Math.abs(cos(f*12+i)));
      fill(c,'M-23 0Q-4 -20 23 0Q4 19 -23 0',i%2?'#ffba65':'#ec4b3e');
      line(c,'M-21 0L17 0','#ffdf96',1.7);
      c.restore();
    }
    twinkles(c,t,[[802,143,36],[90,316,18],[666,242,14]],'#ffd091');
  }


  // Two articulated wings follow different arcs in the upstroke and glide.
  function bird(c,x,y,size,phase,light,shade) {
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    c.rotate(-.19+.08*sin(phase));
    const shoulder=sin(phase)*33, tip=sin(phase-.65)*43;
    for (const side of [1,-1]) {
      c.beginPath(); c.moveTo(-4,1);
      c.quadraticCurveTo(-7+19*side,shoulder-9,40*side+2,tip-4);
      c.quadraticCurveTo(20*side,shoulder+3,0,6);
      c.fillStyle=side===1 ? shade : light; c.fill();
    }
    fill(c,'M-22 7L-6 0Q4 -2 10 -7Q15 -12 18 -7L25 -7 17 -4Q11 5 2 6L-20 12 -14 8Z',light);
    c.restore();
  }
  const book='M0 771L46 490 69 490 99 451 114 454 114 430 148 442 171 383 244 400 178 332Q381 342 452 474Q457 428 523 405Q458 475 496 555Q524 435 703 384L611 456Q679 415 830 413Q872 411 894 385L860 447 930 435 913 465 949 459 927 482 960 479 978 505 993 515 773 721Q555 711 417 873Q385 914 316 875Q271 771 52 766L0 779Z';
  function humss(c,img,t) {
    const bob=16*sin(t*1.94);
    c.save();
    c.translate(0,bob);
    sprite(c,img,book);
    glow(c,513,567,147+25*cos(t*2.6),'#ffe17d8c');
    // The spine stays fixed as the outer page edge lifts and passes over it.
    for(const delay of [0,.14]) {
      const f=fract(t*.53-delay);
      if (f>.81) continue;
      const a=Math.PI*(.5-.5*cos(Math.PI*f/.81));
      const x=510+383*cos(a), y=448-217*sin(a);
      const curl=83*sin(a);
      c.beginPath();
      c.moveTo(514,614);
      c.bezierCurveTo(554+88*cos(a),409-curl,x-21,y+75,x,y);
      c.quadraticCurveTo(x+8,y-58,x-20,y-87);
      c.bezierCurveTo(x-42,y+2,422+114*cos(a),357-curl,498,609);
      const paper=c.createLinearGradient(516,596,x,y-85);
      paper.addColorStop(0,'#ffb455');paper.addColorStop(.5,'#fff1a9');paper.addColorStop(1,'#fffde3');
      c.fillStyle=paper;c.fill();c.lineWidth=3;c.strokeStyle='#ffd779';c.stroke();
    }
    c.restore();
    for(let i=0;i<7;i++) {
      const f=fract(t*.224+i/7);
      const x=503+f*(385+92*sin(2*i))+65*sin(9*f+i);
      const y=465-528*f+22*cos(i+f*12);
      c.save(); c.globalAlpha=Math.min(1,7*f,7*(1-f));
      bird(c,x,y,.62+f*2.4,t*6+i*1.3,'#fff7c1','#ffd484');
      c.restore();
    }
    twinkles(c,t,[[95,171,29],[443,349,33],[642,261,15],[832,338,23],[489,550,28]],'#fff09b');
  }

  const ship='M156 938L177 875 196 862 223 816 290 779 308 787 394 736 427 747 450 690Q562 627 708 598L746 558 737 604 757 618 747 671 711 751 636 933Q560 913 481 912L246 983Z';
  const sails='M352 142Q492 149 620 170Q615 213 672 326Q516 182 314 292Q373 220 352 142Z M304 295Q509 298 694 348Q810 493 716 577Q510 405 231 603Q359 449 304 295Z M233 253L345 257 304 295 293 350Q232 363 183 400Q241 316 233 253Z M181 404L307 405Q287 535 228 588L127 647Q208 503 181 404Z M138 525L178 524 122 645 70 680Z M117 654L281 634 247 768 156 817Q183 720 117 654Z M237 614L335 557 449 524 419 623Z M452 524L501 503 493 655 435 687Z M529 503L578 503 682 581 532 643Z';
  function maritime(c,img,t) {
    twinkles(c,t,[[142,254,29],[872,195,18],[969,344,12],[951,757,26]],'#c5edff');
    // Pendular roll around the water line, with the bow rising before the crest.
    const roll=t*1.87;
    c.save();
    c.translate(14*sin(roll*.5),33-34*sin(roll));
    layer(c,440,879,.049*cos(roll),()=>{
      c.save();
      c.clip(path(ship+' '+sails+' M478 18L485 18 541 676 507 688Z M345 162L350 162 360 786 336 795Z M695 602L881 415 894 419 736 607Z'));
      c.drawImage(img,0,0,W,H);
      c.restore();
      line(c,'M480 34L517 660M347 160L348 785M348 141L627 170M296 292L696 349M164 405H307M216 614L428 623M228 252L348 257M106 654L283 629M57 684L133 694M736 583L890 419','#694327',6);
      line(c,'M167 888L62 683 167 404 230 252 347 200 351 141 482 97 623 170 890 419 747 648M229 601L308 295 348 141M110 653L172 406M517 664L462 512 388 764M687 607L881 428 701 351 623 170M286 786L330 614 339 795M486 99L312 296M486 99L697 348M74 681L183 873M124 654L157 810 190 868M591 626L551 503 617 620','#523b32',2.6);
      const edge=25*sin(t*4);
      const flag=new Path2D();
      flag.moveTo(480,30);
      flag.bezierCurveTo(375,85+edge,379,4-edge,278,92);
      flag.bezierCurveTo(175,166+edge,200,49,58,178+edge);
      flag.bezierCurveTo(193,105,184,189+edge,287,123);
      flag.bezierCurveTo(377,47-edge,405,122+edge,484,75);
      const blue=c.createLinearGradient(58,178,474,60);
      ['#4bbdff','#1857c8','#32b5ff','#1451bc','#297ff4'].forEach((col,i)=>blue.addColorStop(i/4,col));
      fill(c,flag,blue);
    });
    c.restore();
    for(let i=0;i<3;i++){
      const f=fract(.07*t+i*.365+.12);
      bird(c,1120-1240*f,240+i*153+43*sin(6*f+i),1.21,t*4+i,'#fffee6','#bedfff');
    }
    // Independent foreground wave and ballistic droplets off the bow.
    c.save();c.translate(16*sin(roll),20*cos(roll));
    sprite(c,img,'M-15 878L100 957 188 969Q308 972 437 862L505 845 603 921 710 859 862 953 1030 885V1538H-10Z');
    c.restore();
    for(let i=0;i<52;i++){
      const f=fract(t*.89+i*.618);
      const x=604+f*(i%2?-1:1)*(80+(i*39)%258);
      const y=909-4*f*(1-f)*(75+(i*41)%135)+18*sin(roll);
      oval(c,x,y,2+i%6,4+i%7,'rgba(220,251,255,'+sin(Math.PI*f)*.9+')',f*4);
    }
  }

  const scenes = {stem, ict, abm, maritime, he, gas, humss};
  function create(stage) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 960;
    canvas.setAttribute('aria-hidden','true');
    const c = canvas.getContext('2d', {alpha:false});
    const backdrops = new Map();
    const interval = 1000 / 30;
    let frame, active, fade;

    function draw(scene, time) {
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      c.drawImage(scene.bg,0,0,W,H);
      scene.draw(c,scene.img,time);
    }
    function tick(now) {
      if (!active?.ready) return;
      if (now >= active.next) {
        active.next = now + interval - (now - active.next) % interval;
        draw(active,(now-active.start)/1000);
      }
      frame = requestAnimationFrame(tick);
    }
    // Check the current bounds after a resize or view change. No layout reads
    // in the animation loop. The browser suspends rAF in background tabs.
    function syncViewport() {
      cancelAnimationFrame(frame);
      if (!active?.ready) return;
      const rect = stage.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < innerHeight && rect.height > 0) {
        frame = requestAnimationFrame(tick);
      }
    }
    function stop(blend = false) {
      cancelAnimationFrame(frame);
      active = null;
      fade?.cancel();
      if (blend && canvas.isConnected && canvas.animate) {
        fade = canvas.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'});
        fade.onfinish = () => { if (!active) canvas.remove(); };
      } else canvas.remove();
    }
    function show(strand,link) {
      stop();
      const drawScene = scenes[strand.id];
      if (!c || !drawScene || !strand.sceneImage || !window.Path2D) return;
      const img = link.querySelector('img');
      let bg = backdrops.get(strand.id);
      if (!bg) {
        bg = new Image();
        bg.src = strand.sceneImage;
        backdrops.set(strand.id,bg);
      }
      const scene = active = {img,bg,draw:drawScene};
      // A fast spin can select another card before both layers have decoded.
      Promise.all([img.decode(),bg.decode()]).then(() => {
        if (active !== scene) return;
        draw(scene,0);
        img.after(canvas);
        scene.ready = true;
        scene.start = performance.now();
        scene.next = scene.start + interval;
        syncViewport();
      }, () => {
        // Keep the original poster visible if the second layer is unavailable.
        backdrops.delete(strand.id);
      });
    }
    window.addEventListener('scroll',syncViewport,{passive:true});
    window.addEventListener('resize',syncViewport);
    document.addEventListener('visibilitychange',syncViewport);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(syncViewport).observe(stage);
    }
    return {show,stop};
  }
  return {create};
})();
