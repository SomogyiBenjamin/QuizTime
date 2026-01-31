import "../styles/main.css"
import { useEffect, useState, useRef } from "react";
import Papa from 'papaparse';
import foldButton from "../../public/images/foldButton.png"
import {LoadFile, drawAnswares, randomQuestion} from "../Functions/Utils.jsx"
function MainPage({setMenu}){

    const [rows, setRows] = useState([]);
    const [selected, setQuestion] = useState([])
    const [showQuestion, setShowQuestion]=useState([])
    const [keys, setKeys] =useState([])
    let askedQuestions=useRef([])
    const [questionCount, setCount]=useState(0)
    const [currentOptions, setOptions]=useState([])
    let shadows=["rgb(23, 92, 23)","#9c1c1c","rgb(72, 78, 21)","#6f4f0f"]
    const [canGenerate, setGenerate]=useState(true)
    const [canClick, setClick]=useState(true)
    const [corrects, updateCorrect]=useState(0)


    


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
    
    useEffect(() => {
        //betolt();
        handleLoad()
        const handler = (e) => {
            if (e && e.detail) betolt(e.detail);
        };
        window.addEventListener('uploadedFile', handler);
        return () => window.removeEventListener('uploadedFile', handler);
      }, []);

    /*const randomQuestion = async () => {
        if (!rows || rows.length === 0 || !keys || keys.length === 0) return;
        
        const validRows = rows.filter(row => row[keys[0]] != null && row[keys[0]] !== undefined);
        setCount(validRows.length)
        
        if (validRows.length === 0) return;
        console.log(validRows.length +" : "+askedQuestions.current.length)
        if(askedQuestions.current.length!=validRows.length){
            let randomIdx=0
            let maxCycle=0
            do{
                 randomIdx= Math.floor(Math.random() * validRows.length);
                 maxCycle+=1
            }while(askedQuestions.current.includes(validRows[randomIdx]) || maxCycle<=100)

            askedQuestions.current.push(validRows[randomIdx])

           if((selected[keys[0]]===null || selected[keys[0]]===undefined || selected[keys[0]]==="")){
                setQuestion(validRows[randomIdx])
                setClick(true)
           } 
           else{
                setTimeout(()=>{
                    setQuestion(validRows[randomIdx])
                    setClick(true)
                },3000)
           }


            let answare=validRows[randomIdx][keys[1]]
            if(String(answare).trim().toLowerCase()==="true" || String(answare).trim().toLowerCase()==="false"){
                answare=String(answare).trim().toLowerCase()=="true"
            } 
            if(answare===true || answare===false){
               // console.warn("Gagyi megoldás xd")
                
            }
            else{
                if(questionCount!=0){
                    let opt=await generateRandomOptions(validRows[randomIdx][keys[0]], validRows[randomIdx][keys[1]])
                    setTimeout(()=>{
                        opt.push(validRows[randomIdx][keys[1]])
                        setOptions(opt)
                    },3000)
                }
                else{

                    let opt=await generateRandomOptions(validRows[randomIdx][keys[0]], validRows[randomIdx][keys[1]])
                    opt.push(validRows[randomIdx][keys[1]])
                    setOptions(opt)

                }

                

            }
            
        }
        else{
            setTimeout(()=>{
                setMenu(true)
                return;
            },3000)

        }
    }; */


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
                setOptions(returnValues[3])
                setCount(returnValues[2])

                askedQuestions.current=returnValues[1]
                console.log(askedQuestions.current)
            }

        }catch(err){


        }
    }
    useEffect(()=>{
        
       if (rows.length > 0 && keys.length > 0) {
            handleQuestion()
       }
    },[rows,keys])
 /* useEffect(() => {
    if (rows.length > 0 && keys.length > 0) {
        askedQuestions.current=[]
        if (askedQuestions.current.length === 0) {
            console.log(askedQuestions.current)
            randomQuestion();
        }
    }
}, [rows, keys]);*/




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

        addToHistory(localPicked==answ, selected, keys, updateCorrect, corrects)
        handleQuestion();
        setTimeout(() => {
            let count=0
            options.forEach((item) => { 
                item.style.boxShadow="0 0 10px 5px "+ shadows[count]+" inset"
                count+=1
                setGenerate(true)
            });
        }, 3000)
        let question=document.querySelector(".Questiontext")
        let optionsFade=document.querySelectorAll(".option")
        question.classList.add("fadeOut")

        optionsFade.forEach(item=>item.classList.add("fadeOut"))
        setTimeout(() => {
            question.classList.remove("fadeOut")
            optionsFade.forEach(item=>item.classList.remove("fadeOut"))
        }, 4000);
    }

  };

    if (!selected || keys.length === 0) {
        return <div className="container">Betöltés...</div>;
    }

return(

    <div className="container fade-in">
        <div className="topHud">
            <div className="counter">{askedQuestions.current.length-1}/{questionCount}</div>
            <div className="exitButton" onClick={()=>setMenu(true)}>Exit</div>
        </div>

        <div className="mainPart">

        <div className="questionHistory">
            <div>
                <span id="History">Question History</span>
                <span id="score">{Math.floor((corrects/(askedQuestions.current.length-1))*100) || 0} %</span>
            </div>
            <div className="historyItems"></div>
        </div>

        {/*<img src={foldButton} alt="" className="foldButton" onClick={(e)=>{
                    let qH=document.querySelector(".questionHistory")
                    console.log(qH.style)
                    qH.style.left=(-25)+"%"
                    e.target.style.left=-19+"%"
                    let rotation=e.target.style.rotate
                    console.log(e.target.style)
                    console.log(typeof(rotation))
                    console.log(rotation)
                    switch(rotation){
                        case "180deg":
                            e.target.style.rotate=360+"deg"
                            break;
                        
                        case "360deg":
                            e.target.style.rotate=180+"deg"
                            break
                        }
                    }
                }/> */}

        <div className="interactPart">
            <div className="question"><span className="Questiontext">{selected[keys[0]]}</span></div>

        <div className="answares">
            {drawAnswares(selected[keys[1]], currentOptions, {setAnsware})}
        </div>
        </div>
        

        </div>
        



    </div>

)


}








 function addToHistory(correct, selected, keys, updateCorrect, corrects){
    let historyElement=document.createElement("div")
    let history=document.querySelector(".historyItems")

    historyElement.classList.add("historyElement")
    if(correct){
        historyElement.classList.add("correct")
        updateCorrect((corrects+1))
    }
    else{
        historyElement.classList.add("incorrect")
    }
    historyElement.innerText=selected[keys[0]]
    historyElement.classList.add("fadeLeft")
    history.prepend(historyElement)

 }

export default MainPage;