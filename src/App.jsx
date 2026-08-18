import React from 'react';
import SplixCanvas from './components/SplixCanvas';

function App() {
  return (
    <div style={{ backgroundColor: "#121216", minHeight: "100vh", color: "#fff" }}>
      <h1 style={{ textAlign: "center", margin: 0, paddingTop: "20px" }}>Splix.io Clone</h1>
      <SplixCanvas />
    </div>
  );
}

export default App;