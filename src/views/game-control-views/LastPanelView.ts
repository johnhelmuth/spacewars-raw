import {Renderer} from "../game-views/Renderer.ts";
import type {SpaceObject} from "../../models/SpaceObject.ts";
import {ShipControlView} from "./ShipControlView.ts";


export class LastPanelView extends Renderer {

  ships: SpaceObject[];
  shipControlViews: ShipControlView[];

  /**
   *
   * @param panelEl - This is the DOM element into which the last panel controls are rendered. Referenced in the class
   *                  as `this.parentElement`, defined in the parent class `Renderer`.
   * @param ships
   */
  constructor(panelEl: HTMLElement, ships: SpaceObject[]) {
    super(panelEl);
    this.ships = ships;

    this.shipControlViews = this.ships.map(s => {
      return new ShipControlView(this.parentElement as HTMLElement, s);
    })
  }

  decommView() {
    this.shipControlViews.forEach(scv => scv.decommView());
    super.decommView(); // TODO : consider calling this.removeSelf() or equivalent directly for this case.
  }
}