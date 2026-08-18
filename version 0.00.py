import os

# Define file paths and their starter contents
files = {
    "src/components/Button.jsx": """export default function Button({ children, onClick }) {
  return (
    <button className="btn" onClick={onClick}>
      {children}
    </button>
  );
}
""",
    "src/components/Header.jsx": """export default function Header({ title }) {
  return (
    <header className="header">
      <h1>{title}</h1>
    </header>
  );
}
""",
    "src/App.jsx": """import Header from "./components/Header";
import Button from "./components/Button";
import "./App.css";

export default function App() {
  return (
    <main className="container">
      <Header title="Minimal React App" />
      <Button onClick={() => alert("Clicked!")}>Click Me</Button>
    </main>
  );
}
""",
    "src/App.css": """.container {
  max-width: 600px;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
}

.btn {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  border: none;
  background-color: #0070f3;
  color: white;
  cursor: pointer;
}

.btn:hover {
  background-color: #0051a2;
}
""",
    "src/index.css": """* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: #fafafa;
  color: #111;
}
""",
    "src/main.jsx": """import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
"""
}

def build_src():
    for path, content in files.items():
        # Ensure subdirectories exist
        os.makedirs(os.path.dirname(path), exist_ok=True)
        # Write file only if it doesn't already exist
        if not os.path.exists(path):
            with open(path, "w", encoding="utf-8") as f:
                f.write(content)
            print(f"Created: {path}")
        else:
            print(f"Skipped (already exists): {path}")

if __name__ == "__main__":
    build_src()
