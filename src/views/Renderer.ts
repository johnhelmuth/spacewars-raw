import {BoundingBox, Vector} from "../types/geometry.ts";

export type AttributeList = {
  [k: string]: string|number
}

export class Renderer extends EventTarget {

  element: HTMLElement | SVGElement;
  _inner?: HTMLElement | SVGElement;

  constructor(element: HTMLElement | SVGElement) {
    super();
    this.element = element;
  }

  get inner() {
    if (typeof this._inner === 'undefined') {
      throw new Error('this._svg referenced but has net been rendered.')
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

  buildDomElement(elementStr: string) {
    const dom = document.createElement<"div">('div');
    dom.innerHTML = elementStr.trim();
    return dom.firstChild;
  }

  render() {
    this._inner = this.buildDomElement(this.renderString()) as SVGElement;
    this.element.appendChild(this._inner);
  }

  removeSelf() {
    this.element.removeChild(this.inner);
    this._inner = undefined;
  }

  updateSelf(attrs: AttributeList, shapeToRender?: string) {
    Object.entries(attrs).forEach(([attrName, attrValue]) => {
      this.inner.setAttribute(attrName, attrValue.toString());
    });
    if (typeof shapeToRender !== 'undefined') {
      this.inner.innerHTML = shapeToRender;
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