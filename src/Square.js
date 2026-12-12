import React from 'react';

const Square = ({ value, onClick, disabled }) => {
  return (
    <button
      className={`square ${value ? `square--${value.toLowerCase()}` : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={value ? `Square ${value}` : 'Empty square'}
    >
      {value}
    </button>
  );
};

export default Square;
