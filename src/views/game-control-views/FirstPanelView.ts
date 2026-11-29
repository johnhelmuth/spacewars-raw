import {Renderer} from "../Renderer.ts";


export class FirstPanelView extends Renderer {
  startStopButton?: HTMLElement;
  stepButton?: HTMLElement;
  roundScreenControl?: HTMLInputElement

  constructor(el: HTMLElement, roundScreen: boolean) {
    super(el);
    this.render();
    this.startStopButton = this.element.querySelector<HTMLElement>('#start-stop-button') || undefined;
    if (!this.startStopButton) {
      throw new Error('Start/stop button is missing!');
    }
    this.stepButton = this.element.querySelector<HTMLElement>('#step-button') || undefined;
    if (!this.stepButton) {
      throw new Error('Step button is missing!');
    }
    this.roundScreenControl = this.element.querySelector<HTMLInputElement>('#round-screen') || undefined;
    if (!this.roundScreenControl) {
      throw new Error('Round screen control is missing!');
    }
    this.roundScreenControl.checked = roundScreen;

    this.setupListeners();
  }

  setupListeners() {
    this.roundScreenControl?.addEventListener('change', this._updateRoundScreen);
    this.startStopButton?.addEventListener('click', this._startStopAnimation);
    this.stepButton?.addEventListener('click', this._stepAnimation);
  }

  removeListeners() {
    this.roundScreenControl?.removeEventListener('change', this._updateRoundScreen);
    this.startStopButton?.removeEventListener('click', this._startStopAnimation);
    this.stepButton?.removeEventListener('click', this._stepAnimation);
  }

  _updateRoundScreen = () => {
    this.dispatchEvent(new Event('change-round-screen'));
  }

  _startStopAnimation = () => {
    this.dispatchEvent(new Event('toggle-animation'));
    if (this.startStopButton) {
      this.startStopButton.innerText =
        this.startStopButton.innerText === 'Start'
          ? 'Stop'
          : 'Start';
    }
  }

  _stepAnimation = () => {
    this.dispatchEvent(new Event('step-animation'));
  }

  renderString() {
    return `
      <ul class="game-view-controls">
        <li><button id="start-stop-button">Start</button></li>
        <li><button id="step-button">Step</button></li>
        <li><label class="option-control">Round screen: <input type="checkbox" id="round-screen" name="round-screen"/></label></li>
      </ul>
    `
  }
}