import {Star, type StarParamsType} from "./Star.ts";
import {Torpedo, type TorpedoParamsType} from "./Torpedo.ts";
import {Ship, type ShipParamsType} from "./Ship.ts";
import Scene, {type ObjectSpec} from "./Scene.ts";
import {SpaceObjectViewFactory} from "../views/SpaceObjectViewFactory.ts";
import type {SpaceObject} from "./SpaceObject.ts";

export type AnySpaceObjectParamsType = ShipParamsType | StarParamsType | TorpedoParamsType;

export type SpaceObjectNameType = 'ship' | 'torpedo' | 'star';
export type SpaceObjectConstructors = Ship | Torpedo | Star;

export class SpaceObjectFactory {

  viewFactory: SpaceObjectViewFactory;
  _scene?: Scene;

  constructor(viewFactory: SpaceObjectViewFactory) {
    this.viewFactory = viewFactory;

  }

  setScene(scene: Scene) : void {
    this._scene = scene;
  }
  get scene() {
    if (typeof this._scene === 'undefined') {
      throw new Error('scene referenced on SpaceObjectFactory before it is initialized.');
    }
    return this._scene;
  }

  getSpaceObject(objectSpec: ObjectSpec) {
    const { objectName, params, viewName } = objectSpec;
    let obj: SpaceObjectConstructors;
    switch (objectName) {
      case 'ship':
        obj = new Ship(params as ShipParamsType);
        break;
      case 'star':
        obj = new Star();
        break;
      case 'torpedo':
        const {sourceName} = params as TorpedoParamsType;
        ('SpaceObjectFactory.getSpaceObject() torpede params', params);
        const source = this.scene.getObjectByName(sourceName);
        obj = new Torpedo(params as TorpedoParamsType, source)
        break;
      default:
        throw new Error(`SpaceObjectFactory.getSpaceObject() unknown objectSelector ${objectName}`);
    }
    obj.view = this.viewFactory.getSpaceObjectView(obj as SpaceObject, viewName);

    return obj as SpaceObject;
  }
}
