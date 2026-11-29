import Scene, {type SceneSpec} from "./Scene.ts";
import {SpaceObjectViewFactory} from "../views/SpaceObjectViewFactory.ts";
import {SpaceObjectFactory} from "./SpaceObjectFactory.ts";
import {type CtlKeyBindings, GameView} from "../views/GameView.ts";

export interface GameOptions {
  dimensions: { width: number; height: number };
  edgeInset: number;
  showGrid?: boolean;
  roundScreen?: boolean;
}

export type GameViewType = "start-view" | "game-view";

export class Game extends EventTarget {

  element: HTMLElement;
  options: GameOptions;
  gameData: SceneSpec;
  keyBindings: CtlKeyBindings;
  objectFactory: SpaceObjectFactory;
  objectViewFactory: SpaceObjectViewFactory;
  _scene?: Scene;
  gameView: GameView;

  currentState = 'start-view' as GameViewType;

  constructor(el: HTMLElement, gameData: SceneSpec, options: GameOptions, ctlKeyBindings: CtlKeyBindings) {
    super();
    this.element = el;
    this.options = options;
    this.gameData = gameData;
    this.keyBindings = ctlKeyBindings;
    const {dimensions, showGrid = false} = this.options;
    this.objectViewFactory = new SpaceObjectViewFactory(
      {dimensions, showGrid}
    )
    this.objectFactory = new SpaceObjectFactory(this.objectViewFactory);
    this.gameView = new GameView(this, this.element, this.options, this.keyBindings);
    this._scene = new Scene(this.options, this.objectFactory, this.gameView.screenElement);
    this.objectViewFactory.setParentElement(this.scene.sceneView.inner);
    this.startGame();
  }

  initPreGame() {

  }

  startGame() {
    if (this.currentState !== 'start-view') {
      throw new Error('Game is already running.');
    }
    this.scene.createObjects(this.gameData);
    this.gameView.initialize();
    this.currentState = 'game-view';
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