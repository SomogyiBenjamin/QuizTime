import "../styles/main.css"
import { useEffect, useState, useRef } from "react";
import Papa from 'papaparse';

function MainPage(){

    const [rows, setRows] = useState([]);
    const [selected, setQuestion] = useState([])
    const [pciked, setPicked] =useState(null)
    const [keys, setKeys] =useState([])
    const askedRef = useRef([]);
    let shadows=["rgb(23, 92, 23)","#9c1c1c","rgb(72, 78, 21)","#6f4f0f"]


    const betolt = async (fileNameParam) =>{
        const fileName = fileNameParam || localStorage.getItem('uploadedCsv') || 'Munkafuzet1.csv';
        try {
            const res = await fetch(`./files/${fileName}`);
            const text = await res.text();
            const parsed = Papa.parse(text, { header: true, dynamicTyping: true });
            if (parsed.data && parsed.data.length > 0) {
                const keysArr = Object.keys(parsed.data[0] || {});
                setKeys(keysArr);
                console.log(parsed.data)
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
        while(answares.length<4){
            let r=Math.floor(Math.random()*rows.length)
            if(!options.includes(r)){
                let opt=rows[r][keys[1]]
                if(opt!=null || opt!=undefined){
                    options.push(r)
                    answares.push(opt.toString())
                }

            }
        }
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
    if (!rows || rows.length === 0) return;
    if (askedRef.current.length >= rows.length-1) askedRef.current = [];

    const remaining = rows.map((_, i) => i).filter(i => !askedRef.current.includes(i));
    const idx = remaining[Math.floor(Math.random() * remaining.length-1)];
    askedRef.current.push(idx);
    setQuestion(rows[idx]);
}

  useEffect(()=>{

    randomQuestion()
  },[rows])

  const setAnsware = async (e)=>{
    if(e.target.innerHTML=="True") setPicked(true)
    else if (e.target.innerHTML=="False") setPicked(false)
    else setPicked(e.target.innerHTML)

    let options=document.querySelectorAll(".option")

    options.forEach((item)=>{
        console.log(item.innerHTML)
        selected[keys[1]]=selected[keys[1]].toString().toLowerCase()
        console.log(typeof(selected[keys[1]]))
        console.log(typeof(item.innerHTML))
        if (item.innerHTML.toLocaleLowerCase()==selected[keys[1]].trimEnd()){
            item.style.borderColor="Green"
            item.style.boxShadow="-5px 11px 23px #12e22b"
        }
        else{
            item.style.borderColor="Red"
            item.style.boxShadow="-5px 11px 23px #c44040"
        }
    })

    setTimeout(() => {
        randomQuestion();
        let count=0
        options.forEach((item) => { 
            item.style.boxShadow="0 0 10px 5px "+ shadows[count]+" inset"
            count+=1
        });
    }, 3000)
  }
if (!selected || keys.length === 0) {
    return <div className="container">Betöltés...</div>;
}

return(

    <div className="container">    
        <div className="counter">{askedRef.current.length}/{rows.length}</div>
        <div className="question">{selected[keys[0]]}</div>

        <div className="answares">
            {drawAnswares(selected[keys[1]], setAnsware, generateRandomOptions)}
        </div>
    </div>

)


}


function drawAnswares(answare, setAnsware, generateRandomOptions){
     console.log(typeof(answare))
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

        const randomOptions=generateRandomOptions()
         return(
             <>
            
             <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>{randomOptions[0]}</div>
                 <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>{randomOptions[1]}</div>
                 <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>{randomOptions[2]}</div>
                 <div className="option" onClick={(e)=>{
                    setAnsware(e)
                 }}>{randomOptions[3]}</div>
             </>
         )
     }
 }

export default MainPage;