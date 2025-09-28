import React from 'react';

// FIX: The Card component was updated to accept standard HTML attributes (e.g., `style`)
// by extending React.HTMLAttributes<HTMLDivElement> and spreading the additional props.
// This resolves the error from passing an unsupported `style` prop.
// The className logic was also improved to be more robust.
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ children, className, ...props }) => {
  const baseClasses = 'bg-gray-900/50 p-6 rounded-xl border border-gray-700';
  const finalClassName = [baseClasses, className].filter(Boolean).join(' ');
  
  return (
    <div className={finalClassName} {...props}>
      {children}
    </div>
  );
};

export default Card;
