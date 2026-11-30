import {AttractView} from "../views/attract-views/AttractView.ts";

export class Attract extends EventTarget {

  appElement: HTMLElement;
  view: AttractView;

  constructor(appEl: HTMLElement) {
    super();
    this.appElement = appEl;
    this.view = new AttractView(this.appElement);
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