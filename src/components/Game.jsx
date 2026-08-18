import Canvas from "./Canvas";
import HUD from "./HUD";

import "../styles/game.css";


export default function Game(){

  return (

    <div className="game-container">

      <Canvas />

      <HUD />

    </div>

  );

}