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



            Adventure Mode








            </div>
        
        
        </>






    )


}




export default AdventureMode;