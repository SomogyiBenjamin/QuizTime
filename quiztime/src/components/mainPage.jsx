import "../styles/main.css"
import { useEffect, useState, useRef } from "react";
import Papa from 'papaparse';
import foldButton from "../../public/foldButton.png"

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

    const betolt = async (fileNameParam) =>{
        const fileName = fileNameParam || localStorage.getItem('uploadedCsv') || 'Munkafuzet1.csv';
        try {
            const res = await fetch(`./files/${fileName}`);
            const text = await res.text();
            const parsed = Papa.parse(text, { header: true, dynamicTyping: true });
            if (parsed.data && parsed.data.length > 0) {
                const keysArr = Object.keys(parsed.data[0] || {});
                setKeys(keysArr);
                //console.log(parsed.data)
                const newData = parsed.data.map(row => {
                    const ans = (row[keysArr[1]] || "").toString().trim().toLowerCase();
                    if (ans === "true" || ans === "false") {
                        return {
                            ...row,
                            [keysArr[1]]: ans === "true"
                        };
                    }
                    return row;
                });

                setRows(newData);
            } else {
                setRows([]);
                setKeys([]);
            }
            askedQuestions.current=[]
        } catch (err) {
            console.error(err);
        }
    };

    const generateRandomOptions= async (question, answare)=>{
        let answares=[]
        const idx= rows.findIndex(row=>row[keys[0]]===question)
        let options=[idx]
        console.log(rows[idx])

        const validRows=rows.filter(row => row[keys[1]] != null && row[keys[1]] !== undefined 
                    && String(row[keys[1]]).toLowerCase()!=answare);
        answares.push(String(rows[idx][keys[1]]).toLowerCase())
        let cycle=0;
        while(answares.length<4 && cycle<=100){
            cycle+=1
            let r=Math.floor(Math.random()*validRows.length)
            if(!answares.includes(String(validRows[r][keys[1]]).toLowerCase())){
                let opt=validRows[r][keys[1]]
                if(opt!=null && opt!=undefined){
                    options.push(r)
                    answares.push(opt.toString())
                }

            }
        }
        console.log("RandomMegold: "+answares)
        console.log("Actual: "+answare)
        answares.sort(()=> 0.5 - Math.random())



        //Gemini Integráció

        try {
        const response = await fetch('http://localhost:4000/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
            question: `Generálj 3 nagyon rövid random hibás választ erre a kérdésre, úgy hogy maradj a témánál, a kérdést ne ismételd meg. Csak a válaszokat írd le, egysorban, számozás és bármi egyéb jelölés nélkül, pontosvesszővel elválasztva. Legyen a válasz hasonló az eredeti megoldáshoz, de ne legyen ugyan az és ne is ísmételd meg a válaszokat. A válaszok legyenek megtévesztőek, hogy elgondolkodtasson a megoldáson. Ha az eredeti válasz csak: 'Igaz' vagy 'Hamis', akkor találj ki válaszokat, hogy miért az ellenkezője. Ne legyen egyszerű. Maximum 5 szóban add meg a válaszokat. A kérdés: ${question}, a Válasz: ${answare}` 
            }),
        });
                    
            const data = await response.json();
            console.log(data.answer);
            console.log(typeof(data.answer))
            let options=data.answer.split(';')
            console.log(options)
            return options
            } catch (error) {
            console.error("Error:", error);
            console.log("Oops, something went wrong!");
        } finally {
            }


       return answares
    };

    useEffect(() => {
        betolt();
        const handler = (e) => {
            if (e && e.detail) betolt(e.detail);
        };
        window.addEventListener('uploadedFile', handler);
        return () => window.removeEventListener('uploadedFile', handler);
      }, []);

    const randomQuestion = async () => {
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
    };

  useEffect(() => {
    if (rows.length > 0 && keys.length > 0) {
        askedQuestions.current=[]
        if (askedQuestions.current.length === 0) {
            console.log(askedQuestions.current)
            randomQuestion();
        }
    }
}, [rows, keys]);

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
        randomQuestion();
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
            {drawAnswares(selected[keys[1]], setAnsware, currentOptions)}
        </div>
        </div>
        

        </div>
        



    </div>

)


}




function drawAnswares(answare, setAnsware, currentOptions){

     if(String(answare).trim().toLowerCase()==="true" || String(answare).trim().toLowerCase()==="false"){
        answare=String(answare).trim().toLowerCase()=="true"
     } 
     if (answare===undefined) return
     if(answare==true || answare==false){
         return(
             <>
                 <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>True</div>
                 <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>False</div>
             </>
         )


     }
     else{
        /*if(canGenerate) {
            setOptions(generateRandomOptions())
            setGenerate(false)
        }*/
         return(
             <>
            
             <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>{currentOptions[0]}</div>
                 <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>{currentOptions[1]}</div>
                 <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>{currentOptions[2]}</div>
                 <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>{currentOptions[3]}</div>
             </>
         )
     }
 };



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