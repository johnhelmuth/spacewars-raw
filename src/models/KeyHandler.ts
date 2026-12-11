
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
  }

  convertKeyToControl(keyCode: string) {
    return this.keyMap.get(keyCode) as KeyBindingType;
  }
}