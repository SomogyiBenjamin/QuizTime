import { useEffect, useState, useRef } from "react";
import "../styles/adventure.css"
import { LoadFile, randomQuestion,drawAnswares } from "../Functions/Utils.jsx";
import knight from "../../public/images/knightChar3.png"
import knightAttack from "../../public/images/knightAttack2.png"
import knightRun1 from "../../public/images/knightRun11.png"
import monster from "../../public/images/monsterChar2.png"

function AdventureMode({setMenu}){

    const [rows, setRows] = useState([])
    const [keys, setKeys] =useState([])
    const [selected, setQuestion]=useState([])
    const [questionCount, setCount]=useState(0)
    let askedQuestions=useRef([])
    const [currentOptions, setOptions]=useState([])
    const [canClick, setClick]=useState(true)
    const [canGenerate, setGenerate]=useState(true)
    let shadows=["rgb(23, 92, 23)","#9c1c1c","rgb(72, 78, 21)","#6f4f0f"]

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


    const handleQuestion= async () =>{
        try{

            let returnValues=await randomQuestion(rows,keys,askedQuestions,selected, {setClick}, {setOptions}, {setMenu})
            if(returnValues){
                console.log(returnValues)
                if((selected[keys[0]]===null || selected[keys[0]]===undefined || selected[keys[0]]==="")){
                    setQuestion(returnValues[0])
                    setClick(true)
                } 
                else{
                    setTimeout(()=>{
                        setQuestion(returnValues[0])
                        setClick(true)
                    },3000)
                }

                setCount(returnValues[2])
                askedQuestions.current=returnValues[1]
            }

        }catch(err){


        }
    }

    useEffect(()=>{
        
       
        handleQuestion()

    },[rows,keys])



    const setAnsware = async (e)=>{
    if(canClick){
        setClick(false)
        let options=document.querySelectorAll(".option")
        let answ=selected[keys[1]]
        setTimeout(() => {
            options.forEach((item)=>{

            selected[keys[1]]=selected[keys[1]].toString().toLowerCase()

            if (item.innerHTML.toLocaleLowerCase()==selected[keys[1]].trimEnd()){
                item.style.borderColor="Green"
                item.style.boxShadow="-5px 11px 23px #12e22b"
            }
            else{
                item.style.borderColor="Red"
                item.style.boxShadow="-5px 11px 23px #c44040"
            }


        })

        }, 500);
        let localPicked=String(e.target.innerText).toLowerCase()

        if(localPicked=="true") localPicked=true
        else if(localPicked=="false") localPicked=false
        else answ=String(answ).toLowerCase()

        handleQuestion();
        setTimeout(() => {
            let count=0
            options.forEach((item) => { 
                item.style.boxShadow="0 0 10px 5px "+ shadows[count]+" inset"
                count+=1
                setGenerate(true)
            });
        }, 3000)
        let question=document.querySelector(".questionText")
        let optionsFade=document.querySelectorAll(".option")
        question.classList.add("fadeOut")

        optionsFade.forEach(item=>item.classList.add("fadeOut"))
        setTimeout(() => {
            question.classList.remove("fadeOut")
            optionsFade.forEach(item=>item.classList.remove("fadeOut"))
        }, 4000);
    }

  };


    return(


        <>
            <div className="adventureContainer fade-in">


                        <div className="questionField">
                            <div className="questionText">
                                     {selected[keys[0]]}
                            </div>
               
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
                    {drawAnswares(selected[keys[1]], currentOptions, {setAnsware})}
                </div>

            </div>








            </div>
        
        
        </>






    )


}




export default AdventureMode;