import { Vector3 } from 'three';

// SCHOTT N-BK7 Sellmeier coefficients; wavelength is in micrometres.
// https://media.schott.com/api/public/content/41e799d0bf874807a0bb8e702fbb75b5?v=54856406
export function refractiveIndex(wavelengthNm) {
  const squared = (wavelengthNm / 1000) ** 2;
  return Math.sqrt(1 + 1.03961212 * squared / (squared - .00600069867)
    + .231792344 * squared / (squared - .0200179144)
    + 1.01046945 * squared / (squared - 103.560653));
}

// Normal points against the incoming direction. null means total internal reflection.
export function refract(direction, normal, fromIndex, toIndex) {
  const ratio = fromIndex / toIndex;
  const cosine = Math.max(0, Math.min(1, -direction.dot(normal)));
  const discriminant = 1 - ratio * ratio * (1 - cosine * cosine);
  if (discriminant < 0) return null;
  return direction.clone().multiplyScalar(ratio)
    .addScaledVector(normal, ratio * cosine - Math.sqrt(discriminant)).normalize();
}

function reflectance(direction, normal, fromIndex, toIndex) {
  const incident = Math.max(0, Math.min(1, -direction.dot(normal)));
  const sineSquared = (fromIndex / toIndex) ** 2 * (1 - incident * incident);
  if (sineSquared >= 1) return 1;
  const transmitted = Math.sqrt(1 - sineSquared);
  const s = (fromIndex * incident - toIndex * transmitted) / (fromIndex * incident + toIndex * transmitted);
  const p = (toIndex * incident - fromIndex * transmitted) / (toIndex * incident + fromIndex * transmitted);
  return (s * s + p * p) / 2;
}

function nextSurface(origin, direction, faces) {
  let nearest = Infinity, normal;
  for (const face of faces) {
    const denominator = direction.dot(face.normal);
    if (Math.abs(denominator) < 1e-10) continue;
    const distance = (face.offset - origin.dot(face.normal)) / denominator;
    if (distance <= 1e-7 || distance >= nearest) continue;
    const point = origin.clone().addScaledVector(direction, distance);
    if (faces.some(boundary => point.dot(boundary.normal) > boundary.offset + 1e-7)) continue;
    nearest = distance;
    normal = face.normal;
  }
  return normal ? { point: origin.clone().addScaledVector(direction, nearest), normal } : null;
}

// Trace the primary transmitted ray, retaining all total internal reflections.
// Partial reflected branches and volumetric scattering are deliberately omitted.
export function traceSolid(origin, direction, faces, index, exitLength = 8) {
  const entry = nextSurface(origin, direction, faces);
  if (!entry) return [{ from: origin.clone(), to: origin.clone().addScaledVector(direction, exitLength), energy: 1, medium: 'air' }];
  const segments = [{ from: origin.clone(), to: entry.point, energy: 1, medium: 'air' }];
  let energy = 1 - reflectance(direction, entry.normal, 1, index);
  let currentDirection = refract(direction, entry.normal, 1, index);
  if (!currentDirection) return segments;
  let position = entry.point;
  for (let bounce = 0; bounce < 12; bounce++) {
    const surface = nextSurface(position, currentDirection, faces);
    if (!surface) break;
    segments.push({ from: position, to: surface.point, energy, medium: 'glass' });
    const inwardNormal = surface.normal.clone().negate();
    const exitDirection = refract(currentDirection, inwardNormal, index, 1);
    if (exitDirection) {
      energy *= 1 - reflectance(currentDirection, inwardNormal, index, 1);
      segments.push({ from: surface.point, to: surface.point.clone().addScaledVector(exitDirection, exitLength), energy, medium: 'air' });
      break;
    }
    currentDirection = currentDirection.clone().reflect(surface.normal).normalize();
    position = surface.point;
  }
  return segments;
}

// Keep the parallel slab regression checks independent of the triangular prism.
export function traceCube(origin, direction, halfSide, index, exitLength = 8) {
  const faces = [];
  for (const axis of ['x','y','z']) for (const sign of [-1,1]) {
    const normal = new Vector3(); normal[axis] = sign;
    faces.push({ normal, offset: halfSide });
  }
  return traceSolid(origin,direction,faces,index,exitLength);
}
