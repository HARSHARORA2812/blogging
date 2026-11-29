import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const app=express();
app.use(express.json({limit:'40mb'}));

let databasePromise;
let mongoObjectId;
async function database(){
  if(!process.env.MONGODB_URI)throw new Error('Set MONGODB_URI in a local .env file before using MongoDB.');
  if(process.env.MONGODB_URI.includes('<')||process.env.MONGODB_URI.includes('ROTATED_PASSWORD'))throw new Error('MONGODB_URI is still a placeholder. Set a valid MongoDB connection string.');
  if(!databasePromise)databasePromise=(async()=>{
    const { MongoClient, GridFSBucket, ObjectId }=await import('mongodb');
    const client=new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    const db=client.db(process.env.MONGODB_DB||'shiv');
    mongoObjectId=ObjectId;
    return{db,articles:db.collection('articles'),media:new GridFSBucket(db,{bucketName:'articlePhotos'})};
  })();
  return databasePromise;
}
function publicArticle(document){if(!document)return null;const{_id,...story}=document;return story;}
async function savePhoto(bucket,slug,dataUrl){
  const match=dataUrl.match(/^data:(image\/[\w.+-]+);base64,([\s\S]+)$/);if(!match)return dataUrl;
  const mime=match[1];const bytes=Buffer.from(match[2],'base64');if(bytes.length>12*1024*1024)throw new Error('A photo exceeds the 12 MB upload limit.');
  const stream=bucket.openUploadStream(`${slug}-${Date.now()}.${mime.split('/')[1]||'jpg'}`,{metadata:{contentType:mime,articleSlug:slug}});
  await new Promise((resolve,reject)=>{stream.once('finish',resolve);stream.once('error',reject);stream.end(bytes);});
  return `/api/photos/${stream.id.toString()}`;
}
async function normalizeStory(story,bucket){
  const slug=String(story.slug||'').trim();if(!slug)throw new Error('Article slug is required.');
  const uploaded=new Map();
  const photo=(src)=>{if(!src?.startsWith('data:image/'))return Promise.resolve(src||'');if(!uploaded.has(src))uploaded.set(src,savePhoto(bucket,slug,src));return uploaded.get(src);};
  let content=String(story.content||'');
  const imageSrc=/\bsrc=(['"])(data:image\/[\w.+-]+;base64,[^'"]+)\1/gi;
  const matches=[...content.matchAll(imageSrc)];
  for(const match of matches){const remote=await photo(match[2]);content=content.replace(match[0],`src=${match[1]}${remote}${match[1]}`);}
  const image=await photo(story.image||'');
  return {...story,slug,image,content,updatedAt:new Date().toISOString()};
}
function photoIds(story){return new Set([story?.image,story?.content].join('\n').match(/\/api\/photos\/([a-f\d]{24})/gi)?.map((url)=>url.split('/').pop())||[]);}
async function removeUnusedPhotos(bucket,previous,next){const kept=photoIds(next);for(const id of photoIds(previous)){if(kept.has(id))continue;try{await bucket.delete(new mongoObjectId(id));}catch{}}}
const TRASH_RETENTION_MS=10*24*60*60*1000;
async function purgeExpiredArticles(articles,media){
  const expired=await articles.find({deletedAt:{$lte:new Date(Date.now()-TRASH_RETENTION_MS)}}).toArray();
  for(const story of expired){await removeUnusedPhotos(media,story,{});await articles.deleteOne({_id:story._id});}
}
let purgeInFlight;
async function cleanupTrash(){if(purgeInFlight)return purgeInFlight;purgeInFlight=(async()=>{const{articles,media}=await database();await purgeExpiredArticles(articles,media);})().finally(()=>{purgeInFlight=null;});return purgeInFlight;}

app.get('/api/health',async(_req,res)=>{try{const{db}=await database();await db.command({ping:1});await cleanupTrash();res.json({ok:true,database:'connected'});}catch(error){res.status(503).json({ok:false,error:error.message});}});
app.get('/api/articles',async(req,res)=>{try{const{articles,media}=await database();await cleanupTrash();const status=req.query.status||'published';const filter=status==='trash'?{deletedAt:{$exists:true}}:status==='all'?{deletedAt:{$exists:false}}:{status,deletedAt:{$exists:false}};const rows=await articles.find(filter).sort({publishedAt:-1,updatedAt:-1}).toArray();res.json(rows.map(publicArticle));}catch(error){res.status(503).json({error:error.message});}});
app.get('/api/articles/:slug',async(req,res)=>{try{const{articles}=await database();const story=await articles.findOne({slug:req.params.slug,deletedAt:{$exists:false}});if(!story)return res.status(404).json({error:'Article not found.'});res.json(publicArticle(story));}catch(error){res.status(503).json({error:error.message});}});
app.put('/api/articles/:slug',async(req,res)=>{try{const{articles,media}=await database();const previous=await articles.findOne({slug:req.params.slug});const story=await normalizeStory({...req.body,slug:req.params.slug},media);await articles.replaceOne({slug:story.slug},story,{upsert:true});await removeUnusedPhotos(media,previous,story);res.json(story);}catch(error){res.status(400).json({error:error.message});}});
app.delete('/api/articles/:slug',async(req,res)=>{try{const{articles}=await database();const deletedAt=new Date();const result=await articles.updateOne({slug:req.params.slug,deletedAt:{$exists:false}},{$set:{deletedAt,deleteAfter:new Date(deletedAt.getTime()+TRASH_RETENTION_MS)}});if(!result.matchedCount)return res.status(404).json({error:'Article not found.'});res.json({deleted:true,deletedAt,deleteAfter:new Date(deletedAt.getTime()+TRASH_RETENTION_MS)});}catch(error){res.status(503).json({error:error.message});}});
app.post('/api/articles/:slug/restore',async(req,res)=>{try{const{articles}=await database();const result=await articles.updateOne({slug:req.params.slug,deletedAt:{$exists:true, $gt:new Date(Date.now()-TRASH_RETENTION_MS)}},{$unset:{deletedAt:'',deleteAfter:''}});if(!result.matchedCount)return res.status(404).json({error:'Archived article not found or its 10-day recovery period has ended.'});res.json({restored:true});}catch(error){res.status(503).json({error:error.message});}});
app.delete('/api/articles/:slug/permanent',async(req,res)=>{try{const{articles,media}=await database();const previous=await articles.findOne({slug:req.params.slug,deletedAt:{$exists:true}});if(!previous)return res.status(404).json({error:'Archived article not found.'});await articles.deleteOne({_id:previous._id});await removeUnusedPhotos(media,previous,{});res.json({deleted:true,permanent:true});}catch(error){res.status(503).json({error:error.message});}});
app.get('/api/photos/:id',async(req,res)=>{try{const{db,media}=await database();if(!mongoObjectId.isValid(req.params.id))return res.status(404).end();const file=await db.collection('articlePhotos.files').findOne({_id:new mongoObjectId(req.params.id)});if(!file)return res.status(404).end();res.set('Content-Type',file.metadata?.contentType||'image/jpeg');res.set('Cache-Control','public, max-age=31536000, immutable');media.openDownloadStream(file._id).on('error',()=>res.destroy()).pipe(res);}catch{res.status(404).end();}});

const port=Number(process.env.PORT||5173);
const host=process.env.HOST||(process.env.NODE_ENV==='production'?'0.0.0.0':'127.0.0.1');
if(process.env.NODE_ENV==='production'){
  app.use(express.static(path.join(root,'dist')));
  app.get('*path',(_req,res)=>res.sendFile(path.join(root,'dist','index.html')));
}else{
  const vite=await createViteServer({root,server:{middlewareMode:true,hmr:false},appType:'spa'});
  app.use(vite.middlewares);
}
app.listen(port,host,()=>console.log(`SHIV is running at http://${host}:${port}`));
const trashSweep=setInterval(()=>cleanupTrash().catch((error)=>console.error('Archive cleanup failed:',error.message)),60*1000);
trashSweep.unref();
