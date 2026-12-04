import {Renderer} from "../game-views/Renderer.ts";
import {AttractMessageView} from "./AttractMessageView.ts";
import type {GameResult} from "../../pages/Game.ts";
import {Torpedo} from "../../models/Torpedo.ts";


export class AttractView extends Renderer {

  contentEl?: HTMLElement;
  firstPanelEl?: HTMLElement;
  screenEl?: HTMLElement;
  lastPanelEl?: HTMLElement;

  messageView?: AttractMessageView;

  constructor(appEl: HTMLElement, gameResult?: GameResult) {
    super(appEl);
    this.contentEl = this.parentElement.querySelector<HTMLElement>('#content') || undefined;
    this.firstPanelEl = this.parentElement.querySelector<HTMLElement>('#first-panel') || undefined;
    this.screenEl = this.parentElement.querySelector<HTMLElement>('#screen') || undefined;
    this.lastPanelEl = this.parentElement.querySelector<HTMLElement>('#last-panel') || undefined;

    this.contentEl?.classList.add('attract-mode');

    if (typeof this.firstPanelEl === 'undefined') {
      throw new Error('firstPanel element is undefined');
    }

    this.messageView = new AttractMessageView(this.firstPanelEl);
    if (gameResult && this.screenEl) {
      this.screenEl.innerHTML = this.getGameResultDescription(gameResult);
    }
    this.setupListeners();
  }

  getGameResultDescription(gameResult: GameResult) {
    let message = 'Unknown winner';
    let detailedMessage = '';
    const { winner, loser } = gameResult;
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
    if (this.messageView) {
      this.messageView.addEventListener('stopped', this.startGameClicked)
    }
  }

  removeListeners() {
    if (this.messageView) {
      this.messageView.removeEventListener('stopped', this.startGameClicked)
    }
  }

  startGameClicked = () => this.dispatchEvent(new Event('stopped'))

  removeSelf() {
    this.removeListeners();
    this.contentEl?.classList.remove('attract-mode');
    this.messageView?.removeSelf();
    this.messageView = undefined;
    super.removeSelf();
  }

}