import {type SpaceObjectViewOptions} from "./SpaceObjectView.ts";
import type {SpaceObject} from "../../models/SpaceObject.ts";
import {TorpedoView} from "./TorpedoView.ts";
import {Ship2View} from "./Ship2View.ts";
import {Ship1View} from "./Ship1View.ts";
import {StarView} from "./StarView.ts";
import {ShipNeedleView} from "./ShipNeedleView.ts";
import {ShipWedgeView} from "./ShipWedgeView.ts";

const ViewNameToViewClassMap = {
  'ship-1-view': Ship1View,
  'ship-needle-view': ShipNeedleView,
  'ship-2-view': Ship2View,
  'ship-wedge-view': ShipWedgeView,
  'star-view': StarView,
  'torpedo-view': TorpedoView,
}
export type SpaceObjectViewNameType = keyof typeof ViewNameToViewClassMap;

export class SpaceObjectViewFactory {
  objectViewOptions: SpaceObjectViewOptions;
  _parentElement?: HTMLElement | SVGElement;

  constructor(objectViewOptions: SpaceObjectViewOptions) {
    this.objectViewOptions = objectViewOptions;
  }

  setParentElement(element: HTMLElement | SVGElement) {
    this._parentElement = element;
  }

  get parentElement() {
    if (typeof this._parentElement === 'undefined') {
      throw new Error('Parent element must be defined before reference in SpaceObjectViewFactory.')
    }
    return this._parentElement;
  }

  getSpaceObjectView(object: SpaceObject, viewName: SpaceObjectViewNameType) {
    const ctor = ViewNameToViewClassMap[viewName];
    return new ctor(object, this.objectViewOptions, this.parentElement);
  }
}
