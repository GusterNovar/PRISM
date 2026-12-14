import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

const radius = 1.45;
const halfDepth = 1.05;
const top = new Vector3(0, radius, 0);
const left = new Vector3(-Math.sqrt(3) * radius / 2, -radius / 2, 0);
const right = new Vector3(Math.sqrt(3) * radius / 2, -radius / 2, 0);
const atDepth = (point, depth) => new Vector3(point.x, point.y, depth);
const side = (a, b) => [atDepth(a,-halfDepth), atDepth(b,-halfDepth), atDepth(b,halfDepth), atDepth(a,halfDepth)];

// Rendering, picking, label anchors and optical tracing share these exact five planes.
export const prismFaces = [
  { id: 'projects', label: 'Work', color: '#b9a0fa', normal: new Vector3(-Math.sqrt(3)/2,.5,0), offset: radius/2, vertices: side(top,left) },
  { id: 'research', label: 'Research', color: '#91dce8', normal: new Vector3(Math.sqrt(3)/2,.5,0), offset: radius/2, vertices: side(right,top) },
  { id: 'recognition', label: 'Recognition', color: '#f6c574', normal: new Vector3(0,-1,0), offset: radius/2, vertices: side(left,right) },
  { id: 'education', label: 'Education', color: '#c29cfa', normal: new Vector3(0,0,1), offset: halfDepth, vertices: [top,left,right].map(point=>atDepth(point,halfDepth)) },
  { id: 'internship', label: 'Internship', color: '#99d2b2', normal: new Vector3(0,0,-1), offset: halfDepth, vertices: [top,right,left].map(point=>atDepth(point,-halfDepth)) },
].map(face=>({ ...face, center: face.normal.clone().multiplyScalar(face.offset) }));

export function createPrismGeometry() {
  const geometry = new BufferGeometry();
  const positions = [], normals = [];
  prismFaces.forEach((face, index) => {
    const vertices = [...face.vertices];
    const winding = vertices[1].clone().sub(vertices[0]).cross(vertices[2].clone().sub(vertices[0]));
    if (winding.dot(face.normal) < 0) vertices.reverse();
    const start = positions.length / 3;
    for (let triangle = 1; triangle < vertices.length - 1; triangle++) {
      for (const point of [vertices[0],vertices[triangle],vertices[triangle+1]]) {
        positions.push(...point.toArray()); normals.push(...face.normal.toArray());
      }
    }
    geometry.addGroup(start, positions.length / 3 - start, index);
  });
  geometry.setAttribute('position', new Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals,3));
  geometry.computeBoundingSphere();
  return geometry;
}
