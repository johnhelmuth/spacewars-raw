import {Renderer} from "../Renderer.ts";
import type {SpaceObject} from "../../models/SpaceObject.ts";
import {Ship} from "../../models/Ship.ts";
import {roundTo} from "../../types/geometry.ts";

export class ShipControlView extends Renderer {

  ship: SpaceObject;
  positionXControl?: HTMLElement;
  positionYControl?: HTMLElement;
  facingControl?: HTMLElement;
  velocityMagnitudeControl?: HTMLElement;
  velocityDirectionControl?: HTMLElement;
  driveStatusEl?: HTMLElement;

  constructor(el: HTMLElement, ship: SpaceObject) {
    super(el);
    this.ship = ship;
    this.render();
    this.setupControls();
    this.setupListeners();
  }

  setupListeners() {
    this.ship.addEventListener('updated', this._updateObjectControls)
  }

  removeListeners() {
    this.ship.removeEventListener('updated', this._updateObjectControls)
  }

  setupControls() {
    const shipName = this.ship.name;
    if (typeof shipName === 'undefined') {
      return;
    }
    if (!this.ship) {
      return;
    }
    const controlBlock = this.element.querySelector<HTMLDivElement>(`#${shipName}-controls`)
    if (!controlBlock) {
      return;
    }
    this.positionXControl = controlBlock.querySelector<HTMLElement>('.position-x') || undefined;
    if (!this.positionXControl) {
      throw new Error(`${shipName} position X control not available!`);
    }
    this.positionYControl = controlBlock.querySelector<HTMLElement>('.position-y') || undefined;
    if (!this.positionYControl) {
      throw new Error(`${shipName} position Y control not available!`);
    }
    this.facingControl = controlBlock.querySelector<HTMLElement>('.ship-facing') || undefined;
    if (!this.facingControl) {
      throw new Error(`${shipName} facing control not available!`);
    }

    this.velocityMagnitudeControl = controlBlock.querySelector<HTMLElement>('.ship-velocity-magnitude') || undefined;
    if (!this.velocityMagnitudeControl) {
      throw new Error(`${shipName} velocity magnitude control not available!`);
    }

    this.velocityDirectionControl = controlBlock.querySelector<HTMLElement>('.ship-velocity-direction') || undefined;
    if (!this.velocityDirectionControl) {
      throw new Error(`${shipName} velocity direction control not available!`);
    }

    this.driveStatusEl = controlBlock.querySelector<HTMLElement>('.engine-state') || undefined;
    if (!this.driveStatusEl) {
      throw new Error(`${shipName} drive status control not available!`);
    }
    this._updateObjectControls();
  }

  // Update the display for the ship based on the ship object. Called when an updated event is received.
  _updateObjectControls = () => {
    if (typeof this.positionXControl !== 'undefined') {
      this.positionXControl.innerText = roundTo(this.ship.position.x, 1).toString();
    }
    if (typeof this.positionYControl !== 'undefined') {
      this.positionYControl.innerText = roundTo(this.ship.position.y, 1).toString();
    }
    if (typeof this.facingControl !== 'undefined') {
      this.facingControl.innerText = roundTo(this.ship.facing, 2).toString();
    }
    if (typeof this.velocityMagnitudeControl !== 'undefined') {
      this.velocityMagnitudeControl.innerText = roundTo(this.ship.velocity.magnitude, 2).toString();
    }
    if (typeof this.velocityDirectionControl !== 'undefined') {
      this.velocityDirectionControl.innerText = roundTo(this.ship.velocity.direction, 2).toString();
    }
    if (this.ship instanceof Ship && typeof this.driveStatusEl !== 'undefined') {
      this.driveStatusEl.innerText = this.ship.engineStatus() ? 'on' : 'off';
    }
  }

  prettifyName(n: string) {
    return n
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  renderString() {
    const shipName = this.ship.name;
    return `
      <div id="${shipName}-controls" data-object-name="${shipName}" class="controls">
        <h2>${this.prettifyName(shipName)}</h2>
        <ul id="${shipName}-controls-fieldset">
          <li class="property-display vector">
            <div class="label">Position:</div>
            <div id="${shipName}-position-x" class="value value1 position-x" ></div>
            <div id="${shipName}-position-y" class="value value2 position-y" ></div>
          </li>
          <li class="property-display">
            <div class="label">Engine:</div>
            <div class="value engine-state">off</div></li>
          <li class="property-display">
            <div class="label">Facing:</div>
            <div id="${shipName}-facing" class="value ship-facing"></div>
          </li>
          <li class="property-display vector">
            <div class="label">Velocity:</div>
            <div id="${shipName}-velocity-magnitude" class="value value1 ship-velocity-magnitude"></div>
            <div id="${shipName}-velocity-direction" class="value value2 ship-velocity-direction"></div>
          </li>
        </ul>
      </div>
    `;
  }
}