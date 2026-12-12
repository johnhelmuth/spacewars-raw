import {type SpaceObjectViewOptions} from "./SpaceObjectView.ts";
import {SpaceObject} from "../../models/SpaceObject.ts";
import {ShipAbstractView} from "./ShipAbstractView.ts";

export class Ship2View extends ShipAbstractView {

  constructor(object: SpaceObject, options: SpaceObjectViewOptions, parentElement: HTMLElement | SVGElement) {
    super(object, options, parentElement);
    this.vertices = [
      { x: 0, y: -30 },
      { x: 16, y: 30 },
      { x: 0, y: 0 },
      { x: -16, y: -30 },
    ]
  }

  shape() {
    return `
      <path d="M 0,-30 L 16,30 L 0, 0, L -16, 30 Z" stroke-linejoin="miter"/>
    ` + this.engineOnShape()
        ;
  }
}