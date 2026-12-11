import './style.css'
import {Game, type GameResult} from "./pages/Game.ts";
import {Attract} from "./pages/Attract.ts";
import type {SceneSpec} from "./models/Scene.ts";

import sceneOptions from './config/scene.json';
import objectDefinitions from './config/objects.json';
import keyBindings from './config/keyBindings.json';
import {type KeyBindingsType, KeyHandler} from "./models/KeyHandler.ts";

const appEl = document.querySelector<HTMLElement>('#app') || undefined;
if (! appEl) {
  throw new Error('No app element found on page.')
}

const PAGE_GAME = "GAME";
const PAGE_ATTRACT = "ATTRACT";

const pageOrder = [PAGE_ATTRACT,PAGE_GAME ];

let currentPageIdx = 0;

let game: Game | undefined;
let attract: Attract | undefined;
const keyHandler = new KeyHandler(keyBindings as KeyBindingsType);

renderPage();

function renderPage(gameResult?: GameResult) {
  if (typeof appEl === 'undefined') {
    throw new Error('No app element found on page.')
  }
  const currentPage = pageOrder[currentPageIdx];
  if (currentPage) {
    switch (currentPage) {
      case PAGE_GAME:
        game = new Game(appEl, objectDefinitions as SceneSpec, sceneOptions, keyHandler);
        game.addEventListener('stopped', gameStopped);
        break;
      case PAGE_ATTRACT:
        attract = new Attract(appEl, keyHandler, gameResult);
        attract.addEventListener('stopped', attractStopped)
        break;
    }
  }
}

function gameStopped() {
  if (typeof game !== 'undefined') {
    game.removeEventListener('stopped', gameStopped)
    const result = game.result
    game = undefined;
    nextPage(result);
  }
}

function attractStopped() {
  if (typeof attract !== 'undefined') {
    attract.removeEventListener('stopped', attractStopped);
    attract = undefined;
    nextPage();
  }
}

function nextPage(gameResult?: GameResult) {
  currentPageIdx = (currentPageIdx+1)%pageOrder.length;
  renderPage(gameResult);
}

// @ts-ignore
window.spacewar = {
  game,
  attract,
  options: sceneOptions,
}