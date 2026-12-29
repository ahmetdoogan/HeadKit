import {t,lang,onLanguageChange} from './i18n.js'
import {
  Undo2,Redo2,BookmarkPlus,Bookmark,Download,ChevronDown,ChevronRight,ChevronLeft,ChevronUp,ArrowLeft,ArrowRight,ArrowUpRight,
  Settings2,UsersRound,UserRound,UserRoundPen,UserRoundPlus,PenLine,SquarePen,ScanFace,Smile,SmilePlus,Glasses,Shirt,Eye,
  Activity,HeartPulse,Heart,Shuffle,RotateCcw,RotateCw,Rotate3d,Pause,Play,Maximize,Minimize,Expand,SlidersHorizontal,
  ZoomIn,ZoomOut,Plus,Minus,X,Check,Trash2,Copy,Search,LoaderCircle,Camera,Film,Box,FileJson,Upload,
  Sun,SwatchBook,Blend,Aperture,Image,PanelRight,Columns2,SplitSquareHorizontal,GalleryHorizontalEnd,MoveHorizontal,Move3d,
  CircleHelp,MousePointer2,GripVertical,Focus,Palette,Link2,Unlink2,Ellipsis,Square,TriangleAlert,RefreshCw,Wind,
  Clock,MapPin,Video,Flag,Star,Contrast,ArrowDownToLine,Archive,FolderOpen,Dices,Grid2x2,Settings,BicepsFlexed,Earth,Scan,
  Lock,LockOpen,Layers3,FileDown,SquareArrowOutUpRight,Info,Pencil,ImageDown,Move,PersonStanding,Slash,View
} from 'lucide'
const icons={Undo2,Redo2,BookmarkPlus,Bookmark,Download,ChevronDown,ChevronRight,ChevronLeft,ChevronUp,ArrowLeft,ArrowRight,ArrowUpRight,Settings2,UsersRound,UserRound,UserRoundPen,UserRoundPlus,PenLine,SquarePen,ScanFace,Smile,SmilePlus,Glasses,Shirt,Eye,Activity,HeartPulse,Heart,Shuffle,RotateCcw,RotateCw,Rotate3d,Pause,Play,Maximize,Minimize,Expand,SlidersHorizontal,ZoomIn,ZoomOut,Plus,Minus,X,Check,Trash2,Copy,Search,LoaderCircle,Camera,Film,Box,FileJson,Upload,Sun,SwatchBook,Blend,Aperture,Image,PanelRight,Columns2,SplitSquareHorizontal,GalleryHorizontalEnd,MoveHorizontal,Move3d,CircleHelp,MousePointer2,GripVertical,Focus,Palette,Link2,Unlink2,Ellipsis,Square,TriangleAlert,RefreshCw,Wind,Clock,MapPin,Video,Flag,Star,Contrast,ArrowDownToLine,Archive,FolderOpen,Dices,Grid2x2,Settings,BicepsFlexed,Earth,Scan,Lock,LockOpen,Layers3,FileDown,SquareArrowOutUpRight,Info,Pencil,ImageDown,Move,PersonStanding,Slash,View}
const strokes={
  Hair:'M4.1 18.8Q1.1 12 4.2 7.2L2.6 6.9C7.2 5.9 12.6.5 16.9 5.1Q23.3 5.1 20.3 18.5L18.6 13.3Q17.8 10.3 15.4 9.2Q12.2 13.6 6.4 13.5ZM6.7 9.8Q9.7 9.4 11.2 7.8',
  Face:'M5 10C4 5 7 2.8 12 2.8S20 5.1 19 10Q22.5 9 20.6 14.2L18.6 15.3Q18.1 18.8 13.3 21.1L11 21.2Q6.1 18.9 5.5 15.3L3.4 14.2Q1.6 9 5 10ZM7.4 10.6L9 10.6M15 10.6H16.6M10.2 16.7Q12 17.7 13.8 16.7',
  Nose:'M10 3.2Q10.5 8.5 7.3 12.8Q2.1 17.2 8.6 18.8L10.9 20.2 13.2 20.2 15.5 18.8Q22.1 17.4 17 13.3M8.5 17.5L10.4 18.2M13.6 18.2L15.6 17.5M14.9 9.7L14.7 6.2',
  Mouth:'M1.8 12.8Q7.1 6.5 9.2 7.9L12.1 9 14.6 7.9Q17 6.5 22.2 12.8Q18.4 18.1 12 18.1Q5.6 18.1 1.8 12.8ZM2.6 12.9Q4.6 13.4 9.7 12.4Q12 13.4 14.5 12.4Q18.6 13.5 21.3 12.9',
  Beard:'M3.5 5.2L5.9 10.4Q7.3 8.8 9.2 8.2L12 7.5 14.8 8.2Q16.8 8.9 18.1 10.4L20.5 5.2V12.5Q19.7 17.8 12 21.2Q4.6 17.7 3.5 12.6ZM7.5 13.4L9.3 12 12 11.4 14.4 11.9 16.5 13.5M10.9 15.8H13.1',
  Eyebrow:'M2.7 7.4Q10 2.2 21.3 6M2 14Q11.9 4.7 22 14Q12.1 23.9 2 14ZM15.5 14A3.5 3.5 0 1 1 8.5 14A3.5 3.5 0 1 1 15.5 14Z',
  Orbit:'M5.3 8.5Q1.8 9.5 1.8 12C1.7 17.6 22.3 17.4 22.3 12Q22.3 9.5 19 8.5M10 12.5L13.7 16 10 19.5M12 4.5V8.5',
  Layers:'M3 8L12 3L21 8 12 13ZM3 12L12 17 21 12M3 16L12 21 21 16',
  Pitch:'M2 5H22V19H2ZM12 5V19M2 9H5V15H2M22 9H19V15H22M14.5 12a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0',
  Bandage:'M3 14L14 3Q16 1 19 4L20 5Q23 8 21 10L10 21Q8 23 5 20L4 19Q1 16 3 14ZM7 10L14 17M10 7L17 14M13 5L19 11M4.5 13L11 19',
  Football:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM12 7L16.5 10 14.7 15H9.3L7.5 10ZM12 7V2M7.5 10L2.5 8.7M16.5 10L21.5 8.7M9.3 15L6.2 20M14.7 15L17.8 20'
}
export const esc=value=>String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
export function icon(key,size=20,weight=1.8){
  const content=strokes[key]?'<path d="'+strokes[key]+'"/>':(icons[key]||icons.Square).map(([tag,atts])=>'<'+tag+' '+Object.entries(atts).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')
  const filled=key==='Pause'||key==='Play'
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(filled?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(filled?1.5:weight)+'" stroke-linecap="round" stroke-linejoin="round" class="glyph g-'+key+'">'+content+'</svg>'
}
export const emblem='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 52" aria-hidden="true"><path fill="#deff74" fill-rule="evenodd" d="M3 6Q28-3 53 6L51 25Q49 41 28 51Q7 41 5 25ZM11 23Q16.6 14 24 21L24 23Q17 21.2 11 25ZM34 21.5a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0-7.4 0M15 30Q28 36 41 29Q29 49 15 30Z"/><path fill="#deff74" d="M4.5 16 0 15.3 1 23 6 28ZM51.5 16 56 15.3 55 23 50 28Z"/></svg>'
export const threeLogo='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.4" aria-hidden="true"><path d="M2 2L22 7L7 22ZM4.5 12L12 4.5L14.5 14.5ZM8.3 8.3L13.3 9.5L9.5 13.3ZM2 2L9.5 13.3 22 7"/></svg>'
export const $=q=>document.querySelector(q)
export const $$=q=>[...document.querySelectorAll(q)]
export const btn=(action,glyph,title,cls='',size=19)=>'<button type="button" class="icon-button '+cls+'" data-action="'+action+'" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+icon(glyph,size)+'</button>'
export const thumb=(key,index)=>globalThis.__HEADKIT_THUMBS__?.[key+'-'+index]||'thumbs/'+key+'-'+index+'.webp'
export const playerName=(name,country)=>String(name).toLocaleUpperCase(country==='TR'?'tr':'en')
export function flag(cc){return [...cc].map(a=>String.fromCodePoint(127397+a.charCodeAt(0))).join('')}
const regionNames=()=>typeof Intl.DisplayNames==='function'?new Intl.DisplayNames([lang],{type:'region'}):null
let rnames=regionNames()
export function region(cc){try{return rnames?.of(cc)||cc}catch{return cc}}
export function countries(){
  const set='TR IE SN GH NG ML CM CI BR AR UY CO CL US MX MA EG DZ TN ZA GB FR ES DE IT PT NL BE DK SE HR SI NO FI PL CZ CH RS RU UA GR CY AT SK GE AL BA BG HU RO LV LT IS JP KR CN IN AU NZ KZ AZ IR QA SA AE MX CA CR PE ES VE PY EC JM CU NI DO CR HN SV PA GT KE TZ UG RW ET ZA LY NE BF GA BJ ZM ZW CM GN GQ CD CG AO CV MV KM SA PS JO LB IL IQ BY MT AM MK MD MC XK ME LI LU LV EE TJ TM UZ KG KW SY BH OM PK ID SG TH VN NP MY PH HK TW BD LK MN FJ BF'.split(' ')
  return [...new Set(set)].sort((a,b)=>region(a).localeCompare(region(b),lang))
}
const makeCategories=()=>[
  {id:'mood',name:t('Mimik','Mood'),title:t('Mimikler','Expressions'),icon:'Smile',pages:[
    [t('İfadeler','Moods'),'expression','intensity'],[t('Hareket','Motion'),'idle','speed','gaze'],[t('Bakış','Gaze'),'pupils','angles'],[t('İnce ayar','Fine-tune'),'fine']
  ]},
  {id:'face',name:t('Yüz','Face'),title:t('Yüz','Face'),icon:'Face',pages:[
    [t('Yapı','Shape'),'head','width','height','forehead','cheek','jawWidth','chin'],[t('Ten','Skin'),'skin','skinDetail','age'],[t('Kulak','Ears'),'ears','earSize','earHeight'],[t('Boyun','Neck'),'neck','neckLength','neckwear']
  ]},
  {id:'hair',name:t('Saç','Hair'),title:t('Saç','Hair'),icon:'Hair',pages:[
    [t('Model','Style'),'hair'],[t('Renk','Color'),'hairColor','dye','tipColor'],[t('Detay','Details'),'hairSize','side','hairDesign']
  ]},
  {id:'eye',name:t('Göz, kaş','Eyes'),title:t('Göz ve kaş','Eyes and brows'),icon:'Eyebrow',pages:[
    [t('Göz','Eyes'),'eye','eyeColor'],[t('Ölçüler','Size'),'eyeSize','eyeHeight','eyeGap','eyeTilt','iris','lid'],[t('Kaş','Brows'),'brow','browColor'],[t('Kaş detayı','Brow details'),'browThick','browHeight','browGap','notch']
  ]},
  {id:'nose',name:t('Burun','Nose'),title:t('Burun','Nose'),icon:'Nose',pages:[
    [t('Model','Shape'),'nose'],[t('Ölçüler','Size'),'noseWidth','noseLength','noseBridge','noseTip']
  ]},
  {id:'mouth',name:t('Ağız','Mouth'),title:t('Ağız','Mouth'),icon:'Mouth',pages:[
    [t('Dudak','Lips'),'lips'],[t('Ölçüler','Size'),'mouthWidth','mouthHeight','lipSize','lipTone']
  ]},
  {id:'beard',name:t('Sakal','Beard'),title:t('Sakal ve bıyık','Beard and mustache'),icon:'Beard',pages:[
    [t('Sakal','Beard'),'beard'],[t('Bıyık','Mustache'),'stash'],[t('Renk ve boy','Color and length'),'beardColor','beardLength','beardDensity','stashSize']
  ]},
  {id:'gear',name:t('Aksesuar','Gear'),title:t('Aksesuar','Accessories'),icon:'Glasses',pages:[
    [t('Gözlük','Glasses'),'eyewear'],[t('Maske','Mask'),'mask'],[t('Takı','Jewelry'),'jewel','jewelSide','piercing'],[t('Baş, boyun','Head and neck'),'band','neckwear','accent']
  ]},
  {id:'kit',name:t('Forma','Kit'),title:t('Forma','Kit'),icon:'Shirt',pages:[
    [t('Tasarım','Design'),'kit','kitColor','trim'],[t('Yaka','Collar'),'collar'],[t('Arka plan','Background'),'backdrop','showNumber','bgColor','lighting']
  ]},
  {id:'state',name:t('Maç hâli','Match'),title:t('Maç hâli','Match effects'),icon:'Bandage',pages:[
    [t('Durum','Condition'),'sweat','dirt','redness','tears'],[t('İzler','Marks'),'mark','markSide'],[t('Boya','Face paint'),'paint','kitColor','trim']
  ]}
]
const makeLabels=()=>({
  head:t('Yüz şekli','Face shape'),expression:t('Mimik','Expression'),intensity:t('İfade şiddeti','Expression intensity'),idle:t('Bekleme hareketi','Idle motion'),speed:t('Hız','Speed'),skin:t('Ten rengi','Skin tone'),skinDetail:t('Cilt detayı','Skin details'),
  width:t('Yüz genişliği','Face width'),height:t('Yüz uzunluğu','Face length'),jawWidth:t('Çene genişliği','Jaw width'),chin:t('Çene ucu','Chin'),cheek:t('Elmacık kemikleri','Cheekbones'),forehead:t('Alın genişliği','Forehead width'),neck:t('Boyun kalınlığı','Neck width'),
  neckLength:t('Boyun uzunluğu','Neck length'),age:t('Yaş çizgileri','Age lines'),ears:t('Kulak yapısı','Ear shape'),earSize:t('Boyut','Size'),earHeight:t('Yükseklik','Height'),
  hair:t('Saç modeli','Hairstyle'),hairColor:t('Saç rengi','Hair color'),hairSize:t('Hacim','Volume'),side:t('Yan uzunluk','Side length'),hairDesign:t('Tıraş çizgisi','Shaved lines'),tipColor:t('Uç rengi','Tip color'),dye:t('Uç boyası','Dyed tips'),
  eye:t('Göz yapısı','Eye shape'),eyeColor:t('Göz rengi','Eye color'),eyeSize:t('Göz boyutu','Eye size'),eyeHeight:t('Göz yüksekliği','Eye height'),eyeGap:t('Göz aralığı','Eye spacing'),eyeTilt:t('Göz eğimi','Eye tilt'),iris:t('İris boyutu','Iris size'),lid:t('Kapak çizgisi','Eyelid crease'),
  brow:t('Kaş yapısı','Brow shape'),browColor:t('Kaş rengi','Brow color'),browHeight:t('Kaş yüksekliği','Brow height'),browThick:t('Kaş kalınlığı','Brow thickness'),browGap:t('Kaş aralığı','Brow spacing'),notch:t('Kaş çizgisi','Brow slit'),
  nose:t('Burun tipi','Nose shape'),noseWidth:t('Genişlik','Width'),noseLength:t('Uzunluk','Length'),noseBridge:t('Burun köprüsü','Bridge'),noseTip:t('Burun ucu','Tip'),
  lips:t('Dudak yapısı','Lip shape'),mouthWidth:t('Genişlik','Width'),mouthHeight:t('Yükseklik','Height'),lipSize:t('Dudak kalınlığı','Lip thickness'),lipTone:t('Dudak tonu','Lip color'),beard:t('Sakal modeli','Beard style'),beardColor:t('Sakal ve bıyık rengi','Beard and mustache color'),beardLength:t('Sakal uzunluğu','Beard length'),beardDensity:t('Sakal yoğunluğu','Beard density'),stash:t('Bıyık modeli','Mustache style'),stashSize:t('Bıyık boyutu','Mustache size'),
  eyewear:t('Gözlük','Glasses'),mask:t('Koruyucu maske','Protective mask'),jewel:t('Küpe','Earrings'),jewelSide:t('Küpe konumu','Earring placement'),piercing:t('Piercing','Piercing'),band:t('Baş aksesuarı','Headwear'),neckwear:t('Boyun aksesuarı','Neckwear'),accent:t('Aksesuar rengi','Accessory color'),
  mark:t('Yara ve iz','Injuries and scars'),markSide:t('Taraf','Side'),paint:t('Yüz boyası','Face paint'),sweat:t('Ter','Sweat'),dirt:t('Çamur','Mud'),redness:t('Kızarıklık','Redness'),tears:t('Gözyaşı','Tears'),
  kit:t('Desen','Pattern'),collar:t('Yaka modeli','Collar style'),kitColor:t('Ana renk','Primary color'),trim:t('İkinci renk','Secondary color'),backdrop:t('Sahne','Scene'),bgColor:t('Arka plan rengi','Background color'),showNumber:t('Forma numarasını göster','Show shirt number'),lighting:t('Hacim ışığı','Lighting strength')
})
export let categories=makeCategories()
export let labels=makeLabels()
onLanguageChange(()=>{
  rnames=regionNames()
  categories=makeCategories()
  labels=makeLabels()
})
export const colorMap={skin:'skin',hairColor:'hair',eyeColor:'eyes',browColor:'hair',beardColor:'hair',tipColor:'hair',accent:'accent',kitColor:'kit',trim:'kit',bgColor:'kit'}
export const tileGroup={head:4,eye:3,brow:3,expression:4,hair:4,skinDetail:3,nose:4,lips:4,beard:4,stash:4,eyewear:3,neckwear:3,mark:4,piercing:3,ears:3,mask:3,jewel:4,paint:3,kit:3,collar:3,backdrop:3,band:4,hairDesign:3,notch:3}
export function uniqueKey(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
export function toast(msg,iconName='Check'){
  let box=$('#toast')
  if(!box)return
  box.innerHTML=icon(iconName,18)+'<span>'+esc(msg)+'</span>'
  box.hidden=false
  clearTimeout(toast.timer)
  toast.timer=setTimeout(()=>box.hidden=true,3300)
}
