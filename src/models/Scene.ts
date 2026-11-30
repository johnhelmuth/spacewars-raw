import {BoundingBox} from "../types/geometry.ts";
import {SpaceObject} from "./SpaceObject.ts";
import {TorpedoEvent} from "../events/TorpedoEvent.ts";
import {RemoveObjectEvent} from "../events/RemoveObjectEvent.ts";
import {SelfDestructEvent} from "../events/SelfDestructEvent.ts";
import {SceneView} from "../views/game-views/SceneView.ts";
import {type SpaceObjectViewNameType} from "../views/game-views/SpaceObjectViewFactory.ts";
import {type AnySpaceObjectParamsType, SpaceObjectFactory, type SpaceObjectNameType} from "./SpaceObjectFactory.ts";
import {Ship} from "./Ship.ts";
import type {GameOptions} from "../pages/Game.ts";

export type SceneControls = {
  element: HTMLElement,
  startStopButton: HTMLElement,
  stepButton: HTMLElement
};

export type ObjectSpec = {
  objectName: SpaceObjectNameType,
  params: AnySpaceObjectParamsType,
  viewName: SpaceObjectViewNameType
}

export type SceneSpec = ObjectSpec[];

/**
 * Scene
 *
 * Defines geometry (size of screen) and options
 *   has multiple ObjectViews
 *     each ObjectView is responsible for rendering an object in the scene.
 *     each ObjectView has a Model that is responsible for the Object's behavior.
 */
export default class Scene extends EventTarget {
  options: GameOptions;
  boundingBox: BoundingBox;
  objectScaleWidth: number;
  objectScaleHeight: number;

  sceneView: SceneView;
  element: HTMLElement;

  objectFactory: SpaceObjectFactory;

  objects: SpaceObject[] = [];

  constructor(options: GameOptions,
              objectFactory: SpaceObjectFactory,
              el: HTMLElement,
  ) {
    super();
    this.options = options;
    this.boundingBox = new BoundingBox({
      ...this.dimensions,
      x: -(this.dimensions.width / 2),
      y: -(this.dimensions.height / 2)
    })

    this.objectScaleWidth = (this.options.dimensions.width / 1000);
    this.objectScaleHeight = (this.options.dimensions.width / 1000);
    this.element = el;
    this.sceneView = new SceneView(this, this.element);
    this.objectFactory = objectFactory;
    this.objectFactory.setScene(this);
    this.sceneView.render();
  }

  decomm() {
    this.deleteObjects();
    this.sceneView.decommView();
  }

  createObjects(objectSpecs: SceneSpec) {
    objectSpecs.forEach(objectSpec => {
      this.addObject(this.objectFactory.getSpaceObject(objectSpec))
    });
  }

  addObject(o: SpaceObject) {
    this.setupObjectListeners(o);
    o.render();
    this.objects.push(o);
  }

  deleteObjects() {
    for (let i = this.objects.length - 1; i >= 0; i--) {
      this.removeObject(this.objects[i]);
    }
  }

  removeObject(o: SpaceObject) {
    const idx = this.objects.indexOf(o);
    if (idx >= 0) {
      this.removeObjectListeners(o);
      o.decomm();
      this.objects.splice(idx, 1);
    }
  }

  getObjectByName(objName: string) {
    return this.objects.find(o => o.name === objName);
  }

  getObjectById(objId: string) {
    return this.objects.find(o => o.id === objId);
  }

  getObjectsByType(objType: string) {
    return this.objects.filter(o => o.type === objType);
  }

  * [Symbol.iterator]() {
    for (let o of this.objects) {
      yield o;
    }
  }

  get sceneObjects() {
    return this.objects;
  }

  get dimensions() {
    return this.options.dimensions || {width: 1000, height: 1000};
  }

  get showGrid() {
    if (typeof this.options.showGrid !== "undefined") {
      return this.options.showGrid;
    }
    return false;
  }

  handleRemoveObjectEvent = (e: Event) => {
    if (e instanceof RemoveObjectEvent) {
      this.removeObject(e.object);
      this.dispatchEvent(e.clone())
    }
  }

  collidesWith(o: SpaceObject) {
    for (const oo of this.objects) {
      if (oo === o) {
        continue;
      }
      if (oo.view.isCollision(o.view)) {
        return oo;
      }
    }
  }

  setupObjectListeners(o: SpaceObject) {
    o.addEventListener('removeObject', this.handleRemoveObjectEvent);
    o.addEventListener('torpedo', this.handleTorpedo);
    o.addEventListener('self-destruct', this.handleSelfDestruct);
  }

  removeObjectListeners(o: SpaceObject) {
    o.removeEventListener('removeObject', this.handleRemoveObjectEvent);
    o.removeEventListener('torpedo', this.handleTorpedo);
    o.removeEventListener('self-destruct', this.handleSelfDestruct);
  }

  handleTorpedo = (torpedoEvent: Event) => {
    if (torpedoEvent instanceof TorpedoEvent) {
      if (typeof torpedoEvent.torpedoSpec !== 'undefined') {
        const torpedo = this.objectFactory.getSpaceObject(torpedoEvent.torpedoSpec);
        this.addObject(torpedo);
        if (torpedoEvent.source instanceof Ship) {
          torpedoEvent.source.tube.torpedoCreated()
        }
        this.dispatchEvent(torpedoEvent.clone());
      }
    }
  }

  handleSelfDestruct = (e: Event) => {
    if (e instanceof SelfDestructEvent) {
      const {object, objectView} = e;
      this.dispatchEvent(e.clone({object, objectView}));
    }
  }

  get isRunningAnimation() {
    return this.sceneView.isRunningAnimation;
  }

  stopAnimation() {
    this.sceneView.stop();
  }

  startAnimation() {
    this.sceneView.start();
  }

  stepAnimation() {
    if (this.sceneView.isRunningAnimation) {
      this.sceneView.stop();
    }
    this.sceneView.step();
  }
}
