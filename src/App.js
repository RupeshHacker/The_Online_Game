import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import GameBoard from './GameBoard';
import LandingPage from './LandingPage';
import './App.css';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route exact path="/" element={<LandingPage />} />
        <Route path="/tic-tac-toe" element={<GameBoard />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;