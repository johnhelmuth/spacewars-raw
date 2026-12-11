/**
 * GameView
 *
 * Contains all the rendering from the top level of the game, including user controls.
 *
 * The "screen" portion of the game is rendered by the SceneView.
 *
 */
import {Renderer} from "./Renderer.ts";
import {Game, type GameOptions} from "../../pages/Game.ts";
import {RemoveObjectEvent} from "../../events/RemoveObjectEvent.ts";
import {Ship} from "../../models/Ship.ts";
import {FirstPanelView} from "../game-control-views/FirstPanelView.ts";
import {LastPanelView} from "../game-control-views/LastPanelView.ts";
import {KeyHandler} from "../../models/KeyHandler.ts";

export class GameView extends Renderer {

  game: Game;
  options: GameOptions;

  /* _screenElement is the DOM object into which the SVG game field will be rendered. */
  _screenElement?: HTMLElement;

  /* firstPanelEl is the DOM object which contains the animation and view controls of the game, (at the top of the window.) */
  firstPanelEl?: HTMLElement;

  /* lastPanelEl is the DOM object which contains the components showing the status of the 2 ships in the game. */
  lastPanelEl?: HTMLElement;

  /* firstPanelView is the object that renders the first panel. */
  firstPanelView?: FirstPanelView;

  /* lastPanelView is the object that renders the last panel. */
  lastPanelView?: LastPanelView;

  shipControlsEnabled = new Map<string, boolean>();

  keyHandler: KeyHandler;

  constructor(game: Game, gameElement: HTMLElement, options: GameOptions, keyHandler: KeyHandler) {
    super(gameElement); /* This makes the gameElement the container for the things controlled by this object. */
    this.game = game;
    this.options = options;
    this.keyHandler = keyHandler;
    this.setupUI(); /* This divvies up the separate components of the game UI */
  }

  get screenElement() {
    if (typeof this._screenElement === 'undefined') {
      throw new Error("ScreenElement is not defined");
    }
    return this._screenElement;
  }

  initialize() {
    this.setupFirstPanel();
    this.setupLastPanel();
    this.setupListeners();
  }

  decommView() {
    this.removeListeners();
    this.decommLastPanel()
    this.decommFirstPanel();
  }

  setupFirstPanel() {
    if (typeof this.firstPanelEl === 'undefined') {
      throw new Error("First Panel is not in the document.");
    }
    this.firstPanelView = new FirstPanelView(this.firstPanelEl, !!this.options.roundScreen);
  }

  decommFirstPanel() {
    if (typeof this.firstPanelView !== 'undefined') {
      this.firstPanelView.decommView();
      this.firstPanelView = undefined;
    }
  }

  setupLastPanel() {
    if (typeof this.lastPanelEl === 'undefined') {
      throw new Error("Last Panel is not in the document.");
    }
    // Assign the 2 control blocks in the last panel to the first 2 ships.
    const ships = this.game.getObjectsByType('ship').slice(0,2);
    if (ships.length < 1) {
      return;
    }
    ships.forEach(ship => this.shipControlsEnabled.set(ship.name, true))
    this.lastPanelView = new LastPanelView(this.lastPanelEl, ships);
  }

  decommLastPanel() {
    if (typeof this.lastPanelView !== 'undefined') {
      this.lastPanelView.decommView();
      this.lastPanelView = undefined;
    }
  }

  setupListeners() {
    this.game.scene.addEventListener('removeObject', this._removeObjectListener);
    this.firstPanelView?.addEventListener('change-round-screen', this._updateRoundScreen);
    this.firstPanelView?.addEventListener('toggle-animation', this._startStopAnimation);
    this.firstPanelView?.addEventListener('step-animation', this._stepAnimation);
    document.addEventListener('keydown', this._keyDownHandler);
    document.addEventListener('keyup', this._keyUpHandler);
  }

  removeListeners() {
    this.game.scene.removeEventListener('removeObject', this._removeObjectListener);
    this.firstPanelView?.removeEventListener('change-round-screen', this._updateRoundScreen);
    this.firstPanelView?.removeEventListener('toggle-animation', this._startStopAnimation);
    this.firstPanelView?.removeEventListener('step-animation', this._stepAnimation);
    document.removeEventListener('keydown', this._keyDownHandler);
    document.removeEventListener('keyup', this._keyUpHandler);
  }

  _removeObjectListener = (e: Event) => {
    if (e instanceof RemoveObjectEvent) {
      const o = e.object;
      const controlsEnabled = this.shipControlsEnabled.get(o.name);
      if (typeof controlsEnabled !== 'undefined') {
        this.shipControlsEnabled.set(o.name, false);
      }
      this.dispatchEvent(e.clone())
    }
  }

  _updateRoundScreen = () => {
    if (this._screenElement) {
      if (this.game.roundScreen) {
        this._screenElement.classList.remove('round-screen');
        this.game.roundScreen = false;
      } else {
        this._screenElement.classList.add('round-screen');
        this.game.roundScreen = true;
      }
    }
  }

  _startStopAnimation = () => {
    if (this.game.isRunningAnimation) {
      this.game.stopAnimation();
    } else {
      this.game.startAnimation();
    }
  }

  _stepAnimation = () => {
    if (this.game.isRunningAnimation) {
      this.game.stopAnimation();
    }
    this.game.stepAnimation();
  }

  setupUI() {
    this._screenElement = this.parentElement.querySelector<HTMLElement>('#screen') || undefined;
    if (!this._screenElement) {
      throw new Error('Screen element not found!');
    }
    if (this.game.options.roundScreen) {
      this._screenElement.classList.add('round-screen');
    } else {
      this._screenElement.classList.remove('round-screen');
    }
    this.firstPanelEl = this.parentElement.querySelector<HTMLElement>('#first-panel') || undefined;
    this.lastPanelEl = this.parentElement.querySelector<HTMLElement>('#last-panel') || undefined;
  }

  _keyDownHandler = (e: Event) => {
    if (e instanceof KeyboardEvent) {
      const binding = this.keyHandler.convertKeyToControl(e.code);
      if (typeof binding === 'undefined') {
        return;
      }
      const ship = this.game.getObjectByName(binding.objectName) as Ship;
      if (binding.objectName !== 'display' && typeof ship === 'undefined') {
        return;
      }
      const controlEnabled = binding.objectName === 'display' || !!this.shipControlsEnabled.get(binding.objectName);
      if (controlEnabled) {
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
          case 'toggle-animation':
            this._startStopAnimation()
            break;
          case 'step-animation':
            this._stepAnimation();
            break;
          case 'toggle-round-screen':
            this._updateRoundScreen();
            break;
        }
      }
    }
  }

  _keyUpHandler = (e: Event) => {
    if (e instanceof KeyboardEvent) {
      const binding = this.keyHandler.convertKeyToControl(e.code);
      if (typeof binding === 'undefined') {
        return;
      }
      const ship = this.game.getObjectByName(binding.objectName) as Ship;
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
          break;``
      }
    }
  }

}