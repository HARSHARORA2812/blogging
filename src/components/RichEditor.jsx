import React,{useEffect,useRef,useState} from 'react';
import {EditorContent,useEditor} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import AlignCenter from 'lucide-react/dist/esm/icons/align-center.js';
import AlignLeft from 'lucide-react/dist/esm/icons/align-left.js';
import AlignRight from 'lucide-react/dist/esm/icons/align-right.js';
import Bold from 'lucide-react/dist/esm/icons/bold.js';
import Heading1 from 'lucide-react/dist/esm/icons/heading-1.js';
import Heading2 from 'lucide-react/dist/esm/icons/heading-2.js';
import Heading3 from 'lucide-react/dist/esm/icons/heading-3.js';
import ImagePlus from 'lucide-react/dist/esm/icons/image-plus.js';
import Italic from 'lucide-react/dist/esm/icons/italic.js';
import Link2 from 'lucide-react/dist/esm/icons/link-2.js';
import List from 'lucide-react/dist/esm/icons/list.js';
import ListOrdered from 'lucide-react/dist/esm/icons/list-ordered.js';
import Minus from 'lucide-react/dist/esm/icons/minus.js';
import Redo from 'lucide-react/dist/esm/icons/redo.js';
import Quote from 'lucide-react/dist/esm/icons/quote.js';
import Strikethrough from 'lucide-react/dist/esm/icons/strikethrough.js';
import UnderlineIcon from 'lucide-react/dist/esm/icons/underline.js';
import Undo from 'lucide-react/dist/esm/icons/undo.js';
import LoaderCircle from 'lucide-react/dist/esm/icons/loader-circle.js';

const ArticleImage=Image.extend({addAttributes(){return{...this.parent?.(),width:{default:'100%',parseHTML:(el)=>el.getAttribute('data-width')||'100%',renderHTML:(a)=>({'data-width':a.width,style:`width:${a.width}`})},align:{default:'center',parseHTML:(el)=>el.getAttribute('data-align')||'center',renderHTML:(a)=>({'data-align':a.align})}}}}).configure({inline:false,allowBase64:true});

function readCompressedImage(file){return new Promise((resolve,reject)=>{
 if(!file?.type?.startsWith('image/')){reject(new Error('Choose an image file such as JPG, PNG, or WebP.'));return;}
 if(file.size>25*1024*1024){reject(new Error('This image is over 25 MB. Choose a smaller photo.'));return;}
 const url=URL.createObjectURL(file);const img=new window.Image();img.onload=()=>{URL.revokeObjectURL(url);try{
   let scale=Math.min(1,1400/Math.max(img.width,img.height));let data='';
   for(let pass=0;pass<6;pass++){
     const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
     const context=canvas.getContext('2d',{alpha:false});if(!context)throw new Error('Image processing is unavailable in this browser.');
     context.fillStyle='#101820';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(img,0,0,canvas.width,canvas.height);
     for(const quality of [.78,.68,.58,.48]){data=canvas.toDataURL('image/jpeg',quality);if(data.length<340000)break;}
     if(data.length<340000)break;scale*=.78;
   }
   if(data.length>=340000)throw new Error('This photo could not be made small enough. Try a smaller image.');
   resolve(data);
 }catch(error){reject(error);}};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('This image could not be opened. Try a JPG, PNG, or WebP photo.'));};img.src=url;
 });}

function Tool({title,active=false,disabled=false,onClick,children}){return <button type="button" className={`editor-tool ${active?'active':''}`} title={title} aria-label={title} disabled={disabled} onClick={onClick}>{children}</button>}

