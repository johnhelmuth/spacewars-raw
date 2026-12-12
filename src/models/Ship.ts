import {SpaceObject, type SpaceObjectParamsType} from "./SpaceObject.ts";
import {LIGHT_SPEED, Velocity} from "../types/geometry.ts";
import {TorpedoTube} from "./TorpedoTube.ts";

export type DriveParams = { acceleration: number, engineOn: boolean };

export class Drive {
  /** _acceleration is measured in meters/second **/
  _acceleration: number = 0;
  engineOn: boolean;

  constructor(params: DriveParams) {
    const { acceleration, engineOn } = params;
    this._acceleration = Math.min(acceleration, LIGHT_SPEED);
    this.engineOn = engineOn;
  }

  switchOn() {
    this.engineOn = true;
  }

  switchOff() {
    this.engineOn = false;
  }

  /** acceleration - Measured in meters per second. **/
  get acceleration() {
    if (this.engineOn) {
      return this._acceleration;
    }
    return 0;
  }
}

export type RotateDirection = 'not' | 'left' | 'right';

const FAST_ROTATE_FACTOR = 1;
const SLOW_ROTATE_FACTOR = 0.06;

export const ENGINE_ON_STATE = "engine:on";
export const ENGINE_OFF_STATE = "";

export type ShipParamsType = SpaceObjectParamsType & {
  driveParams: DriveParams;
}
export class Ship extends SpaceObject {

  drive: Drive;
  _tube?: TorpedoTube;

  /* rotateFactor - multiplier to rotate fast or slow. Maximum value is 1 */
  rotateFactor: number;

  rotateDirection: RotateDirection;

  constructor(params: ShipParamsType) {
    const { name, position, facing, velocity, driveParams, mass } = params;
    super({name, position, facing, velocity, mass});
    this.type = 'ship';
    this.drive = new Drive(driveParams);
    this._tube = new TorpedoTube();
    this.tube.setShip(this);
    this.rotateAnglePerSecond = 120; // Degrees per second
    this.rotateFactor = 1.0;
    this.rotateDirection = 'not';
    this.state = this.drive.engineOn ? ENGINE_ON_STATE : ENGINE_OFF_STATE;
  }

  decomm() {
    this._tube?.decomm();
    this._tube = undefined;
    super.decomm();
  }

  get tubeInstalled() {
    return !!this._tube;
  }

  get tube() {
    if (typeof this._tube === 'undefined') {
      throw new Error('Ship.tube referenced without it being defined.')
    }
    return this._tube;
  }

  switchDriveOn() {
    this.drive.switchOn();
    this.state = ENGINE_ON_STATE;
    this.dispatchUpdated();
  }

  switchDriveOff() {
    this.drive.switchOff();
    this.state = ENGINE_OFF_STATE;
    this.dispatchUpdated();
  }

  get acceleration() {
    return new Velocity(this.drive.acceleration, this.facing);
  }

  setRotateDirection(rotateDirection: RotateDirection) {
    this.rotateDirection = rotateDirection;
  }

  setRotateFactor(slowOrFast: 'slow' | 'fast') {
    if (slowOrFast === 'slow') {
      this.rotateFactor = SLOW_ROTATE_FACTOR;
    } else {
      this.rotateFactor = FAST_ROTATE_FACTOR;
    }
  }

  rotateTick(timePeriod: number) {
    if (this.rotateDirection !== 'not') {
      const rotateFactor = this.rotateFactor * (this.rotateDirection === 'left' ? -1 : 1);
      this.rotate(this.rotateAnglePerSecond * rotateFactor * timePeriod);
    }
  }

  fireTorpedo() {
    if (this.tubeInstalled) {
      this.tube.fireTorpedo();
    }
  }

  engineStatus(): boolean {
    return !! this.drive.acceleration;
  }

  tick(timePeriod: number) {
    super.tick(timePeriod);
    this.rotateTick(timePeriod);
    if (this.tubeInstalled) {
      this.tube.tick(timePeriod);
    }
  }
}