import React from "react";

const Loader = ({ size = 40, fullScreen = false }) => {
  return (
    <div
      className={`flex items-center justify-center ${
        fullScreen ? "fixed inset-0 bg-black/30 z-50" : ""
      }`}
    >
      <div
        className="rounded-full border-4 border-white border-t-transparent animate-spin"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          minWidth: "20px",
          minHeight: "20px",
        }}
      ></div>
    </div>
  );
};

export default Loader;
