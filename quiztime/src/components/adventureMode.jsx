import { useEffect, useState, useRef } from "react";
import { LoadFile } from "../Functions/Utils";


function AdventureMode(){

    const [rows, setRows] = useState([]);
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
    }


    useEffect(()=>{
        handleLoad()

    },[])



    return(


        <>
            <div className="adventureContainer">





            <div className="characterField">


                karakterek

            </div>


            <div className="questionField">
                    Kérdés
            </div>

            <div className="interface">

                <div className="useables">
                    Itemek
                </div>

                <div className="answares">
                    Válaszok
                </div>

            </div>








            </div>
        
        
        </>






    )


}




export default AdventureMode;