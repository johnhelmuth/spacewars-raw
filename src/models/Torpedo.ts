import {SpaceObject, type SpaceObjectParamsType} from "./SpaceObject.ts";
import {SelfDestructEvent} from "../events/SelfDestructEvent.ts";
import {Ship} from "./Ship.ts";

const SELF_DESTRUCT_TIME = 2; // Seconds

export type TorpedoParamsType = SpaceObjectParamsType & {
  sourceName: string
};

export class Torpedo extends SpaceObject {

  timer: number;
  source: SpaceObject | undefined;
  sourceName: string | undefined;

  constructor(params: TorpedoParamsType, source?: SpaceObject) {
    const { name, position, facing, velocity, mass } = params;
    super({ name, position, facing, velocity, mass });
    this.type = 'torpedo';
    this.timer = SELF_DESTRUCT_TIME;
    this.source = source;
    if (source) {
      // Save this for messages after Torpedo is decommed.
      this.sourceName = source.prettyName;
    }
  }

  get prettyName() {
    if (this.source) {
      return `${this.source?.prettyName}'s torpedo`;
    }
    return super.prettyName;
  }

  decomm() {
    if (this.source instanceof Ship) {
      if (this.source.tubeInstalled) {
        this.source.tube.torpedoDestroyed();
      }
      this.source = undefined;
    }
    return super.decomm();
  }

  tick(timePeriod: number) {
    super.tick(timePeriod);
    if (this.timer > 0) {
      this.timer -= timePeriod;
      if (this.timer <= 0) {
        this.dispatchEvent(new SelfDestructEvent({ object: this }));
        this.destroy(this);
      }
    }
  }
}