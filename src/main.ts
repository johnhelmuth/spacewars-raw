import './style.css'
import {Game} from "./pages/Game.ts";
import {Attract} from "./pages/Attract.ts";
import type {CtlKeyBindings} from "./views/game-views/GameView.ts";
import type {SceneSpec} from "./models/Scene.ts";

import sceneOptions from './config/scene.json';
import objectDefinitions from './config/objects.json';
import ctlKeyBindings from './config/keyBindings.json';

const appEl = document.querySelector<HTMLElement>('#app') || undefined;
if (! appEl) {
  throw new Error('No app element found on page.')
}

const PAGE_GAME = "GAME";
const PAGE_ATTRACT = "ATTRACT";

const pageOrder = [PAGE_ATTRACT, PAGE_GAME, ];

let currentPageIdx = 0;

let game: Game | undefined;
let attract: Attract | undefined;

renderPage();

function renderPage() {
  if (typeof appEl === 'undefined') {
    throw new Error('No app element found on page.')
  }
  const currentPage = pageOrder[currentPageIdx];
  console.log('renderPage()', currentPage);
  if (currentPage) {
    switch (currentPage) {
      case PAGE_GAME:
        game = new Game(appEl, objectDefinitions as SceneSpec, sceneOptions, ctlKeyBindings as CtlKeyBindings);
        game.addEventListener('stopped', gameStopped);
        break;
      case PAGE_ATTRACT:
        attract = new Attract(appEl);
        attract.addEventListener('stopped', attractStopped)
        break;
    }
  }
}

function gameStopped() {
  if (typeof game !== 'undefined') {
    console.log('Game stopped.');
    game.removeEventListener('stopped', gameStopped)
    game = undefined;
    nextPage();
  }
}

function attractStopped() {
  if (typeof attract !== 'undefined') {
    console.log('attract stopped.');
    attract.removeEventListener('stopped', attractStopped);
    attract = undefined;
    nextPage();
  }
}

function nextPage() {
  currentPageIdx = (currentPageIdx+1)%pageOrder.length;
  const currentPage = pageOrder[currentPageIdx];
  console.log('next page', currentPage);
  renderPage();
}

// @ts-ignore
window.spacewar = {
  game,
  attract,
  options: sceneOptions,
}