import "../styles/main.css"
import { useEffect, useState, useRef } from "react";
import Papa from 'papaparse';

function MainPage(){

    const [rows, setRows] = useState([]);
    const [selected, setQuestion] = useState([])
    const [pciked, setPicked] =useState(null)
    const [keys, setKeys] =useState([])
    const askedRef = useRef([]);

    const betolt = async (fileNameParam) =>{
        const fileName = fileNameParam || localStorage.getItem('uploadedCsv') || 'Munkafuzet1.csv';
        try {
            const res = await fetch(`./files/${fileName}`);
            const text = await res.text();
            const parsed = Papa.parse(text, { header: true, dynamicTyping: true });
            if (parsed.data && parsed.data.length > 0) {
                setRows(parsed.data);
                setKeys(Object.keys(parsed.data[0] || {}));
            } else {
                setRows([]);
                setKeys([]);
            }
        } catch (err) {
            console.error(err);
        }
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
    if (askedRef.current.length >= rows.length) askedRef.current = [];

    const remaining = rows.map((_, i) => i).filter(i => !askedRef.current.includes(i));
    const idx = remaining[Math.floor(Math.random() * remaining.length)];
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
        options.forEach((item) => { 
            item.style.borderColor = "rgb(60, 43, 170)"
            item.style.boxShadow="none"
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
            <div className="option" onClick={(e)=>{
                setAnsware(e)
            }}>True</div>
            <div className="option" onClick={(e)=>{
                setAnsware(e)
            }}>False</div>
        </div>
    </div>

)


}

export default MainPage;