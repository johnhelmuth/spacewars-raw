import {translateVector, Vector, Velocity} from "../types/geometry.ts";
import {Ship} from "./Ship.ts";
import {TorpedoEvent} from "../events/TorpedoEvent.ts";

const MAX_TORPEDOES_IN_QUEUE = 3;
const MAX_TORPEDOES_ACTIVE = 5;
const TORPEDO_COOL_DOWN_PERIOD = 0.01; /* Second */

export class TorpedoTube extends EventTarget {

  index = 0;

  torpedoSpeed = 1200;

  _ship: Ship | undefined;

  /* Number of seconds until next torpedo launch can happen. */
  torpedoCooldown = 0;

  /* torpedoQueue - How many torpedoes are queued up to be fired. */
  torpedoQueue = 0;

  /* How many torpedoes active at one time. */
  activeTorpedoCount = 0;

  get ship() {
    if (typeof this._ship === 'undefined') {
      throw new Error('TorpedoTube() ship referenced before it has been set.');
    }
    return this._ship;
  }

  setShip(ship: Ship) {
    this._ship = ship;
  }

  decomm() {
    if (this._ship instanceof Ship) {
      this._ship = undefined;
    }
  }

  fireTorpedo() {
    if (this.activeTorpedoCount >= MAX_TORPEDOES_ACTIVE) {
      return;
    }
    if (this.torpedoCooldown > 0) {
      if (this.torpedoQueue < MAX_TORPEDOES_IN_QUEUE) {
        this.torpedoQueue++;
      }
      return;
    }
    if (this.torpedoQueue > 0) {
      this.torpedoQueue--;
    }
    this.torpedoCooldown = TORPEDO_COOL_DOWN_PERIOD;
    const { facing } = this.ship as Ship;
    const position = this.getNewTorpedoPosition();
    const velocity = this.ship.velocity.addVector(new Velocity(this.torpedoSpeed, facing));
    this.ship.dispatchEvent(new TorpedoEvent(this.ship, {
      objectName: 'torpedo',
      params: {
        name: `torpedo-${this.index++}`,
        position,
        facing,
        velocity,
        mass: 5,
        sourceName: this.ship.name,
      },
      viewName: 'torpedo-view',
    }))
  }

  getNewTorpedoPosition() {
    const { position: shipPos, facing } = this.ship as Ship;
    let torpedoOffset = 42;
    if (this.ship.velocity.magnitude > torpedoOffset && Math.abs(this.ship.velocity.direction - facing) <= 10.0) {
      torpedoOffset += this.ship.velocity.magnitude;
    }
    return translateVector(shipPos, new Vector({direction: facing, magnitude: torpedoOffset}));
  }

  torpedoCreated() {
    this.activeTorpedoCount++;
  }

  torpedoDestroyed() {
    if (this.activeTorpedoCount > 0) {
      this.activeTorpedoCount--;
    }
  }

  tick(timePeriod: number) {
    if (this.torpedoCooldown > 0) {
      this.torpedoCooldown -= timePeriod;
    } else if (this.torpedoQueue > 0) {
      this.fireTorpedo()
    }
  }
}