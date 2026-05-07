import React from 'react';
import { GameProvider } from './context/GameContext';
import MainPage from './pages/MainPage';
import './index.css';

function App() {
  return (
    <GameProvider>
      <MainPage />
    </GameProvider>
  );
}

export default App;
