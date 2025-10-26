import { useEffect } from 'react';
import BlackjackGame from './components/BlackjackGame-mini';
import WebApp from "@twa-dev/sdk";

// const App: React.FC = () => {
//   return <BlackjackGame />;
// };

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
      <BlackjackGame />
    </div>
  );
}

export default App;