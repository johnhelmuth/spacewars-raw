/**
 * Game
 *
 * Contains the logic for orchestrating the different parts of the game.
 *
 */

import Scene, {type SceneSpec} from "../models/Scene.ts";
import {SpaceObjectViewFactory} from "../views/game-views/SpaceObjectViewFactory.ts";
import {SpaceObjectFactory} from "../models/SpaceObjectFactory.ts";
import {type CtlKeyBindings, GameView} from "../views/game-views/GameView.ts";
import {RemoveObjectEvent} from "../events/RemoveObjectEvent.ts";

export interface GameOptions {
  dimensions: { width: number; height: number };
  edgeInset: number;
  showGrid?: boolean;
  roundScreen?: boolean;
}

export type GameViewType = "start-view" | "game-view";

export class Game extends EventTarget {

  /* gameElement is the top level container in the HTML document for the game. */
  gameElement: HTMLElement;

  options: GameOptions;
  gameData: SceneSpec;
  keyBindings: CtlKeyBindings;
  objectFactory: SpaceObjectFactory;
  objectViewFactory: SpaceObjectViewFactory;
  _scene?: Scene;
  gameView: GameView;

  currentState = 'start-view' as GameViewType;

  constructor(gameEl: HTMLElement, gameData: SceneSpec, options: GameOptions, ctlKeyBindings: CtlKeyBindings) {
    super();
    this.gameElement = gameEl;
    this.options = options;
    this.gameData = gameData;
    this.keyBindings = ctlKeyBindings;
    const {dimensions, showGrid = false} = this.options;
    this.objectViewFactory = new SpaceObjectViewFactory(
      {dimensions, showGrid}
    )
    this.objectFactory = new SpaceObjectFactory(this.objectViewFactory);
    this.gameView = new GameView(this, this.gameElement, this.options, this.keyBindings);
    this._scene = new Scene(this.options, this.objectFactory, this.gameView.screenElement);
    this.objectViewFactory.setParentElement(this.scene.sceneView.inner);
    this.startGame();
  }

  startGame() {
    if (this.currentState !== 'start-view') {
      throw new Error('Game is already running.');
    }
    this.scene.createObjects(this.gameData);
    this.gameView.initialize();
    this.setupListeners();
    this.currentState = 'game-view';
  }

  stopGame() {
    console.log('Game stopped.');
    this.removeListeners();
    this.scene.decomm();
    this.gameView.decommView();
    this.dispatchEvent(new Event('stopped'));
  }

  setupListeners() {
    this.scene.addEventListener('removeObject', this._handleRemovedObject);
  }

  removeListeners() {
    this.scene.removeEventListener('removeObject', this._handleRemovedObject);
  }

  _handleRemovedObject = (event: Event) => {
    if (event instanceof RemoveObjectEvent) {
      if (event.object.type === 'ship') {
        // Game over, dude.
        // Tear down, restart.
        this.stopGame();
      }
    }
  }

  get scene() {
    if (typeof this._scene === 'undefined') {
      throw new Error('Scene is referenced before it has been defined.');
    }
    return this._scene;
  }

  get roundScreen() {
    if (typeof this.options.roundScreen !== "undefined") {
      return this.options.roundScreen;
    }
    return false;
  }

  set roundScreen(val: boolean) {
    if (typeof this.options.roundScreen !== "undefined") {
      this.options.roundScreen = val;
    }
  }

  get isRunningAnimation() {
    return this.scene.isRunningAnimation;
  }

  stopAnimation() {
    this.scene.stopAnimation();
  }

  startAnimation() {
    this.scene.startAnimation();
  }

  stepAnimation() {
    if (this.isRunningAnimation) {
      this.stopAnimation();
    }
    this.scene.stepAnimation();
  }

  getObjectByName(objName: string) {
    return this.scene.getObjectByName(objName);
  }

  getObjectsByType(objType: string) {
    return this.scene.getObjectsByType(objType);
  }
}