export default function RichEditor({initialContent,onChange}){
 const input=useRef(null);const bookmark=useRef(null);const [imageState,setImageState]=useState('');const [imageError,setImageError]=useState('');
 const editor=useEditor({extensions:[StarterKit,Underline,ArticleImage,Link.configure({openOnClick:false,autolink:true}),Placeholder.configure({placeholder:'Your story begins here…'})],content:initialContent||'<p></p>',onUpdate:({editor})=>onChange(editor.getHTML())});
 useEffect(()=>{if(editor&&!editor.isDestroyed&&initialContent&&editor.getHTML()!==initialContent)editor.commands.setContent(initialContent,false);},[editor,initialContent]);
 if(!editor)return <div className="editor-loading">Preparing your writing space…</div>;
 const insertLink=()=>{const previous=editor.getAttributes('link').href||'';const url=window.prompt('Paste a link',previous);if(url===null)return;if(!url){editor.chain().focus().extendMarkRange('link').unsetLink().run();return;}editor.chain().focus().extendMarkRange('link').setLink({href:url}).run();};
 const rememberSelection=()=>{bookmark.current=editor.state.selection.getBookmark();};
 const addImage=async(file,position=null)=>{
   if(!file)return;setImageError('');setImageState('Preparing your photo…');
   try{
     const src=await readCompressedImage(file);if(!editor||editor.isDestroyed)return;
     const state=editor.state;let selection=state.selection;
     if(position!=null){const safe=Math.max(0,Math.min(position,state.doc.content.size));selection=state.selection.constructor.near(state.doc.resolve(safe));}
     else if(bookmark.current){try{selection=bookmark.current.resolve(state.doc);}catch{}}
     const imageNode=editor.schema.nodes.image.create({src,alt:file.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' '),title:file.name,width:'82%',align:'center'});
     const caption=editor.schema.nodes.paragraph.create(null,editor.schema.text('Add a caption for this image.',[editor.schema.marks.italic.create()]));
     const gap=editor.schema.nodes.paragraph.create();
     const transaction=state.tr.setSelection(selection).replaceSelectionWith(imageNode).scrollIntoView();
     const afterImage=transaction.selection.from;
     transaction.insert(afterImage,caption).insert(afterImage+caption.nodeSize,gap);
     editor.view.dispatch(transaction);editor.commands.focus();bookmark.current=null;setImageState('Photo added · click it to adjust size or alignment.');
   }catch(error){setImageError(error.message||'Could not add that photo. Try a JPG, PNG, or WebP image.');setImageState('');}
 };
 const openImagePicker=()=>{rememberSelection();input.current?.click();};
 const handleDrop=(event)=>{const file=Array.from(event.dataTransfer?.files||[]).find((item)=>item.type.startsWith('image/'));if(!file)return;event.preventDefault();const hit=editor.view.posAtCoords({left:event.clientX,top:event.clientY});addImage(file,hit?.pos??editor.state.selection.from);};
 const handlePaste=(event)=>{const file=Array.from(event.clipboardData?.files||[]).find((item)=>item.type.startsWith('image/'));if(!file)return;event.preventDefault();addImage(file,editor.state.selection.from);};
 const resize=(width)=>editor.chain().focus().updateAttributes('image',{width}).run();
 const align=(value)=>editor.chain().focus().updateAttributes('image',{align:value}).run();
 const selectedImage=editor.isActive('image');
 return <div className="rich-editor">
   <div className="editor-toolbar" role="toolbar" aria-label="Story formatting tools">
    <div className="editor-tool-group"><Tool title="Paragraph" active={editor.isActive('paragraph')} onClick={()=>editor.chain().focus().setParagraph().run()}><span className="toolbar-text">Text</span></Tool><Tool title="Heading 1" active={editor.isActive('heading',{level:1})} onClick={()=>editor.chain().focus().toggleHeading({level:1}).run()}><Heading1 size={16}/></Tool><Tool title="Heading 2" active={editor.isActive('heading',{level:2})} onClick={()=>editor.chain().focus().toggleHeading({level:2}).run()}><Heading2 size={16}/></Tool><Tool title="Heading 3" active={editor.isActive('heading',{level:3})} onClick={()=>editor.chain().focus().toggleHeading({level:3}).run()}><Heading3 size={16}/></Tool></div><span className="tool-divider"/>
    <div className="editor-tool-group"><Tool title="Bold" active={editor.isActive('bold')} onClick={()=>editor.chain().focus().toggleBold().run()}><Bold size={15}/></Tool><Tool title="Italic" active={editor.isActive('italic')} onClick={()=>editor.chain().focus().toggleItalic().run()}><Italic size={15}/></Tool><Tool title="Underline" active={editor.isActive('underline')} onClick={()=>editor.chain().focus().toggleUnderline().run()}><UnderlineIcon size={15}/></Tool><Tool title="Strikethrough" active={editor.isActive('strike')} onClick={()=>editor.chain().focus().toggleStrike().run()}><Strikethrough size={15}/></Tool></div><span className="tool-divider"/>
    <div className="editor-tool-group"><Tool title="Bulleted list" active={editor.isActive('bulletList')} onClick={()=>editor.chain().focus().toggleBulletList().run()}><List size={16}/></Tool><Tool title="Numbered list" active={editor.isActive('orderedList')} onClick={()=>editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={16}/></Tool><Tool title="Blockquote" active={editor.isActive('blockquote')} onClick={()=>editor.chain().focus().toggleBlockquote().run()}><Quote size={15}/></Tool><Tool title="Add or edit link" active={editor.isActive('link')} onClick={insertLink}><Link2 size={15}/></Tool></div><span className="tool-divider"/>
    <button type="button" className="insert-image-button" onMouseDown={rememberSelection} onClick={openImagePicker} disabled={imageState==='Preparing your photo…'}>{imageState==='Preparing your photo…'?<LoaderCircle size={15} className="image-spinner"/>:<ImagePlus size={15}/>}<span>Add photo</span></button>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e)=>{addImage(e.target.files?.[0]);e.target.value=''}}/>
    <div className="editor-tool-group editor-history"><Tool title="Undo" disabled={!editor.can().undo()} onClick={()=>editor.chain().focus().undo().run()}><Undo size={15}/></Tool><Tool title="Redo" disabled={!editor.can().redo()} onClick={()=>editor.chain().focus().redo().run()}><Redo size={15}/></Tool></div>
   </div>
   {selectedImage&&<div className="image-options"><span>PHOTO SIZE</span>{['50%','75%','100%'].map((size)=><button type="button" key={size} onClick={()=>resize(size)}>{size}</button>)}<span className="image-align-label">ALIGN</span><button type="button" title="Align left" aria-label="Align left" onClick={()=>align('left')}><AlignLeft size={15}/></button><button type="button" title="Align center" aria-label="Align center" onClick={()=>align('center')}><AlignCenter size={15}/></button><button type="button" title="Align right" aria-label="Align right" onClick={()=>align('right')}><AlignRight size={15}/></button><button type="button" className="remove-image" onClick={()=>editor.chain().focus().deleteSelection().run()}><Minus size={15}/> Remove</button></div>}
   {imageState&&<div className={`image-feedback ${imageState.startsWith('Preparing')?'is-loading':''}`} role="status">{imageState.startsWith('Preparing')&&<LoaderCircle size={13} className="image-spinner"/>}{imageState}</div>}
   {imageError&&<div className="image-feedback is-error" role="alert">{imageError}</div>}
   <div className="editor-drop-hint"><span>Write freely</span><i/> <span>paste or drop a photo anywhere in your story</span></div>
   <EditorContent editor={editor} className="editor-content" onDrop={handleDrop} onPaste={handlePaste}/>
 </div>;
}
