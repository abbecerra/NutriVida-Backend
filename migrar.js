const db=require('./db'),fs=require('fs');
(async()=>{try{if(process.argv.includes('--inicial'))await db.query(fs.readFileSync('database.sql','utf8'));for(const f of fs.readdirSync('migrations').sort()){if(f.endsWith('.sql')){await db.query(fs.readFileSync('migrations/'+f,'utf8'));console.log(f,'OK')}}}catch(e){console.error(e.message);process.exitCode=1}finally{await db.end()}})();
