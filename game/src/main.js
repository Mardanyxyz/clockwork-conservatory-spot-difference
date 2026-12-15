// Entry point: boot the game once the page is ready.
import { bootGame } from './game.js';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame);
} else {
  bootGame();
}
