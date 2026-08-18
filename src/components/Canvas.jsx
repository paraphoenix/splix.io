import { useEffect, useRef } from "react";

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  CELL_SIZE,
  COLORS
} from "../game/constants";

import { createWorld } from "../game/world";
import { createPlayer } from "../game/player";
import { useMovement } from "../hooks/useMovement";


export default function Canvas() {

  const canvasRef = useRef(null);


  const worldRef = useRef(
    createWorld()
  );


  const playerRef = useRef(
    createPlayer("player")
  );


  const movePlayer = useMovement(
    playerRef.current
  );


  useEffect(()=>{


    const canvas = canvasRef.current;

    const ctx = canvas.getContext("2d");


    const world = worldRef.current;
    const player = playerRef.current;


    player.spawn(world);



    function update(){

      movePlayer();


      player.update(world);


    }



    function draw(){

      ctx.clearRect(
        0,
        0,
        CANVAS_WIDTH,
        CANVAS_HEIGHT
      );



      // draw world

      for(
        let y = 0;
        y < world.length;
        y++
      ){

        for(
          let x = 0;
          x < world[y].length;
          x++
        ){

          const cell = world[y][x];


          let color =
            COLORS.empty;


          if(cell.type === "territory"){
            color =
              COLORS.territory;
          }


          if(cell.type === "trail"){
            color =
              COLORS.trail;
          }



          ctx.fillStyle = color;


          ctx.fillRect(
            x * CELL_SIZE,
            y * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE
          );



          ctx.strokeStyle =
            COLORS.grid;


          ctx.strokeRect(
            x * CELL_SIZE,
            y * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE
          );

        }

      }



      // draw player

      ctx.fillStyle =
        player.color;


      ctx.beginPath();


      ctx.arc(
        player.x * CELL_SIZE,
        player.y * CELL_SIZE,
        player.size * CELL_SIZE,
        0,
        Math.PI * 2
      );


      ctx.fill();



    }




    function loop(){

      update();

      draw();

      requestAnimationFrame(loop);

    }


    loop();


  },[]);



  return (

    <div className="game-container">

      <canvas

        ref={canvasRef}

        width={CANVAS_WIDTH}

        height={CANVAS_HEIGHT}

      />

    </div>

  );

}