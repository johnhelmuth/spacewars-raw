import {Renderer} from "../game-views/Renderer.ts";


export class FirstPanelView extends Renderer {
  startStopButton?: HTMLElement;
  stepButton?: HTMLElement;
  roundScreenControl?: HTMLInputElement

  /**
   * @param panelEl - This is the DOM element into which the first panel controls are rendered. Referenced in the class
   *                  as `this.parentElement`, defined in the parent class `Renderer`.
   *
   * @param roundScreen - The current setting that determines if the screen should be displayed in a circle or not.
   */
  constructor(panelEl: HTMLElement, roundScreen: boolean) {
    super(panelEl);
    this.render();
    this.startStopButton = this.parentElement.querySelector<HTMLElement>('#start-stop-button') || undefined;
    if (!this.startStopButton) {
      throw new Error('Start/stop button is missing!');
    }
    this.stepButton = this.parentElement.querySelector<HTMLElement>('#step-button') || undefined;
    if (!this.stepButton) {
      throw new Error('Step button is missing!');
    }
    this.roundScreenControl = this.parentElement.querySelector<HTMLInputElement>('#round-screen') || undefined;
    if (!this.roundScreenControl) {
      throw new Error('Round screen control is missing!');
    }
    this.roundScreenControl.checked = roundScreen;

    this.setupListeners();
  }

  decommView() {
    this.removeListeners();
    super.decommView(); // TODO : consider calling this.removeSelf() or equivalent directly for this case.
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