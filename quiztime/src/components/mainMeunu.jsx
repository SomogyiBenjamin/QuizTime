import React from "react";
import { useEffect, useState, useRef } from "react";
import MainPage from "./mainPage";
import "../styles/menu.css"

function MainMenu({ inMenu, setMenu }) {
  if (!inMenu) return null;

  return (
    <div className="menuContainer">
      <img src="./vite.svg" alt="logo" className="logo"/>
      <div onClick={() => setMenu(false)} className="login">Login</div>
    </div>
  );
}

export default MainMenu;