import type {SceneSpec} from "./Scene.ts";
import type {KeyBindingsType} from "./KeyHandler.ts";
import type {GameOptions} from "../pages/Game.ts";

export interface ConfigData {
  sceneObjects: SceneSpec;
  keyBindings: KeyBindingsType;
  gameOptions: GameOptions
}

export class ConfigModel {

  _config: ConfigData;

  constructor(config: ConfigData) {
    this._config = config;
  }

  get(keyPath: string) {
    const parsedKeyPath = keyPath.split('.');
    let configTree = this._config;
    for (let i = 0; i < parsedKeyPath.length; i++) {
      const key = parsedKeyPath[i];
      if (configTree.hasOwnProperty(key)) {
        if (i < parsedKeyPath.length - 1) {
          // @ts-ignore
          configTree = configTree[key];
        } else {
          // @ts-ignore
          return configTree[key];
        }
      }
    }
  }
}