import PhysicsEngine from "../../models/PhysicsEngine.ts";
import type Scene from "../../models/Scene.ts";
import {TickEvent} from "../../events/TickEvent.ts";
import {BoundingBox} from "../../types/geometry.ts";
import {Renderer} from "./Renderer.ts";
import {CollisionEvent} from "../../events/CollisionEvent.ts";

/**
 * SceneView
 *
 * The SceneView class includes the scene the objects in it, and runs the simulation.
 * options
 *   global behavior flags and metadata for the current world
 * scene
 *   defines geometry (size of screen) and options
 *   has multiple ObjectViews
 *     each ObjectView is responsible for rendering an object in the scene.
 *     each ObjectView has a Model that is responsible for the Object's behavior.
 * physics engine
 *   runs a loop that updates each model for the current time tick.
 *   handles collisions between models
 *   handles screen edges
 * world controller
 *   handles user controls and passes messages to the appropriate object
 *   handles messages from objects and the physics engine
 */
export class SceneView extends Renderer {
  scene: Scene;
  engine: PhysicsEngine;

  animationRunning: boolean = false;
  animationIsStepping: boolean = false;
  animationFrameRequestId: number | undefined;
  tickHandlerId: number | undefined;

  startTime: DOMHighResTimeStamp | undefined;
  lastTickTime: DOMHighResTimeStamp | undefined;
  _scaledBoundingBox: BoundingBox | undefined;

  /**
   *
   * @param scene
   * @param screenEl - The element on the screen into which this class renders the game board as a single SVG, and
   *                   which contains all the rendered objects (each as a separate SVG). Referenced in the class
   *                   as `this.parentElement`, defined in the parent class `Renderer`.
   */
  constructor(scene: Scene, screenEl: HTMLElement) {
    super(screenEl);
    screenEl.innerHTML = '';
    this.scene = scene;
    this.engine = new PhysicsEngine(this.scene.boundingBox, this.scaledBoundingBox);
    this.setupListeners();
  }

  decommView() {
    this.removeListeners();
    this.stop();
    super.decommView();
  }

  setupListeners() {
    this.engine.addEventListener('collision', this.handleCollisionEvent);
  }

  removeListeners() {
    this.engine.removeEventListener('collision', this.handleCollisionEvent);
  }

  get scaledBoundingBox() {
    if (typeof this._scaledBoundingBox === 'undefined') {
      this._scaledBoundingBox = this.parentElementDimensions.scaledBoundingBox;
    }
    if (typeof this._scaledBoundingBox !== 'undefined') {
      return this._scaledBoundingBox;
    }
    throw new Error("No scaled bounding box in SceneView.")
  }

  get parentElementDimensions() {
    if (typeof this.parentElement !== 'undefined' && this.parentElement instanceof HTMLElement) {
      const width = this.parentElement.offsetWidth;
      const height = this.parentElement.offsetHeight;

      const { width: sceneWidth, height: sceneHeight }
          = this.scene.boundingBox;

      const scaleX = sceneWidth / width;
      const scaleY = sceneHeight / height;

      const scale = (scaleY > scaleX) ? scaleY : scaleX;

      const x = -(width) / 2;
      const y = -(height) / 2;
      const insetAmount = this.scene.options.edgeInset;
      return {
        boundingBox: new BoundingBox({x, y, width, height}),
        scaledBoundingBox: new BoundingBox({
          x: x*scale + insetAmount,
          y: y*scale + insetAmount,
          width: width * scale - insetAmount * 2,
          height: height * scale - insetAmount * 2
        }),
        scaleX,
        scaleY,
        scale,
      };
    }
    const emptyBoundingBoxData = { x: 0, y: 0, width: 0, height: 0 }
    return {
      boundingBox: new BoundingBox(emptyBoundingBoxData),
      scaledBoundingBox: new BoundingBox(emptyBoundingBoxData),
      scaleX: 1,
      scaleY: 1,
      scale: 1
    };
  }

  get isRunningAnimation() {
    return this.animationRunning;
  }

  start() {
    this.animationRunning = true;
    this.cancelAnimationFrameRequest();
    const timestamp = performance.now();
    if (typeof this.startTime === 'undefined') {
      this.startTime = timestamp;
    }
    this.waitForFrameToUpdate();
  }

  stop() {
    this.animationRunning = false;
    if (typeof this.tickHandlerId === 'number') {
      clearInterval(this.tickHandlerId);
      this.tickHandlerId = undefined;
    }
    if (typeof this.animationFrameRequestId === 'number') {
      cancelAnimationFrame(this.animationFrameRequestId);
      this.animationFrameRequestId = undefined;
    }
  }

  get isStepping() {
    return this.animationIsStepping;
  }

  step() {
    this.animationIsStepping = true;
    const timestamp = performance.now();
    if (typeof this.startTime === 'undefined') {
      this.startTime = timestamp;
    }
    this.waitForFrameToUpdate();
  }

  handleCollisionEvent = (e: Event) => {
    if (e instanceof CollisionEvent) {
      this.dispatchEvent(e.clone());
    }
  };

  waitForFrameToUpdate() {
    this.animationFrameRequestId = requestAnimationFrame(this.frameHandler.bind(this));
  }

  frameHandler(timestamp: DOMHighResTimeStamp) {
    if (this.isRunningAnimation || this.isStepping) {
      this.engine.tick(this.scene, timestamp);
      this.dispatchEvent(new TickEvent(timestamp));
      this.lastTickTime = timestamp;
      this.updateRender();
      if (this.isRunningAnimation) {
        this.waitForFrameToUpdate();
      } else {
        this.animationFrameRequestId = undefined;
        this.animationIsStepping = false;
      }
    }
  }

  cancelAnimationFrameRequest() {
    if (typeof this.animationFrameRequestId === 'number') {
      cancelAnimationFrame(this.animationFrameRequestId);
    }
    this.animationFrameRequestId = undefined;
  }

  /**
   * Render the initial SVG object, store DOM object for same on a property.
   */
  renderString() {
    const renderedSVG = `
          <svg
              xmlns="http://www.w3.org/2000/svg"
              width="100%" height="100%"
              viewBox="${this.bbToViewBox(this.scene.boundingBox)}"
              preserveAspectRatio="xMidYMid meet"
          >
          </svg>
    `;
    return renderedSVG;
  }

  updateRender() {
    this.updateSelf({ viewBox: this.bbToViewBox(this.scene.boundingBox) });
    this.scene.objects.forEach((object) => {object.updateRender()})
  }

  grid() {
    if (! this.scene.showGrid) {
      return '';
    }

    const elDims = this.parentElementDimensions;
    if (typeof elDims !== 'undefined') {
      const { scaledBoundingBox } = elDims;

      const { x, y, x2, y2, width, height } = scaledBoundingBox;

      const dotRadius = 20;
      const corners = [
        `<rect x="${x}" y="${y}" width="${width}" height="${height}" stroke="blue" stroke-width="5" fill="transparent" />`,
        `<circle cx="${x}" cy="${y}" r="${dotRadius}" fill="red" />`,
        `<circle cx="${x2}" cy="${y}" r="${dotRadius}" fill="red" />`,
        `<circle cx="${x2}" cy="${y2}" r="${dotRadius}" fill="red" />`,
        `<circle cx="${x}" cy="${y2}" r="${dotRadius}" fill="red" />`,
      ]
      return corners.join('\n')
      + `<circle cx="0" cy="0" r="2" stroke="lightgrey" stroke-width="1" />
      <!--        <rect x="-32" y="-32" width="64" height="64" stroke="lightgrey" fill="none" />-->
        `
    }
    return '';
  }
}