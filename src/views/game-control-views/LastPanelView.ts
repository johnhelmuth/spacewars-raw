import {Renderer} from "../Renderer.ts";
import type {SpaceObject} from "../../models/SpaceObject.ts";
import {ShipControlView} from "./ShipControlView.ts";


export class LastPanelView extends Renderer {

  ships: SpaceObject[];
  shipControlViews: ShipControlView[];

  constructor(el: HTMLElement, ships: SpaceObject[]) {
    super(el);
    this.ships = ships;

    this.shipControlViews = this.ships.map(s => {
      return new ShipControlView(this.element as HTMLElement, s);
    })
  }
}