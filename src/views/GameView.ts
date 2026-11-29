/**
 * GameView
 *
 * Contains all the rendering from the top level of the game, including user controls.
 *
 */
import {Renderer} from "./Renderer.ts";
import {Game, type GameOptions} from "../models/Game.ts";
import {RemoveObjectEvent} from "../events/RemoveObjectEvent.ts";
import {roundTo} from "../types/geometry.ts";
import {Ship} from "../models/Ship.ts";

export type ShipCtlKeyBinding = {
  shipName: string,
  action: 'rotate-left' | 'rotate-right' | 'rotate-slow' | 'drive' | 'torpedo',
  noRepeat?: boolean
};

export type CtlKeyBindings = Array<[string, ShipCtlKeyBinding]>;

export class GameView extends Renderer {

  game: Game;
  options: GameOptions;
  _screenElement?: HTMLElement;
  startStopButton?: HTMLElement;
  stepButton?: HTMLElement;
  roundScreenControl?: HTMLInputElement
  ship1Controls?: HTMLElement;
  ship2Controls?: HTMLElement;

  controlsSetupMap = new Map<string, { enabled: boolean, updateObjectControls: () => void }>();
  shipsCtlKeyMap: Map<string, ShipCtlKeyBinding>;

  constructor(game: Game, el: HTMLElement, options: GameOptions, ctlKeyBindings: CtlKeyBindings) {
    super(el);
    this.game = game;
    this.options = options;
    this.shipsCtlKeyMap = new Map<string, ShipCtlKeyBinding>(ctlKeyBindings);
    this.setupUI();
  }

  get screenElement() {
    if (typeof this._screenElement === 'undefined') {
      throw new Error("ScreenElement is not defined");
    }
    return this._screenElement;
  }

  initialize() {
    this.setupListeners();
    this.setupUserControls();
  }

  setupListeners() {
    this.game.scene.addEventListener('removeObject', this._removeObjectListener);
    this.roundScreenControl?.addEventListener('change', this._updateRoundScreen);
    this.startStopButton?.addEventListener('click', this._startStopAnimation);
    this.stepButton?.addEventListener('click', this._stepAnimation);
    this.element.addEventListener('keydown', this._keyDownHandler);
    this.element.addEventListener('keyup', this._keyUpHandler);
  }

  removeListeners() {
    this.game.scene.removeEventListener('removeObject', this._removeObjectListener);
    this.roundScreenControl?.removeEventListener('change', this._updateRoundScreen);
    this.startStopButton?.removeEventListener('click', this._startStopAnimation);
    this.stepButton?.removeEventListener('click', this._stepAnimation);
    this.element.removeEventListener('keydown', this._keyDownHandler);
    this.element.removeEventListener('keyup', this._keyUpHandler);
  }

  _removeObjectListener = (e: Event) => {
    if (e instanceof RemoveObjectEvent) {
      const o = e.object;
      const controlsData = this.controlsSetupMap.get(o.name);
      if (typeof controlsData !== 'undefined') {
        const updateObjectControls = controlsData.updateObjectControls;
        if (typeof updateObjectControls !== 'undefined') {
          o.removeEventListener('updated', updateObjectControls);
        }
        controlsData.enabled = false;
      }
      this.dispatchEvent(e.clone())
    }
  }

  _updateRoundScreen = () => {
    if (this._screenElement) {
      if (this.game.roundScreen) {
        this._screenElement.classList.add('round-screen');
      } else {
        this._screenElement.classList.remove('round-screen');
      }
    }
  }

  _startStopAnimation = () => {
    if (this.game.isRunningAnimation) {
      this.game.stopAnimation();
      if (this.startStopButton) {
        this.startStopButton.innerText = 'Start';
      }
    } else {
      this.game.startAnimation();
      if (this.startStopButton) {
        this.startStopButton.innerText = 'Stop';
      }
    }
  }

  _stepAnimation = () => {
    if (this.game.isRunningAnimation) {
      this.game.stopAnimation();
      if (this.startStopButton) {
        this.startStopButton.innerText = 'Start';
      }
    }
    this.game.stepAnimation();
  }

  setupUI() {
    this._screenElement = this.element.querySelector<HTMLElement>('#screen') || undefined;
    if (!this._screenElement) {
      throw new Error('Screen element not found!');
    }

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

    this.roundScreenControl.checked = !! this.options.roundScreen;

    this.ship1Controls = document.querySelector<HTMLElement>('#ship-1-controls') || undefined;

    this.ship2Controls = document.querySelector<HTMLElement>('#ship-2-controls') || undefined;
  }

