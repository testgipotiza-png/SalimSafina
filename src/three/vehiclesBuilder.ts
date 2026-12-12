import * as THREE from 'three';
import { CustomVehicleModel } from '../types/game';
import {
  createBrushedMetalMaterial,
  createClearcoatMaterial,
} from './materials';

export type ExtendedVehicleKind =
  | CustomVehicleModel['chassis']
  | 'sedan'
  | 'family_car'
  | 'taxi'
  | 'sports_car'
  | 'ev_car'
  | 'ambulance'
  | 'garbage_truck'
  | 'school_bus'
  | 'bulldozer'
  | 'dump_truck'
  | 'mixer'
  | 'loader'
  | 'roller'
  | 'train'
  | 'speedboat'
  | 'boat'
  | 'submarine'
  | 'motorcycle'
  | 'crane_truck'
  | 'jeep';

function createShadowDisc(shadowTex: THREE.Texture, radius = 1.5): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = 0.025;
  return m;
}

function addWheelPair(
  parent: THREE.Group,
  wheelMeshes: THREE.Object3D[],
  zPos: number,
  xSpread: number,
  radius: number,
  width: number,
  rubberMat: THREE.Material,
  rimMat: THREE.Material,
) {
  const xs = xSpread === 0 ? [0] : [-xSpread, xSpread];
  xs.forEach((wx) => {
    const wg = new THREE.Group();
    wg.position.set(wx, radius, zPos);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 18), rubberMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.54, radius * 0.54, width + 0.02, 12), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width + 0.04, 8), rubberMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    parent.add(wg);
    wheelMeshes.push(wg);
  });
}

function addTracks(
  parent: THREE.Group,
  xSpread: number,
  length: number,
  rubberMat: THREE.Material,
  metalMat: THREE.Material,
) {
  [-xSpread, xSpread].forEach((tx) => {
    const track = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, length, 6, 12), rubberMat);
    track.rotation.x = Math.PI / 2;
    track.position.set(tx, 0.34, 0);
    track.castShadow = true;
    parent.add(track);
    [-length * 0.42, 0, length * 0.42].forEach((rz) => {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.28, 10), metalMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(tx, 0.34, rz);
      parent.add(roller);
    });
  });
}

