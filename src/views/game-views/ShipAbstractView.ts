import { SpaceObjectView } from "./SpaceObjectView.ts";

export abstract class ShipAbstractView extends SpaceObjectView {

  get enginePosition() {
    return { x: 0, y: 0 };
  }

  engineOnShape() {
    const animateFlame=`
     <animateTransform attributeName="transform"
               begin=".1s"
               dur="0.3s"
               type="scale"
               from=".5 1.75"
               to="1 2"
               repeatCount="indefinite"
      />
    `;
    const { x, y } = this.enginePosition;
    return `
  
  <svg class="engine-flame" x="${x}" y="${y}" width="6" height="9.14" viewBox="-26 -32 48 64"> 
    <path
       d="M 5,2 C 6,-3 6,-5 4,-9 1,-13 1,-19 5,-19 10,-19 9,11 15,17 15,8 26,-15 13,-31 H -13 C -24,-14 -14,6 -15,16 -9,10 -10,-19 -5,-19 -1,-19 -2,-13 -4,-9 -6,-5 -6,-3 -5,2 -4,7 0,30 0,30 0,30 3,7 5,2 Z"
       fill="transparent"
       stroke-width="1"
    >
    ${animateFlame}
    </path>
  </svg>`
  }

  shape() {
    return ``;
  }
}