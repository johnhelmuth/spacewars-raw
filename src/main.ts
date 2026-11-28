import './style.css'
import {Game} from "./models/Game.ts";
import type {CtlKeyBindings} from "./views/GameView.ts";
import type {SceneSpec} from "./models/Scene.ts";

import sceneOptions from './config/scene.json';
import objectDefinitions from './config/objects.json';
import ctlKeyBindings from './config/keyBindings.json';

const gameEl = document.querySelector<HTMLElement>('#app');
if (! gameEl) {
  throw new Error('No game element found on page.')
}
const game = new Game(gameEl, objectDefinitions as SceneSpec, sceneOptions, ctlKeyBindings as CtlKeyBindings)

// @ts-ignore
window.spacewar = {
  game,
  options: sceneOptions,
}