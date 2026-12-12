import React from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
  return (
    <div className="landing-page">
  <h1>Great minds play. Small moves win.</h1>
  <div className="button-container">
    <button><Link to="/tic-tac-toe">Play</Link></button>
  </div>
</div>
  );
}; 

export default LandingPage;