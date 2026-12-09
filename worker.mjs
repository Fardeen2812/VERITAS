export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path==='/' && request.method==='GET')return new Response(page,{headers:{'Content-Type':'text/html;charset=utf-8'}});
  if(path!=='/api/enquiry')return new Response('Page not found',{status:404});
  if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}});
  let data;
  try{data=await request.json()}catch{return new Response(null,{status:400})}
  const entry={};
  for(const [field,max] of Object.entries({name:120,email:254,firm:180})){
   const value=data?.[field];
   if(typeof value!=='string'||!value.trim()||value.length>max)return new Response(null,{status:400});
   entry[field]=value.trim();
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email))return new Response(null,{status:400});
  entry.receivedAt=new Date().toISOString();
  await env.BUCKET.put('enquiries/'+crypto.randomUUID()+'.json',JSON.stringify(entry));
  return new Response(null,{status:201});
 }
};
