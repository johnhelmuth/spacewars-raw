import {Renderer} from "../game-views/Renderer.ts";
import type {GameResult} from "../../pages/Game.ts";
import {Torpedo} from "../../models/Torpedo.ts";
import {Ship} from "../../models/Ship.ts";
import {Velocity} from "../../types/geometry.ts";
import {ShipNeedleView} from "../game-views/ShipNeedleView.ts";
import type {SpaceObjectView} from "../game-views/SpaceObjectView.ts";
import {ShipWedgeView} from "../game-views/ShipWedgeView.ts";


class AttractView extends Renderer {

  gameResult?: GameResult;
  contentEl: HTMLElement;

  shipNeedle?: Ship;
  shipNeedleView?: SpaceObjectView;
  shipNeedleParent?: HTMLElement;
  needleAnimate?: number;

  shipWedge?: Ship;
  shipWedgeView?: SpaceObjectView;
  shipWedgeParent?: HTMLElement;
  wedgeAnimate?: number;

  constructor(appEl: HTMLElement, gameResult?: GameResult) {
    const screenEl = appEl.querySelector<HTMLDivElement>('#screen') || undefined;
    if (typeof screenEl === 'undefined') {
      throw new Error('Could not find screen element in AttractView');
    }
    super(screenEl);

    const contentEl = appEl.querySelector<HTMLDivElement>('#content') || undefined;
    if (typeof contentEl === 'undefined') {
      throw new Error('Could not find content element in AttractView');
    }
    contentEl.classList.add('attract-mode');
    this.contentEl = contentEl;
    this.gameResult = gameResult;
    this.render();
    this.setupListeners();
  }

  getGameResultDescription(gameResult: GameResult) {
    let message = 'Unknown winner';
    let detailedMessage = '';
    const {winner, loser} = gameResult;
    if (winner) {
      message = `${winner.prettyName} won!`;
      if (loser) {
        if (winner.destroyedBy === loser) {
          message = `No winner, both ships destroyed.`;
        } else {
          detailedMessage = `${loser.prettyName} destroyed`;
          if (loser.destroyedBy) {
            const destroyedBy = loser.destroyedBy
            let destroyedByDescription = '';
            if (destroyedBy instanceof Torpedo) {
              let torpedoSource = destroyedBy?.sourceName;
              if (destroyedBy?.sourceName === loser.prettyName) {
                torpedoSource = 'itself!';
              }
              destroyedByDescription = ` a torpedo fired by ${torpedoSource || 'a ship.'}`;
            } else {
              destroyedByDescription = destroyedBy.prettyName;
            }
            detailedMessage += ` by ${destroyedByDescription}`
          }
        }
      }
    }
    return `
      <div class="game-results">
        <p>${message}</p>
        <p>${detailedMessage}</p>
      </div>
    `;
  }

  setupListeners() {
    if (this.hasInner) {
      this.inner.addEventListener('click', this.sendStartGame)
    }
  }

  removeListeners() {
    if (this.hasInner) {
      this.inner.removeEventListener('click', this.sendStartGame)
    }
  }

  startGameClicked = () => this.dispatchEvent(new Event('stopped'))

  removeSelf() {
    this.removeListeners();
    this.stopAnimations();
    super.removeSelf();
  }

  stopAnimations() {
    if (this.needleAnimate) {
      clearInterval(this.needleAnimate);
      this.needleAnimate = undefined;
    }
    if (this.wedgeAnimate) {
      clearInterval(this.wedgeAnimate);
      this.wedgeAnimate = undefined;
    }
  }

  getShipParams(name: string) {
    return {
      name,
      position: {x: 0, y: 0},
      facing: 0,
      velocity: new Velocity(0, 0),
      driveParams: {acceleration: 0, engineOn: false},
      mass: 1,
    }
  }

  adjustRotateView(view: SpaceObjectView) {
    const { x, y } = view.boundingBox;
    view.rotatePoint = {x: -x, y: -y};
  }

  renderNeedle(parent: HTMLElement) {
    this.shipNeedle = new Ship(this.getShipParams('needle'));
    this.shipNeedleView = new ShipNeedleView(this.shipNeedle, {
      dimensions: {width: 128, height: 128},
      showGrid: false
    }, parent);
    this.adjustRotateView(this.shipNeedleView);
    this.shipNeedleView.render();
    const tickPeriod = 1/60;
    this.shipNeedle.setRotateDirection('left');
    this.shipNeedle.rotateAnglePerSecond = 20;
    this.needleAnimate = setInterval(() => {
      this.shipNeedle?.rotateTick(tickPeriod);
      this.shipNeedleView?.updateRender();
    }, tickPeriod*1000)
  }

  renderWedge(parent: HTMLElement) {
    this.shipWedge = new Ship(this.getShipParams('wedge'));
    this.shipWedgeView = new ShipWedgeView(this.shipWedge, {
      dimensions: {width: 128, height: 128},
      showGrid: false
    }, parent);
    this.adjustRotateView(this.shipWedgeView);
    this.shipWedgeView.render();
    const tickPeriod = 1/60;
    this.shipWedge.setRotateDirection('right');
    this.shipWedge.rotateAnglePerSecond = 20;
    this.wedgeAnimate = setInterval(() => {
      this.shipWedge?.rotateTick(tickPeriod);
      this.shipWedgeView?.updateRender();
    }, tickPeriod*1000)
  }

  render() {
    super.render();
    if (this.hasInner) {
      this.shipNeedleParent = this._inner!.querySelector<HTMLElement>('.ship-1 .ship-image') || undefined;
      if (this.shipNeedleParent) {
        this.renderNeedle(this.shipNeedleParent);
      }
      this.shipWedgeParent = this._inner!.querySelector<HTMLElement>('.ship-2 .ship-image') || undefined;
      if (this.shipWedgeParent) {
        this.renderWedge(this.shipWedgeParent);
      }
    }
  }

  renderString() {

    return `
      <div class="attract-screen">
        <div class="note">
          <p>This is a game where two spaceships try to destroy each other with torpedoes while avoiding falling into the star.</p>        
        </div>          
        <div class="ship-1 ship">
          <div class="ship-image"></div>
          <div class="instructions">
            <p>This is the Needle.</p>
            <p>It is controlled using the "A", "S", "D", and "W" keys </p>
          </div>
          <div class="keys">
            <ul>
              <li><strong>A</strong> - Rotate left.</li>
              <li><strong>S</strong> - Rotate right.</li>
              <li><strong>D</strong> - Fire the ship's drive.</li>
              <li><strong>W</strong> - Launch a torpedo.</li>
            </ul>
          </div>
        </div>
        <div class="ship-2 ship">
          <div class="ship-image"></div>
          <div class="instructions">
            <p>This is the Wedge.</p>
            <p>It is controlled using the Left Arrow, Right Arrow, Down Arrow, and Up Arrow keys </p>
          </div>
          <div class="keys">
            <ul>
                <li><strong>Left Arrow</strong> - Rotate left.</li>
                <li><strong>Right Arrow</strong> - Rotate right.</li>
                <li><strong>Down Arrow</strong> - Fire the ship's drive.</li>
                <li><strong>Up Arrow</strong> - Launch a torpedo.</li>
            </ul>
          </div>
        </div>
        <div class="actions">
          <button id="start-game">Start game</button>
        </div>
      </div>
    `;

  }

  sendStartGame = () => {
    this.dispatchEvent(new Event('stopped'))
  }

}

export default AttractView