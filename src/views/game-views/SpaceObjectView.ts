import {SpaceObject} from "../../models/SpaceObject.ts";
import {
  BoundingBox,
  type Point,
  pointsToBoundingBox, polygonIntersects,
  rotateVertices,
  translateVector,
  Vector
} from "../../types/geometry.ts";
import {Renderer} from "./Renderer.ts";

export interface SpaceObjectViewOptions {
  dimensions: { width: number; height: number };
  showGrid: boolean;
}

export abstract class SpaceObjectView extends Renderer {

  object: SpaceObject;
  options: SpaceObjectViewOptions;
  objectScaleWidth: number;
  objectScaleHeight: number;

  /* rotatePoint {Point} - The point in the object's coordinate system about which it rotates as its facing chagnes. */
  rotatePoint: Point;
  vertices = [] as Point[];
  _boundingBox?: BoundingBox;

  // The system tick counter
  animationTick = 0;

  // The number of ticks the destroyed animation will run.
  // TODO: Consider using a time based vs tick based animation.
  destroyedAnimationTicks = 0;

  // The system tick counter after which the object will be removed from the scene.
  destroyAfter = 0;

  changeShape = true;

  /**
   *
   * @param object
   * @param options
   * @param parentElement - This is the SVG "screen" element that represents the game "board", and contains all the
   *                        space objects in the game, each as a separate SVG.
   * @protected
   */
  protected constructor(object: SpaceObject, options: SpaceObjectViewOptions, parentElement: HTMLElement | SVGElement) {
    super(parentElement);
    this.object = object;
    this.options = options;
    this.objectScaleWidth = 1;
    this.objectScaleHeight = 1;
    this.rotatePoint = {x: 0, y: 0};
    this.destroyedAnimationTicks = 15;
  }

  abstract shape(): string;

  decommView() {
    super.removeSelf()
  }

  get boundingBox(): BoundingBox {
    if (typeof this._boundingBox === "undefined") {
      this._boundingBox = pointsToBoundingBox(this.vertices);
    }
    return this._boundingBox;
  }

  get globalOffsetPos() {
    const { x, y } = this.boundingBox;
    return translateVector(this.object.position, new Vector({ x, y }));
  }

  get globalPositionAsAttributes() {
    const p = this.globalOffsetPos;
    return this.renderAttributes({
      x: `${p.x}px`,
      y: `${p.y}px`
    })
  }

  get globalRotatePoint() {
    return translateVector(this.object.position, new Vector(this.rotatePoint));
  }

  get scaledGlobalRotatePoint() {
    const gRotatePoint = this.globalRotatePoint;
    return {
      x: gRotatePoint.x * this.objectScaleWidth,
      y: gRotatePoint.y * this.objectScaleHeight,
    };
  }

  get globalCornersRotated() {
    return rotateVertices(
      this.boundingBox.corners,
      this.rotatePoint,
      this.object.facing,
      new Vector(this.object.position)
    );
  }

  get globalRotatedBoundingBox() {
    const [topLeft, topRight, botLeft, botRight] = this.globalCornersRotated;
    return pointsToBoundingBox([topLeft, topRight, botLeft, botRight]);
  }

  get transformStyle() {
    const { x, y } = this.scaledGlobalRotatePoint;
    return `transform-origin: calc(${x}px) calc(${y}px); transform: rotate(${this.object.facing}deg);`
  }

  get viewBox() {
    return (
        ! this.runningDestroyedAnimation
          ? this.bbToViewBox(this.boundingBox)
          : this.explosionViewBox()
    )
  }

  get height() {
    return (
        !this.runningDestroyedAnimation
          ? this.boundingBox.height
          : this.explosionRadius()
    )
  }

  get width() {
    return (
        !this.runningDestroyedAnimation
            ? this.boundingBox.width
            : this.explosionRadius()
    )
  }

  get shapeToRender() {
    return (
        !this.runningDestroyedAnimation
            ? this.shape()
            : this.explosionShape()
    )
  }

