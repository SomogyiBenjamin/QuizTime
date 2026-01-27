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

