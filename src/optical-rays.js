import * as THREE from 'three';
import { refractiveIndex, traceSolid } from './optics.js';
import { prismFaces } from './prism-shape.js';

const wavelengths = [430, 470, 500, 530, 570, 610, 660];
const colors = ['#9564ff', '#476fff', '#26cfdf', '#4cdd71', '#e3df42', '#ff9c38', '#f25453'].map(color => new THREE.Color(color));

export function createOpticalRays(scene) {
  const capacity = (1 + wavelengths.length * 13) * 6;
  const positions = new Float32Array(capacity * 3);
  const tints = new Float32Array(capacity * 3);
  const strengths = new Float32Array(capacity);
  const uvs = new Float32Array(capacity * 2);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('color', new THREE.BufferAttribute(tints, 3));
  geometry.setAttribute('strength', new THREE.BufferAttribute(strengths, 1));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  const material = new THREE.ShaderMaterial({
    vertexShader: 'attribute vec3 color; attribute float strength; varying vec3 tint; varying float energy; varying vec2 vUv; void main(){tint=color;energy=strength;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec3 tint; varying float energy; varying vec2 vUv; void main(){float edge=pow(max(0.0,1.0-abs(vUv.y-.5)*2.0),1.5);gl_FragColor=vec4(tint,energy*edge);}',
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const origin = new THREE.Vector3(-5, -1, 0);
  const incoming = new THREE.Vector3(1, .2, 0).normalize();
  const white = new THREE.Color('#f4f2ff');
  const triangle = [[0,-1,0,0], [0,1,0,1], [1,-1,1,0], [0,1,0,1], [1,1,1,1], [1,-1,1,0]];
  let previousRotation, paths, count = 0;
  function add(segment, tint, camera, strength) {
    const direction = segment.to.clone().sub(segment.from).normalize();
    const normal = new THREE.Vector3().crossVectors(direction, camera.position.clone().sub(segment.from)).normalize().multiplyScalar(.012);
    for (const [end, side, u, v] of triangle) {
      const point = (end ? segment.to : segment.from).clone().addScaledVector(normal, side);
      point.toArray(positions, count * 3);
      tint.toArray(tints, count * 3);
      strengths[count] = strength * segment.energy;
      uvs[count * 2] = u; uvs[count * 2 + 1] = v;
      count++;
    }
  }
  return (group, camera) => {
    if (!previousRotation || previousRotation.angleTo(group.quaternion) > 1e-8) {
      const inverse = group.quaternion.clone().invert();
      const localOrigin = origin.clone().applyQuaternion(inverse);
      const localDirection = incoming.clone().applyQuaternion(inverse);
      paths = wavelengths.map(wavelength => traceSolid(localOrigin, localDirection, prismFaces, refractiveIndex(wavelength))
        .map(segment => ({ ...segment, from: segment.from.clone().applyQuaternion(group.quaternion), to: segment.to.clone().applyQuaternion(group.quaternion) })));
      previousRotation = group.quaternion.clone();
    }
    count = 0;
    add(paths[0][0], white, camera, .9);
    paths.forEach((path, index) => path.slice(1).forEach(segment => add(segment, colors[index], camera, .65)));
    geometry.setDrawRange(0, count);
    for (const attribute of Object.values(geometry.attributes)) attribute.needsUpdate = true;
  };
}
