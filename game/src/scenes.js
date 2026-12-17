// Scene catalogue for Harbor Lights Duo.
// Every scene is painted twice from one shared painter; the right-hand
// panel flips a handful of details. Each difference below names the
// hotspot a player may click, in panel coordinates (560 x 420).

export const PANEL_WIDTH = 560;
export const PANEL_HEIGHT = 420;

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor Dawn',
    subtitle: 'Scene 1 · warm-up tide',
    accent: '#ffb454',
    differences: [
      { id: 'sun', x: 104, y: 74, r: 44, label: 'the rising sun' },
      { id: 'cloud', x: 392, y: 62, r: 40, label: 'a dawn cloud' },
      { id: 'bird', x: 288, y: 96, r: 32, label: 'a gull in flight' },
      { id: 'window', x: 82, y: 214, r: 30, label: 'a cottage window' },
      { id: 'flag', x: 186, y: 172, r: 34, label: 'the harbour flag' },
      { id: 'sail', x: 238, y: 262, r: 44, label: 'the fishing sail' },
      { id: 'lighthouse', x: 473, y: 228, r: 48, label: 'the lighthouse bands' },
      { id: 'lamp', x: 512, y: 300, r: 34, label: 'the pier lamp' },
      { id: 'barrel', x: 356, y: 362, r: 36, label: 'a dockside barrel' },
    ],
  },
  {
    id: 'market',
    name: 'Market Square at Noon',
    subtitle: 'Scene 2 · the busy hour',
    accent: '#ff7a59',
    differences: [
      { id: 'clock', x: 280, y: 78, r: 38, label: 'the tower clock' },
      { id: 'bunting', x: 126, y: 152, r: 40, label: 'a bunting pennant' },
      { id: 'awning', x: 106, y: 232, r: 44, label: 'the bakery awning' },
      { id: 'shutters', x: 452, y: 168, r: 34, label: 'the blue shutters' },
      { id: 'umbrella', x: 420, y: 252, r: 44, label: 'the cafe umbrella' },
      { id: 'fruit', x: 150, y: 316, r: 42, label: 'the fruit crates' },
      { id: 'fountain', x: 286, y: 300, r: 46, label: 'the fountain jet' },
      { id: 'duck', x: 330, y: 348, r: 30, label: 'a fountain duck' },
      { id: 'sign', x: 486, y: 316, r: 34, label: 'the shop sign' },
      { id: 'apples', x: 56, y: 150, r: 36, label: 'apples in the tree' },
    ],
  },
  {
    id: 'observatory',
    name: 'Observatory Night',
    subtitle: 'Scene 3 · the quiet hunt',
    accent: '#8fd0ff',
    differences: [
      { id: 'moon', x: 478, y: 70, r: 42, label: 'the moon' },
      { id: 'comet', x: 150, y: 66, r: 44, label: 'a passing comet' },
      { id: 'planet', x: 322, y: 96, r: 36, label: 'the ringed planet' },
      { id: 'stars', x: 238, y: 150, r: 38, label: 'a star cluster' },
      { id: 'dome', x: 150, y: 208, r: 48, label: 'the observatory dome' },
      { id: 'telescope', x: 238, y: 236, r: 42, label: 'the brass telescope' },
      { id: 'cabin', x: 420, y: 272, r: 40, label: 'the cabin window' },
      { id: 'wreath', x: 466, y: 322, r: 32, label: 'the door wreath' },
      { id: 'pathlamp', x: 322, y: 338, r: 34, label: 'a path lamp' },
      { id: 'snowpine', x: 64, y: 300, r: 44, label: 'snow on the pine' },
    ],
  },
];

export function sceneByIndex(index) {
  return SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
}

export function totalDifferences() {
  return SCENES.reduce((sum, scene) => sum + scene.differences.length, 0);
}
