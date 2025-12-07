import React from "react";

interface CardProps {
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children }) => {
  return (
    <div
      style={{
        backgroundColor: "var(--color-bg-secondary)",
        padding: "20px",
        borderRadius: "10px",
        border: "1px solid var(--color-border)",
        marginBottom: "15px"
      }}
    >
      {children}
    </div>
  );
};
