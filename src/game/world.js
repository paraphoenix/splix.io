import {
  WORLD_WIDTH,
  WORLD_HEIGHT
} from "./constants";


export function createWorld(){

  const world = [];


  for(let y = 0; y < WORLD_HEIGHT; y++){

    const row = [];

    for(let x = 0; x < WORLD_WIDTH; x++){

      row.push({

        x,
        y,

        type:"empty",

        owner:null

      });

    }

    world.push(row);

  }


  return world;

}



export function claimTerritory(
  world,
  x,
  y,
  size,
  owner
){

  for(
    let yy = y - Math.floor(size / 2);
    yy < y + Math.floor(size / 2);
    yy++
  ){

    for(
      let xx = x - Math.floor(size / 2);
      xx < x + Math.floor(size / 2);
      xx++
    ){

      if(
        world[yy] &&
        world[yy][xx]
      ){

        world[yy][xx].type =
          "territory";

        world[yy][xx].owner =
          owner;

      }

    }

  }

}



export function addTrail(
  world,
  x,
  y,
  owner
){

  const cellX = Math.floor(x);
  const cellY = Math.floor(y);


  if(
    world[cellY] &&
    world[cellY][cellX]
  ){

    world[cellY][cellX].type =
      "trail";

    world[cellY][cellX].owner =
      owner;

  }

}



export function captureArea(
  world,
  playerId
){

  const height = WORLD_HEIGHT;
  const width = WORLD_WIDTH;


  const visited =
    Array.from(
      {length:height},
      () => Array(width).fill(false)
    );



  function flood(x,y){


    if(
      x < 0 ||
      y < 0 ||
      x >= width ||
      y >= height
    ){
      return;
    }


    if(
      visited[y][x]
    ){
      return;
    }


    const cell =
      world[y][x];


    if(
      cell.type === "trail" &&
      cell.owner === playerId
    ){

      return;

    }



    visited[y][x] = true;


    flood(x+1,y);
    flood(x-1,y);
    flood(x,y+1);
    flood(x,y-1);

  }



  // mark outside empty spaces

  for(let x=0;x<width;x++){

    flood(x,0);

    flood(
      x,
      height-1
    );

  }


  for(let y=0;y<height;y++){

    flood(0,y);

    flood(
      width-1,
      y
    );

  }



  // fill enclosed area

  for(let y=0;y<height;y++){

    for(let x=0;x<width;x++){


      if(
        !visited[y][x]
      ){

        world[y][x].type =
          "territory";

        world[y][x].owner =
          playerId;

      }

    }

  }



  // convert trail into land

  for(let y=0;y<height;y++){

    for(let x=0;x<width;x++){


      const cell =
        world[y][x];


      if(
        cell.type === "trail" &&
        cell.owner === playerId
      ){

        cell.type =
          "territory";

      }


    }

  }


}