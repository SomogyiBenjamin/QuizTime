import React from "react";
import { useEffect, useState, useRef } from "react";
import MainPage from "./mainPage";
import "../styles/menu.css"
import uploadImg from "../../public/images/upload.PNG"
import logo from "../../public/images/quizTimeLogo.PNG"





function MainMenu({ inMenu, setMenu, mode, setMode }) {
  const [fileName,setFile]=useState("File not yet uploaded")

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
      setFile(data.filename)
      localStorage.setItem("uploadedCsv", data.filename);
      window.dispatchEvent(new CustomEvent("uploadedFile", { detail: data.filename }));
      console.log("Uploaded", data.filename);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="menuContainer fade-in">
      <img src={logo} alt="logo" className="logo"/>
      <br/>
      <div className="form">
        <form>
            <div className="file">
              <span id="uploadText">Upload File</span><br/>
              <img src={uploadImg} alt="" id="upload"/>
              <span id="fileName">{fileName}</span>
              <input type="file" className="file_upload" onChange={handleFileChange} accept=".csv"/>
            </div>
        </form>

        <div onClick={() => {
          setMode(true)
          setMenu(false)
        }} className="login">Login</div>
      </div>
      


    </div>
  );
}

export default MainMenu;