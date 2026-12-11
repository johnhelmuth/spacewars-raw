import {KeyEvent} from "../events/KeyEvent.ts";

export type KeyBindingType = {
  objectName: string | 'display',
  action:
    'rotate-left' |
    'rotate-right' |
    'rotate-slow' |
    'drive' |
    'torpedo' |
    'toggle-animation' |
    'step-animation' |
    'toggle-round-screen',
  noRepeat?: boolean
};

export type KeyBindingsType = Array<[string, KeyBindingType]>;

export class KeyHandler extends EventTarget {

  keyMap: Map<string, KeyBindingType>;

  constructor(keyBindings: KeyBindingsType) {
    super();
    this.keyMap = new Map<string, KeyBindingType>(keyBindings);
    this.setupListeners();
  }

  setupListeners() {
    document.addEventListener('keydown', this._keyDownHandler);
    document.addEventListener('keyup', this._keyUpHandler);
  }

  removeListeners() {
    document.removeEventListener('keydown', this._keyDownHandler);
    document.removeEventListener('keyup', this._keyUpHandler);
  }

  convertKeyToControl(keyCode: string) {
    return this.keyMap.get(keyCode) as KeyBindingType;
  }

  _keyDownHandler = (e: Event) => {
    if (e instanceof KeyboardEvent) {
      const binding = this.convertKeyToControl(e.code);
      if (typeof binding === 'undefined') {
        return;
      }
      this.dispatchEvent(new KeyEvent('DOWN', binding, e.repeat));
    }
  }

  _keyUpHandler = (e: Event) => {
    if (e instanceof KeyboardEvent) {
      const binding = this.convertKeyToControl(e.code);
      if (typeof binding === 'undefined') {
        return;
      }
      this.dispatchEvent(new KeyEvent('UP', binding, e.repeat));
    }
  }

}