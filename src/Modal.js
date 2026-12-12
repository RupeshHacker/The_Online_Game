import React from 'react';
import './Modal.css';

const CustomModal = ({ show, winner, onClose, onPlayAgain }) => {
  const isDraw = winner === 'Draw';
  const message = isDraw ? 'The match ended in a draw.' : `Player ${winner} wins the round!`;

  return (
    <div className={`game-modal ${show ? 'game-modal--open' : ''}`} aria-hidden={!show}>
      <div className="game-modal__backdrop" onClick={onClose} />
      <div className="game-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="game-result-title">
        <div className="game-modal__card">
          <button type="button" className="game-modal__close" onClick={onClose} aria-label="Close">
            ×
          </button>
          <div className="modal-header">
            <div className={`game-modal__icon ${isDraw ? 'game-modal__icon--draw' : ''}`}>
              {isDraw ? '=' : '♛'}
            </div>
            <p className="game-modal__eyebrow">Round complete</p>
            <h2 id="game-result-title">{isDraw ? 'Draw game' : 'We have a winner!'}</h2>
          </div>
          <div className="modal-body">
            <p>{message}</p>
          </div>
          <div className="modal-footer">
            <button type="button" className="game-modal__button game-modal__button--secondary" onClick={onClose}>
              Close
            </button>
            <button type="button" className="game-modal__button game-modal__button--primary" onClick={onPlayAgain}>
              Play Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomModal;
