import type {KeyBindingType} from "../models/KeyHandler.ts";

export type KeyDirectionType = 'UP' | 'DOWN';
export type KeyEventData = {
  keyDirection: KeyDirectionType,
  binding: KeyBindingType,
  repeat: boolean,
}

export class KeyEvent extends Event {

  keyEventData: KeyEventData;

  constructor(keyDirection: KeyDirectionType, binding: KeyBindingType, repeat: boolean) {
    super("key");
    this.keyEventData = { keyDirection, binding, repeat };
  }

  get directionIsDown() {
    return this.keyEventData.keyDirection === 'DOWN';
  }

  get directionIsUp() {
    return this.keyEventData.keyDirection === 'UP';
  }

  get repeat() {
    return this.keyEventData.repeat || false;
  }

  get binding() {
    return this.keyEventData.binding;
  }
}