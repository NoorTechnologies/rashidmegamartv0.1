import {NextRequest,NextResponse} from "next/server";

const URL=(process.env.NEXT_PUBLIC_SUPABASE_URL||"").replace(/\/$/,"");
const KEY=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||"";
const COOKIE="rmm-admin-session";
type Session={access_token:string;refresh_token:string;expires_at:number;user:{id:string;email?:string}};
type KitInput={id:string;name:string;subtitle?:string;category_id:string|null;image:string;price:number;old_price:number|null;discount:string|null;description:string;is_featured:boolean;is_available:boolean;items:Array<{item_name:string;quantity:string|null;unit_price:number|null}>};
function readSession(req:NextRequest):Session|null{try{const raw=req.cookies.get(COOKIE)?.value;if(!raw)return null;const s=JSON.parse(Buffer.from(raw,"base64url").toString("utf8")) as Session;return s.access_token&&s.refresh_token?s:null;}catch{return null;}}
function cookie(res:NextResponse,s:Session){res.cookies.set(COOKIE,Buffer.from(JSON.stringify(s)).toString("base64url"),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/api/admin",maxAge:30*60});}
function clear(res:NextResponse){res.cookies.set(COOKIE,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/api/admin",maxAge:0});}
async function auth(path:string,body:Record<string,unknown>){return fetch(URL+"/auth/v1/"+path,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});}
async function rest(path:string,s:Session,init:RequestInit={}){return fetch(URL+"/rest/v1/"+path,{...init,cache:"no-store",headers:{apikey:KEY,Authorization:"Bearer "+s.access_token,"Content-Type":"application/json",...(init.headers||{})}});}
async function authorized(req:NextRequest){const s=readSession(req);if(!s)return null;if(s.expires_at<=Math.floor(Date.now()/1000)+60)return null;
 const check=await rest("rpc/is_current_admin",s,{method:"POST",body:"{}"});if(!check.ok||(await check.json())!==true)return null;return s;}
async function failMessage(r:Response){const p=await r.json().catch(()=>({}));return p.msg||p.message||p.error_description||"Request could not be completed.";}
export async function GET(req:NextRequest){
 if(!URL||!KEY)return NextResponse.json({error:"Admin service is not configured."},{status:503});
 const s=await authorized(req);if(!s){const res=NextResponse.json({authenticated:false},{status:401});clear(res);return res;}
 if(req.nextUrl.searchParams.get("check")==="1"){const res=NextResponse.json({authenticated:true,email:s.user.email||""});cookie(res,s);return res;}
 const [kr,ir,or,cr]=await Promise.all([rest("kits?select=*&order=updated_at.desc",s),rest("kit_items?select=id,kit_id,item_name,quantity,unit_price,sort_order&order=sort_order.asc",s),rest("customer_orders?select=id,customer_name,phone,delivery_address,subtotal,payment_preference,status,created_at,items&order=created_at.desc&limit=100",s),rest("categories?select=id,name,image,description,href,sort_order,is_active&order=sort_order.asc,name.asc",s)]);
 for(const r of [kr,ir,or,cr])if(!r.ok)return NextResponse.json({error:await failMessage(r)},{status:r.status});
 const [kits,items,orders,categories]=await Promise.all([kr.json(),ir.json(),or.json(),cr.json()]);
 const res=NextResponse.json({authenticated:true,kits:kits.map((k:Record<string,unknown>)=>({...k,items:items.filter((i:Record<string,unknown>)=>i.kit_id===k.id)})),orders,categories});
 cookie(res,s);return res;
}
export async function POST(req:NextRequest){
 if(!URL||!KEY)return NextResponse.json({error:"Admin service is not configured."},{status:503});
 const origin=req.headers.get("origin");
 if(!origin||origin!==new URL(req.url).origin)return NextResponse.json({error:"This request could not be verified."},{status:403});
 if(!req.headers.get("content-type")?.toLowerCase().includes("application/json"))return NextResponse.json({error:"Unsupported request format."},{status:415});
 const body=await req.json().catch(()=>({})) as Record<string,unknown>;
 if(body.action==="password-login"){
  const email=String(body.email||"").trim().toLowerCase();
  const password=String(body.password||"");
  if(email!=="technoorpvt@gmail.com"||password.length<8)return NextResponse.json({error:"Enter the authorized admin email and a valid password."},{status:400});
  const r=await auth("token?grant_type=password",{email,password});
  if(!r.ok)return NextResponse.json({error:"Email or password is incorrect, or this account is not authorised."},{status:401});
  const p=await r.json();
  if(!p.access_token||!p.refresh_token||!p.user?.id)return NextResponse.json({error:"Supabase did not return a valid login session."},{status:401});
  const s:Session={access_token:p.access_token,refresh_token:p.refresh_token,expires_at:Math.floor(Date.now()/1000)+(p.expires_in||3600),user:p.user};
  const check=await rest("rpc/is_current_admin",s,{method:"POST",body:"{}"});
  if(!check.ok||(await check.json())!==true){await fetch(URL+"/auth/v1/logout",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+s.access_token}}).catch(()=>undefined);return NextResponse.json({error:"This account is not authorized for the Admin Panel."},{status:403});}
  const res=NextResponse.json({ok:true});cookie(res,s);return res;
 }
 if(body.action==="logout"){const s=readSession(req);if(s)await fetch(URL+"/auth/v1/logout",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+s.access_token}}).catch(()=>undefined);const res=NextResponse.json({ok:true});clear(res);return res;}
 const s=await authorized(req);if(!s){const res=NextResponse.json({error:"Admin authentication required."},{status:401});clear(res);return res;}
 if(body.action==="save-kit"){
  const k=body.kit as KitInput;if(!k||!k.id||!k.name?.trim()||!Number.isFinite(Number(k.price))||Number(k.price)<0)return NextResponse.json({error:"Kit ID, name and a valid price are required."},{status:400});
  const row={id:k.id,name:k.name.trim(),subtitle:k.subtitle||"",category_id:k.category_id||null,image:k.image||"",price:Number(k.price),old_price:k.old_price==null?null:Number(k.old_price),discount:k.discount||null,description:k.description||"",is_featured:!!k.is_featured,is_available:!!k.is_available,updated_at:new Date().toISOString()};
  let r=await rest("kits?on_conflict=id",s,{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(row)});if(!r.ok)return NextResponse.json({error:await failMessage(r)},{status:r.status});
  r=await rest("kit_items?kit_id=eq."+encodeURIComponent(k.id),s,{method:"DELETE",headers:{Prefer:"return=minimal"}});if(!r.ok)return NextResponse.json({error:"Kit saved but its item list could not be replaced: "+await failMessage(r)},{status:r.status});
  const items=(k.items||[]).filter(i=>i.item_name?.trim()).map((i,n)=>({kit_id:k.id,item_name:i.item_name.trim(),quantity:i.quantity?.trim()||null,unit_price:i.unit_price==null?null:Number(i.unit_price),sort_order:n+1}));
  if(items.some((i)=>i.unit_price!==null&&(!Number.isFinite(i.unit_price)||i.unit_price<0)))return NextResponse.json({error:"Every item price must be zero or a positive amount."},{status:400});
  if(items.length){r=await rest("kit_items",s,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify(items)});if(!r.ok)return NextResponse.json({error:"Kit saved but items could not be saved: "+await failMessage(r)},{status:r.status});}
  return NextResponse.json({ok:true});
 }
 if(body.action==="delete-kit"){
  const id=String(body.id||"");if(!id)return NextResponse.json({error:"Kit ID is required."},{status:400});
  let r=await rest("kit_items?kit_id=eq."+encodeURIComponent(id),s,{method:"DELETE"});if(!r.ok)return NextResponse.json({error:await failMessage(r)},{status:r.status});r=await rest("kits?id=eq."+encodeURIComponent(id),s,{method:"DELETE"});if(!r.ok)return NextResponse.json({error:await failMessage(r)},{status:r.status});return NextResponse.json({ok:true});
 }
 if(body.action==="save-category"){
  const category=body.category as Record<string,unknown>|undefined;
  const id=String(category?.id||"").trim().toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-|-$/g,"");
  const name=String(category?.name||"").trim();
  if(!id||!name||name.length>80)return NextResponse.json({error:"A valid category ID and name are required."},{status:400});
  const image=String(category?.image||"").trim().slice(0,500);
  const description=String(category?.description||"").trim().slice(0,240);
  const href=String(category?.href||("/shop?category="+encodeURIComponent(id))).trim().slice(0,300);
  const sortOrder=Number(category?.sort_order??0);
  if(!Number.isInteger(sortOrder)||sortOrder<0)return NextResponse.json({error:"Category sort order must be a positive whole number."},{status:400});
  const row={id,name,image,description,href,sort_order:sortOrder,is_active:category?.is_active!==false,updated_at:new Date().toISOString()};
  const r=await rest("categories?on_conflict=id",s,{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(row)});
  if(!r.ok)return NextResponse.json({error:await failMessage(r)},{status:r.status});
  return NextResponse.json({ok:true});
 }
 if(body.action==="update-category"){
  const id=String(body.id||"");if(!id||typeof body.is_active!=="boolean")return NextResponse.json({error:"Invalid category update."},{status:400});
  const r=await rest("categories?id=eq."+encodeURIComponent(id),s,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({is_active:body.is_active,updated_at:new Date().toISOString()})});if(!r.ok)return NextResponse.json({error:await failMessage(r)},{status:r.status});return NextResponse.json({ok:true});
 }
 if(body.action==="update-order"){
  const id=String(body.id||""),status=String(body.status||"");const allowed=["pending_confirmation","confirmed","preparing","out_for_delivery","delivered","cancelled"];if(!id||!allowed.includes(status))return NextResponse.json({error:"Invalid order or status."},{status:400});
  const r=await rest("customer_orders?id=eq."+encodeURIComponent(id),s,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status,updated_at:new Date().toISOString()})});if(!r.ok)return NextResponse.json({error:await failMessage(r)},{status:r.status});return NextResponse.json({ok:true});
 }
 return NextResponse.json({error:"Unknown admin action."},{status:400});
}
