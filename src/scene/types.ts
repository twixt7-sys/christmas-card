export type Shot = 'opening' | 'name' | 'gift' | 'messages' | 'sky' | 'star' | 'finale' | 'wish';

/** What the story needs from the scenery. The 3D valley and the flat fallback both provide it. */
export interface World {
  readonly flat: boolean;
  /** Fade in from black once the first frame is ready. */
  reveal(seconds: number): void;
  go(shot: Shot, seconds: number): Promise<void>;
  /** Moves a little further around the tree with every message. 0 to 1. */
  orbit(progress: number, seconds: number): void;
  /** How long the gift has been held. 0 to 1. */
  setHold(progress: number): void;
  openGift(): Promise<void>;
  resetGift(): void;
  /** How many lights are on, on the tree and in the village. 0 to 1. */
  setLights(level: number, seconds: number): void;
  /** Reading position in the letter. 0 looks at the stars, 1 looks at the tree. */
  setLetter(progress: number): void;
  lightStar(): Promise<void>;
  darkenStar(): void;
  flySleigh(): void;
  shootingStar(): Promise<void>;
  /** Paper lanterns rise from the village, one after another, for as long as this is on. */
  lanterns(on: boolean): void;
  /** Lights a star where the screen was touched. 0 to 1 from the left and from the top. */
  touchSky(x: number, y: number): void;
  setRunning(on: boolean): void;
}
