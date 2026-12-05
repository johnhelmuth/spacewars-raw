import {SpaceObjectView, type SpaceObjectViewOptions} from "./SpaceObjectView.ts";
import {SpaceObject} from "../../models/SpaceObject.ts";

export class ShipNeedleView extends SpaceObjectView {

  constructor(object: SpaceObject, options: SpaceObjectViewOptions, parentElement: HTMLElement | SVGElement) {
    super(object, options, parentElement);
    this.vertices = [
      { x: -8, y: -32 },
      { x:  8, y:  32 },
    ];
  }

  shape() {
    return `
      <path d="M 0,-32 3,32 L -3,32 L 0,-32 M 3,32 L 8,32 8,20 3,12 M -3,32 L -8,32 -8,20 -3,12 " />      
    `;
  }

}