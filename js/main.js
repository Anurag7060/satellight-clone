(function(){
'use strict';

// ===== Loading Screen =====
window.addEventListener('load',()=>{
  setTimeout(()=>{
    document.getElementById('loading-screen').classList.add('hidden');
    initAnimations();
  },2200);
});

// ===== Custom Cursor =====
const cursor=document.getElementById('custom-cursor');
const trail=document.getElementById('cursor-trail');
let mx=0,my=0,tx=0,ty=0;
document.addEventListener('mousemove',e=>{
  mx=e.clientX;my=e.clientY;
  if(cursor){cursor.style.left=mx+'px';cursor.style.top=my+'px';}
});
(function aTrail(){
  tx+=(mx-tx)*0.15;ty+=(my-ty)*0.15;
  if(trail){trail.style.left=tx+'px';trail.style.top=ty+'px';}
  requestAnimationFrame(aTrail);
})();
document.addEventListener('mouseover',e=>{
  if(e.target.matches('a,button,.feature-card,.gallery-item,.social-link,.globe-ctrl,.map-layer-btn'))
    cursor&&cursor.classList.add('hovering');
});
document.addEventListener('mouseout',e=>{
  if(e.target.matches('a,button,.feature-card,.gallery-item,.social-link,.globe-ctrl,.map-layer-btn'))
    cursor&&cursor.classList.remove('hovering');
});

// ===== Starfield =====
const sc=document.getElementById('starfield');
if(sc){
  const ctx=sc.getContext('2d');let stars=[];
  function rSF(){sc.width=innerWidth;sc.height=innerHeight;stars=[];
    const c=Math.min(300,Math.floor(sc.width*sc.height/6000));
    for(let i=0;i<c;i++)stars.push({x:Math.random()*sc.width,y:Math.random()*sc.height,
      r:Math.random()*1.5+.3,speed:Math.random()*.005+.002,phase:Math.random()*Math.PI*2});
  }
  function dS(t){ctx.clearRect(0,0,sc.width,sc.height);
    stars.forEach(s=>{const a=.3+.7*(.5+.5*Math.sin(t*s.speed+s.phase));
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle=`rgba(255,255,255,${a})`;ctx.fill();});
    requestAnimationFrame(dS);
  }
  rSF();requestAnimationFrame(dS);addEventListener('resize',rSF);
}

// ===== Navbar =====
const navbar=document.getElementById('navbar');
const navLinks=document.querySelectorAll('.nav-link');
const sections=document.querySelectorAll('section[id]');
addEventListener('scroll',()=>{
  navbar&&navbar.classList.toggle('scrolled',scrollY>50);
  let cur='';sections.forEach(s=>{if(scrollY>=s.offsetTop-200)cur=s.id;});
  navLinks.forEach(l=>l.classList.toggle('active',l.getAttribute('href')==='#'+cur));
});

// ===== Mobile Menu =====
const mBtn=document.getElementById('mobile-menu-btn'),mMenu=document.getElementById('mobile-menu');
if(mBtn&&mMenu){
  mBtn.addEventListener('click',()=>{mBtn.classList.toggle('active');mMenu.classList.toggle('open');
    document.body.style.overflow=mMenu.classList.contains('open')?'hidden':'';});
  document.querySelectorAll('.mobile-link').forEach(l=>l.addEventListener('click',()=>{
    mBtn.classList.remove('active');mMenu.classList.remove('open');document.body.style.overflow='';
  }));
}

// ===== Smooth Scroll CTAs =====
document.getElementById('launch-btn')?.addEventListener('click',()=>document.getElementById('globe')?.scrollIntoView({behavior:'smooth'}));
document.getElementById('missions-btn')?.addEventListener('click',()=>document.getElementById('missions')?.scrollIntoView({behavior:'smooth'}));

// ===== Sound Toggle =====
const sndBtn=document.getElementById('sound-toggle');
let audioCtx,isPlaying=false;
if(sndBtn){sndBtn.classList.add('muted');
  sndBtn.addEventListener('click',()=>{
    if(!isPlaying){
      audioCtx=new(window.AudioContext||window.webkitAudioContext)();
      [[80,.03],[120,.015],[60,.01]].forEach(([f,v])=>{
        const o=audioCtx.createOscillator(),g=audioCtx.createGain();
        o.type='sine';o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(audioCtx.destination);o.start();
      });
      isPlaying=true;sndBtn.classList.remove('muted');
    }else{audioCtx?.close();isPlaying=false;sndBtn.classList.add('muted');}
  });
}

// ===== Three.js Globe with REAL Earth Textures =====
function initGlobe(){
  const canvas=document.getElementById('globe-canvas');
  if(!canvas||typeof THREE==='undefined')return;
  const box=canvas.parentElement;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(45,box.clientWidth/box.clientHeight,.1,1000);
  camera.position.z=2.8;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setSize(box.clientWidth,box.clientHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));

  const loader=new THREE.TextureLoader();
  const TEXTURES={
    earth:'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg',
    bump:'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png',
    night:'https://unpkg.com/three-globe@2.31.0/example/img/earth-night.jpg',
    clouds:'https://unpkg.com/three-globe@2.31.0/example/img/earth-clouds.png'
  };

  // Earth sphere with real texture
  const earthGeo=new THREE.SphereGeometry(1,64,64);
  const earthMat=new THREE.MeshPhongMaterial({
    map:loader.load(TEXTURES.earth),
    bumpMap:loader.load(TEXTURES.bump),
    bumpScale:0.02,
    specularMap:loader.load(TEXTURES.bump),
    specular:new THREE.Color(0x333333),
    shininess:10
  });
  const earth=new THREE.Mesh(earthGeo,earthMat);
  scene.add(earth);

  // Night lights layer (emissive on dark side)
  const nightMat=new THREE.MeshBasicMaterial({
    map:loader.load(TEXTURES.night),
    transparent:true,opacity:0.4,
    blending:THREE.AdditiveBlending
  });
  const nightMesh=new THREE.Mesh(new THREE.SphereGeometry(1.001,64,64),nightMat);
  scene.add(nightMesh);

  // Cloud layer
  const cloudMat=new THREE.MeshPhongMaterial({
    map:loader.load(TEXTURES.clouds),
    transparent:true,opacity:0.35,
    depthWrite:false
  });
  const clouds=new THREE.Mesh(new THREE.SphereGeometry(1.01,64,64),cloudMat);
  scene.add(clouds);

  // Atmosphere glow
  const atmosGeo=new THREE.SphereGeometry(1.12,64,64);
  const atmosMat=new THREE.ShaderMaterial({
    vertexShader:`varying vec3 vNormal;void main(){vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 vNormal;void main(){float intensity=pow(0.65-dot(vNormal,vec3(0,0,1.0)),2.0);gl_FragColor=vec4(0.13,0.83,0.93,1.0)*intensity*0.8;}`,
    side:THREE.BackSide,transparent:true,blending:THREE.AdditiveBlending
  });
  scene.add(new THREE.Mesh(atmosGeo,atmosMat));

  // Satellite orbits with realistic paths
  function createSatOrbit(radius,inclination,speed,color){
    const orbitGeo=new THREE.RingGeometry(radius-.001,radius+.001,128);
    const orbitMat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:0.15,side:THREE.DoubleSide});
    const orbitMesh=new THREE.Mesh(orbitGeo,orbitMat);
    orbitMesh.rotation.x=inclination;
    scene.add(orbitMesh);
    const satGeo=new THREE.SphereGeometry(.012,8,8);
    const satMat=new THREE.MeshBasicMaterial({color});
    const sat=new THREE.Mesh(satGeo,satMat);
    scene.add(sat);
    // Sat glow
    const glowGeo=new THREE.SphereGeometry(.025,8,8);
    const glowMat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:0.3});
    const glow=new THREE.Mesh(glowGeo,glowMat);
    scene.add(glow);
    return{orbitMesh,sat,glow,radius,inclination,speed,angle:Math.random()*Math.PI*2};
  }
  const sats=[
    createSatOrbit(1.4,Math.PI*0.3,0.8,0x22D3EE),
    createSatOrbit(1.6,Math.PI*0.15,0.5,0x3B82F6),
    createSatOrbit(1.3,Math.PI*0.45,1.1,0x10B981),
    createSatOrbit(1.8,Math.PI*0.1,0.35,0xF59E0B),
  ];

  // City points on surface
  const cities=[
    [40.7,-74],[-22.9,-43.2],[51.5,-0.1],[35.7,139.7],[28.6,77.2],
    [-33.9,18.4],[48.9,2.3],[55.8,37.6],[-34.6,-58.4],[31.2,121.5],
    [37.6,127],[1.3,103.8],[19.4,-99.1],[30,31.2],[6.5,3.4],
    [-1.3,36.8],[13.8,100.5],[39.9,116.4],[25.3,55.3],[41,29],
    [35.2,-80.8],[-23.5,-46.6],[59.3,18.1],[52.5,13.4],[45.5,-73.6]
  ];
  const dotPositions=[],dotColors=[];
  cities.forEach(([lat,lon])=>{
    const phi=(90-lat)*Math.PI/180;
    const theta=(lon+180)*Math.PI/180;
    const r=1.005;
    dotPositions.push(r*Math.sin(phi)*Math.cos(theta),r*Math.cos(phi),r*Math.sin(phi)*Math.sin(theta));
    dotColors.push(.13,.83,.93);
  });
  // Add more random points
  for(let i=0;i<400;i++){
    const phi=Math.acos(2*Math.random()-1);
    const theta=Math.random()*Math.PI*2;
    dotPositions.push(1.003*Math.sin(phi)*Math.cos(theta),1.003*Math.cos(phi),1.003*Math.sin(phi)*Math.sin(theta));
    const bright=Math.random()*.5+.2;
    dotColors.push(bright*.5,bright*.8,bright);
  }
  const dotsGeo=new THREE.BufferGeometry();
  dotsGeo.setAttribute('position',new THREE.Float32BufferAttribute(dotPositions,3));
  dotsGeo.setAttribute('color',new THREE.Float32BufferAttribute(dotColors,3));
  const dots=new THREE.Points(dotsGeo,new THREE.PointsMaterial({size:.012,vertexColors:true,transparent:true,opacity:.7}));
  scene.add(dots);

  // Lighting
  scene.add(new THREE.AmbientLight(0x404060,.6));
  const sun=new THREE.DirectionalLight(0xffffff,1.3);
  sun.position.set(5,3,5);scene.add(sun);
  const rim=new THREE.PointLight(0x22D3EE,.4,10);
  rim.position.set(-3,2,3);scene.add(rim);

  // Mouse interaction
  let drag=false,px=0,py=0,rotX=.3,rotY=0,tRotX=.3,tRotY=0,zoom=2.8,tZoom=2.8;
  canvas.addEventListener('mousedown',e=>{drag=true;px=e.clientX;py=e.clientY;});
  canvas.addEventListener('touchstart',e=>{drag=true;px=e.touches[0].clientX;py=e.touches[0].clientY;},{passive:true});
  addEventListener('mouseup',()=>drag=false);
  addEventListener('touchend',()=>drag=false);
  canvas.addEventListener('mousemove',e=>{if(!drag)return;tRotY+=(e.clientX-px)*.005;tRotX+=(e.clientY-py)*.005;tRotX=Math.max(-1.2,Math.min(1.2,tRotX));px=e.clientX;py=e.clientY;});
  canvas.addEventListener('touchmove',e=>{if(!drag)return;tRotY+=(e.touches[0].clientX-px)*.005;tRotX+=(e.touches[0].clientY-py)*.005;tRotX=Math.max(-1.2,Math.min(1.2,tRotX));px=e.touches[0].clientX;py=e.touches[0].clientY;},{passive:true});
  canvas.addEventListener('wheel',e=>{e.preventDefault();tZoom+=e.deltaY*.002;tZoom=Math.max(1.5,Math.min(5,tZoom));},{passive:false});

  document.getElementById('globe-reset')?.addEventListener('click',()=>{tRotX=.3;tRotY=0;tZoom=2.8;});
  document.getElementById('globe-zoom-in')?.addEventListener('click',()=>tZoom=Math.max(1.5,tZoom-.4));
  document.getElementById('globe-zoom-out')?.addEventListener('click',()=>tZoom=Math.min(5,tZoom+.4));

  function onResize(){camera.aspect=box.clientWidth/box.clientHeight;camera.updateProjectionMatrix();renderer.setSize(box.clientWidth,box.clientHeight);}
  addEventListener('resize',onResize);

  // Coords display
  const coordsEl=document.getElementById('globe-coords');
  const raycaster=new THREE.Raycaster();
  const mouse2=new THREE.Vector2();
  canvas.addEventListener('mousemove',e=>{
    if(drag||!coordsEl)return;
    const rect=canvas.getBoundingClientRect();
    mouse2.x=((e.clientX-rect.left)/rect.width)*2-1;
    mouse2.y=-((e.clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(mouse2,camera);
    const hits=raycaster.intersectObject(earth);
    if(hits.length>0){
      const p=hits[0].point;
      const lat=90-Math.acos(p.y)*180/Math.PI;
      const lon=((Math.atan2(p.z,p.x)*180/Math.PI)-rotY*180/Math.PI+180)%360-180;
      coordsEl.textContent=`${lat.toFixed(1)}° ${lat>=0?'N':'S'}, ${Math.abs(lon).toFixed(1)}° ${lon>=0?'E':'W'}`;
      coordsEl.parentElement.style.opacity='1';
    }else{
      coordsEl.parentElement.style.opacity='0.5';
    }
  });

  let time=0;
  function animate(){
    requestAnimationFrame(animate);
    time+=0.01;
    rotX+=(tRotX-rotX)*.05;rotY+=(tRotY-rotY)*.05;zoom+=(tZoom-zoom)*.05;
    if(!drag)tRotY+=.002;
    earth.rotation.x=rotX;earth.rotation.y=rotY;
    nightMesh.rotation.x=rotX;nightMesh.rotation.y=rotY;
    clouds.rotation.x=rotX;clouds.rotation.y=rotY+time*.3;
    dots.rotation.x=rotX;dots.rotation.y=rotY;
    camera.position.z=zoom;
    // Animate satellites
    sats.forEach(s=>{
      s.angle+=s.speed*.01;
      const x=s.radius*Math.cos(s.angle);
      const z=s.radius*Math.sin(s.angle);
      const y=z*Math.sin(s.inclination);
      const z2=z*Math.cos(s.inclination);
      s.sat.position.set(x,y,z2);
      s.glow.position.set(x,y,z2);
    });
    renderer.render(scene,camera);
  }
  animate();
}

// ===== Live Map (Leaflet) =====
function initLiveMap(){
  if(typeof L==='undefined')return;
  const map=L.map('live-map',{zoomControl:false,attributionControl:false}).setView([20,0],2);

  // Map layers
  const layers={
    satellite:L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:18}),
    dark:L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{maxZoom:19}),
    terrain:L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19})
  };
  layers.satellite.addTo(map);
  L.control.zoom({position:'bottomright'}).addTo(map);
  L.control.attribution({prefix:false}).addTo(map);

  // Layer switching
  document.querySelectorAll('.map-layer-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      document.querySelectorAll('.map-layer-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      Object.values(layers).forEach(l=>map.removeLayer(l));
      layers[btn.dataset.layer].addTo(map);
    });
  });

  // ISS Tracker
  const issIcon=L.divIcon({className:'iss-icon',html:'<div class="iss-marker">🛰️</div>',iconSize:[32,32],iconAnchor:[16,16]});
  let issMarker=null;

  async function updateISS(){
    try{
      const res=await fetch('https://api.wheretheiss.at/v1/satellites/25544');
      const data=await res.json();
      const lat=data.latitude,lon=data.longitude;
      if(!issMarker){
        issMarker=L.marker([lat,lon],{icon:issIcon}).addTo(map);
        issMarker.bindPopup('<b>ISS</b><br>International Space Station');
      }else{
        issMarker.setLatLng([lat,lon]);
      }
      const issInfo=document.getElementById('iss-coords');
      if(issInfo)issInfo.textContent=`${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
      const issAlt=document.getElementById('iss-alt');
      if(issAlt)issAlt.textContent=`${data.altitude.toFixed(1)} km`;
      const issSpd=document.getElementById('iss-speed');
      if(issSpd)issSpd.textContent=`${data.velocity.toFixed(0)} km/h`;
    }catch(e){console.log('ISS fetch error',e);}
  }
  updateISS();
  setInterval(updateISS,5000);

  // Click for coordinates
  const mapCoords=document.getElementById('map-click-coords');
  map.on('click',e=>{
    if(mapCoords){
      mapCoords.textContent=`${e.latlng.lat.toFixed(4)}°, ${e.latlng.lng.toFixed(4)}°`;
    }
    L.popup().setLatLng(e.latlng).setContent(`<b>Coordinates</b><br>Lat: ${e.latlng.lat.toFixed(4)}<br>Lon: ${e.latlng.lng.toFixed(4)}`).openOn(map);
  });
}

// ===== Gallery with Real NASA Images =====
const galleryData=[
  {title:'Blue Marble',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/The_Blue_Marble_%28remastered%29.jpg/600px-The_Blue_Marble_%28remastered%29.jpg',h:350},
  {title:'Aurora Borealis',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Polarlicht_2.jpg/600px-Polarlicht_2.jpg',h:250},
  {title:'Hurricane from Space',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Hurricane_Isabel_from_ISS.jpg/600px-Hurricane_Isabel_from_ISS.jpg',h:320},
  {title:'Earth at Night',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/NASA-Apollo8-Dec24-Earthrise.jpg/600px-NASA-Apollo8-Dec24-Earthrise.jpg',h:280},
  {title:'Sahara Desert',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/GoldenGateBridge-001.jpg/600px-GoldenGateBridge-001.jpg',h:200},
  {title:'Nile River Delta',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Nile_River_and_delta_from_orbit.jpg/600px-Nile_River_and_delta_from_orbit.jpg',h:340},
  {title:'ISS Over Earth',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/International_Space_Station_after_undocking_of_STS-132.jpg/600px-International_Space_Station_after_undocking_of_STS-132.jpg',h:260},
  {title:'Cloud Formations',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Clouds_over_the_Atlantic_Ocean.jpg/600px-Clouds_over_the_Atlantic_Ocean.jpg',h:300},
  {title:'Earthrise',url:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/NASA-Apollo8-Dec24-Earthrise.jpg/480px-NASA-Apollo8-Dec24-Earthrise.jpg',h:300}
];

const gGrid=document.getElementById('gallery-grid');
if(gGrid){
  galleryData.forEach(item=>{
    const div=document.createElement('div');div.className='gallery-item';
    const img=document.createElement('img');
    img.loading='lazy';img.alt=item.title;img.src=item.url;
    // Fallback: generate procedural image if load fails
    img.onerror=function(){
      const c=document.createElement('canvas');c.width=400;c.height=item.h;
      const cx=c.getContext('2d');
      const hue=Math.random()*360;
      const g=cx.createLinearGradient(0,0,400,item.h);
      g.addColorStop(0,`hsl(${hue},60%,15%)`);g.addColorStop(1,`hsl(${hue+40},50%,10%)`);
      cx.fillStyle=g;cx.fillRect(0,0,400,item.h);
      for(let i=0;i<60;i++){cx.beginPath();const rx=Math.random()*400,ry=Math.random()*item.h,rr=Math.random()*40+5;
        const rg=cx.createRadialGradient(rx,ry,0,rx,ry,rr);
        rg.addColorStop(0,`hsla(${hue+Math.random()*40},60%,30%,.3)`);rg.addColorStop(1,'transparent');
        cx.fillStyle=rg;cx.arc(rx,ry,rr,0,Math.PI*2);cx.fill();}
      this.src=c.toDataURL('image/jpeg',.85);
    };
    const ov=document.createElement('div');ov.className='gallery-overlay';
    ov.innerHTML=`<span>${item.title}</span>`;
    div.appendChild(img);div.appendChild(ov);gGrid.appendChild(div);
    div.addEventListener('click',()=>{
      const lb=document.getElementById('lightbox'),li=document.getElementById('lightbox-img');
      if(lb&&li){li.src=img.src;li.alt=item.title;lb.classList.add('active');}
    });
  });
}

// Lightbox
document.querySelector('.lightbox-close')?.addEventListener('click',()=>document.getElementById('lightbox')?.classList.remove('active'));
document.getElementById('lightbox')?.addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.classList.remove('active');});

// Newsletter
document.getElementById('newsletter-form')?.addEventListener('submit',e=>{
  e.preventDefault();const inp=e.target.querySelector('input');
  if(inp){inp.value='';inp.placeholder='Subscribed! ✓';setTimeout(()=>inp.placeholder='your@email.com',2500);}
});

// ===== GSAP Animations =====
function initAnimations(){
  if(typeof gsap==='undefined'||typeof ScrollTrigger==='undefined')return;
  gsap.registerPlugin(ScrollTrigger);

  const ht=gsap.timeline({delay:.3});
  ht.from('.hero-badge',{opacity:0,y:20,duration:.6})
    .from('.title-line',{opacity:0,y:40,stagger:.15,duration:.7},'-=.3')
    .from('.hero-subtitle',{opacity:0,y:20,duration:.5},'-=.3')
    .from('.hero-ctas',{opacity:0,y:20,duration:.5},'-=.2')
    .from('.hero-stats-row',{opacity:0,y:20,duration:.5},'-=.2')
    .from('.scroll-indicator',{opacity:0,duration:.5},'-=.2');

  gsap.utils.toArray('.feature-card').forEach((c,i)=>{
    gsap.from(c,{scrollTrigger:{trigger:c,start:'top 85%'},opacity:0,y:50,duration:.6,delay:i*.1});
  });
  gsap.utils.toArray('.section-header').forEach(h=>{
    gsap.from(h,{scrollTrigger:{trigger:h,start:'top 85%'},opacity:0,y:30,duration:.6});
  });

  // Stats
  gsap.utils.toArray('.stat-card').forEach(card=>{
    const counter=card.querySelector('.counter');
    const target=parseInt(card.dataset.target);
    const bar=card.querySelector('.stat-bar-fill');
    ScrollTrigger.create({trigger:card,start:'top 85%',onEnter:()=>{
      gsap.to(counter,{textContent:target,duration:2,snap:{textContent:1},ease:'power2.out'});
      if(bar)bar.classList.add('animated');
    },once:true});
  });

  // Timeline
  gsap.utils.toArray('.timeline-item').forEach((item,i)=>{
    ScrollTrigger.create({trigger:item,start:'top 85%',onEnter:()=>setTimeout(()=>item.classList.add('visible'),i*100),once:true});
  });

  // Gallery
  gsap.utils.toArray('.gallery-item').forEach((item,i)=>{
    gsap.from(item,{scrollTrigger:{trigger:item,start:'top 90%'},opacity:0,y:30,duration:.5,delay:(i%3)*.1});
  });

  // Init globe when scrolled to
  ScrollTrigger.create({trigger:'#globe',start:'top 80%',onEnter:initGlobe,once:true});

  // Init map when scrolled to
  ScrollTrigger.create({trigger:'#live-map-section',start:'top 80%',onEnter:initLiveMap,once:true});
}

// Escape key
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    document.getElementById('lightbox')?.classList.remove('active');
    document.getElementById('mobile-menu')?.classList.remove('open');
    document.getElementById('mobile-menu-btn')?.classList.remove('active');
    document.body.style.overflow='';
  }
});
})();
