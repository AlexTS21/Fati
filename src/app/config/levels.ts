export interface Item { name: string; icon: string }
export interface Level { id: number; name: string; icon: string; route: string; x: number; y: number; items: Item[] }
export const LEVELS: Level[] = [
  { id: 1, name: '1', icon: '', route: '/level1', x: 12, y: 55.5, items: [{ name: 'FLOUR', icon: '🌾' }] },
  { id: 2, name: '2', icon: '', route: '/level2', x: 26.5, y: 31, items: [{ name: 'MILK', icon: '🥛' }]},
  { id: 3, name: '3', icon: '', route: '/level3', x: 56.8, y: 63.4, items: [{ name: 'BUTTER', icon: '🧈' }] },
  { id: 4, name: "4", icon: '', route: '/kitchen', x: 71.4, y: 47.7, items: [] },
];
export const ALL_ITEMS: Item[] = LEVELS.flatMap(l => l.items);
