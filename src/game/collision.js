import {
  WORLD_WIDTH,
  WORLD_HEIGHT
} from "./constants";


// Check if position is inside world boundaries
export function checkWorldBounds(x, y) {

  return (
    x >= 0 &&
    y >= 0 &&
    x < WORLD_WIDTH &&
    y < WORLD_HEIGHT
  );

}



// Check if player is touching a cell
export function getCell(world, x, y) {

  const cellX = Math.floor(x);
  const cellY = Math.floor(y);


  if (
    cellX < 0 ||
    cellY < 0 ||
    !world[cellY] ||
    !world[cellY][cellX]
  ) {

    return null;

  }


  return world[cellY][cellX];

}



// Check if player hits enemy trail
export function checkTrailCollision(
  player,
  world
) {

  for (let y = 0; y < WORLD_HEIGHT; y++) {

    for (let x = 0; x < WORLD_WIDTH; x++) {

      const cell = world[y][x];


      if (
        cell.type === "trail" &&
        cell.owner !== player.id
      ) {

        const distance =
          Math.hypot(
            player.x - x,
            player.y - y
          );


        if (distance < player.size) {

          return true;

        }

      }

    }

  }


  return false;

}



// Check if player crosses their own trail
export function checkOwnTrail(
  player,
  x,
  y
) {

  for (const point of player.trail) {

    const distance =
      Math.hypot(
        x - point.x,
        y - point.y
      );


    if (distance < player.size) {

      return true;

    }

  }


  return false;

}