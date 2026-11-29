const categories = ['Technology','Travel','Cinema','Photography','Lifestyle','Art & Design','Business','Education','Food','Fashion','Culture','Personal Stories','Poetry & Literature','Health & Fitness','Other Interests'];
const day = (n) => new Date(Date.now() - n * 86400000).toISOString();

const seedStories = [];


const read = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
const announce = (name,detail)=>{if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent(name,{detail}));};

export { categories, seedStories };

export function getStories({status='published'}={}) {
  const userStories = read('shiv:stories', []);
  const stored = userStories.filter((story) => status === 'trash' ? Boolean(story.deletedAt) : !story.deletedAt && (status === 'all' || story.status === status));
  return stored;
}
let articleSyncPromise;
export function syncArticles(){
  if(articleSyncPromise)return articleSyncPromise;
  articleSyncPromise=(async()=>{
    const fetchAll=async()=>{const response=await fetch('/api/articles?status=all');if(!response.ok)throw new Error((await response.json().catch(()=>({}))).error||'MongoDB could not be reached.');return response.json();};
    try{
      const cached=read('shiv:stories',[]).filter((item)=>!item.deletedAt||Date.now()-new Date(item.deletedAt).getTime()<10*86400000);
      let remote=await fetchAll();let trashedResponse=await fetch('/api/articles?status=trash');if(!trashedResponse.ok)throw new Error('The archive could not be loaded from MongoDB.');let trashed=await trashedResponse.json();let remoteSlugs=new Set([...remote,...trashed].map((item)=>item.slug));
      for(const story of cached){if(remoteSlugs.has(story.slug)||story.deletedAt)continue;const response=await fetch(`/api/articles/${encodeURIComponent(story.slug)}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(story)});if(response.ok)remoteSlugs.add(story.slug);}
      remote=await fetchAll();trashed=await (await fetch('/api/articles?status=trash')).json();const remoteSet=new Set([...remote,...trashed].map((item)=>item.slug));const unsynced=cached.filter((item)=>!remoteSet.has(item.slug));
      if(!write('shiv:stories',[...remote,...trashed,...unsynced]))throw new Error('MongoDB is connected, but the article cache could not be updated on this device.');
      announce('shiv:articles-updated');announce('shiv:database-ready');return remote;
    }catch(error){announce('shiv:database-error',error.message);throw error;}finally{articleSyncPromise=null;}
  })();return articleSyncPromise;
}
export async function persistStory(story){
  const response=await fetch(`/api/articles/${encodeURIComponent(story.slug)}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(story)});
  if(!response.ok)throw new Error((await response.json().catch(()=>({}))).error||'Article could not be saved to MongoDB.');
  const saved=await response.json();const all=read('shiv:stories',[]);const index=all.findIndex((item)=>item.slug===saved.slug);if(index>=0)all[index]=saved;else all.unshift(saved);write('shiv:stories',all);announce('shiv:articles-updated');announce('shiv:database-ready');return saved;
}
export function searchStories({query='',category='All',sort='latest',page=1,pageSize=6,status='published'}={}) {
  let stories = getStories({status});
  const q = query.toLowerCase().trim();
  if (category && category !== 'All') stories = stories.filter((s) => s.category === category);
  if (q) stories = stories.filter((s) => `${s.title} ${s.subtitle} ${s.excerpt} ${s.author?.name} ${s.category} ${(s.tags||[]).join(' ')}`.toLowerCase().includes(q));
  if (sort === 'trending') stories = stories.sort((a,b)=>b.views-a.views);
  else if (sort === 'oldest') stories = stories.sort((a,b)=>new Date(a.publishedAt)-new Date(b.publishedAt));
  else stories = stories.sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt));
  const total = stories.length;
  const start = (page-1)*pageSize;
  return { stories:stories.slice(start,start+pageSize), total, pages:Math.max(1,Math.ceil(total/pageSize)) };
}
export function getArticle(slug) { return getStories({status:'all'}).find((story)=>story.slug===slug); }
export function getDrafts() { return read('shiv:stories', []).filter((story)=>!story.deletedAt&&story.status==='draft'); }
export function getWritingDraft() { return read('shiv:writing-draft', null); }
export function saveWritingDraft(draft) { return write('shiv:writing-draft', draft); }
export function clearWritingDraft({removeSavedDraft=false,slug=null}={}) {
  try { localStorage.removeItem('shiv:writing-draft'); } catch {}
  if(removeSavedDraft&&slug){const all=read('shiv:stories',[]);const next=all.filter((story)=>story.slug!==slug||story.status!=='draft');if(next.length!==all.length)write('shiv:stories',next);}
}
export function saveStory(input) {
  const all = read('shiv:stories', []);
  const slug = input.slug || `${slugify(input.title || 'untitled')}-${Math.random().toString(36).slice(2,6)}`;
  const existing = all.findIndex((story)=>story.slug===slug);
  const story = { ...input, slug, id:input.id||`local-${Date.now()}`, author:input.author||getCurrentUser()||{name:'Guest Writer',handle:'guest',avatar:'G'}, updatedAt:day(0) };
  if (existing >= 0) all[existing] = story; else all.unshift(story);
  if(!write('shiv:stories',all))throw new Error('This browser is out of storage space. Remove a few large photos or free up device storage, then try again.');
  persistStory(story).catch((error)=>announce('shiv:database-error',error.message));
  return story;
}
export async function deleteStory(slug) {
  const response=await fetch(`/api/articles/${encodeURIComponent(slug)}`,{method:'DELETE'});
  if(!response.ok&&response.status!==404)throw new Error((await response.json().catch(()=>({}))).error||'Article could not be deleted from MongoDB.');
  const result=await response.json().catch(()=>({}));
  const all=read('shiv:stories',[]);const next=all.map((story)=>story.slug===slug?{...story,deletedAt:result.deletedAt||new Date().toISOString(),deleteAfter:result.deleteAfter||new Date(Date.now()+10*86400000).toISOString()}:story);
  if(!write('shiv:stories',next))throw new Error('This story could not be removed from this device.');
  announce('shiv:articles-updated');
  return true;
}
export async function restoreStory(slug){
  const response=await fetch(`/api/articles/${encodeURIComponent(slug)}/restore`,{method:'POST'});
  if(!response.ok)throw new Error((await response.json().catch(()=>({}))).error||'Article could not be restored.');
  const all=read('shiv:stories',[]);const next=all.map((story)=>{if(story.slug!==slug)return story;const restored={...story};delete restored.deletedAt;delete restored.deleteAfter;return restored;});
  if(!write('shiv:stories',next))throw new Error('This article could not be restored on this device.');announce('shiv:articles-updated');return true;
}
export async function permanentlyDeleteStory(slug){
  const response=await fetch(`/api/articles/${encodeURIComponent(slug)}/permanent`,{method:'DELETE'});
  if(!response.ok)throw new Error((await response.json().catch(()=>({}))).error||'Article could not be permanently deleted.');
  const next=read('shiv:stories',[]).filter((story)=>story.slug!==slug);if(!write('shiv:stories',next))throw new Error('This article could not be removed from this device.');announce('shiv:articles-updated');return true;
}
export function slugify(value) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }
export function toggleSaved(key, slug) { const values=read(key,[]); const next=values.includes(slug)?values.filter((v)=>v!==slug):[...values,slug]; write(key,next); return next; }
export function getSaved(key) { return read(key,[]); }
export function getCurrentUser() { return read('shiv:session',null); }
export function signIn(email,password) { if (!/^\S+@\S+\.\S+$/.test(email) || password.length<6) throw new Error('Enter a valid email and a password of at least six characters.'); const user={name:email.split('@')[0].replace(/[._-]/g,' ').replace(/\b\w/g,(c)=>c.toUpperCase()),email,handle:email.split('@')[0],avatar:email[0].toUpperCase()}; write('shiv:session',user); return user; }
export function signUp(name,email,password) { if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email) || password.length<8) throw new Error('Add your name, a valid email, and a password with at least eight characters.'); const user={name:name.trim(),email,handle:email.split('@')[0],avatar:name.trim()[0].toUpperCase()}; write('shiv:session',user); return user; }
export function signOut() { localStorage.removeItem('shiv:session'); }
export function updateProfile(profile) { const user={...getCurrentUser(),...profile}; write('shiv:session',user); return user; }
export function getBookmarks(){return getSaved('shiv:bookmarks');}
export function getLikes(){return getSaved('shiv:likes');}
