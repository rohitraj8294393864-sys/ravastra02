/**
 * Optional AI backend for Cloudflare Workers.
 * Set GEMINI_API_KEY as a Worker secret. Deploy with: npx wrangler deploy
 * Uses Google's Gemini REST API. Check current model availability in Google AI Studio.
 */
const MODEL = 'gemini-2.5-flash';
const cors = {
 'Access-Control-Allow-Origin': '*',
 'Access-Control-Allow-Methods': 'POST, OPTIONS',
 'Access-Control-Allow-Headers': 'Content-Type'
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{...cors,'Content-Type':'application/json'}})}
async function generate(env,prompt){
 if(!env.GEMINI_API_KEY)throw new Error('AI is not configured. Add GEMINI_API_KEY as a Worker secret.');
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${env.GEMINI_API_KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.7,maxOutputTokens:800}})});
 const data=await r.json();if(!r.ok)throw new Error(data.error?.message||'AI provider error');return data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'';
}
export default {async fetch(request,env){
 if(request.method==='OPTIONS')return new Response(null,{headers:cors});
 const url=new URL(request.url);if(request.method!=='POST')return json({error:'Use POST'},405);
 try{const body=await request.json();
  if(url.pathname==='/api/chat'){
   const message=String(body.message||'').slice(0,1500);if(!message.trim())return json({error:'Message required'},400);
   const reply=await generate(env,`You are the helpful website assistant for RaVastra, an early-stage circular economy and recycling startup in India. Be concise, honest and practical. Do not claim certifications, impact numbers, inventory, prices or capabilities that were not supplied. Encourage safe handling and local regulatory compliance. User question: ${message}`);return json({reply});
  }
  if(url.pathname==='/api/ideas'){
   const material=String(body.material||'').slice(0,250),category=String(body.category||'Any useful product').slice(0,100);if(!material.trim())return json({error:'Material required'},400);
   const raw=await generate(env,`Suggest exactly 4 practical product concepts for an Indian recycling startup using this material: ${material}. Product category: ${category}. For each include a short product name and a concise, safe high-level process. Mention material sorting/cleaning and professional controls where relevant. Do not suggest food-contact, medical, child-safety or structural uses unless compliance testing is specified. Return ONLY valid JSON array: [{"name":"...","process":"..."}]`);
   const cleaned=raw.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');let ideas;try{ideas=JSON.parse(cleaned)}catch{throw new Error('AI returned an unreadable response. Try again.')}return json({ideas:Array.isArray(ideas)?ideas.slice(0,4):[]});
  }
  return json({error:'Not found'},404);
 }catch(e){return json({error:e.message||'Request failed'},500)}
}};
