import {Renderer} from "../game-views/Renderer.ts";
import {AttractMessageView} from "./AttractMessageView.ts";


export class AttractView extends Renderer {

  contentEl?: HTMLElement;
  firstPanelEl?: HTMLElement;
  screenEl?: HTMLElement;
  lastPanelEl?: HTMLElement;

  messageView?: AttractMessageView;

  constructor(appEl: HTMLElement) {
    super(appEl);
    this.contentEl = this.parentElement.querySelector<HTMLElement>('#content') || undefined;
    this.firstPanelEl = this.parentElement.querySelector<HTMLElement>('#first-panel') || undefined;
    this.screenEl = this.parentElement.querySelector<HTMLElement>('#screen') || undefined;
    this.lastPanelEl = this.parentElement.querySelector<HTMLElement>('#last-panel') || undefined;

    this.contentEl?.classList.add('attract-mode');

    if (typeof this.firstPanelEl === 'undefined') {
      throw new Error('firstPanel element is undefined');
    }

    this.messageView = new AttractMessageView(this.firstPanelEl);
    this.setupListeners();
  }

  setupListeners() {
    if (this.messageView) {
      this.messageView.addEventListener('stopped', this.startGameClicked)
    }
  }

  removeListeners() {
    if (this.messageView) {
      this.messageView.removeEventListener('stopped', this.startGameClicked)
    }
  }

  startGameClicked = () => this.dispatchEvent(new Event('stopped'))

  removeSelf() {
    this.removeListeners();
    this.contentEl?.classList.remove('attract-mode');
    this.messageView?.removeSelf();
    this.messageView = undefined;
    super.removeSelf();
  }

}