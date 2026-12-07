
    import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
    const gsap=window.gsap, ScrollTrigger=window.ScrollTrigger, Lenis=window.Lenis;
    if(gsap&&ScrollTrigger)gsap.registerPlugin(ScrollTrigger);

    const canvas = document.querySelector('#treeCanvas');
    const mobileDevice=window.matchMedia('(max-width: 767px)').matches;
    const stage = document.querySelector('#growthStage');
    const story = document.querySelector('.growth-story');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:!mobileDevice, powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobileDevice?1.2:1.65));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    scene.fog = new THREE.FogExp2(0x07120f, 0.022);

    scene.add(new THREE.HemisphereLight(0xb8c6a7, 0x1b1008, 2.05));
    const moon = new THREE.DirectionalLight(0xd9e4c2, 2.8); moon.position.set(-5,9,7); scene.add(moon);
    const rim = new THREE.PointLight(0xd8a95e, 26, 17); rim.position.set(2,5,3); scene.add(rim);
    const fill = new THREE.PointLight(0x1f4a35, 15, 20); fill.position.set(-5,2,-2); scene.add(fill);
    const turnPivot = new THREE.Group(); turnPivot.position.x=2; scene.add(turnPivot);
    const tree = new THREE.Group(); turnPivot.add(tree);
    const canopy = new THREE.Group(); tree.add(canopy);
    const roots = new THREE.Group(); turnPivot.add(roots);
    const ground = new THREE.Group(); turnPivot.add(ground);
    const barkCanvas = document.createElement('canvas'); barkCanvas.width=256; barkCanvas.height=512;
    const barkCtx=barkCanvas.getContext('2d');
    const barkGrad=barkCtx.createLinearGradient(0,0,256,0); barkGrad.addColorStop(0,'#120d09');barkGrad.addColorStop(.25,'#3a2a1e');barkGrad.addColorStop(.5,'#493222');barkGrad.addColorStop(.72,'#2c2419');barkGrad.addColorStop(1,'#07120f');
    barkCtx.fillStyle=barkGrad;barkCtx.fillRect(0,0,256,512);
    for(let i=0;i<110;i++){const x=Math.random()*256,y=Math.random()*512; barkCtx.strokeStyle=`rgba(${i%3===0?'225,183,118':'20,13,8'},${.06+Math.random()*.2})`;barkCtx.lineWidth=.4+Math.random()*2;barkCtx.beginPath();barkCtx.moveTo(x,y);barkCtx.bezierCurveTo(x+(Math.random()-.5)*28,y+80,x+(Math.random()-.5)*26,y+260,x+(Math.random()-.5)*12,y+512);barkCtx.stroke()}
    const barkTexture=new THREE.CanvasTexture(barkCanvas);barkTexture.wrapS=THREE.RepeatWrapping;barkTexture.wrapT=THREE.RepeatWrapping;barkTexture.colorSpace=THREE.SRGBColorSpace;
    const barkMat=new THREE.MeshStandardMaterial({map:barkTexture,color:0x90704b,roughness:.92});
    const leafMat=new THREE.MeshStandardMaterial({color:0x1f4a35,roughness:.88,side:THREE.DoubleSide});
    const leafGeo=new THREE.SphereGeometry(1,7,5);
    const leafCapacity=mobileDevice?1120:2100;const leafMesh=new THREE.InstancedMesh(leafGeo,leafMat,leafCapacity); leafMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage); canopy.add(leafMesh);
    const leafColors=[0x123326,0x1a3a2b,0x1f4a35,0x315b3c,0x416944,0x243c2b,0x627b4b];
    const temp=new THREE.Object3D();let leafCount=0;
    let seedRand=2837;const rand=()=>{seedRand=(seedRand*1664525+1013904223)>>>0;return seedRand/4294967296};

    function tube(points,radiusStart,radiusEnd,material,segments=14,sides=7){
      const curve=new THREE.CatmullRomCurve3(points);const frames=curve.computeFrenetFrames(segments,false);const vertices=[],normals=[],uvs=[],indices=[];
      for(let i=0;i<=segments;i++){const t=i/segments,center=curve.getPointAt(t),radius=radiusStart*(1-t)+radiusEnd*t;for(let j=0;j<=sides;j++){const v=j/sides,angle=v*Math.PI*2;const normal=new THREE.Vector3().copy(frames.normals[i]).multiplyScalar(Math.cos(angle)).addScaledVector(frames.binormals[i],Math.sin(angle));vertices.push(center.x+normal.x*radius,center.y+normal.y*radius,center.z+normal.z*radius);normals.push(normal.x,normal.y,normal.z);uvs.push(v,t);if(i<segments&&j<sides){const a=i*(sides+1)+j,b=a+sides+1;indices.push(a,b,a+1,b,b+1,a+1)}}}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();return new THREE.Mesh(geo,material);
    }
    function addBranch(start, direction, length, radius, depth, group=tree){
      const dir=direction.clone().normalize();const side=new THREE.Vector3().crossVectors(dir,new THREE.Vector3(rand()-.5,.7,rand()-.5)).normalize();
      const middle=start.clone().addScaledVector(dir,length*.53).addScaledVector(side,(rand()-.5)*length*.16);
      const end=start.clone().addScaledVector(dir,length).addScaledVector(side,(rand()-.5)*length*.22);
      const points=[start.clone(),middle,end];group.add(tube(points,radius,Math.max(.012,radius*.16),barkMat,Math.max(8,Math.round(length*3)),7));
      if(depth===0){for(let i=0;i<9;i++){if(leafCount>=leafCapacity-2)break;const pos=end.clone().add(new THREE.Vector3((rand()-.5)*.58,(rand()-.5)*.48,(rand()-.5)*.6));temp.position.copy(pos);temp.rotation.set(rand()*Math.PI,rand()*Math.PI,rand()*Math.PI);temp.scale.set(.045+rand()*.045,.09+rand()*.1,.025+rand()*.025);temp.updateMatrix();leafMesh.setMatrixAt(leafCount,temp.matrix);leafMesh.setColorAt(leafCount,new THREE.Color(leafColors[Math.floor(rand()*leafColors.length)]));leafCount++}return end;}
      const count=depth===2?2:2;for(let i=0;i<count;i++){const upward=new THREE.Vector3((rand()-.5)*1.1,.48+rand()*.65,(rand()-.5)*.95);addBranch(end,dir.clone().add(upward).normalize(),length*(.54+rand()*.17),radius*.56,depth-1,group)}return end;
    }
    const birdGroup=new THREE.Group();canopy.add(birdGroup);const birdMaterial=new THREE.MeshStandardMaterial({color:0x17221b,roughness:.8});
    for(const [birdX,birdY,birdZ] of [[-2.7,6.35,.9],[-1.15,7.65,.55],[2.75,6.4,.35]]){const bird=new THREE.Group();bird.position.set(birdX,birdY,birdZ);const body=new THREE.Mesh(new THREE.SphereGeometry(.085,10,7),birdMaterial);body.scale.set(.65,.58,1.5);bird.add(body);bird.add(tube([new THREE.Vector3(0,.025,0),new THREE.Vector3(-.17,.15,0),new THREE.Vector3(-.36,.13,0)],.045,.006,birdMaterial,8,5));bird.add(tube([new THREE.Vector3(0,.025,0),new THREE.Vector3(.17,.15,0),new THREE.Vector3(.36,.13,0)],.045,.006,birdMaterial,8,5));bird.userData={baseX:birdX,baseY:birdY,baseZ:birdZ,phase:rand()*Math.PI*2};birdGroup.add(bird)}
    const fruitGroup=new THREE.Group();canopy.add(fruitGroup);const fruitPalette=[0xc2453b,0xb68142,0x536d43,0xc08b4d,0x3a2a1e,0x9b8b60];
    for(const [fruitX,fruitY,fruitZ] of [[-2.4,5.2,1.05],[-1.45,6.65,1.15],[-.5,4.55,1.38],[.45,6.9,1.2],[1.45,5.45,1.3],[2.35,6.15,.82],[.25,4.85,-1.12],[-1.75,5.8,-.95]]){const fruit=new THREE.Group();fruit.position.set(fruitX,fruitY,fruitZ);const fruitBody=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),new THREE.MeshStandardMaterial({color:fruitPalette[Math.floor(rand()*fruitPalette.length)],roughness:.58}));fruitBody.scale.set(.88,1.15,.86);fruit.add(fruitBody);const fruitStem=tube([new THREE.Vector3(0,.09,0),new THREE.Vector3(.012,.18,0),new THREE.Vector3(.045,.22,0)],.018,.008,barkMat,5,5);fruit.add(fruitStem);const fruitLeaf=new THREE.Mesh(new THREE.SphereGeometry(.06,7,5),new THREE.MeshStandardMaterial({color:0x1f4a35,roughness:.8}));fruitLeaf.scale.set(1.5,.24,.62);fruitLeaf.position.set(.08,.17,0);fruitLeaf.rotation.z=-.35;fruit.add(fruitLeaf);fruitGroup.add(fruit)}
    const canopyLight=new THREE.PointLight(0xf5f0e1,0,8);canopyLight.position.set(0,5.8,1.6);canopy.add(canopyLight);
    const trunkPoints=[new THREE.Vector3(0,0,0),new THREE.Vector3(-.16,1.55,.02),new THREE.Vector3(.13,3.4,-.09),new THREE.Vector3(-.04,5.1,0),new THREE.Vector3(.2,6.85,-.08),new THREE.Vector3(.13,8.1,-.02)];
    const trunk=tube(trunkPoints,.42,.045,barkMat,52,11);tree.add(trunk);
    for(let tier=0;tier<7;tier++){
      const y=1.3+tier*.91;const spread=1.65+(tier*.16);const count=tier<2?3:4;
      for(let b=0;b<count;b++){const angle=(Math.PI*2*b/count)+tier*.84;const start=new THREE.Vector3(Math.sin(angle)*.06,y,Math.cos(angle)*.06);const dir=new THREE.Vector3(Math.sin(angle)*(.75+rand()*.35),.52+rand()*.24,Math.cos(angle)*(.72+rand()*.3));const tip=addBranch(start,dir,spread*(1-tier*.047),.17-tier*.014,2,tree);for(let j=0;j<4;j++){const cluster=new THREE.Vector3(tip.x+(rand()-.5)*1.35,tip.y+(rand()-.5)*1.1,tip.z+(rand()-.5)*1.25);addBranch(tip,cluster.clone().sub(tip),.72+rand()*.55,.045,0,canopy)}}
    }
    for(let i=0;i<14;i++){const angle=2*Math.PI*i/14;const start=new THREE.Vector3(Math.sin(angle)*.12,-.07,Math.cos(angle)*.12);const dir=new THREE.Vector3(Math.sin(angle),-.28-rand()*.25,Math.cos(angle));addBranch(start,dir,1.55+rand()*1.2,.18,2,roots)}
    leafMesh.count=leafCount;leafMesh.instanceMatrix.needsUpdate=true;if(leafMesh.instanceColor)leafMesh.instanceColor.needsUpdate=true;
    const leafMaterialColors=[0x123326,0x1a3a2b,0x1f4a35,0x315b3c,0x416944];
    const clusters=[[-2.05,5.45,0,1.6,1.12,1.45],[-.85,6.15,.12,1.48,1.4,1.42],[.65,6.1,-.15,1.55,1.38,1.48],[1.95,5.48,0,1.56,1.18,1.4],[-1.3,4.8,.05,1.35,1.05,1.4],[.3,5.05,.3,1.5,1.24,1.48],[1.33,4.67,-.1,1.2,1.06,1.22],[0,7.05,0,1.3,1.12,1.3]];
    for(const [cx,cy,cz,rx,ry,rz] of clusters){for(let n=0;n<86&&leafCount<leafCapacity;n++){const u=rand()*Math.PI*2,v=Math.acos(2*rand()-1);const x=cx+rx*Math.sin(v)*Math.cos(u),y=cy+ry*Math.cos(v),z=cz+rz*Math.sin(v)*Math.sin(u);temp.position.set(x,y,z);temp.rotation.set(rand()*2,rand()*Math.PI,rand()*2);temp.scale.set(.07+rand()*.085,.13+rand()*.15,.045+rand()*.07);temp.updateMatrix();leafMesh.setMatrixAt(leafCount,temp.matrix);leafMesh.setColorAt(leafCount,new THREE.Color(leafMaterialColors[Math.floor(rand()*leafMaterialColors.length)]));leafCount++}}
    leafMesh.count=leafCount;leafMesh.instanceMatrix.needsUpdate=true;if(leafMesh.instanceColor)leafMesh.instanceColor.needsUpdate=true;

    const soilMat=new THREE.MeshStandardMaterial({color:0x3a2a1e,roughness:1});
    const soilTopMat=new THREE.MeshStandardMaterial({color:0x1a3a2b,roughness:1});
    const dirtCanvas=document.createElement('canvas');dirtCanvas.width=512;dirtCanvas.height=256;const dctx=dirtCanvas.getContext('2d');dctx.fillStyle='#120d09';dctx.fillRect(0,0,512,256);for(let i=0;i<9500;i++){const r=rand()*2.3;dctx.fillStyle=`rgba(${rand()>.5?'58,42,30':'18,13,9'},${.08+rand()*.24})`;dctx.beginPath();dctx.ellipse(rand()*512,rand()*256,r*1.8,r,rand()*Math.PI,0,Math.PI*2);dctx.fill()}const dirtTexture=new THREE.CanvasTexture(dirtCanvas);dirtTexture.wrapS=dirtTexture.wrapT=THREE.RepeatWrapping;dirtTexture.repeat.set(2,1);dirtTexture.colorSpace=THREE.SRGBColorSpace;soilMat.map=dirtTexture;
    const soilWall=new THREE.Mesh(new THREE.BoxGeometry(10,.055,.8),new THREE.MeshStandardMaterial({color:0x1a3a2b,roughness:1}));soilWall.position.set(0,-.06,1.8);ground.add(soilWall);
    const cutaway=new THREE.Mesh(new THREE.BoxGeometry(10,4.15,.62),soilMat);cutaway.position.set(0,-2.13,-2.05);ground.add(cutaway);
    const soilTop=new THREE.Mesh(new THREE.CylinderGeometry(4.35,4.2,.24,72),soilTopMat);soilTop.position.y=-.08;ground.add(soilTop);
    const soilDisk=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.25,.12,72),new THREE.MeshStandardMaterial({color:0x3a2a1e,roughness:1}));soilDisk.position.y=-.23;ground.add(soilDisk);
    const decadeRings=[];for(let edition=1;edition<=10;edition++){const ringMaterial=new THREE.MeshBasicMaterial({color:edition===10?0xf0b24a:0x3a2a1e,transparent:true,opacity:.035});const decadeRing=new THREE.Mesh(new THREE.TorusGeometry(.38+edition*.36,.009,5,96),ringMaterial);decadeRing.rotation.x=-Math.PI/2;decadeRing.position.y=.055+edition*.001;decadeRing.userData.edition=edition;ground.add(decadeRing);decadeRings.push(decadeRing)}
    const impactMaterial=new THREE.MeshBasicMaterial({color:0xe5bd73,transparent:true,opacity:0});const impactRing=new THREE.Mesh(new THREE.TorusGeometry(.38,.016,6,56),impactMaterial);impactRing.rotation.x=-Math.PI/2;impactRing.position.set(0,.075,1.6);ground.add(impactRing);
    const seed=new THREE.Group();turnPivot.add(seed);const seedMesh=new THREE.Mesh(new THREE.SphereGeometry(.22,20,14),new THREE.MeshStandardMaterial({color:0xb9853e,metalness:.43,roughness:.28,emissive:0x774516,emissiveIntensity:.42}));seedMesh.scale.set(.7,1,.62);seed.add(seedMesh);const seedGlow=new THREE.PointLight(0xe3ae57,4.5,3.5);seed.add(seedGlow);seedGlow.position.set(0,.2,0);
    const grassMat=new THREE.MeshStandardMaterial({color:0x1f4a35,roughness:.8});for(let i=0;i<60;i++){const a=rand()*Math.PI*2,r=.35+rand()*3.65;const blade=new THREE.Mesh(new THREE.ConeGeometry(.018,.12+rand()*.15,4),grassMat);blade.position.set(Math.cos(a)*r,.02,Math.sin(a)*r);blade.rotation.z=(rand()-.5)*.35;ground.add(blade)}
    const stars=new THREE.BufferGeometry(),starPositions=[];for(let i=0;i<320;i++)starPositions.push((rand()-.5)*28,rand()*17-1,-9-rand()*11);stars.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));const starField=new THREE.Points(stars,new THREE.PointsMaterial({color:0xc8b987,size:.025,transparent:true,opacity:.5}));scene.add(starField);
    const emberGroup=new THREE.Group();scene.add(emberGroup);for(let i=0;i<48;i++){const ember=new THREE.Mesh(new THREE.SphereGeometry(.018+rand()*.018,6,5),new THREE.MeshBasicMaterial({color:i%3===0?0xe8bb6e:0x987244,transparent:true,opacity:.4+rand()*.4}));ember.position.set((rand()-.5)*13,rand()*9-1,(rand()-.5)*5-1);ember.userData={y:ember.position.y,speed:.12+rand()*.3};emberGroup.add(ember)}

    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let progress=0,targetProgress=0,width=innerWidth,height=innerHeight,userTurn=0,userTilt=0,dragging=false,lastPointerX=0,lastPointerY=0,explorationStarted=false,storyActive=true;
    function resize(){width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()}
    window.addEventListener('resize',resize);resize();
    const branchLinks=[...document.querySelectorAll('.branch-link')];
    function placeBranchLinks(){
      const mobile=width<=767;
      camera.updateMatrixWorld(true);turnPivot.updateMatrixWorld(true);
      branchLinks.forEach((link,index)=>{
        const anchor=new THREE.Vector3(Number(link.dataset.x),Number(link.dataset.y),Number(link.dataset.z));turnPivot.localToWorld(anchor);anchor.project(camera);
        let screenX=THREE.MathUtils.clamp((anchor.x*.5+.5)*width,mobile?54:75,width-(mobile?54:75));let screenY=(-anchor.y*.5+.5)*height;
        if(mobile){screenX=width*(index%2===0?.27:.73);screenY=height*(.47+Math.floor(index/2)*.075)}else screenY=THREE.MathUtils.clamp(screenY,115,height-75);
        link.style.left=`${screenX}px`;link.style.top=`${screenY}px`;
      });
    }
    canvas.addEventListener('pointerdown',event=>{dragging=true;lastPointerX=event.clientX;lastPointerY=event.clientY;canvas.setPointerCapture(event.pointerId)});
    canvas.addEventListener('pointermove',event=>{if(!dragging)return;const deltaX=event.clientX-lastPointerX;const deltaY=event.clientY-lastPointerY;if(Math.abs(deltaX)>Math.abs(deltaY)*.7)userTurn=THREE.MathUtils.clamp(userTurn+deltaX*.008,-1.7,1.7);else userTilt=THREE.MathUtils.clamp(userTilt+deltaY*.0025,-.18,.18);lastPointerX=event.clientX;lastPointerY=event.clientY;if(reduceMotion){turnPivot.rotation.y=userTurn;turnPivot.rotation.x=userTilt;placeBranchLinks();renderer.render(scene,camera)}});
    const stopDragging=()=>{dragging=false};canvas.addEventListener('pointerup',stopDragging);canvas.addEventListener('pointercancel',stopDragging);
    canvas.addEventListener('dblclick',()=>{userTurn=0;userTilt=0;if(reduceMotion){turnPivot.rotation.set(0,0,0);placeBranchLinks();renderer.render(scene,camera)}});
    const stageText=[
      ["Ideas don't<br>build themselves.<br><em>We do.</em>",'Ten years of giving good ideas the ground, people and belief to grow.','THE SEED'],
      ['Follow what<br>holds us<br><em>together.</em>','Below every growing idea is a network of people, partners and belief.','THE ROOTS'],
      ['A decade,<br>built one ring<br><em>at a time.</em>','Move up the trunk: explore ten years of building and the Nirmaan vision.','THE TRUNK'],
      ['Step into<br>the living<br><em>canopy.</em>','Follow a branch to the people, events and moments shaping MES 2027.','THE CANOPY']
    ];
    const chapters=[
      {slug:'seed',start:0,end:1/9,name:'Seed',title:'Every forest begins somewhere.',line:'A single idea. A little courage. Room to take root.',href:'#home'},
      {slug:'roots',start:1/9,end:2/9,name:'Roots',title:'Strong roots hold an ecosystem.',line:'Partners and sponsors help new ideas find steady ground.',href:'#roots'},
      {slug:'trunk',start:2/9,end:3/9,name:'Trunk',title:'Ten editions. One living ecosystem.',line:'Move through the rings of a decade of building.',href:'#decade'},
      {slug:'vision',start:3/9,end:4/9,name:'Vision',title:'Three branches, one shared future.',line:'Explore ideation, incubation and scale through Nirmaan.',href:'#vision'},
      {slug:'voices',start:4/9,end:5/9,name:'Voices',title:'Founders, makers and storytellers.',line:'Explore the MES speaker archive; the 2027 lineup is coming soon.',href:'#speakers'},
      {slug:'events',start:5/9,end:6/9,name:'Events',title:'Where ideas meet the real world.',line:'Find the challenges, conversations and showcases at MES.',href:'#events'},
      {slug:'timeline',start:6/9,end:7/9,name:'Timeline',title:'The moments that shape a summit.',line:'Follow the summit sequence as details are announced.',href:'#timeline'},
      {slug:'pass',start:7/9,end:8/9,name:'Pass',title:'Your place in the next chapter.',line:'Preview the delegate experience; release details are coming soon.',href:'#pass'},
      {slug:'faqs',start:8/9,end:1,name:'FAQs',title:'Answers from root to canopy.',line:'Find practical details for joining the summit.',href:'#faqs'}
    ];
    const romanEditions=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
    const depthLayers=[...document.querySelectorAll('.depth-layer')];
    let activeStage=-1,activeChapter=-1;
    function updateDepthLayers(p){
      const cameraZ=p*1450,focal=680;
      depthLayers.forEach(layer=>{
        const depth=Number(layer.dataset.depth),start=Number(layer.dataset.start),end=Number(layer.dataset.end),distance=depth-cameraZ;
        const scale=THREE.MathUtils.clamp(focal/Math.max(distance,170),.62,4.2);
        const x0=Number(layer.dataset.x||0),x=x0*scale,y=-(p-start)*34;
        const enter=THREE.MathUtils.smoothstep(p,start,start+.065),leave=1-THREE.MathUtils.smoothstep(p,end-.075,end);
        const near=THREE.MathUtils.clamp((distance-80)/220,0,1);
        layer.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${scale.toFixed(3)})`;
        layer.style.opacity=(Math.min(enter,leave)*near*.72).toFixed(3);
      });
    }
    function updateStory(p){
      p=THREE.MathUtils.clamp(p,0,1);
      const chapterIndex=Math.max(0,chapters.findIndex((chapter,index)=>p>=chapter.start&&(p<chapter.end||index===chapters.length-1)));
      const nextStage=p<.14?0:p<.34?1:p<.59?2:3;
      if(nextStage!==activeStage){
        activeStage=nextStage;stage.dataset.stage=String(nextStage);
        document.querySelector('#storyTitle').innerHTML=stageText[nextStage][0];
        document.querySelector('#storyDek').textContent=stageText[nextStage][1];
      }
      if(chapterIndex!==activeChapter){
        activeChapter=chapterIndex;const chapter=chapters[chapterIndex];stage.dataset.scrollDepth=chapter.slug;
        document.querySelector('#chapterLabel').textContent=`${chapter.name.toUpperCase()} · ${String(chapterIndex+1).padStart(2,'0')} / ${String(chapters.length).padStart(2,'0')}`;
        document.querySelector('#chapterTitle').textContent=chapter.title;
        document.querySelector('#chapterLine').textContent=chapter.line;
        const chapterLink=document.querySelector('#chapterLink');chapterLink.href=chapter.href;chapterLink.setAttribute('aria-label',`Open ${chapter.name} chapter`);
        document.querySelector('#sceneNumber').textContent=String(chapterIndex+1).padStart(2,'0');
        document.querySelector('#sceneLabel').textContent=chapter.name.toUpperCase();
        if(storyActive&&typeof setGuideStep==='function')setGuideStep(chapterIndex);if(gsap&&!reduceMotion&&explorationStarted)gsap.fromTo(document.querySelector('#chapterCaption'),{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.3,overwrite:true});
      }
      const editionCounter=document.querySelector('#journeyEdition'),trunkChapter=chapters[2];
      const inTrunk=p>=trunkChapter.start&&p<trunkChapter.end;editionCounter.hidden=!inTrunk;
      if(inTrunk){const edition=Math.min(9,Math.floor((p-trunkChapter.start)/(trunkChapter.end-trunkChapter.start)*10));editionCounter.querySelector('b').textContent=romanEditions[edition]}      document.querySelector('#sceneProgress').style.width=`${Math.max(8,p*100)}%`;
      const caption=document.querySelector('#chapterCaption');caption.classList.toggle('visible',explorationStarted&&p>.004&&!reduceMotion);
    }
    const clock=new THREE.Clock();
    function frame(){
      const dt=Math.min(clock.getDelta(),.04),elapsed=reduceMotion?0:clock.elapsedTime;
      progress=THREE.MathUtils.damp(progress,targetProgress,reduceMotion?20:4.4,dt);
      const autoGrowth=reduceMotion?1:THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((elapsed-.55)/6.7,0,1),0,1);
      const p=explorationStarted?progress:0;updateStory(p);stage.dataset.immersive=String(progress>.3);
      const gatewayPulse=Math.exp(-Math.pow((progress-.72)/.075,2));stage.style.setProperty('--gateway-glow',(gatewayPulse*.2).toFixed(3));
      const burstIn=THREE.MathUtils.smoothstep(progress,.73,.79),burstOut=1-THREE.MathUtils.smoothstep(progress,.83,.88),burst=burstIn*burstOut;
      const passIn=THREE.MathUtils.smoothstep(progress,.79,.86),passOut=1-THREE.MathUtils.smoothstep(progress,.91,.97);
      stage.style.setProperty('--pass-scale',(0.26+burst*2.45).toFixed(3));stage.style.setProperty('--pass-burst-opacity',(burst*.85).toFixed(3));stage.style.setProperty('--pass-card-opacity',(passIn*passOut).toFixed(3));stage.style.setProperty('--pass-card-scale',(0.88+passIn*.12).toFixed(3));
      updateDepthLayers(progress);
      const turn=explorationStarted?THREE.MathUtils.smoothstep(progress,.035,.35):autoGrowth;
      const canopyGrowth=reduceMotion?1:THREE.MathUtils.smoothstep(autoGrowth,.35,.9),rootGrowth=reduceMotion?1:THREE.MathUtils.smoothstep(autoGrowth,.08,.48);
      const rootsPass=THREE.MathUtils.smoothstep(progress,.12,.38),trunkPass=THREE.MathUtils.smoothstep(progress,.38,.7),canopyPass=THREE.MathUtils.smoothstep(progress,.68,.98),cameraCenterX=width<=767?2:.8;
      if(explorationStarted){camera.position.set(cameraCenterX-rootsPass*.65+trunkPass*1.05+canopyPass*.35,3+rootsPass+trunkPass*3.1+canopyPass*.65,15.4-rootsPass*8.4-trunkPass*1.1-canopyPass*5.2);camera.lookAt(cameraCenterX-rootsPass*.3+trunkPass*.45+canopyPass*.25,2.15-rootsPass*1.8+trunkPass*4+canopyPass*.35,-canopyPass);camera.fov=42-rootsPass*2-trunkPass*4-canopyPass*7}
      else{camera.position.set(cameraCenterX,18.5-autoGrowth*15.5,4.6+autoGrowth*10.8);camera.lookAt(cameraCenterX,2.15,0);camera.fov=43-autoGrowth}
      camera.updateProjectionMatrix();scene.fog.density=.022+progress*.014;
      tree.scale.setScalar((.04+autoGrowth*.96)*(1+progress*.38));tree.position.y=-.35+autoGrowth*.35;
      canopy.scale.setScalar((.05+canopyGrowth*.95)*(1+progress*.22));canopy.visible=canopyGrowth>.025;roots.scale.set(1,rootGrowth,1);roots.visible=rootGrowth>.025;
      ground.children[1].visible=turn>.18;ground.children[0].visible=turn>.08;ground.children[2].visible=true;
      const fall=reduceMotion?1:THREE.MathUtils.clamp((elapsed-.4)/1.35,0,1),dropPhase=THREE.MathUtils.clamp(fall/.82,0,1),dropEase=1-Math.pow(1-dropPhase,3),bouncePhase=THREE.MathUtils.clamp((fall-.82)/.18,0,1);
      const seedY=fall<.82?2.45*(1-dropEase)+.1:.1+Math.sin(bouncePhase*Math.PI)*.22*(1-bouncePhase),seedRise=Math.max(THREE.MathUtils.smoothstep(progress,.02,.13),THREE.MathUtils.smoothstep(autoGrowth,.15,.36));
      seed.position.set(0,progress<.08&&autoGrowth<.22?seedY:.08,1.6);seed.scale.setScalar(Math.max(.01,1-seedRise));seed.rotation.z=fall<.82?(1-dropEase)*.8:.8*(1-bouncePhase);seedGlow.intensity=reduceMotion?3.8:3.8+Math.sin(elapsed*3.2)*.85;
      const impactPulse=reduceMotion?0:Math.exp(-Math.pow((elapsed-1.75)/.38,2));impactRing.scale.setScalar(.55+impactPulse*3.3);impactMaterial.opacity=impactPulse*.72;
      for(const decadeRing of decadeRings){const editionProgress=(decadeRing.userData.edition-1)/10,ringReveal=THREE.MathUtils.smoothstep(explorationStarted?progress:autoGrowth,editionProgress,editionProgress+.13);decadeRing.material.opacity=.035+ringReveal*(decadeRing.userData.edition===10?.3:.12)}
      const birdReveal=THREE.MathUtils.smoothstep(canopyGrowth,.2,.65);birdGroup.visible=birdReveal>.015;birdGroup.scale.setScalar(.12+birdReveal*.88);
      for(const bird of birdGroup.children){const phase=elapsed*.65+bird.userData.phase;bird.position.set(bird.userData.baseX+(reduceMotion?0:Math.sin(phase)*.18),bird.userData.baseY+(reduceMotion?0:Math.sin(phase*1.4)*.12),bird.userData.baseZ+(reduceMotion?0:Math.cos(phase)*.12));bird.rotation.z=reduceMotion?0:Math.sin(phase)*.035}
      const fruitReveal=THREE.MathUtils.smoothstep(progress,.42,.76)*canopyGrowth;fruitGroup.visible=fruitReveal>.025;fruitGroup.scale.setScalar(.08+fruitReveal*.92);canopyLight.intensity=canopyGrowth*(1+progress*8);
      turnPivot.rotation.y=userTurn+(reduceMotion?0:canopyPass*.14+Math.sin(elapsed*.12)*.018);turnPivot.rotation.x=userTilt;
      tree.rotation.y=reduceMotion?0:Math.sin(elapsed*.12)*.025;canopy.rotation.y=reduceMotion?0:Math.sin(elapsed*.18)*.014;
      if(!reduceMotion)for(const ember of emberGroup.children){ember.position.y+=ember.userData.speed*dt;if(ember.position.y>9)ember.position.y=-1;ember.position.x+=Math.sin(elapsed+ember.position.y)*dt*.04}
      placeBranchLinks();renderer.render(scene,camera);
    }    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
    const growthGuide=document.querySelector('#growthGuide');const guideLinks=[...document.querySelectorAll('[data-guide-link]')];const guideCaptions=['Begin with the seed.','Find sponsors and partners in the roots.','Climb the trunk through a decade of building.','Explore the Nirmaan vision.','Meet the people in the canopy.','Find the events growing here.','Follow the summit timeline.','Take your place at MES.','Find answers among the branches.'];
    function setGuideStep(step){step=THREE.MathUtils.clamp(step,0,guideLinks.length-1);growthGuide.dataset.activeStep=String(step);growthGuide.style.setProperty('--guide-scale',String(step/(guideLinks.length-1)));document.querySelector('#guideCount').textContent=`${String(step+1).padStart(2,'0')} / ${String(guideLinks.length).padStart(2,'0')}`;document.querySelector('#guideCurrent').textContent=guideCaptions[step];guideLinks.forEach((link,index)=>{link.classList.toggle('is-complete',index<step);if(index===step)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current')})}
    setGuideStep(0);
    const guideObserver=new IntersectionObserver(entries=>{const current=entries.filter(entry=>entry.isIntersecting).sort((first,second)=>Math.abs(first.boundingClientRect.top-innerHeight*.5)-Math.abs(second.boundingClientRect.top-innerHeight*.5))[0];if(current)setGuideStep(Number(current.target.dataset.guideStep))},{rootMargin:'-42% 0px -42% 0px',threshold:0});document.querySelectorAll('[data-guide-step]').forEach(section=>guideObserver.observe(section));
    let homeVisible=true;const syncGuideVisibility=()=>growthGuide.classList.toggle('visible',!homeVisible||targetProgress>.04);const guideVisibility=new IntersectionObserver(entries=>entries.forEach(entry=>{homeVisible=entry.isIntersecting;syncGuideVisibility()}),{threshold:0});guideVisibility.observe(document.querySelector('#home'));window.addEventListener('scroll',syncGuideVisibility,{passive:true});
    const editionButtons=[...document.querySelectorAll('.edition-ring')];
    editionButtons.forEach((button,index)=>{const angle=-Math.PI/2+index*Math.PI*2/editionButtons.length;button.style.left=`${50+Math.cos(angle)*41}%`;button.style.top=`${50+Math.sin(angle)*41}%`;button.setAttribute('aria-pressed',String(index===9));button.addEventListener('click',()=>{const edition=index+1;const roman=romanEditions[index];document.querySelector('#editionMark').textContent=roman;document.querySelector('#editionIndex').textContent=`${String(edition).padStart(2,'0')} / 10`;document.querySelector('#editionCaption').textContent=`EDITION ${roman} / ${edition===10?'THE NEXT RING':'A LIVING DECADE'}`;document.querySelector('#editionHeadline').innerHTML=edition===10?'Ten editions.<br>One living ecosystem.':'Another ring takes shape.';document.querySelector('#editionDescription').textContent=edition===10?'Each edition adds a ring of ideas, builders and possibility. Nirmaan marks the tenth—and opens the ground for what comes next.':'Every edition adds another layer of people, ideas and possibility to the same living ecosystem.';editionButtons.forEach((candidate,candidateIndex)=>candidate.setAttribute('aria-pressed',String(candidateIndex===index)))})});
    document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(item=>item.classList.remove('active'));btn.classList.add('active');const filter=btn.dataset.filter;document.querySelectorAll('.event-card').forEach(card=>card.hidden=filter!=='all'&&!card.dataset.category.split(' ').includes(filter))}));
    const passCard=document.querySelector('#passCard');passCard.addEventListener('pointermove',event=>{const rect=passCard.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width-.5;const y=(event.clientY-rect.top)/rect.height-.5;passCard.style.transform=`rotateY(${x*13}deg) rotateX(${-y*12}deg)`});passCard.addEventListener('pointerleave',()=>passCard.style.transform='rotateY(0) rotateX(0)');
    const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#navLinks');toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')});nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
    const pixelDividers=[...document.querySelectorAll('.pixel-divider')];
    const dividerColors={soil:['#3a2a1e','#0e1f19'],bark:['#3a2a1e','#123326'],canopy:['#123326','#1f4a35'],leaf:['#1f4a35','#0e1f19'],sun:['#1f4a35','#f4ecd8'],cream:['#f4ecd8','#07120f']};
    let pixelSeed=2027;const pixelRandom=()=>{pixelSeed=(pixelSeed*1664525+1013904223)>>>0;return pixelSeed/4294967296};
    pixelDividers.forEach(divider=>{
      const tiles=Array.from({length:mobileDevice?30:52},()=>{const tile=document.createElement('i');tile.className='pixel-tile';tile.style.setProperty('--tile-height',`${18+Math.round(pixelRandom()*78)}%`);tile.style.opacity=(.42+pixelRandom()*.48).toFixed(2);divider.append(tile);return tile});
      if(gsap&&ScrollTrigger&&!reduceMotion){const colors=dividerColors[divider.dataset.tone]||dividerColors.bark;gsap.to(tiles,{yPercent:-125,opacity:0,backgroundColor:colors[1],stagger:{each:.008,from:'random'},ease:'none',scrollTrigger:{trigger:divider,start:'top 95%',end:'bottom 22%',scrub:.35}})}
    });
    if(gsap&&ScrollTrigger&&!reduceMotion){
      document.querySelectorAll('.stat strong').forEach(strong=>{
        const original=strong.innerHTML,match=original.match(/(\d[\d,]*)/);if(!match)return;const target=Number(match[0].replace(/,/g,''));const counter={value:0};
        gsap.to(counter,{value:target,duration:1.35,ease:'power2.out',scrollTrigger:{trigger:strong,start:'top 86%',once:true},onUpdate:()=>{strong.innerHTML=original.replace(match[0],Math.round(counter.value).toLocaleString('en-US'))}});
      });
    }
    if(!reduceMotion&&gsap&&ScrollTrigger){
      if(Lenis){const lenis=new Lenis({duration:1.05,smoothWheel:true,syncTouch:false,anchors:true});window.nirmaanLenis=lenis;lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(time=>lenis.raf(time*1000));gsap.ticker.lagSmoothing(0)}
      const cameraProgress={value:0};
      gsap.to(cameraProgress,{value:1,ease:'none',scrollTrigger:{trigger:story,start:'top top',end:()=>`+=${Math.round(innerHeight*(mobileDevice?5.5:8))}`,pin:stage,pinSpacing:true,scrub:.25,invalidateOnRefresh:true,onUpdate:self=>{targetProgress=self.progress;explorationStarted=self.progress>.004;storyActive=self.isActive;syncGuideVisibility()}}});
      window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
      if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>ScrollTrigger.refresh());
    }else if(!reduceMotion){
      story.style.height=`${mobileDevice?650:900}svh`;stage.style.position='sticky';stage.style.top='0';
      const readScroll=()=>{const rect=story.getBoundingClientRect(),total=story.offsetHeight-innerHeight;targetProgress=THREE.MathUtils.clamp(-rect.top/Math.max(1,total),0,1);storyActive=rect.bottom>0&&rect.top<innerHeight;if(targetProgress>.004)explorationStarted=true;syncGuideVisibility()};
      window.addEventListener('scroll',readScroll,{passive:true});readScroll();
    }
    window.addEventListener('resize',()=>{if(reduceMotion)requestAnimationFrame(frame)});
    if(reduceMotion){requestAnimationFrame(frame)}else if(gsap){gsap.ticker.add(frame)}else{const renderLoop=()=>{frame();requestAnimationFrame(renderLoop)};requestAnimationFrame(renderLoop)}  