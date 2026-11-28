import Scene, {type SceneSpec} from "./Scene.ts";
import {SpaceObjectViewFactory} from "../views/SpaceObjectViewFactory.ts";
import {SpaceObjectFactory} from "./SpaceObjectFactory.ts";
import {GameView, type ShipCtlKeyBinding} from "../views/GameView.ts";

export interface GameOptions {
  dimensions: { width: number; height: number };
  edgeInset: number;
  showGrid?: boolean;
  roundScreen?: boolean;
}

export class Game extends EventTarget {

  element: HTMLElement;
  options: GameOptions;
  gameData: SceneSpec;
  objectFactory: SpaceObjectFactory;
  objectViewFactory: SpaceObjectViewFactory;
  scene: Scene;
  view: GameView

  constructor(el: HTMLElement, gameData: SceneSpec, options: GameOptions, ctlKeyBindings: Array<[string, ShipCtlKeyBinding]>) {
    super();
    this.element = el;
    this.options = options;
    this.gameData = gameData;
    const {dimensions, showGrid = false} = this.options;

    this.view = new GameView(this, this.element, this.options, ctlKeyBindings);

    this.objectViewFactory = new SpaceObjectViewFactory(
      {dimensions, showGrid}
    )
    this.objectFactory = new SpaceObjectFactory(this.objectViewFactory);

    this.scene = new Scene(this.options, this.objectFactory, this.view.screenElement);
    this.objectViewFactory.setParentElement(this.scene.sceneView.svg);
    this.scene.createObjects(this.gameData);
    this.view.initialize();
  }

  get roundScreen() {
    if (typeof this.options.roundScreen !== "undefined") {
      return this.options.roundScreen;
    }
    return false;
  }

  get isRunning() {
    return this.scene.isRunning;
  }

  stopGame() {
    this.scene.stopGame();
  }

  startGame() {
    this.scene.startGame();
  }

  stepGame() {
    if (this.isRunning) {
      this.stopGame();
    }
    this.scene.stepGame();
  }

  getObjectByName(objName: string) {
    return this.scene.getObjectByName(objName);
  }
}