import {Renderer} from "../game-views/Renderer.ts";
import type {GameResult} from "../../pages/Game.ts";
import {Torpedo} from "../../models/Torpedo.ts";
import {Ship} from "../../models/Ship.ts";
import {Velocity} from "../../types/geometry.ts";
import {ShipNeedleView} from "../game-views/ShipNeedleView.ts";
import type {SpaceObjectView} from "../game-views/SpaceObjectView.ts";
import {ShipWedgeView} from "../game-views/ShipWedgeView.ts";
import type {KeyHandler} from "../../models/KeyHandler.ts";
import {KeyEvent} from "../../events/KeyEvent.ts";
import {Star} from "../../models/Star.ts";
import {StarView} from "../game-views/StarView.ts";

const ATTRACT_ROTATE_PER_SECOND = 20;
const MANUAL_ROTATE_PER_SECOND = 40;

class AttractView extends Renderer {

  gameResult?: GameResult;
  contentEl: HTMLElement;
  keyHandler: KeyHandler;

  shipNeedle?: Ship;
  shipNeedleView?: SpaceObjectView;
  shipNeedleParent?: HTMLElement;
  needleAnimate?: number;

  shipWedge?: Ship;
  shipWedgeView?: SpaceObjectView;
  shipWedgeParent?: HTMLElement;
  wedgeAnimate?: number;

  star?: Star;
  starView?: StarView;
  starParent?: HTMLElement;

  messageModalEl?: HTMLDivElement;

  constructor(appEl: HTMLElement, keyHandler: KeyHandler, gameResult?: GameResult) {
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
    this.keyHandler = keyHandler;
    this.render();
    this.setupListeners();
    if (gameResult) {
      this.openMessageModal();
    }
  }

  getGameResultDescription() {
    let message = 'Unknown winner';
    let detailedMessage = '';
    const {winner, loser} = this.gameResult || {};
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
        <h3>${message}</h3>
        <p>${detailedMessage}</p>
      </div>
    `;
  }

  setupListeners() {
    if (this.hasInner) {
      this.inner.addEventListener('click', this.sendStartGame)
    }
    this.keyHandler.addEventListener('key', this.handleKey);
  }

  removeListeners() {
    if (this.hasInner) {
      this.inner.removeEventListener('click', this.sendStartGame)
    }
    this.keyHandler.removeEventListener('key', this.handleKey);
  }

  handleKey = (e: Event) => {
    if (e instanceof KeyEvent) {
      if (e.directionIsDown) {
        this.keyDownHandler(e);
      } else {
        return this.keyUpHandler(e);
      }
    }
  }

  keyDownHandler(e: KeyEvent) {
    const { binding, repeat } = e;
    if (binding.objectName == 'display') {
      return;
    }
    const ship = this.getShipByName(binding.objectName);
    if (typeof ship !== 'undefined') {
      if (!!binding.noRepeat && repeat) {
        return;
      }
      switch (binding.action) {
        case 'rotate-left':
          ship.rotateAnglePerSecond = MANUAL_ROTATE_PER_SECOND;
          ship.setRotateDirection('left');
          break;
        case 'rotate-right':
          ship.rotateAnglePerSecond = MANUAL_ROTATE_PER_SECOND;
          ship.setRotateDirection('right');
          break;
        case 'rotate-slow':
          ship.setRotateFactor('slow');
          break;
        case "drive":
          ship.switchDriveOn();
          break;
        case "torpedo":
          ship.fireTorpedo();
          break;
      }
    }
  }

  keyUpHandler(e: KeyEvent) {
    const { binding } = e;
    if (binding.objectName === 'display') {
      return;
    }
    const ship = this.getShipByName(binding.objectName);
    if (typeof ship === 'undefined') {
      return;
    }
    switch (binding.action) {
      case 'rotate-left':
      case 'rotate-right':

        ship.setRotateDirection('not');
        break;
      case 'rotate-slow':
        ship.setRotateFactor('fast');
        break;
      case "drive":
        ship.switchDriveOff();
        break;
    }
  }

  getShipByName(objectName: string) {
    if (['needle', 'wedge'].includes(objectName)) {
      return objectName === 'wedge' ? this.shipWedge : this.shipNeedle;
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
    this.shipNeedle.rotateAnglePerSecond = ATTRACT_ROTATE_PER_SECOND;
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
    this.shipWedge.rotateAnglePerSecond = ATTRACT_ROTATE_PER_SECOND;
    this.wedgeAnimate = setInterval(() => {
      this.shipWedge?.rotateTick(tickPeriod);
      this.shipWedgeView?.updateRender();
    }, tickPeriod*1000)
  }

  renderStar(parent: HTMLElement) {
    this.star = new Star();
    this.starView = new StarView(this.star, {
      dimensions: {width: 128, height: 128},
      showGrid: false
    }, parent)
    this.starView.render();
  }

  renderMessageModal(parent: HTMLElement) {
    if (typeof parent !== 'undefined') {
      const messageModal = parent.querySelector<HTMLDivElement>('.message-modal');
      if (messageModal) {
        messageModal.innerHTML = this.getGameResultDescription();
      }
    }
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
      this.starParent = this._inner!.querySelector<HTMLElement>('.star .star-image') || undefined;
      if (this.starParent) {
        this.renderStar(this.starParent);
      }
      this.messageModalEl = this._inner!.querySelector<HTMLDivElement>('.message-modal-dialog') || undefined;
      if (this.messageModalEl && this.gameResult) {
        this.renderMessageModal(this.messageModalEl);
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
        <div class="star">
          <div class="star-image"></div>
          <div class="instructions">
            <p>This is the Star.</p>
            <p>It is not controlled. It pulls everything on the screen towards itself. You loose the game if you run into it.</p>
          </div>
          <div class="keys">
          </div>
        </div>
        <div class="actions">
          <button id="start-game">Start game</button>
        </div>
        <dialog closedby="any" class="message-modal-dialog">
          <div class="message-modal"></div>
        </dialog>
      </div>
    `;

  }

  openMessageModal() {
    if (this.messageModalEl && this.messageModalEl instanceof HTMLDialogElement) {
      this.messageModalEl.showModal();
    }
  }

  sendStartGame = () => {
    this.dispatchEvent(new Event('stopped'))
  }

}

export default AttractView