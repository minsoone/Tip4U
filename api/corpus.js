module.exports=async(req,res)=>{
const q=String(req.query.q||'').trim()
if(!/^[a-zA-Z][a-zA-Z ’'-]{0,60}$/.test(q))return res.status(400).json({error:'영어 단어나 짧은 구절을 입력하세요.'})
try{
const url=new URL('https://api.tatoeba.org/v1/sentences')
url.search=new URLSearchParams({q,lang:'eng',sort:'relevance',limit:'30'})
const a=await fetch(url,{signal:AbortSignal.timeout(12000)})
if(!a.ok)throw Error()
const re=new RegExp('\\b'+q+'\\b','i')
let rows=(await a.json()).data.filter(x=>!x.is_unapproved&&x.owner&&x.license==='CC BY 2.0 FR'&&re.test(x.text)&&x.text.length<220)
rows=rows.sort((a,b)=>b.text.length-a.text.length).slice(0,3)
res.setHeader('Cache-Control','s-maxage=86400')
res.json({rows})
}catch{res.status(502).json({error:'코퍼스 연결 실패. 잠시 후 다시 시도하세요.'})}
}
