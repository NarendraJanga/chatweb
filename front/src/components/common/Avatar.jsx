import React from "react";

function getInitial(name = "?") {
  const n = (name || "").trim();
  return n ? n.charAt(0).toUpperCase() : "?";
}

export default function Avatar({ src, name, size = 36, className = "" }) {
  const dimension = typeof size === "number" ? `${size}px` : size;
  const styles = {
    width: dimension,
    height: dimension,
    borderRadius: "50%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#eef1f5",
    color: "#2d3748",
    fontWeight: 600,
    border: "1px solid #e2e8f0",
    overflow: "hidden",
  };

  if (src) {
    return <img src={src} alt={name} title={name} style={styles} className={className} />;
  }
  return (
    <div style={styles} className={className} title={name}>
      {getInitial(name)}
    </div>
  );
}
