'use client';

import React, { createContext, useContext, useState } from 'react';
import Confetti from 'react-confetti';

const ConfettiContext = createContext();

export const ConfettiProvider = ({ children }) => {
  const [active, setActive] = useState(false);
  const [pieces, setPieces] = useState(300);

  const triggerConfetti = (duration = 3000, pieceCount = 300) => {
    setPieces(pieceCount);
    setActive(true);
    setTimeout(() => setActive(false), duration);
  };

  return (
    <ConfettiContext.Provider value={{ triggerConfetti }}>
      {active && (
        <Confetti
          numberOfPieces={pieces}
          recycle={false}
          gravity={0.15}
          style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10000, pointerEvents: 'none' }}
        />
      )}
      {children}
    </ConfettiContext.Provider>
  );
};

export const useConfetti = () => {
  const context = useContext(ConfettiContext);
  if (!context) {
    throw new Error('useConfetti must be used within a ConfettiProvider');
  }
  return context;
};
