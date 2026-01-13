import React from "react";
import { useEffect, useState, useRef } from "react";
import MainPage from "./mainPage";
import "../styles/menu.css"

function MainMenu({ inMenu, setMenu }) {
  if (!inMenu) return null;

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("http://localhost:4000/upload", {
        method: "POST",
        body: form
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();

      localStorage.setItem("uploadedCsv", data.filename);
      window.dispatchEvent(new CustomEvent("uploadedFile", { detail: data.filename }));
      console.log("Uploaded", data.filename);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="menuContainer">
      <img src="./vite.svg" alt="logo" className="logo"/>
      <br/>

      <input type="file" className="fileHolder" onChange={handleFileChange} accept=".csv"/>
      <span id="uploadText">Upload File</span>
      <div onClick={() => setMenu(false)} className="login">Login</div>

    </div>
  );
}

export default MainMenu;