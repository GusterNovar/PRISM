import test from 'node:test';
import assert from 'node:assert/strict';
import { Quaternion, Euler, Vector3 } from 'three';
import { refractiveIndex, refract, traceCube, traceSolid } from '../src/optics.js';
import { prismFaces, createPrismGeometry } from '../src/prism-shape.js';

test('N-BK7 indices match SCHOTT measurements across the visible spectrum', () => {
  for (const [wavelength, expected] of [[404.7,1.53024],[435.8,1.52668],[486.1,1.52238],[587.6,1.51680],[656.3,1.51432]]) {
    assert.ok(Math.abs(refractiveIndex(wavelength) - expected) < .00001);
  }
});

test('refraction obeys Snell’s law and detects total internal reflection', () => {
  const angle = Math.PI / 6;
  const direction = new Vector3(Math.sin(angle), -Math.cos(angle), 0);
  const result = refract(direction, new Vector3(0,1,0), 1, 1.5);
  assert.ok(Math.abs(result.x * 1.5 - Math.sin(angle)) < 1e-12);
  const internal = new Vector3(Math.sin(50 * Math.PI / 180), Math.cos(50 * Math.PI / 180), 0);
  assert.equal(refract(internal, new Vector3(0,-1,0), 1.5, 1), null);
});

test('opposite parallel faces produce parallel output with wavelength-dependent lateral shifts', () => {
  const direction = new Vector3(1,.2,0).normalize();
  const paths = [430,660].map(wavelength => traceCube(new Vector3(-4,-.8,0), direction, 1, refractiveIndex(wavelength)));
  for (const path of paths) {
    assert.equal(path.length, 3);
    const output = path.at(-1).to.clone().sub(path.at(-1).from).normalize();
    assert.ok(output.distanceTo(direction) < 1e-12);
    assert.ok(path.at(-1).energy > 0 && path.at(-1).energy < 1);
  }
  assert.ok(paths[0].at(-1).from.distanceTo(paths[1].at(-1).from) > .001);
});

test('rotation changes face intersections while all internal paths stay inside the cube', () => {
  const intersections = new Set();
  for (let angle = 0; angle < Math.PI * 2; angle += .1) {
    const inverse = new Quaternion().setFromEuler(new Euler(.25,angle,.025)).invert();
    const path = traceCube(new Vector3(-5,.26,.38).applyQuaternion(inverse), new Vector3(1,0,0).applyQuaternion(inverse), 1.075, refractiveIndex(430));
    intersections.add(path[0].to.toArray().map(value => value.toFixed(3)).join(','));
    for (const segment of path) {
      assert.ok([...segment.from.toArray(), ...segment.to.toArray()].every(Number.isFinite));
      if (segment.medium === 'glass') {
        assert.ok([...segment.from.toArray(), ...segment.to.toArray()].every(value => Math.abs(value) <= 1.075 + 1e-7));
      }
    }
  }
  assert.ok(intersections.size > 10);
});

test('a ray striking an adjacent face undergoes total internal reflection before exiting', () => {
  const direction = new Vector3(1,0,.5).normalize();
  const path = traceCube(new Vector3(-4,0,-.7), direction, 1, refractiveIndex(430));
  assert.equal(path.length, 4);
  assert.equal(path[1].medium, 'glass');
  assert.equal(path[2].medium, 'glass');
  assert.equal(path[1].energy, path[2].energy);
  const output = path.at(-1).to.clone().sub(path.at(-1).from).normalize();
  assert.ok(output.distanceTo(new Vector3(direction.x, 0, -direction.z)) < 1e-12);
});

test('the rendered triangular prism has exactly five matching optical planes and section faces', () => {
  const geometry = createPrismGeometry();
  assert.equal(geometry.groups.length, 5);
  assert.equal(new Set(prismFaces.map(face=>face.id)).size, 5);
  const positions = geometry.getAttribute('position');
  for (const group of geometry.groups) {
    const face = prismFaces[group.materialIndex];
    for (let index = group.start; index < group.start + group.count; index++) {
      const point = new Vector3().fromBufferAttribute(positions,index);
      assert.ok(Math.abs(point.dot(face.normal) - face.offset) < 1e-6);
      assert.ok(prismFaces.every(boundary=>point.dot(boundary.normal) <= boundary.offset + 1e-6));
    }
  }
  geometry.dispose();
});

test('a 60-degree prism reproduces the analytic minimum-deviation angle', () => {
  const index = refractiveIndex(587.6);
  const incident = Math.asin(index * .5);
  const rotation = new Quaternion().setFromEuler(new Euler(0,0,Math.PI/6 - incident));
  const inverse = rotation.clone().invert();
  const direction = new Vector3(1,0,0);
  const path = traceSolid(new Vector3(-5,0,0).applyQuaternion(inverse), direction.clone().applyQuaternion(inverse), prismFaces,index);
  assert.equal(path.length, 3);
  const output = path.at(-1).to.clone().sub(path.at(-1).from).normalize().applyQuaternion(rotation);
  assert.ok(Math.abs(direction.angleTo(output) - (2 * incident - Math.PI/3)) < 1e-12);
});

test('violet deviates more than red at the same pose; rotating the prism changes the exit ray', () => {
  const direction = new Vector3(1,.2,0).normalize();
  const origin = new Vector3(-5,-1,0);
  const trace = (wavelength, angle) => {
    const rotation = new Quaternion().setFromEuler(new Euler(.18,angle,-.13));
    const inverse = rotation.clone().invert();
    const path = traceSolid(origin.clone().applyQuaternion(inverse),direction.clone().applyQuaternion(inverse),prismFaces,refractiveIndex(wavelength));
    assert.equal(path.at(-1).medium,'air');
    return path.at(-1).to.clone().sub(path.at(-1).from).normalize().applyQuaternion(rotation);
  };
  const violet = trace(430,-.28), red = trace(660,-.28);
  assert.ok(direction.angleTo(violet) > direction.angleTo(red));
  assert.ok(violet.angleTo(red) > .01);
  assert.ok(trace(530,-.28).angleTo(trace(530,.2)) > .001);
});

test('all internal ray segments remain inside the five planes across a full rotation', () => {
  for (let angle = 0; angle < Math.PI * 2; angle += .08) {
    const inverse = new Quaternion().setFromEuler(new Euler(.18,angle,-.13)).invert();
    const path = traceSolid(new Vector3(-5,-1,0).applyQuaternion(inverse),new Vector3(1,.2,0).normalize().applyQuaternion(inverse),prismFaces,refractiveIndex(430));
    for (const segment of path) {
      assert.ok([...segment.from.toArray(), ...segment.to.toArray()].every(Number.isFinite));
      if (segment.medium === 'glass') for (const point of [segment.from,segment.to]) {
        assert.ok(prismFaces.every(face=>point.dot(face.normal) <= face.offset + 1e-7));
      }
    }
  }
});
