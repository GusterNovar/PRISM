import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createFaceLabels } from './face-labels.js';
import { createOpticalRays } from './optical-rays.js';
import { refractiveIndex } from './optics.js';
import { prismFaces, createPrismGeometry } from './prism-shape.js';

const faceIds = prismFaces.map(face => face.id);
const faceColors = prismFaces.map(face => face.color);

export function createPrism(container, onSelect) {
  const stage = container.closest('.prism-stage');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    stage.classList.add('static-prism');
    container.innerHTML = `<svg class="prism-fallback" viewBox="0 0 600 420" aria-hidden="true"><g fill="#aaa3d2" fill-opacity=".07" stroke="#c6b4f7" stroke-width="1.5"><path d="M300 85 150 310H430Z"/><path d="M360 50 210 275H490Z"/><path d="m300 85 60-35M150 310l60-35M430 310l60-35"/></g></svg>`;
    stage.querySelector('.viewer-hint').textContent = 'Static prism · Select a face label';
    stage.querySelectorAll('.viewer-buttons button').forEach(button => button.disabled = true);
    return { select(){}, setPaused(){}, zoom(){}, reset(){}, dispose(){} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setClearColor(0x101116, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  const canvas = renderer.domElement;
  container.appendChild(canvas);
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Interactive glass triangular prism with five faces');
  canvas.setAttribute('aria-describedby', 'viewer-help');
  canvas.dataset.renderer = 'webgl';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
  camera.position.set(0,.15,7.8);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = .09;
  controls.minDistance = 4.8;
  controls.maxDistance = 12;
  controls.rotateSpeed = .65;
  controls.zoomSpeed = .7;
  controls.panSpeed = .6;
  controls.screenSpacePanning = true;
  controls.enableRotate = false;
  // Keyboard controls are handled below to support both rotation and pan.
  const geometry = createPrismGeometry();
  // Transparent surface illustration with dielectric Fresnel reflectance.
  // Wavelength-dependent ray refraction is computed separately, not painted on the faces.
  const glassMaterial = new THREE.ShaderMaterial({
    uniforms: { ior: { value: refractiveIndex(587.6) } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vNormal; varying vec3 vView;
      void main(){vNormal=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vView=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float ior; varying vec3 vNormal; varying vec3 vView;
      void main(){
        float c=abs(dot(normalize(vNormal),normalize(vView)));
        float ct=sqrt(1.0-(1.0-c*c)/(ior*ior));
        float rs=(c-ior*ct)/(c+ior*ct);
        float rp=(ior*c-ct)/(ior*c+ct);
        float reflectance=.5*(rs*rs+rp*rp);
        gl_FragColor=vec4(vec3(.83,.87,.96),reflectance);
      }`,
  });
  const glass = faceColors.map(() => glassMaterial);
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geometry, glass);
  group.add(mesh);
  const edgeMaterial = new THREE.LineBasicMaterial({ color: '#d8d1f4', transparent: true, opacity: .78 });
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edgeMaterial));
  const inner = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: '#a7d2e6', transparent: true, opacity: .13 }));
  inner.scale.setScalar(.94); group.add(inner);
  scene.add(group);

  const updateRays = createOpticalRays(scene);

  const updateLabels = createFaceLabels(stage);
  let width = 1, height = 1, paused = false, interacting = false, visible = true;
  let disposed = false, contextLost = false, frame = 0, last = 0, idleUntil = 0;
  const spinAxis = new THREE.Vector3(0,1,0);
  function render() {
    if (disposed || contextLost) return;
    group.updateMatrixWorld();
    camera.updateMatrixWorld();
    updateRays(group, camera);
    renderer.render(scene, camera);
    updateLabels(group, camera, width, height);
  }
  function reset() {
    controls.reset();
    controls.target.set(0,0,0);
    camera.position.set(0,.15,camera.aspect < 1.2 ? 8.6 : 7.8);
    group.rotation.set(.18,-.28,-.13);
    controls.update(); render();
  }
  function resize() {
    ({ width, height } = container.getBoundingClientRect());
    if (!width || !height) return;
    renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();render();
  }
  function tick(stamp) {
    frame = 0;
    const delta = last ? Math.min((stamp-last)/1000,.06) : 0;last=stamp;
    if (!paused && !interacting && stamp > idleUntil) group.rotateOnWorldAxis(spinAxis, delta*.16);
    controls.update();
    // Keep panning bounded so that the prism remains discoverable in its frame.
    const oldTarget = controls.target.clone();
    controls.target.clampScalar(-.7,.7);
    camera.position.add(controls.target.clone().sub(oldTarget));
    render();
    if (visible && !document.hidden && !contextLost && !disposed && (!paused || interacting || stamp < idleUntil)) frame=requestAnimationFrame(tick);
  }
  function start() { if (!frame && visible && !document.hidden && !contextLost && !disposed) { last=0;frame=requestAnimationFrame(tick); } }
  function stop() { cancelAnimationFrame(frame);frame=0;last=0; }
  const controlStart = () => { interacting=true;start(); };
  const controlEnd = () => { interacting=false;idleUntil=performance.now()+1000;start(); };
  const controlChange = () => render();
  controls.addEventListener('start',controlStart);controls.addEventListener('end',controlEnd);controls.addEventListener('change',controlChange);

  function zoom(factor) {
    camera.position.sub(controls.target).multiplyScalar(factor).clampLength(controls.minDistance,controls.maxDistance).add(controls.target);
    controls.update();render();
  }
  const keyboard = event => {
    const arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
    if(arrows.includes(event.key)) {
      event.preventDefault();
      const sign = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? 1 : -1;
      if(event.shiftKey) {
        const axis=new THREE.Vector3(event.key==='ArrowLeft'||event.key==='ArrowRight'?sign*.08:0,event.key==='ArrowUp'||event.key==='ArrowDown'?sign*.08:0,0).applyQuaternion(camera.quaternion);
        controls.target.add(axis);camera.position.add(axis);
      } else {
        const axis=new THREE.Vector3(event.key==='ArrowUp'||event.key==='ArrowDown'?1:0,event.key==='ArrowLeft'||event.key==='ArrowRight'?1:0,0).applyQuaternion(camera.quaternion);
        group.rotateOnWorldAxis(axis,sign*.1);
      }
      controls.update();render();
    } else if(event.key==='+'||event.key==='='||event.key==='-') {event.preventDefault();zoom(event.key==='-'?1.15:1/1.15);}
    else if(event.key==='0') {event.preventDefault();reset();}
  };
  canvas.addEventListener('keydown',keyboard);
  const pointer=new THREE.Vector2(),raycaster=new THREE.Raycaster();
  const pointers=new Map();let clickCandidate=null;
  const down = event => {
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    clickCandidate=event.button===0 && pointers.size===1 ? {id:event.pointerId,x:event.clientX,y:event.clientY} : null;
    interacting=true;start();
  };
  const move = event => {
    if(clickCandidate && event.pointerId===clickCandidate.id && Math.hypot(event.clientX-clickCandidate.x,event.clientY-clickCandidate.y)>6)clickCandidate=null;
    const previous=pointers.get(event.pointerId);
    if(!previous)return;
    if(pointers.size===1 && (event.pointerType==='touch' || (event.buttons & 1))) {
      const horizontal=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);
      const vertical=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);
      group.rotateOnWorldAxis(horizontal,(event.clientX-previous.x)*.006);
      group.rotateOnWorldAxis(vertical,(event.clientY-previous.y)*.006);
      render();
    }
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  };
  const finishInteraction = () => {if(!pointers.size){interacting=false;idleUntil=performance.now()+1000;start();}};
  const up = event => {
    const candidate=clickCandidate;clickCandidate=null;pointers.delete(event.pointerId);
    finishInteraction();
    if(!candidate||candidate.id!==event.pointerId||pointers.size||Math.hypot(event.clientX-candidate.x,event.clientY-candidate.y)>6)return;
    const rect=canvas.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
    raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObject(mesh)[0];
    const id=hit&&faceIds[hit.face.materialIndex];if(id)onSelect(id);
  };
  const cancel = event => {pointers.delete(event.pointerId);clickCandidate=null;finishInteraction();};
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);
  const visibility = () => document.hidden ? stop() : start();
  const lost = event => {event.preventDefault();contextLost=true;stop();};
  const restored = () => {contextLost=false;render();start();};
  document.addEventListener('visibilitychange',visibility);
  canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;visible?start():stop();},{rootMargin:'80px'});
  observer.observe(container);
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(container);
  resize();reset();controls.saveState();start();
  return {
    select(id){edgeMaterial.color.set(faceColors[faceIds.indexOf(id)] || '#d8d1f4');render();},
    setPaused(value){paused=value;paused&&!interacting?stop():start();render();},
    zoom,reset,
    dispose(){
      disposed=true;stop();controls.dispose();observer.disconnect();resizeObserver.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      canvas.removeEventListener('keydown',keyboard);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);
      canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);
      const geometries=new Set(),materials=new Set();
      scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)(Array.isArray(object.material)?object.material:[object.material]).forEach(material=>materials.add(material));});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();canvas.remove();
    },
  };
}
