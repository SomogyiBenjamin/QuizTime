import Papa from 'papaparse';
import React from 'react';




export const LoadFile = async (fileNameParam) =>{

        let keys=[]
        let rows=[]
        let returnObject=[]

        const fileName = fileNameParam || localStorage.getItem('uploadedCsv') || 'Munkafuzet1.csv';
        try {
            const res = await fetch(`./files/${fileName}`);
            const text = await res.text();
            const parsed = Papa.parse(text, { header: true, dynamicTyping: true });
            if (parsed.data && parsed.data.length > 0) {
                const keysArr = Object.keys(parsed.data[0] || {});
                keys=keysArr;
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

                rows=newData;
            } else {
                rows=[];
                keys=[];
            }
        } catch (err) {
            console.error(err);
        }


        returnObject=[rows,keys]
        return returnObject
    };







   export const randomQuestion = async (rows,keys, askedQuestions, selected, {setClick}, {setOptions}, {setMenu}) => {
        let question=[]
        let count=0
        let returnValues=[]
        let options=[]


        if (!rows || rows.length === 0 || !keys || keys.length === 0) return;
        
        const validRows = rows.filter(row => row[keys[0]] != null && row[keys[0]] !== undefined);
        count=validRows.length
        let questionCount=validRows.length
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
                question.push(validRows[randomIdx])
                setClick(true)
           } 
           else{
                setTimeout(()=>{
                    question.push(validRows[randomIdx])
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
                    let opt=await generateRandomOptions(validRows[randomIdx][keys[0]], validRows[randomIdx][keys[1]], rows, keys)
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
            returnValues=[validRows[randomIdx],askedQuestions.current,questionCount,options]
            if(askedQuestions.current.length===1){
                setTimeout(()=>{
                    return returnValues
                },3000)
            }
            return returnValues
       
        }
        else{
            setTimeout(()=>{
                setMenu(true)
                return;
            },3000)

        }
    };



export function drawAnswares(answare, currentOptions, {setAnsware}){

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





const generateRandomOptions= async (question, answare, rows, keys)=>{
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