  setupUserControls() {
    this.controlsSetupMap = new Map<string, { enabled: boolean, updateObjectControls: () => void }>();
    [this.ship1Controls, this.ship2Controls].forEach((controlBlock) => {
      if (controlBlock) {
        const controlData = this._setupControlsForUser(controlBlock);
        if (typeof controlData !== 'undefined') {
          const [shipName, updateObjectControls] = controlData;
          this.controlsSetupMap.set(shipName, {enabled: true, updateObjectControls});
        }
      }
    })
  }

  _setupControlsForUser(controlBlock: HTMLElement) {
    const shipName = controlBlock.dataset.objectName;
    if (typeof shipName === 'undefined') {
      return;
    }
    const ship = this.game.getObjectByName(shipName);
    if (!ship) {
      return;
    }
    const positionXControl = controlBlock.querySelector<HTMLElement>('.position-x');
    if (!positionXControl) {
      throw new Error(`${shipName} position X control not available!`);
    }
    const positionYControl = controlBlock.querySelector<HTMLElement>('.position-y');
    if (!positionYControl) {
      throw new Error(`${shipName} position Y control not available!`);
    }
    const facingControl = controlBlock.querySelector<HTMLElement>('.ship-facing');
    if (!facingControl) {
      throw new Error(`${shipName} facing control not available!`);
    }

    const velocityMagnitudeControl = controlBlock.querySelector<HTMLElement>('.ship-velocity-magnitude');
    if (!velocityMagnitudeControl) {
      throw new Error(`${shipName} velocity magnitude control not available!`);
    }

    const velocityDirectionControl = controlBlock.querySelector<HTMLElement>('.ship-velocity-direction');
    if (!velocityDirectionControl) {
      throw new Error(`${shipName} velocity direction control not available!`);
    }

    const driveStatusEl = controlBlock.querySelector<HTMLElement>('.engine-state');
    if (!driveStatusEl) {
      throw new Error(`${shipName} drive status control not available!`);
    }

    // Update the display for the ship based on the ship object. Called when an updated event is received.
    const updateObjectControls = () => {
      positionXControl.innerText = roundTo(ship.position.x, 1).toString();
      positionYControl.innerText = roundTo(ship.position.y, 1).toString();
      facingControl.innerText = roundTo(ship.facing, 2).toString();
      velocityMagnitudeControl.innerText = roundTo(ship.velocity.magnitude, 2).toString();
      velocityDirectionControl.innerText = roundTo(ship.velocity.direction, 2).toString();
      if (ship instanceof Ship) {
        driveStatusEl.innerText = ship.engineStatus() ? 'on' : 'off';
      }
    }
    updateObjectControls();

    ship.addEventListener('updated', updateObjectControls)
    return [shipName, updateObjectControls] as  [string, typeof updateObjectControls]
  }

  convertKeyToControl(keyCode: string) {
    return this.shipsCtlKeyMap.get(keyCode) as ShipCtlKeyBinding;
  }

  _keyDownHandler = (e: Event) => {
    if (e instanceof KeyboardEvent) {
      const binding = this.convertKeyToControl(e.code);
      if (typeof binding === 'undefined') {
        return;
      }
      const ship = this.game.getObjectByName(binding.shipName) as Ship;
      if (typeof ship === 'undefined') {
        return;
      }
      const controlData = this.controlsSetupMap.get(binding.shipName);
      if (typeof controlData !== 'undefined' && controlData.enabled) {
        const ship = this.game.getObjectByName(binding.shipName) as Ship;
        if (typeof ship === 'undefined') {
          return;
        }
        if (!!binding.noRepeat && e.repeat) {
          return;
        }
        switch (binding.action) {
          case 'rotate-left':
            ship.setRotateDirection('left');
            break;
          case 'rotate-right':
            ship.setRotateDirection('right');
            break;
          case 'rotate-slow':
            ship.setRotateFactor('slow');
            break;
          case "drive":
            ship.switchDriveOn();
            break;
          case "torpedo":
            ship.fireTorpedo();
            break;
        }
      }
    }
  }

  _keyUpHandler = (e: Event) => {
    if (e instanceof KeyboardEvent) {
      const binding = this.convertKeyToControl(e.code);
      if (typeof binding === 'undefined') {
        return;
      }
      const ship = this.game.getObjectByName(binding.shipName) as Ship;
      if (typeof ship === 'undefined') {
        return;
      }
      switch (binding.action) {
        case 'rotate-left':
        case 'rotate-right':
          ship.setRotateDirection('not');
          break;
        case 'rotate-slow':
          ship.setRotateFactor('fast');
          break;
        case "drive":
          ship.switchDriveOff();
          break;
      }
    }
  }

}