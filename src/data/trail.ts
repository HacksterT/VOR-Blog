// The five signs on the trail. One list drives the homepage scene and the header
// on every other page, so a destination changes in one place.
export interface TrailStop {
  label: string; // painted on the sign; about 10 letters fit
  href: string;
  note: string; // subtitle: on hover at desktop, under the sign on phones
  alsoActive?: string[]; // other routes that light this item in the header
  x: number; // where the post meets the snow, as % of the scene
  y: number;
  size: number; // 1 = full size; smaller reads as farther away
  t: number; // how far along the trail the footprints walk, 0 to 1
}

export const TRAIL_STOPS: TrailStop[] = [
  { label: 'Begin', href: '/am-i-saved', note: 'Am I saved? Eight honest questions', x: 26, y: 78.5, size: 1, t: 0.09 },
  { label: 'Read', href: '/paths', note: 'Four paths, walked a week at a time', alsoActive: ['/blog', '/this-week', '/start-here'], x: 38.5, y: 64, size: 0.95, t: 0.28 },
  { label: 'Provisions', href: '/provisions', note: 'Free and purchased resources', alsoActive: ['/book', '/jotandtittle'], x: 60.5, y: 74, size: 1, t: 0.53 },
  { label: 'Listen', href: '/music', note: 'Original songs', alsoActive: ['/listen'], x: 73.5, y: 70.5, size: 0.95, t: 0.72 },
  { label: 'Gather', href: '/walk', note: 'One letter, every Sunday', x: 89.3, y: 46.5, size: 0.8, t: 0.95 },
];
