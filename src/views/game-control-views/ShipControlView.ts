import {Renderer} from "../game-views/Renderer.ts";
import type {SpaceObject} from "../../models/SpaceObject.ts";
import {Ship} from "../../models/Ship.ts";
import {roundTo} from "../../types/geometry.ts";

export class ShipControlView extends Renderer {

  _ship?: SpaceObject;
  controlBlock?: HTMLElement;
  accordionButtonEl?: HTMLElement;
  positionXControl?: HTMLElement;
  positionYControl?: HTMLElement;
  facingControl?: HTMLElement;
  velocityMagnitudeControl?: HTMLElement;
  velocityDirectionControl?: HTMLElement;
  driveStatusEl?: HTMLElement;

  /**
   *
   * @param parentEl - This is the DOM element into which the controls defined here are rendered. Referenced in the class
   *                   as `this.parentElement`, defined in the parent class `Renderer`.
   * @param ship - This is the space object (ship type) that these controls sync to.
   */
  constructor(parentEl: HTMLElement, ship: SpaceObject) {
    super(parentEl);
    this._ship = ship;
    this.render();
    this.setupControls();
    this.setupListeners();
  }

  decommView() {
    this.removeListeners();
    this.removeSelf();

    this.accordionButtonEl = undefined;
    this.positionXControl = undefined;
    this.positionYControl = undefined;
    this.facingControl = undefined;
    this.velocityMagnitudeControl = undefined;
    this.velocityDirectionControl = undefined;
    this.driveStatusEl = undefined;
    this._ship = undefined;
  }

  get ship() {
    if (typeof this._ship === 'undefined') {
      throw new Error('ship accessed before (or after) it is valid.')
    }
    return this._ship;
  }

  setupListeners() {
    this.ship.addEventListener('updated', this._updateObjectControls)
    this.accordionButtonEl?.addEventListener('click', this._handleAccordion)
  }

  removeListeners() {
    this.ship.removeEventListener('updated', this._updateObjectControls)
    this.accordionButtonEl?.removeEventListener('click', this._handleAccordion)
  }

  setupControls() {
    const shipName = this.ship.name;
    if (typeof shipName === 'undefined') {
      return;
    }
    if (!this.ship) {
      return;
    }
    this.controlBlock = this.parentElement.querySelector<HTMLDivElement>(`#${shipName}-controls`) || undefined;
    if (!this.controlBlock) {
      return;
    }
    this.accordionButtonEl = this.controlBlock.querySelector<HTMLDivElement>(`.accordion-button`) || undefined;

    this.positionXControl = this.controlBlock.querySelector<HTMLElement>('.position-x') || undefined;
    if (!this.positionXControl) {
      throw new Error(`${shipName} position X control not available!`);
    }
    this.positionYControl = this.controlBlock.querySelector<HTMLElement>('.position-y') || undefined;
    if (!this.positionYControl) {
      throw new Error(`${shipName} position Y control not available!`);
    }

    this.facingControl = this.controlBlock.querySelector<HTMLElement>('.ship-facing') || undefined;
    if (!this.facingControl) {
      throw new Error(`${shipName} facing control not available!`);
    }

    this.velocityMagnitudeControl = this.controlBlock.querySelector<HTMLElement>('.ship-velocity-magnitude') || undefined;
    if (!this.velocityMagnitudeControl) {
      throw new Error(`${shipName} velocity magnitude control not available!`);
    }
    this.velocityDirectionControl = this.controlBlock.querySelector<HTMLElement>('.ship-velocity-direction') || undefined;
    if (!this.velocityDirectionControl) {
      throw new Error(`${shipName} velocity direction control not available!`);
    }

    this.driveStatusEl = this.controlBlock.querySelector<HTMLElement>('.engine-state') || undefined;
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

  _handleAccordion = () => {
    if (this.controlBlock) {
      this.controlBlock.classList.toggle('open');
    }
  }

  renderString() {
    const shipName = this.ship.name;
    return `
      <div id="${shipName}-controls" data-object-name="${shipName}" class="controls">
        <div class="controls-container">
          <h2>${this.ship.prettyName}</h2>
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
        <svg class="accordion-button" xmlns="http://www.w3.org/2000/svg" 
             viewBox="-16 -16 32 32"
             fill="none">
          <path fill="white"/>
        </svg>
      </div>
    `;
  }
}