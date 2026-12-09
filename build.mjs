import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
const source=await readFile('index.html','utf8');
const logo=await readFile('assets/veritas-logo.jpg','base64');
const html=source.replaceAll('src="assets/veritas-logo.jpg"', 'src="data:image/jpeg;base64,'+logo+'"');
const worker=await readFile('worker.mjs','utf8');
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/server/index.js','const page = '+JSON.stringify(html)+';\n'+worker);
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
