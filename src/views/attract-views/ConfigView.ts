import {Renderer} from "../game-views/Renderer.ts";
import type {ConfigModel} from "../../models/ConfigModel.ts";

export class ConfigView extends Renderer {

  config: ConfigModel;

  constructor(el: HTMLElement, config: ConfigModel) {
    super(el);
    this.config = config;
    this.render();
  }

  renderString() {
    return `
      <div class='config-container'>
        <div class="scene-objects">
          <fieldset class="scene-objects-object">
            <legend>Ship 1</legend>
            <label>
              Name
              <input type='text' name="ship1.params.name" value="${this.config.get('sceneObjects[0].params.name')}" />
            </label>
            <label>
              View Name
              <input type='text' name="ship1.viewName" value="${this.config.get('sceneObjects[0].viewName')}" />
            </label>
          </fieldset>
          <fieldset class="scene-objects-object">
            <legend>Ship 2</legend>
            <label>
              Name
              <input type='text' name="ship2.params.name" value="${this.config.get('sceneObjects[1].params.name')}" />
            </label>
            <label>
              View Name
              <input type='text' name="ship2.viewName" value="${this.config.get('sceneObjects[1].viewName')}" />
            </label>
          </fieldset>
        </div>
        <div class="key-bindings"
        <fieldset class="key-bindings-ship-1">
          
        </fieldset>
        <fieldset class="key-bindings-ship-2">
          
        </fieldset>
        <fieldset class="key-bindings-game">
          
        </fieldset>
      </div>
    `;
  }
}