import {AttractView} from "../views/attract-views/AttractView.ts";
import type {GameResult} from "./Game.ts";

export class Attract extends EventTarget {

  appElement: HTMLElement;
  view: AttractView;

  constructor(appEl: HTMLElement, gameResult?: GameResult) {
    super();
    this.appElement = appEl;
    this.view = new AttractView(this.appElement, gameResult);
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