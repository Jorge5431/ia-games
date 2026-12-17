import {db} from '@/lib/supabase';
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!/^[a-f0-9-]{36}$/i.test(id))return new Response(null,{status:404});
 const client=await db();
 const game=await client?.from('published_games_catalog').select('id,title').eq('id',id).eq('price',0).maybeSingle();
 if(!game?.data)return new Response(null,{status:404});
 const path='/play/'+game.data.id;
 return Response.json({
  id:path,name:game.data.title,short_name:game.data.title.slice(0,24),
  start_url:path,scope:path,display:'fullscreen',display_override:['fullscreen','standalone'],
  background_color:'#080808',theme_color:'#080808',lang:'pt-BR',
  icons:[192,512].map(size=>({src:'/game-'+size+'.png',sizes:size+'x'+size,type:'image/png'}))
 },{headers:{'Content-Type':'application/manifest+json','Cache-Control':'private, max-age=300'}});
}
