import {
  claimTerritory,
  captureArea,
  addTrail
} from "./world";

import {
  PLAYER_START_X,
  PLAYER_START_Y
} from "./constants";


export function createPlayer(id = "player") {

  const player = {

    id,


    x: PLAYER_START_X,
    y: PLAYER_START_Y,


    size: 0.5,


    color: "#00ff88",


    trail: [],


    outside: false,


    alive: true,



    spawn(world) {

      claimTerritory(
        world,
        this.x,
        this.y,
        8,
        this.id
      );

    },



    update(world) {


      const cellX = Math.floor(this.x);
      const cellY = Math.floor(this.y);



      const cell =
        world[cellY]?.[cellX];



      if (!cell)
        return;



      // Moving outside your territory

      if (cell.owner !== this.id) {


        this.outside = true;



        // avoid adding the same cell many times

        const exists =
          this.trail.some(
            point =>
              point.x === cellX &&
              point.y === cellY
          );



        if (!exists) {


          this.trail.push({

            x: cellX,
            y: cellY

          });


          addTrail(

            world,

            this.x,

            this.y,

            this.id

          );

        }


        return;

      }




      // Coming back to your territory

      if (
        this.outside &&
        cell.owner === this.id
      ) {


        captureArea(
          world,
          this.id
        );


        this.trail = [];

        this.outside = false;


      }


    }

  };


  return player;

}