  renderString() {
    return `
          <svg
            class="space-object ${this.object.type}"
            id="${this.object.id}"
            data-object-name="${this.object.name}"
            data-object-state="${this.object.state}"
            ${this.renderAttributes({ height: this.height, width: this.width })}
            ${this.globalPositionAsAttributes}
            style="${this.transformStyle}"
            viewBox="${this.viewBox}"
          >
            <g>
              ${this.shapeToRender}
            </g>
          </svg> 
    `;
    //  + this.grid() // TODO: Put this back into the rendered space object.
  }

  updateState() {
    return { 'data-object-state': this.object.state };
  }

  updateRender() {
    const {x, y} = this.globalOffsetPos;
    const { height, width, transformStyle: style, viewBox } = this;
    const shapeToRender = (! this.object.isStatic && this.changeShape)
        ? this.shapeToRender
        : undefined;
    const attrs = {
      height,
      width,
      x: `${x}px`,
      y: `${y}px`,
      style,
      viewBox,
      ...this.updateState(),
    }
    this.updateSelf(attrs, shapeToRender);
    this.changeShape = false;
  }

  grid() {
    if (this.options.showGrid) {
      const [topLeft, topRight, botLeft, botRight] = this.globalCornersRotated;
      const rotBB = this.globalRotatedBoundingBox;
      return `
            <svg 
              class="other-bb" 
              ${this.renderAttributes({height: rotBB.height, width: rotBB.width})}
              height="${rotBB.height}" 
              width="${rotBB.width}"
              x="${rotBB.x}px" y="${rotBB.y}px"
              viewBox="${this.bbToViewBox(rotBB)}"
              >
                <g class="calc-bb">
                  <path d="M ${topLeft.x} ${topLeft.y} L ${topRight.x} ${topRight.y} L ${botRight.x} ${botRight.y} L ${botLeft.x} ${botLeft.y} Z" 
                        fill="transparent"
                        stroke="grey"
                        stroke-width="1"
                  /> 
                  <circle cx="${topLeft.x}" cy="${topLeft.y}" r="3" fill="blue" />
                  <circle cx="${topRight.x}" cy="${topRight.y}" r="3" fill="lime" />
                  <circle cx="${botRight.x}" cy="${botRight.y}" r="3" fill="orange" />
                  <circle cx="${botLeft.x}" cy="${botLeft.y}" r="3" fill="purple" />
                </g>
              </svg>
      `
    }
    return '';
  }

  // The explosion animation tick is 1 through this.destroyedAnimationTicks.
  get explosionAnimationTick() {
    return this.destroyedAnimationTicks - (this.destroyAfter - this.animationTick);
  }

  /**
   * explosionAnimationTick = 1-15
   * radius = 4-32
   */
  explosionRadius() {
    return (this.explosionAnimationTick+1)*2;
  }

  explosionMaxRadius() {
    return (this.destroyedAnimationTicks+1)*2;
  }

  explosionViewBox() {
    const radius = this.explosionRadius();
    return `${-radius} ${-radius} ${radius*2} ${radius*2}`;
  }

  explosionShape() {
    // The explosion animation tick is 1 through this.destroyedAnimationTicks+1.
    const radius = this.explosionRadius();
    const radiusDiff = this.explosionMaxRadius()/4;
    let explosion = '';
    for (let r = 0; r <= radius; r+=radiusDiff) {
      explosion += `<circle cx="0" cy="0" r="${r}" fill="transparent" />`
    }
    return explosion
  }

  isCollision(ov: SpaceObjectView): boolean {
    return polygonIntersects(this.globalCornersRotated, ov.globalCornersRotated);
  }

  tick() {
    this.animationTick += 1;
    if ((this.object.destroyed && !this.runningDestroyedAnimation)) {
      this.removeSelf();
      return false;
    }
    return true;
  }

  get runningDestroyedAnimation() {
    return this.object.destroyed && (this.animationTick <= this.destroyAfter);
  }

  startDestroyAnimation() {
    this.destroyAfter = this.animationTick + this.destroyedAnimationTicks;
    this.changeShape = true;
  }
}