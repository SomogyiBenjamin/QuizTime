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







   export const randomQuestion = async (rows,keys, askedQuestions) => {
        let question=[]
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
                question.push(validRows[randomIdx])
                //setClick(true)
           } 
           else{
                setTimeout(()=>{
                    question.push(validRows[randomIdx])
                    //setClick(true)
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
