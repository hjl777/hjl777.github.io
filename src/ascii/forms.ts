import heart from './volumes/heart.bin?url';
import capsule from './volumes/capsule.bin?url';
import saddle from './volumes/saddle.bin?url';
import brain from './volumes/brain.bin?url';
import coronary from './volumes/coronary.bin?url';
import eye from './volumes/eye.bin?url';
import type { DrawingId } from '../data';

type Vec3 = [number, number, number];

// How the engine draws one form.
export interface Look {
  solid?: boolean; // false: a bare vessel tree, so red cells carry depth
  lift?: number; // lightens the tone of large smooth surfaces
  groove?: boolean; // marked cells are folds rather than drawn lines
}

export interface Form extends Look {
  // Distance volume: gzip, delta-coded per row. Written by scripts/ascii/bake.mjs.
  url: string;
  dim: Vec3;
  lo: Vec3;
  voxel: number;
  // Rest pose, half height and half width to keep in view, and centre.
  yaw: number;
  pitch: number;
  h: number;
  w: number;
  cen: Vec3;
}

export const FORMS: Record<DrawingId, Form> = {
  heart: {
    url: heart, dim: [106, 139, 79], lo: [-1.0195, -1.0995, -0.8195], voxel: 0.0195,
    yaw: -0.12, pitch: 0.06, h: 1.4, w: 1.08, cen: [0, 0.24, 0],
  },
  brain: {
    url: brain, dim: [122, 104, 88], lo: [-1.1185, -1.0785, -0.7985], voxel: 0.0185,
    yaw: 0.3, pitch: 0.14, h: 1.0, w: 1.18, cen: [0, -0.12, 0], lift: 0.34, groove: true,
  },
  coronary: {
    url: coronary, dim: [110, 126, 99], lo: [-0.6945, -1.0145, -0.7145], voxel: 0.0145,
    yaw: -0.22, pitch: 0.08, h: 0.95, w: 0.92, cen: [0.08, -0.1, 0], solid: false,
  },
  capsule: {
    url: capsule, dim: [151, 100, 48], lo: [-1.419, -0.939, -0.439], voxel: 0.019,
    yaw: 0.3, pitch: 0.12, h: 0.82, w: 1.36, cen: [0, 0, 0],
  },
  saddle: {
    url: saddle, dim: [105, 81, 105], lo: [-1.04, -0.8, -1.04], voxel: 0.02,
    yaw: 0.52, pitch: 0.48, h: 0.92, w: 1.36, cen: [0, 0.02, 0],
  },
  eye: {
    url: eye, dim: [134, 101, 72], lo: [-1.22, -1, -1], voxel: 0.02,
    yaw: 0.2, pitch: 0.1, h: 0.98, w: 1.28, cen: [0.1, 0, -0.3], lift: 0.38,
  },
};

// Where a keyword sits around a form, as fractions of the plate, and which way
// its leader line runs until it meets the drawing.
export interface Slot {
  x: number;
  y: number;
  run: 'left' | 'right' | 'up' | 'down';
}
const at = (x: number, y: number, run: Slot['run']): Slot => ({ x, y, run });

// A phone has no room beside a form, so keywords go to its four corners.
export const CORNERS = [at(0, 0.02, 'down'), at(1, 0.02, 'down'), at(0, 0.97, 'up'), at(1, 0.97, 'up')];

export const SLOTS: Record<DrawingId, Slot[]> = {
  heart: [at(0, 0.36, 'right'), at(1, 0.2, 'left'), at(0, 0.72, 'right'), at(1, 0.8, 'left')],
  brain: [at(0, 0.24, 'right'), at(1, 0.28, 'left'), at(0, 0.6, 'right'), at(1, 0.68, 'left')],
  coronary: [at(0, 0.3, 'right'), at(1, 0.22, 'left'), at(0, 0.66, 'right'), at(1, 0.74, 'left')],
  capsule: [at(0.1, 0.12, 'down'), at(0.4, 0.06, 'down'), at(0.56, 0.94, 'up'), at(0.92, 0.88, 'up')],
  saddle: [at(0.17, 0.08, 'down'), at(0.46, 0.04, 'down'), at(0.36, 0.96, 'up'), at(0.76, 0.96, 'up')],
  eye: [at(0, 0.28, 'right'), at(1, 0.24, 'left'), at(0, 0.86, 'right'), at(1, 0.76, 'left')],
};
