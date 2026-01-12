
import React, { ReactNode } from 'react';

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ title, children, className = '' }) => {
  return (
    <div className={`bg-hp-cream border-2 border-hp-brown/20 rounded-lg shadow-sm p-4 md:p-6 ${className}`}>
      {title && <h3 className="font-serif text-xl text-hp-dark-green border-b-2 border-hp-brown/10 pb-2 mb-4">{title}</h3>}
      <div>{children}</div>
    </div>
  );
};
