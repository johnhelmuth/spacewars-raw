import {BoundingBox, Vector} from "../../types/geometry.ts";

export type AttributeList = {
  [k: string]: string|number
}

export class Renderer extends EventTarget {

  /* this.parentElement is the DOM element into which extending classes render their content. */
  parentElement: HTMLElement | SVGElement;

  /* this.inner (this._inner) is the actual content of managed by the Renderer subclass, defined by the `renderString()`
     method.
   */
  _inner?: HTMLElement | SVGElement;

  constructor(parentElement: HTMLElement | SVGElement) {
    super();
    this.parentElement = parentElement;
  }

  get hasInner() {
    return !!this._inner;
  }

  get inner() {
    if (typeof this._inner === 'undefined') {
      throw new Error('this._inner referenced but has not been initialized.')
    }
    return this._inner;
  }

  bbToViewBox(bb: BoundingBox): string {
    return `${bb.x} ${bb.y} ${bb.width} ${bb.height}`;
  }

  renderAttributes(attrs: AttributeList) {
    return Object.entries(attrs).map(([attrName, attrValue]) => `${attrName}="${attrValue}"`).join(' ');
  }

  renderString() {
    return '';
  }

  /**
   * Builds a DOM element based on a string.
   *
   * @param elementStr - a string representing the contents, as an HTML or SVG fragment.
   *
   * @returns HTMLElement | SVGElement, depending on the string, natch.
   */
  buildDomElement(elementStr: string) {
    const dom = document.createElement<"div">('div');
    dom.innerHTML = elementStr.trim();
    return dom.firstChild;
  }

  render() {
    this._inner = this.buildDomElement(this.renderString()) as SVGElement;
    this.parentElement.appendChild(this._inner);
  }

  updateSelf(attrs: AttributeList, shapeToRender?: string) {
    if (this.hasInner) {
      Object.entries(attrs).forEach(([attrName, attrValue]) => {
        this.inner.setAttribute(attrName, attrValue.toString());
      });
      if (typeof shapeToRender !== 'undefined') {
        this.inner.innerHTML = shapeToRender;
      }
    }
  }

  /**
   * Removes all child elements of this view's parent element.
   */
  decommView() {
    while(this.parentElement.hasChildNodes()) {
      const child = this.parentElement.firstChild;
      if (child) {
        this.parentElement.removeChild(child);
      }
    }
    this._inner = undefined;
  }

  /**
   * removeSelf() - Removes this particular child from the parent element.
   */
  removeSelf() {
    if (this.hasInner) {
      this.parentElement.removeChild(this.inner);
      this._inner = undefined;
    }
  }


  inscribedPolygonVertices(r: number, numberOfVertices: number) {
    const baseAngle = 360 / numberOfVertices;
    const angles = [] as number[];
    for (let a = 0; a < 360; a += baseAngle) {
      angles.push(a);
    }
    return angles
      .map(angle => {
        const {x, y} = new Vector({magnitude: r, direction: angle});
        return {x, y};
      })
  }

  inscribedPolystarPath(r: number, numberOfRays: number) {
    return this.inscribedPolygonVertices(r, numberOfRays)
      .reduce((s, {x, y}) => {
        return s + `M 0,0 L ${x},${y} `
      }, '');
  }

  inscribedPolygonPath(r: number, numberOfVertices: number) {
    return this.inscribedPolygonVertices(r, numberOfVertices)
      .reduce((s, {x, y}) => {
        const action = s ? 'L ' : 'M ';
        return s + `${action} ${x},${y} `
      }, '') + 'Z';
  }

  inscribedTrianglePath(r: number) {
    return this.inscribedPolygonPath(r, 3);
  }

  inscribedSquarePath(r: number) {
    return this.inscribedPolygonPath(r, 4);
  }
}