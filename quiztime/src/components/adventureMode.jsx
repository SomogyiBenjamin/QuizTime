import { useEffect, useState, useRef } from "react";
import "../styles/adventure.css"
import { LoadFile, randomQuestion } from "../Functions/Utils";
import knight from "../../public/images/knightChar3.png"
import knightAttack from "../../public/images/knightAttack2.png"
import knightRun1 from "../../public/images/knightRun11.png"
import monster from "../../public/images/monsterChar2.png"

function AdventureMode(){

    const [rows, setRows] = useState([])
    const [keys, setKeys] =useState([])





    const handleLoad = async () => {
        try {
            let file = await LoadFile();

            if (file && file.length >= 2) {
                setRows(file[0]);
                setKeys(file[1]);
            }
        } 
        catch (err) {
            console.error("Hiba:", err);
        }
    };


    useEffect(()=>{
        handleLoad()

    },[])



    return(


        <>
            <div className="adventureContainer fade-in">


                        <div className="questionField">
                    Kérdés
            </div>


            <div className="characterField">


                <img src={knight} alt="" className="character" id="knight"/>
                <img src={monster} alt="" className="character" id="monster"/>
            </div>




            <div className="interface">

                <div className="useables">
                    Itemek
                </div>

                <div className="adventureAnswares">
                    Válaszok
                </div>

            </div>








            </div>
        
        
        </>






    )


}




export default AdventureMode;