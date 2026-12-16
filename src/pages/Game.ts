/**
 * Game
 *
 * Contains the logic for orchestrating the different parts of the game.
 *
 */

import Scene, {type SceneSpec} from "../models/Scene.ts";
import {SpaceObjectViewFactory} from "../views/game-views/SpaceObjectViewFactory.ts";
import {SpaceObjectFactory} from "../models/SpaceObjectFactory.ts";
import {GameView} from "../views/game-views/GameView.ts";
import {RemoveObjectEvent} from "../events/RemoveObjectEvent.ts";
import {Ship} from "../models/Ship.ts";
import type {SpaceObject} from "../models/SpaceObject.ts";
import type {KeyHandler} from "../models/KeyHandler.ts";
import type {ConfigModel} from "../models/ConfigModel.ts";

export interface GameOptions {
  dimensions: { width: number; height: number };
  edgeInset: number;
  showGrid?: boolean;
  roundScreen?: boolean;
}

export interface GameResult  {
  winner?: SpaceObject,
  loser?: SpaceObject;
}

export class Game extends EventTarget {

  /* gameElement is the top level container in the HTML document for the game. */
  gameElement: HTMLElement;

  gameOptions: GameOptions;
  sceneObjects: SceneSpec;
  objectFactory: SpaceObjectFactory;
  objectViewFactory: SpaceObjectViewFactory;
  _scene?: Scene;
  gameView: GameView;
  result?: GameResult;

  constructor(gameEl: HTMLElement, gameConfig: ConfigModel, keyHandler: KeyHandler) {
    super();
    this.gameElement = gameEl;
    this.gameOptions = gameConfig.get('gameOptions');
    this.sceneObjects = gameConfig.get('sceneObjects');
    const {dimensions, showGrid = false} = this.gameOptions;
    this.objectViewFactory = new SpaceObjectViewFactory(
      {dimensions, showGrid}
    )
    this.objectFactory = new SpaceObjectFactory(this.objectViewFactory);
    this.gameView = new GameView(this, this.gameElement, this.gameOptions, keyHandler);
    this._scene = new Scene(this.gameOptions, this.objectFactory, this.gameView.screenElement);
    this.objectViewFactory.setParentElement(this.scene.sceneView.inner);
    this.startGame();
  }

  startGame() {
    this.scene.createObjects(this.sceneObjects);
    this.gameView.initialize();
    this.setupListeners();
    this.startAnimation();
  }

  stopGame(objectDestroyed: SpaceObject) {
    this.result = {
      winner: this.getWinner(),
      loser: objectDestroyed
    };
    this.removeListeners();
    this.scene.decomm();
    this.gameView.decommView();
    this.dispatchEvent(new Event('stopped'));
  }

  getWinner() {
    for (const o of this.scene) {
      if (o instanceof Ship) {
        return o;
      }
    }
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
        this.stopGame(event.object);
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
    if (typeof this.gameOptions.roundScreen !== "undefined") {
      return this.gameOptions.roundScreen;
    }
    return false;
  }

  set roundScreen(val: boolean) {
    if (typeof this.gameOptions.roundScreen !== "undefined") {
      this.gameOptions.roundScreen = val;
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