import {Renderer} from "../game-views/Renderer.ts";


export class AttractMessageView extends Renderer {

  startGameBtn?: HTMLButtonElement;

  constructor(messageEl: HTMLElement) {
    super(messageEl);
    this.render();
    this.startGameBtn = this.parentElement.querySelector('button#start-game') || undefined;
    this.setupListeners();
  }

  setupListeners() {
    if (this.hasInner) {
      this.inner.addEventListener('click', this.sendStartGame)
    }
  }

  removeListeners() {
    if (this.hasInner) {
      this.inner.removeEventListener('click', this.sendStartGame)
    }
  }

  removeSelf() {
    this.removeListeners();
    this.startGameBtn = undefined;
    super.removeSelf();
  }

  renderString() {
    return '<button id="start-game">Start game</button>';
  }

  sendStartGame = () => {
    console.log('AttractMessageView() start game button clicked.')
    this.dispatchEvent(new Event('stopped'))
  }

}
