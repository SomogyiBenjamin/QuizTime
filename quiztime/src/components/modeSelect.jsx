import "../styles/mode.css"
import studyMode from "../../public/studyModeFinal.png"
import adventureMode from "../../public/AdventureModeFinal.png"
import { useEffect, useState, useRef } from "react";



function modeSelect({setStudyMode, setMode}){



    return(

        <>
            <div className="modecontainer fade-in">
                <h1>Select the Mode you want to Study with</h1>
                <div className="mode" onClick={()=>{
                    setStudyMode(true)
                    setMode(false)
                    }}>
                   <img src={studyMode} alt="" />
                </div>

                <div className="mode">
                    <img src={adventureMode} alt="" onClick={setStudyMode(false)}/>
                </div>
            </div>

        
        </>


    )



}



export default modeSelect