import {type SpaceObjectViewOptions} from "./SpaceObjectView.ts";
import {SpaceObject} from "../../models/SpaceObject.ts";
import {ShipAbstractView} from "./ShipAbstractView.ts";

export class ShipWedgeView extends ShipAbstractView {

  constructor(object: SpaceObject, options: SpaceObjectViewOptions, parentElement: HTMLElement | SVGElement) {
    super(object, options, parentElement);
    this.vertices = [
      { x: -11, y: -25 },
      { x:  11, y:  43 },
    ];
  }

  get enginePosition() {
    return { x: -3, y: 24 }
  }

  shape() {
    return `
      <path 
        d="M 0,-24
            C 8,-10 8,10 3,20
            L 3,24 L -3,24 L -3,20
            C -8,10 -8,-10 0,-24
           M 6,8
            C 10,12 11,20 10,24
            Q 8,20 3,20
           M -6,8
            C -10,12 -11,20 -10,24
            Q -8,20 -3,20
            "
     />
    ` + this.engineOnShape()
        ;
  }

}