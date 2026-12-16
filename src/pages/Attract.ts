import AttractView from "../views/attract-views/AttractView.ts";
import type {GameResult} from "./Game.ts";
import type {KeyHandler} from "../models/KeyHandler.ts";
import {ConfigModel} from "../models/ConfigModel.ts";

export class Attract extends EventTarget {

  appElement: HTMLElement;
  view: AttractView;

  constructor(appEl: HTMLElement, gameConfig: ConfigModel, keyHandler: KeyHandler, gameResult?: GameResult) {
    super();
    this.appElement = appEl;
    this.view = new AttractView(this.appElement, gameConfig, keyHandler, gameResult);
    this.setupListeners();
  }

  setupListeners() {
    this.view.addEventListener('stopped', this.handleStopped)
  }

  removeListeners() {
    this.view.removeEventListener('stopped', this.handleStopped)
  }

  handleStopped = () => {
    this.removeListeners();
    this.view.removeSelf();
    this.dispatchEvent(new Event('stopped'));
  }

}