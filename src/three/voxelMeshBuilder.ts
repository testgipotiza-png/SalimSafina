import * as THREE from 'three';
import { ChunkGeometryData, ChunkMeshBuffers } from './voxelEngine';

function buildBufferGeometry(buf: ChunkMeshBuffers): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(buf.positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(buf.uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
  geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export interface ChunkMeshPair {
  group: THREE.Group;
  opaqueMesh: THREE.Mesh | null;
  translucentMesh: THREE.Mesh | null;
}

export function createChunkMeshPair(
  data: ChunkGeometryData,
  opaqueMat: THREE.Material,
  translucentMat: THREE.Material,
  castShadows = true,
): ChunkMeshPair {
  const group = new THREE.Group();
  group.userData.cx = data.cx;
  group.userData.cz = data.cz;

  let opaqueMesh: THREE.Mesh | null = null;
  let translucentMesh: THREE.Mesh | null = null;

  if (data.opaque.indexCount > 0) {
    const geo = buildBufferGeometry(data.opaque);
    opaqueMesh = new THREE.Mesh(geo, opaqueMat);
    opaqueMesh.castShadow = castShadows;
    opaqueMesh.receiveShadow = true;
    opaqueMesh.userData.interactiveType = 'voxel_chunk';
    opaqueMesh.userData.cx = data.cx;
    opaqueMesh.userData.cz = data.cz;
    group.add(opaqueMesh);
  }

  if (data.translucent.indexCount > 0) {
    const geo = buildBufferGeometry(data.translucent);
    translucentMesh = new THREE.Mesh(geo, translucentMat);
    translucentMesh.receiveShadow = true;
    translucentMesh.renderOrder = 2;
    translucentMesh.userData.interactiveType = 'voxel_translucent';
    translucentMesh.userData.cx = data.cx;
    translucentMesh.userData.cz = data.cz;
    group.add(translucentMesh);
  }

  return { group, opaqueMesh, translucentMesh };
}

export function disposeChunkMeshPair(pair: ChunkMeshPair) {
  if (pair.opaqueMesh) {
    pair.opaqueMesh.geometry.dispose();
  }
  if (pair.translucentMesh) {
    pair.translucentMesh.geometry.dispose();
  }
}
