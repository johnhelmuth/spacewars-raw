import {type SpaceObjectViewOptions} from "./SpaceObjectView.ts";
import {SpaceObject} from "../../models/SpaceObject.ts";
import {ShipAbstractView} from "./ShipAbstractView.ts";

export class ShipNeedleView extends ShipAbstractView {

  constructor(object: SpaceObject, options: SpaceObjectViewOptions, parentElement: HTMLElement | SVGElement) {
    super(object, options, parentElement);
    this.vertices = [
      { x: -8, y: -32 },
      { x:  8, y:  56 },
    ];
  }

  get enginePosition() {
    return { x: -3, y: 34 }
  }

  shape() {
    return `
      <path d="M 0,-32 3,32 L -3,32 L 0,-32 M 3,32 L 8,32 8,20 3,12 M -3,32 L -8,32 -8,20 -3,12 " /> 
    ` + this.engineOnShape()
        ;
  }
}