import React from 'react';
import { motion } from 'framer-motion';

interface YantrikLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

/**
 * Original geometric engineering mark inspired by structural trusses,
 * architectural framing, and interconnected digital intelligence nodes.
 */
export const YantrikLogo: React.FC<YantrikLogoProps> = ({ size = 34, animated = false, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="YANTRIK AI geometric engineering logo"
    >
      <defs>
        <linearGradient id="yantrikCyan" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="65%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#A3E635" />
        </linearGradient>
      </defs>
      {/* Outer isometric hexagonal frame */}
      <motion.polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        stroke="url(#yantrikCyan)"
        strokeWidth="2.8"
        strokeLinejoin="round"
        initial={animated ? { pathLength: 0, opacity: 0.2 } : false}
        animate={animated ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
      />
      {/* Internal architectural Y-truss representing YANTRIK */}
      <motion.path
        d="M17 20L32 31L47 20M32 31V51"
        stroke="#E0F2FE"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animated ? { pathLength: 0, opacity: 0 } : false}
        animate={animated ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      />
      {/* Secondary diagonal structural braces */}
      <motion.path
        d="M17 20L17 39L32 48M47 20L47 39L32 48"
        stroke="#22D3EE"
        strokeWidth="1.6"
        strokeOpacity="0.6"
        strokeLinejoin="round"
        initial={animated ? { opacity: 0 } : false}
        animate={animated ? { opacity: 1 } : undefined}
        transition={{ duration: 0.6, delay: 0.55 }}
      />
      {/* Vertex joints */}
      <circle cx="32" cy="31" r="3.4" fill="#22D3EE" />
      <circle cx="17" cy="20" r="2.2" fill="#E0F2FE" />
      <circle cx="47" cy="20" r="2.2" fill="#E0F2FE" />
      <circle cx="32" cy="51" r="2.2" fill="#A3E635" />
    </svg>
  );
};
