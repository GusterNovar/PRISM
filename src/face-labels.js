import * as THREE from 'three';

import { prismFaces } from './prism-shape.js';

export function createFaceLabels(stage) {
  const labels = prismFaces.map(face => ({
    ...face,
    element: stage.querySelector(`[data-facet="${face.id}"]`),
    line: stage.querySelector(`[data-connector="${face.id}"]`),
  }));
  const projected = new THREE.Vector3();
  const center = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const toCamera = new THREE.Vector3();
  const svg = stage.querySelector('.facet-connectors');
  const clamp = THREE.MathUtils.clamp;
  const fit = (item, width, height) => {
    item.x = clamp(item.x, item.width / 2 + 10, width - item.width / 2 - 10);
    item.y = clamp(item.y, 24, height - 24);
  };

  return function update(group, camera, width, height) {
    svg.setAttribute('viewBox', `0 0 ${width} ${stage.clientHeight}`);
    group.updateMatrixWorld();
    camera.updateMatrixWorld();
    const points = labels.map(label => {
      center.copy(label.center).applyMatrix4(group.matrixWorld);
      projected.copy(center).project(camera);
      if (![projected.x, projected.y, projected.z].every(Number.isFinite)) return null;
      const anchorX = (projected.x * .5 + .5) * width;
      const anchorY = (-projected.y * .5 + .5) * height;
      normal.copy(label.normal).transformDirection(group.matrixWorld);
      const facing = normal.dot(toCamera.copy(camera.position).sub(center)) > 0;
      // Leaders extend outwards from the actual moving face centre.
      projected.copy(center).addScaledVector(normal, .78).project(camera);
      const point = { label, anchorX, anchorY, facing, width: label.element.offsetWidth,
        x: (projected.x * .5 + .5) * width, y: (-projected.y * .5 + .5) * height };
      fit(point, width, height);
      return point;
    }).filter(Boolean);
    // Resolve label collisions in screen space without rotating the text.
    for (let pass = 0; pass < 10; pass++) {
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i], b = points[j];
          const overlapX = (a.width + b.width) / 2 + 12 - Math.abs(a.x - b.x);
          const overlapY = 42 - Math.abs(a.y - b.y);
          if (overlapX > 0 && overlapY > 0) {
            const displacement = overlapY / 2 + 1;
            const sign = a.y <= b.y ? -1 : 1;
            a.y += sign * displacement;
            b.y -= sign * displacement;
            fit(a, width, height); fit(b, width, height);
          }
        }
      }
    }
    for (const point of points) {
      const { element, line } = point.label;
      element.style.transform = `translate3d(${point.x.toFixed(2)}px,${point.y.toFixed(2)}px,0) translate(-50%,-50%)`;
      element.dataset.facing = point.facing ? 'front' : 'back';
      line.setAttribute('x1', point.anchorX.toFixed(2));
      line.setAttribute('y1', point.anchorY.toFixed(2));
      line.setAttribute('x2', point.x.toFixed(2));
      line.setAttribute('y2', point.y.toFixed(2));
      line.setAttribute('stroke', point.label.element.style.getPropertyValue('--facet-color'));
      line.setAttribute('stroke-opacity', point.facing ? '.48' : '.22');
      line.setAttribute('stroke-dasharray', point.facing ? '' : '3 4');
    }
  };
}