export function buildDetailedVehicleMesh(
  vehicle: CustomVehicleModel,
  shadowTex: THREE.Texture,
  explicitKind?: ExtendedVehicleKind,
): THREE.Group {
  const g = new THREE.Group();
  const kind: ExtendedVehicleKind = explicitKind ?? vehicle.chassis;
  g.userData.interactiveType = 'vehicle';
  g.userData.vehicleKind = kind;
  g.userData.ruName = vehicle.name;
  g.userData.kzName = vehicle.name;
  g.add(createShadowDisc(shadowTex, kind === 'bus' || kind === 'train' || kind === 'fire_truck' ? 1.85 : 1.55));

  const mainMat = createClearcoatMaterial(new THREE.Color(vehicle.colorHex).getHex(), 0.32, 0.2);
  const accentMat = createClearcoatMaterial(new THREE.Color(vehicle.accentHex).getHex(), 0.28, 0.24);
  const metalMat = createBrushedMetalMaterial('#CBD5E1', 0.28);
  const darkMetal = createBrushedMetalMaterial('#475569', 0.38);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1,
    transparent: true,
    opacity: 0.54,
  });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.0,
  });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.85,
  });
  const wheelMeshes: THREE.Object3D[] = [];

  if (kind === 'motorcycle') {
    addWheelPair(g, wheelMeshes, 0.72, 0, 0.34, 0.18, rubberMat, accentMat);
    addWheelPair(g, wheelMeshes, -0.72, 0, 0.34, 0.2, rubberMat, accentMat);
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.68), darkMetal);
    engine.position.set(0, 0.46, 0);
    engine.castShadow = true;
    g.add(engine);
    const bodyShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.92, 8, 12), mainMat);
    bodyShell.rotation.x = Math.PI / 2;
    bodyShell.position.set(0, 0.76, 0.02);
    bodyShell.castShadow = true;
    g.add(bodyShell);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.62), rubberMat);
    seat.position.set(0, 0.84, -0.25);
    g.add(seat);
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.74, 8), metalMat);
    fork.position.set(0, 0.68, 0.64);
    fork.rotation.x = -0.34;
    g.add(fork);
    const handlebars = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.74, 8), darkMetal);
    handlebars.rotation.z = Math.PI / 2;
    handlebars.position.set(0, 1.04, 0.52);
    g.add(handlebars);
    const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.06), glassMat);
    windscreen.position.set(0, 1.08, 0.66);
    windscreen.rotation.x = -0.45;
    g.add(windscreen);
    const frontLamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), headlightMat);
    frontLamp.position.set(0, 0.84, 0.84);
    const tailLamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.08), tailLightMat);
    tailLamp.position.set(0, 0.78, -0.84);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.76, 8), metalMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.22, 0.36, -0.46);
    g.add(frontLamp, tailLamp, exhaust);
    g.userData.wheels = wheelMeshes;
    return g;
  }

  if (kind === 'helicopter') {
    const fuse = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 14), mainMat);
    fuse.scale.set(0.95, 0.92, 1.45);
    fuse.position.set(0, 1.05, 0.15);
    fuse.castShadow = true;
    g.add(fuse);

    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.66, 14, 12), glassMat);
    bubble.scale.set(0.9, 0.82, 1.05);
    bubble.position.set(0, 1.12, 0.56);
    g.add(bubble);

    const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 1.85, 10), accentMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 1.12, -1.25);
    tailBoom.castShadow = true;
    g.add(tailBoom);

    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 0.45), accentMat);
    tailFin.position.set(0, 1.4, -2.05);
    g.add(tailFin);

    [-0.58, 0.58].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 1.9, 6, 8), darkMetal);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.12, 0.1);
      g.add(skid);
      [-0.45, 0.45].forEach((sz) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), darkMetal);
        strut.position.set(sx * 0.82, 0.34, sz);
        strut.rotation.z = sx < 0 ? -0.35 : 0.35;
        g.add(strut);
      });
    });

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 1.88, 0.12);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 10), darkMetal);
    mainRotor.add(mast);
    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.85), metalMat);
      blade.rotation.y = (b * Math.PI) / 2;
      blade.position.set(Math.sin(blade.rotation.y) * 0.92, 0.08, Math.cos(blade.rotation.y) * 0.92);
      mainRotor.add(blade);
    }
    g.add(mainRotor);
    g.userData.mainRotor = mainRotor;

    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.14, 1.42, -2.1);
    for (let b = 0; b < 2; b++) {
      const tb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, 0.09), hazardYellowMat());
      tb.rotation.x = (b * Math.PI) / 2;
      tailRotor.add(tb);
    }
    g.add(tailRotor);
    g.userData.tailRotor = tailRotor;
    return g;
  }

  if (kind === 'plane') {
    const fuse = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 2.2, 10, 16), mainMat);
    fuse.rotation.x = Math.PI / 2;
    fuse.position.set(0, 0.92, 0);
    fuse.castShadow = true;
    g.add(fuse);

    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), glassMat);
    cockpit.scale.set(0.95, 0.72, 1.4);
    cockpit.position.set(0, 1.26, 0.45);
    g.add(cockpit);

    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.11, 0.92), accentMat);
    mainWing.position.set(0, 0.88, 0.12);
    mainWing.castShadow = true;
    g.add(mainWing);

    const tailV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.56), accentMat);
    tailV.position.set(0, 1.36, -1.2);
    g.add(tailV);
    const tailH = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.44), accentMat);
    tailH.position.set(0, 1.05, -1.25);
    g.add(tailH);

    const propGroup = new THREE.Group();
    propGroup.position.set(0, 0.92, 1.56);
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.28, 12), accentMat);
    spinner.rotation.x = Math.PI / 2;
    propGroup.add(spinner);
    const propBlade1 = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.12, 0.04), darkMetal);
    const propBlade2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.28, 0.04), darkMetal);
    propGroup.add(propBlade1, propBlade2);
    g.add(propGroup);
    g.userData.propeller = propGroup;

    addWheelPair(g, wheelMeshes, 0.5, 0.68, 0.22, 0.16, rubberMat, metalMat);
    addWheelPair(g, wheelMeshes, -1.0, 0, 0.16, 0.14, rubberMat, metalMat);
    g.userData.wheels = wheelMeshes;
    return g;
  }

  if (kind === 'boat' || kind === 'speedboat' || kind === 'submarine') {
    if (kind === 'submarine') {
      const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1.9, 10, 16), mainMat);
      hull.rotation.z = Math.PI / 2;
      hull.rotation.y = Math.PI / 2;
      hull.position.y = 0.85;
      hull.castShadow = true;
      g.add(hull);
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.65, 12), accentMat);
      tower.position.set(0, 1.65, 0);
      g.add(tower);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), glassMat);
      dome.position.set(0, 1.35, 0.72);
      g.add(dome);
      const peri = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), metalMat);
      peri.position.set(0, 2.05, 0);
      g.add(peri);
    } else {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.56, 2.8), mainMat);
      hull.position.y = 0.36;
      hull.castShadow = true;
      g.add(hull);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.15, 4), mainMat);
      bow.rotation.x = Math.PI / 2;
      bow.rotation.z = Math.PI / 4;
      bow.position.set(0, 0.36, 1.85);
      g.add(bow);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 2.1), accentMat);
      deck.position.set(0, 0.68, -0.1);
      g.add(deck);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.42, 0.12), glassMat);
      shield.position.set(0, 0.92, 0.65);
      shield.rotation.x = -0.35;
      g.add(shield);
    }
    const prop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.08), metalMat);
    prop.position.set(0, 0.4, -1.52);
    g.add(prop);
    g.userData.propeller = prop;
    return g;
  }

  if (kind === 'train') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.28, 3.2), darkMetal);
    frame.position.y = 0.42;
    g.add(frame);
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 1.85, 16), mainMat);
    boiler.rotation.x = Math.PI / 2;
    boiler.position.set(0, 1.05, 0.4);
    boiler.castShadow = true;
    g.add(boiler);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.34, 1.18, 1.05), mainMat);
    cab.position.set(0, 1.14, -0.92);
    cab.castShadow = true;
    g.add(cab);
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, 1.2), accentMat);
    cabRoof.position.set(0, 1.78, -0.92);
    g.add(cabRoof);
    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.55), glassMat);
    cabWin.position.set(0, 1.32, -0.92);
    g.add(cabWin);
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.68, 12), darkMetal);
    funnel.position.set(0, 1.78, 1.0);
    g.add(funnel);
    const cowcatcher = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 4), accentMat);
    cowcatcher.rotation.x = Math.PI / 2;
    cowcatcher.rotation.z = Math.PI / 4;
    cowcatcher.position.set(0, 0.42, 1.72);
    g.add(cowcatcher);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), headlightMat);
    lamp.position.set(0, 1.25, 1.38);
    g.add(lamp);
    addWheelPair(g, wheelMeshes, -1.0, 0.68, 0.34, 0.18, rubberMat, accentMat);
    addWheelPair(g, wheelMeshes, 0.05, 0.68, 0.34, 0.18, rubberMat, accentMat);
    addWheelPair(g, wheelMeshes, 0.95, 0.68, 0.28, 0.16, rubberMat, accentMat);
    g.userData.wheels = wheelMeshes;
    return g;
  }

  if (kind === 'excavator') {
    addTracks(g, 0.88, 1.85, rubberMat, metalMat);
    const turret = new THREE.Group();
    turret.position.set(0, 0.62, 0);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 1.8), mainMat);
    deck.position.y = 0.21;
    deck.castShadow = true;
    turret.add(deck);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 1.05), accentMat);
    cab.position.set(-0.28, 0.88, 0.15);
    cab.castShadow = true;
    turret.add(cab);
    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 1.08), glassMat);
    cabWin.position.set(-0.28, 0.94, 0.18);
    turret.add(cabWin);
    const engineRear = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 0.72), darkMetal);
    engineRear.position.set(0, 0.56, -0.58);
    turret.add(engineRear);

    // Articulated Boom -> Stick -> Bucket!
    const boomPivot = new THREE.Group();
    boomPivot.position.set(0.32, 0.42, 0.55);
    const boomBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.28), mainMat);
    boomBeam.position.set(0, 0.65, 0.45);
    boomBeam.rotation.x = 0.62;
    boomBeam.castShadow = true;
    boomPivot.add(boomBeam);

    const stickPivot = new THREE.Group();
    stickPivot.position.set(0, 1.25, 0.95);
    const stickBeam = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.15, 0.22), accentMat);
    stickBeam.position.set(0, -0.45, 0.36);
    stickBeam.rotation.x = -0.68;
    stickPivot.add(stickBeam);

    const bucket = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.48, 0.62), darkMetal);
    bucket.position.set(0, -0.92, 0.68);
    bucket.rotation.x = 0.35;
    bucket.castShadow = true;
    stickPivot.add(bucket);

    boomPivot.add(stickPivot);
    turret.add(boomPivot);
    g.add(turret);
    g.userData.turret = turret;
    g.userData.boomPivot = boomPivot;
    g.userData.stickPivot = stickPivot;
    return g;
  }

  if (kind === 'bulldozer' || kind === 'loader') {
    if (kind === 'bulldozer') {
      addTracks(g, 0.86, 1.75, rubberMat, metalMat);
    } else {
      addWheelPair(g, wheelMeshes, -0.82, 0.86, 0.42, 0.3, rubberMat, accentMat);
      addWheelPair(g, wheelMeshes, 0.78, 0.86, 0.42, 0.3, rubberMat, accentMat);
      g.userData.wheels = wheelMeshes;
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.68, 1.95), mainMat);
    body.position.set(0, 0.78, -0.15);
    body.castShadow = true;
    g.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.82, 0.98), glassMat);
    cab.position.set(0, 1.48, -0.25);
    g.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 1.1), accentMat);
    roof.position.set(0, 1.92, -0.25);
    g.add(roof);

    const bladeGroup = new THREE.Group();
    bladeGroup.position.set(0, 0.55, 1.25);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, kind === 'bulldozer' ? 0.78 : 0.62, kind === 'bulldozer' ? 0.24 : 0.68),
      kind === 'bulldozer' ? darkMetal : accentMat,
    );
    blade.castShadow = true;
    bladeGroup.add(blade);
    [-0.65, 0.65].forEach((ax) => {
      const pushArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.05), mainMat);
      pushArm.position.set(ax, 0, -0.52);
      bladeGroup.add(pushArm);
    });
    g.add(bladeGroup);
    g.userData.bladeGroup = bladeGroup;
    addLights(g, 0.86, 0.88, -1.16, headlightMat, tailLightMat);
    return g;
  }

  if (kind === 'roller') {
    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.72, 1.45), mainMat);
    rearBody.position.set(0, 0.82, -0.65);
    rearBody.castShadow = true;
    g.add(rearBody);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.82, 0.9), glassMat);
    cab.position.set(0, 1.54, -0.65);
    g.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 1.02), accentMat);
    roof.position.set(0, 1.98, -0.65);
    g.add(roof);
    addWheelPair(g, wheelMeshes, -0.82, 0.76, 0.42, 0.28, rubberMat, accentMat);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.65, 18), metalMat);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(0, 0.56, 0.92);
    drum.castShadow = true;
    g.add(drum);
    wheelMeshes.push(drum);
    g.userData.wheels = wheelMeshes;
    addLights(g, 0.15, 1.02, -1.38, headlightMat, tailLightMat);
    return g;
  }

  if (kind === 'tractor') {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.65, 1.35), mainMat);
    hood.position.set(0, 0.82, 0.68);
    hood.castShadow = true;
    g.add(hood);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.62, 8), darkMetal);
    stack.position.set(0.28, 1.35, 0.98);
    g.add(stack);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.95, 0.95), glassMat);
    cab.position.set(0, 1.35, -0.35);
    g.add(cab);
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.14, 1.1), accentMat);
    cabRoof.position.set(0, 1.88, -0.35);
    g.add(cabRoof);
    addWheelPair(g, wheelMeshes, 0.92, 0.66, 0.3, 0.22, rubberMat, accentMat);
    addWheelPair(g, wheelMeshes, -0.58, 0.82, 0.54, 0.34, rubberMat, accentMat);
    g.userData.wheels = wheelMeshes;
    addLights(g, 1.36, 0.88, -0.92, headlightMat, tailLightMat);
    return g;
  }

  if (kind === 'mixer' || kind === 'dump_truck' || kind === 'garbage_truck') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.38, 3.0), darkMetal);
    chassis.position.y = 0.52;
    chassis.castShadow = true;
    g.add(chassis);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.44, 1.05, 0.95), mainMat);
    cab.position.set(0, 1.15, 0.96);
    cab.castShadow = true;
    g.add(cab);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.52, 0.14), glassMat);
    windshield.position.set(0, 1.28, 1.42);
    g.add(windshield);

    if (kind === 'mixer') {
      const drumGroup = new THREE.Group();
      drumGroup.position.set(0, 1.22, -0.45);
      drumGroup.rotation.x = 0.24;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.72, 1.65, 16), accentMat);
      drum.rotation.x = Math.PI / 2;
      drum.castShadow = true;
      drumGroup.add(drum);
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.08, 8, 18), mainMat);
      drumGroup.add(stripe);
      g.add(drumGroup);
      g.userData.mixerDrum = drumGroup;
    } else if (kind === 'dump_truck') {
      const bedPivot = new THREE.Group();
      bedPivot.position.set(0, 0.72, -1.35);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.82, 1.85), accentMat);
      bed.position.set(0, 0.42, 0.88);
      bed.castShadow = true;
      bedPivot.add(bed);
      const sand = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.92 }));
      sand.scale.set(1.05, 0.52, 1.2);
      sand.position.set(0, 0.82, 0.88);
      bedPivot.add(sand);
      g.add(bedPivot);
      g.userData.dumpBed = bedPivot;
    } else {
      const compactor = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.18, 1.92), accentMat);
      compactor.position.set(0, 1.25, -0.52);
      compactor.castShadow = true;
      g.add(compactor);
    }

    addWheelPair(g, wheelMeshes, 0.98, 0.82, 0.36, 0.24, rubberMat, metalMat);
    addWheelPair(g, wheelMeshes, -0.25, 0.82, 0.36, 0.24, rubberMat, metalMat);
    addWheelPair(g, wheelMeshes, -1.05, 0.82, 0.36, 0.24, rubberMat, metalMat);
    g.userData.wheels = wheelMeshes;
    addLights(g, 1.48, 0.78, -1.5, headlightMat, tailLightMat);
    return g;
  }

  if (kind === 'fire_truck' || kind === 'ambulance' || kind === 'bus' || kind === 'school_bus') {
    const bodyLen = kind === 'bus' || kind === 'school_bus' || kind === 'fire_truck' ? 3.25 : 2.75;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.54, 1.15, bodyLen), mainMat);
    body.position.y = 0.96;
    body.castShadow = true;
    g.add(body);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.22, bodyLen - 0.1), accentMat);
    stripe.position.y = 0.72;
    g.add(stripe);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.52, 0.12), glassMat);
    windshield.position.set(0, 1.22, bodyLen * 0.5);
    g.add(windshield);

    [-0.78, 0.78].forEach((wx) => {
      const sideWins = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, bodyLen * 0.65), glassMat);
      sideWins.position.set(wx, 1.22, -0.1);
      g.add(sideWins);
    });

    if (kind === 'fire_truck') {
      const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 2.35), metalMat);
      ladder.position.set(0, 1.66, -0.35);
      ladder.rotation.x = -0.18;
      g.add(ladder);
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.4 }),
      );
      beacon.position.set(0, 1.66, 1.15);
      g.add(beacon);
    } else if (kind === 'ambulance') {
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.46), tailLightMat);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.16), tailLightMat);
      [-0.79, 0.79].forEach((cx) => {
        const ch = crossH.clone();
        const cv = crossV.clone();
        ch.position.set(cx, 0.95, -0.35);
        cv.position.set(cx, 0.95, -0.35);
        g.add(ch, cv);
      });
    }

    addWheelPair(g, wheelMeshes, bodyLen * 0.34, 0.82, 0.35, 0.24, rubberMat, metalMat);
    addWheelPair(g, wheelMeshes, -bodyLen * 0.34, 0.82, 0.35, 0.24, rubberMat, metalMat);
    g.userData.wheels = wheelMeshes;
    addLights(g, bodyLen * 0.5, 0.7, -bodyLen * 0.5, headlightMat, tailLightMat);
    return g;
  }

  if (kind === 'tower_crane') {
    addWheelPair(g, wheelMeshes, 0.92, 0.84, 0.36, 0.25, rubberMat, accentMat);
    addWheelPair(g, wheelMeshes, -0.92, 0.84, 0.36, 0.25, rubberMat, accentMat);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 2.7), mainMat);
    deck.position.y = 0.62;
    deck.castShadow = true;
    g.add(deck);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.78, 0.9), mainMat);
    cab.position.set(0, 1.2, 0.82);
    g.add(cab);
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.1, 0.28), accentMat);
    mast.position.set(0, 1.85, -0.4);
    g.add(mast);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 2.55), accentMat);
    boom.position.set(0, 2.95, 0.45);
    g.add(boom);
    g.userData.wheels = wheelMeshes;
    return g;
  }

  // City Cars, Police Cruiser, Taxi, Sports Car, EV, Race Car (distinct multi-part body!)
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 2.65), mainMat);
  lowerBody.position.y = 0.58;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  g.add(lowerBody);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.22, 0.92), mainMat);
  hood.position.set(0, 0.88, 0.76);
  hood.rotation.x = 0.1;
  g.add(hood);

  const cabinLen = kind === 'family_car' || kind === 'police_car' ? 1.38 : 1.08;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.62, cabinLen), kind === 'police_car' ? createClearcoatMaterial(0xf8fafc, 0.2, 0.2) : mainMat);
  cabin.position.set(0, 1.14, -0.15);
  cabin.castShadow = true;
  g.add(cabin);

  // Driver interior steering wheel + dashboard accent visible through windshield
  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 12), darkMetal);
  steeringWheel.position.set(-0.28, 1.02, 0.22);
  steeringWheel.rotation.x = 0.45;
  g.add(steeringWheel);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.46, 0.14), glassMat);
  windshield.position.set(0, 1.16, 0.42);
  windshield.rotation.x = -0.32;
  g.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.42, 0.12), glassMat);
  rearGlass.position.set(0, 1.16, -0.68);
  rearGlass.rotation.x = 0.35;
  g.add(rearGlass);

  const bumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 1.32, 6, 10), accentMat);
  bumper.rotation.z = Math.PI / 2;
  bumper.position.set(0, 0.44, 1.34);
  g.add(bumper);

  if (kind === 'race_car' || kind === 'sports_car') {
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.34), accentMat);
    spoiler.position.set(0, 1.08, -1.24);
    g.add(spoiler);
  }
  if (kind === 'taxi') {
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.24), headlightMat);
    sign.position.set(0, 1.54, -0.1);
    g.add(sign);
  }
  if (kind === 'police_car') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.2 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 1.2 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 0.26), darkMetal);
    bar.position.set(0, 1.48, -0.1);
    const rPod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.24), redMat);
    rPod.position.set(-0.28, 1.56, -0.1);
    const bPod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.24), blueMat);
    bPod.position.set(0.28, 1.56, -0.1);
    g.add(bar, rPod, bPod);
    g.userData.sirenLights = { redMat, blueMat };
    g.userData.isPoliceCar = true;
  }

  addWheelPair(g, wheelMeshes, 0.84, 0.82, 0.34, 0.24, rubberMat, accentMat);
  addWheelPair(g, wheelMeshes, -0.84, 0.82, 0.34, 0.24, rubberMat, accentMat);
  g.userData.wheels = wheelMeshes;
  addLights(g, 1.34, 0.64, -1.34, headlightMat, tailLightMat);

  return g;
}

