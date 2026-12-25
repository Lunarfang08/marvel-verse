/**
 * Maps "<character-id>/<suit-id>" to local PS5-style full-body studio hangar renders
 * stored in public/suits/<character-id>/<suit-id>.jpg.
 * Adding a new batch of renders only requires adding entries here — lib/data.ts merges them automatically.
 */
export const studioSuitRenders: Record<string, string> = {
  // Miguel O'Hara (Spider-Man 2099)
  'miguel-ohara/classic': '/suits/miguel-ohara/classic.jpg',
  'miguel-ohara/symbiote': '/suits/miguel-ohara/symbiote.jpg',

  // Peter Parker (Spider-Man)
  'peter-parker/classic': '/suits/peter-parker/classic.jpg',
  'peter-parker/symbiote': '/suits/peter-parker/symbiote.jpg',
  'peter-parker/iron-spider': '/suits/peter-parker/iron-spider.jpg',
  'peter-parker/future-foundation': '/suits/peter-parker/future-foundation.jpg',
  'peter-parker/big-time': '/suits/peter-parker/big-time.jpg',
};
