import { useEffect, useRef } from "react";
import { PLAYER_SPEED } from "../game/constants";


export function useMovement(player){

  const keys = useRef({});


  useEffect(()=>{

    const handleDown = (e)=>{

      keys.current[e.key.toLowerCase()] = true;

    };


    const handleUp = (e)=>{

      keys.current[e.key.toLowerCase()] = false;

    };


    window.addEventListener(
      "keydown",
      handleDown
    );

    window.addEventListener(
      "keyup",
      handleUp
    );


    return ()=>{

      window.removeEventListener(
        "keydown",
        handleDown
      );

      window.removeEventListener(
        "keyup",
        handleUp
      );

    };


  },[]);



  function update(){

    let dx = 0;
    let dy = 0;


    if(keys.current["w"] || keys.current["arrowup"]){
      dy -= 1;
    }

    if(keys.current["s"] || keys.current["arrowdown"]){
      dy += 1;
    }

    if(keys.current["a"] || keys.current["arrowleft"]){
      dx -= 1;
    }

    if(keys.current["d"] || keys.current["arrowright"]){
      dx += 1;
    }



    // normalize diagonal movement
    if(dx !== 0 && dy !== 0){

      const length = Math.sqrt(
        dx * dx + dy * dy
      );

      dx /= length;
      dy /= length;

    }


    player.x += dx * PLAYER_SPEED;
    player.y += dy * PLAYER_SPEED;


    // keep inside world
    if(player.x < 0)
      player.x = 0;

    if(player.y < 0)
      player.y = 0;


  }


  return update;

}