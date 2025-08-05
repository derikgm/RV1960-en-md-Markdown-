const fs = require('fs');
const salida = './RV1960 en md'

const books = require('./dist/biblia/_index.json');

fs.readdir('./dist/biblia', (err, data)=>{
    
    data.forEach((file)=>{
        
        if (file != 'index.json' && file != '_index.json') {

            const bookKey = file.replace('.json', '');
            const book = books.find((b) => b.key == bookKey)
            const bookNumber = books.findIndex((b) => b.key == bookKey)
            const bookShortTitle = book.shortTitle;
            const bookAbbr = book.abbr;

            fs.mkdir(salida+'/'+ (bookNumber + 1) + ' - ' + bookShortTitle, (...p)=>{
                fs.readFile(`./dist/biblia/${file}`, 'utf8', async (err, data) => {
                    if (err) throw err;
                
                    const dataBook = JSON.parse(data); 

                    const mdBookIndex = createMd(`${bookNumber + 1} - ${book.shortTitle}/${book.shortTitle}`);

                    mdBookIndex.write(`Capítulos: \n --- \n`)

                    for (const cap in dataBook) {
                        const mdBook = await createMd(`${bookNumber + 1} - ${bookShortTitle}/${bookAbbr}-${(+cap + 1)}`)

                        const hasPrevius = (dataBook[+cap - 1] !== undefined)         
                        const hasNext = (dataBook[+cap + 1] !== undefined)         

                        writeFile(bookShortTitle, mdBook, dataBook[cap], +cap +1, bookAbbr, hasPrevius, hasNext)

                        mdBookIndex.write(`[[${bookAbbr}-${+cap +1}]]\n`)

                        mdBook.end()
                    }

                });
            })
        }

       
        
    })

})

 function writeFile(bookName, mdBook, cap, numCap, bookAbbr, hasPrevius, hasNext) {

    const link1 = (hasPrevius) ? `[[${bookAbbr}-${numCap - 1} | ← ${bookName} ${numCap - 1}]] | ` : '';
    const link2 = (hasNext) ? ` | [[${bookAbbr}-${numCap + 1} | ${bookName} ${numCap + 1} →]]` : '';

    mdBook.write('# ' + bookName + ' ' + numCap + '\n'+ '\n')
    mdBook.write(`${link1}[[${bookName}]]${link2} \n\n`)
    mdBook.write('---' + '\n'+ '\n')

    for (const ver in cap) {
        const raw = cap[ver];
        const verseText = typeof raw === 'string' ? raw : raw.text || '';
        const text = verseText.replace('__', '_');
        
        const content = '###### v' +  (+ver + 1) + '\n' + text + '\n'+ '\n'
        mdBook.write(content)
    }

    mdBook.write('---' + '\n'+ '\n')
    mdBook.write(`${link1}[[${bookName}]]${link2} \n`)
}

 function createMd(params) {
    const createStream = fs.WriteStream(salida + '/' + params + '.md');
    
    return createStream;
}
