import { useEffect } from "react";
import Puzzle1 from "./components/puzzle1-mini";
import WebApp from "@twa-dev/sdk";

function App() {
  useEffect(() => {
    // Initialize Telegram WebApp API
    WebApp.ready();

    // Optionally set up other Telegram-specific behaviors
    // This signals the app is ready to Telegram
    if (WebApp.isExpanded === false) {
      WebApp.expand();
    }
  }, []);
  return (
    <div>
      <Puzzle1 />
    </div>
  );
}

export default App;
