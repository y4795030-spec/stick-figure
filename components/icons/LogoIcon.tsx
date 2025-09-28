
import React from 'react';

export const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect width="32" height="32" rx="8" fill="url(#paint0_linear_automation_logo)" />
      <path d="M25.6667 18.4V13.6L22.6 12.4533V10.0267L24.2 8.98667L22.1333 5.81333L19.8 6.98667L18.4267 4.42667H13.5733L12.2 6.98667L9.86667 5.81333L7.8 8.98667L9.4 10.0267V12.4533L6.33333 13.6V18.4L9.4 19.5467V21.9733L7.8 23.0133L9.86667 26.1867L12.2 25.0133L13.5733 27.5733H18.4267L19.8 25.0133L22.1333 26.1867L24.2 23.0133L22.6 21.9733V19.5467L25.6667 18.4ZM16 21.3333C13.0533 21.3333 10.6667 18.9467 10.6667 16C10.6667 13.0533 13.0533 10.6667 16 10.6667C18.9467 10.6667 21.3333 13.0533 21.3333 16C21.3333 18.9467 18.9467 21.3333 16 21.3333Z" fill="white" opacity="0.2"/>
      <path d="M14.5 19.5V12.5L19.5 16L14.5 19.5Z" fill="white"/>
      <defs>
          <linearGradient id="paint0_linear_automation_logo" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4338CA"/>
              <stop offset="1" stopColor="#BE185D"/>
          </linearGradient>
      </defs>
  </svg>
);