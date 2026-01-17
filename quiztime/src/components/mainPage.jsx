import "../styles/main.css"
import { useEffect, useState, useRef } from "react";
import Papa from 'papaparse';

function MainPage({setMenu}){

    const [rows, setRows] = useState([]);
    const [selected, setQuestion] = useState([])
    const [pciked, setPicked] =useState(null)
    const [keys, setKeys] =useState([])
    let askedQuestions=useRef([])
    const [questionCount, setCount]=useState(0)
    const [currentOptions, setOptions]=useState([])
    let shadows=["rgb(23, 92, 23)","#9c1c1c","rgb(72, 78, 21)","#6f4f0f"]
    const [canGenerate, setGenerate]=useState(true)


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
        } catch (err) {
            console.error(err);
        }
    }

    const generateRandomOptions=()=>{
        let answares=[]
        const idx= rows.findIndex(row=>row[keys[0]]===selected[keys[0]])
        let options=[idx]
        console.log(rows[idx])

        const validRows=rows.filter(row => row[keys[1]] != null && row[keys[1]] !== undefined 
                    && !options.includes(row[keys[1]]));
        answares.push(rows[idx][keys[1]])
        while(answares.length<4){
            let r=Math.floor(Math.random()*validRows.length)
            if(!options.includes(r)){
                let opt=validRows[r][keys[1]]
                if(opt!=null || opt!=undefined){
                    options.push(r)
                    answares.push(opt.toString())
                }

            }
        }
        console.log("RandomMegold: "+answares)
        console.log("Actual: "+selected[keys[1]])
        answares.sort(()=> 0.5 - Math.random())
       return answares
    }

    useEffect(() => {
        betolt();
        const handler = (e) => {
            if (e && e.detail) betolt(e.detail);
        };
        window.addEventListener('uploadedFile', handler);
        return () => window.removeEventListener('uploadedFile', handler);
      }, []);

    const randomQuestion = () => {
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
            setQuestion(validRows[randomIdx]);
        }
        else{
            setMenu(true)
            return;
        }
    }

  useEffect(() => {
    if (rows.length > 0 && keys.length > 0) {
        randomQuestion();
    }
}, [rows, keys])

  const setAnsware = async (e)=>{
    if(e.target.innerHTML=="True") setPicked(true)
    else if (e.target.innerHTML=="False") setPicked(false)
    else setPicked(e.target.innerHTML)

    let options=document.querySelectorAll(".option")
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
    

    setTimeout(() => {
        randomQuestion();
        let count=0
        options.forEach((item) => { 
            item.style.boxShadow="0 0 10px 5px "+ shadows[count]+" inset"
            count+=1
            setGenerate(true)
        });
    }, 3000)
    let question=document.querySelector(".Questiontext")
    question.classList.add("fadeOut")
    setTimeout(() => {
        question.classList.remove("fadeOut")
    }, 4000);
  }
if (!selected || keys.length === 0) {
    return <div className="container">Betöltés...</div>;
}

return(

    <div className="container">
        <div className="topHud">
            <div className="counter">{askedQuestions.current.length-1}/{questionCount}</div>
            <div className="exitButton" onClick={()=>setMenu(true)}>Exit</div>
        </div>

        <div className="question"><span className="Questiontext">{selected[keys[0]]}</span></div>

        <div className="answares">
            {drawAnswares(selected[keys[1]], setAnsware, generateRandomOptions, canGenerate, setGenerate, currentOptions, setOptions)}
        </div>



    </div>

)


}


function drawAnswares(answare, setAnsware, generateRandomOptions, canGenerate,setGenerate, currentOptions, setOptions){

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
        if(canGenerate) {
            setOptions(generateRandomOptions())
            setGenerate(false)
        }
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
 }

export default MainPage;