function hazardYellowMat() {
  return createClearcoatMaterial(0xfacc15, 0.25, 0.22);
}

function addLights(
  g: THREE.Group,
  frontZ: number,
  y: number,
  rearZ: number,
  headMat: THREE.Material,
  tailMat: THREE.Material,
) {
  [-0.48, 0.48].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), headMat);
    hl.position.set(lx, y, frontZ);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), tailMat);
    tl.position.set(lx, y, rearZ);
    g.add(tl);
  });
}

export function updateVehicleSubAnimations(vehicle: THREE.Group, elapsed: number, dt: number) {
  const mainRotor = vehicle.userData.mainRotor as THREE.Object3D | undefined;
  const tailRotor = vehicle.userData.tailRotor as THREE.Object3D | undefined;
  const prop = vehicle.userData.propeller as THREE.Object3D | undefined;
  const mixerDrum = vehicle.userData.mixerDrum as THREE.Object3D | undefined;
  const boomPivot = vehicle.userData.boomPivot as THREE.Object3D | undefined;
  const stickPivot = vehicle.userData.stickPivot as THREE.Object3D | undefined;
  const dumpBed = vehicle.userData.dumpBed as THREE.Object3D | undefined;

  if (mainRotor) mainRotor.rotation.y += dt * 16;
  if (tailRotor) tailRotor.rotation.x += dt * 22;
  if (prop) prop.rotation.z += dt * 18;
  if (mixerDrum) mixerDrum.rotation.z += dt * 2.4;

  const workActive =
    typeof vehicle.userData.workUntil === 'number' && vehicle.userData.workUntil > Date.now();
  if (boomPivot && stickPivot) {
    if (workActive) {
      boomPivot.rotation.x = Math.sin(elapsed * 4.5) * 0.28;
      stickPivot.rotation.x = -0.35 + Math.cos(elapsed * 4.5) * 0.35;
    } else {
      boomPivot.rotation.x = THREE.MathUtils.damp(boomPivot.rotation.x, Math.sin(elapsed * 1.4) * 0.06, 6, dt);
      stickPivot.rotation.x = THREE.MathUtils.damp(stickPivot.rotation.x, 0, 6, dt);
    }
  }
  if (dumpBed) {
    dumpBed.rotation.x = THREE.MathUtils.damp(dumpBed.rotation.x, workActive ? -0.58 : 0, 6, dt);
  }
}
