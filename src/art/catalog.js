import {cleanTrack} from './track.js'
import {cleanAdjustments} from './pose.js'
// Names, independent parameters and limits are shared by the studio and exporter.
export const colors={
  skin:['#f8d9c3','#f3c1ac','#ecb4b1','#e8ab94','#e6aa83','#d59a76','#ce866b','#c47b5e','#b17254','#a3644d','#97563d','#884d39','#784234','#693b32','#5e352c','#50302d','#43282b','#382324','#f3d0bb','#dca78b','#e19e77','#d39070','#ce9468','#955f46','#704034','#59312e','#452c2b','#2b1e21'],
  hair:['#211c21','#2c2020','#442720','#583027','#723f32','#945141','#a4532f','#b86634','#ca8449','#dfa963','#e6c087','#f8e5be','#d9d4cc','#958f8b','#57586a','#425379','#875d99','#ce445b'],
  eyes:['#342027','#4d2b20','#73432c','#965634','#b1773b','#9b833e','#76763f','#587147','#46604e','#457776','#577c96','#7d98a9','#93b4ba','#8a8f99','#6f6882'],
  kit:['#bc1231','#e32b24','#9c163d','#fa631b','#f4b81d','#ecd976','#197b53','#103f3b','#27a488','#1653bb','#152b57','#64a1cf','#632a88','#371b40','#27262b','#efede5','#c6d2df','#ff94ad'],
  accent:['#fffaf1','#151823','#b7d2f4','#ea172f','#ffcd35','#e39864','#52bab1','#382744','#abff54']
}
export const groups={
  expression:['Dingin','Kararlı','Tebessüm','Neşeli','Kahkaha','Gol sevinci','Gururlu','Odaklı','Öfkeli','Şaşkın','Endişeli','Üzgün','Göz kırpma','Muzip','Yorgun','Hayal kırıklığı','Gözü yaşlı','İtiraz','Şüpheci','Islık','Soğukkanlı','Alaycı','Nefes alma','Şaşkın sevinç'],
  head:['Köşeli','Oval','Geniş','Elmas','Uzun','Yuvarlak','Sivri','Kare','Keskin','Yüksek alın','Dar çene','Üçgen','Güçlü çene','Kalp','İnce uzun','Kompakt'],
  skinDetail:['Doğal','Çilli','Benli','Pembe yanak','Güneş izi','Benekli','Gamzeli','Çene çukuru','Vitiligo'],
  ears:['Klasik','Küçük','Kepçe','Sivri','Yuvarlak','Yapışık','Dar','Geniş lob','Dışa dönük','Asimetrik','Kıvrımlı','Uzun'],
  hair:['Yana ayrık','Ters ayrım','Dik taralı','Dalgalı','Kısa kıvırcık','Sıfır geçiş','Kısa afro','Afro','Örgülü','Bukle','Dreadlock','Dik uçlar','Mohawk','Perçem','Orta ayrım','Dağınık','Topuz','Geri taralı','Uzun dalga','Asker tıraşı','Dazlak','Kazınmış','Kısa örgü','Mullet','Kısa ayrım','Fransız kesim','Pompadour','Dalgalı tepe','Alın buklesi','İçe kıvrık','İkili örgü','Dalga tıraş','Düz tepe','Geniş afro','Kıvırcık şerit','Örgü topuz','Uzun örgü','Çift dalga','Yana örgü','Düşük geçiş','Arkaya yatık','At kuyruğu','Tek bukle','Düz uzun','Asimetrik','Seyrek tepe','Küt perçem','Dağınık bukle','Çift topuz','Dik şerit','Klasik dalga','Kısa perçem','Afro topuz','Keskin ayrım','Açık alın','Kısa katlar'],
  hairDesign:['Yok','Tek çizgi','Çift çizgi','Şimşek','Dalga','Üç çizgi'],
  eye:['Badem','İri','Kısık','Çekik','Düşük','Derin','Yuvarlak','Ağır kapak','Kavisli','Yassı','Dışa geniş','Dar oval','Düşük kapak','Köşeli','Yukarı eğim','Uykulu','Açık','Keskin bakış'],
  brow:['Gür','Düz','İnce','Yay','Kalın','Keskin','Kısa','Çatık','Doğal','Kalkık','Dağınık','Yok','İnce kavis','Köşeli','Asimetrik','Uçları ince','Uzun','Yumuşak'],
  notch:['Yok','Sol','Sağ','Çift','İki kaş'],
  nose:['Köşeli','Kısa','Kemerli','Geniş','İnce','Kalkık','Yuvarlak','Uzun','Basık','Eğri','Düz','Küt','Hokka','Çengel','Uzun kemer','Geniş uç','Düşük köprü','Düğme','Yayvan','Sivri uç'],
  lips:['Doğal','İnce','Dolgun','Yay','Geniş','Dar','Kıvrık','Altı dolgun','Asimetrik','Yumuşak','Üstü dolgun','Küçük','Düşük köşe','Keskin hat','İnce uzun','Belirgin yay'],
  beard:['Viking','Sinekkaydı','Kirli sakal','Kısa sakal','Çene hattı','Keçi sakal','Kutulu','Yuvarlak','Çapa','Top sakal','Favori','Sivri','Balbo','Birkaç günlük','Gür','Fransız','Gölge','Dağınık','İnce hat','Denizci','T kesim','Dudak altı','Kraliyet','Kaptan','İki uçlu','Kare uzun','Çene altı','Çerçeve','Örgülü','Kıvırcık','Uzun favori','İnce keçi','Ustura'],
  stash:['Klasik','Yok','İnce','Kaytan','Burma','Gür','At nalı','Ayrık','Kısa','Çizgi','Fırça','Düşük','İngiliz','İnce burma','Kalem','Kemer','Macar','Fok','Düz şerit','Yelpaze','Kısa ayrık','Köşeli','Kavis','İnce at nalı','Yukarı uç','Fransız','İkili','Dağınık','Kısa fırça','Sarkık','Dalga','Seyrek','Kalın kemer'],
  eyewear:['Yok','Yuvarlak','Köşeli','Pilot','Güneş','Spor','Koruyucu','Altıgen','İnce metal'],
  mask:['Yok','Karbon','Beyaz','Takım rengi','Burun bandı','Yarım maske'],
  jewel:['Yok','Taş','Halka','Çift halka','Siyah','Yıldız','Çubuk'],
  jewelSide:['İki kulak','Sol','Sağ'],
  piercing:['Yok','Burun taşı','Burun halkası','Septum','Kaş','Çift kaş'],
  band:['Yok','İnce bant','Kalın bant','Çift bant','Kaptan','Antrenman','Bere'],
  neckwear:['Yok','Boyunluk','Atkı','Altın zincir','Gümüş zincir','Boğazlı'],
  mark:['Yok','Kaş izi','Yanak izi','Burun izi','Dikiş','Çizik','Yara bandı','Kaş bandı','Morluk','Alın bandı','Çene bandı','Küçük kesik'],
  markSide:['Sağ','Sol'],
  paint:['Yok','Göz altı','İki şerit','Tek çizgi','Bayrak','Üç çizgi'],
  kit:['Düz','Çubuklu','Yatay','Çapraz','Parçalı','Damalı','Reglan','Şerit','İnce çizgi','Degrade','Zikzak','Klasik'],
  collar:['Bisiklet','V yaka','Polo','Çift şerit','Hakim yaka','Dar yaka'],
  backdrop:['Soyunma odası','Tünel','Işıklar','Stüdyo','Kâğıt','Düz renk'],
  idle:['Doğal','Maç öncesi','Nefes nefese','Sakin','Kameraya bak'],
  role:['Kaleci','Defans','Orta saha','Forvet'],
}
export const defaults={
  name:'Aras Demir',country:'TR',number:4,role:1,
  head:0,skin:'#ecb4b1',skinDetail:0,width:50,height:50,jawWidth:50,chin:50,cheek:50,
  forehead:50,neck:50,neckLength:50,age:20,ears:0,earSize:50,earHeight:50,
  hair:0,hairColor:'#733e32',hairSize:50,side:52,hairDesign:0,tipColor:'#e6c087',dye:0,
  eye:0,eyeColor:'#965634',eyeSize:50,eyeHeight:50,eyeGap:50,eyeTilt:50,iris:50,lid:50,
  brow:0,browColor:'#64362d',browHeight:50,browThick:50,browGap:50,notch:0,
  nose:0,noseWidth:50,noseLength:50,noseBridge:50,noseTip:50,
  lips:0,mouthWidth:50,mouthHeight:50,lipSize:50,lipTone:50,
  beard:0,beardColor:'#733e32',beardLength:50,beardDensity:75,stash:0,stashSize:50,
  eyewear:0,mask:0,jewel:0,jewelSide:0,piercing:0,band:0,neckwear:0,accent:'#fffaf1',
  mark:0,markSide:0,paint:0,sweat:0,dirt:0,redness:0,tears:0,
  kit:0,collar:0,kitColor:'#bc1231',trim:'#fffaf1',backdrop:0,bgColor:'#ae0a21',showNumber:true,
  expression:0,intensity:100,idle:0,speed:50,lighting:26,
}
export const param=(c,k)=>(c[k]-50)/50
export function sanitize(data={}){
  const c={...defaults}
  for(const k in c){
    const v=data[k]
    if(v===undefined)continue
    if(typeof c[k]==='number'&&Number.isFinite(v))c[k]=Math.max(0,Math.min(groups[k]?groups[k].length-1:k==='number'?99:100,Math.round(v)))
    if(typeof c[k]==='boolean'&&typeof v==='boolean')c[k]=v
    if(typeof v==='string'){
      if(c[k][0]==='#'&&/^#[a-f0-9]{6}$/i.test(v))c[k]=v
      if(k==='country'&&/^[A-Z]{2}$/.test(v))c[k]=v
      if(k==='name')c[k]=v.slice(0,28).replace(/[<>\x00-\x1f]/g,'')
    }
  }
  const track=cleanTrack(data.track)
  if(track)c.track=track
  const custom=cleanAdjustments(data.custom)
  if(custom)c.custom=custom
  return c
}
export function player(p={}){
  const base={...p}
  if(base.hairColor){base.browColor??=base.hairColor;base.beardColor??=base.hairColor}
  if(base.kitColor)base.bgColor??=base.kitColor
  return sanitize(base)
}
export const lineup=[
  defaults,
  player({name:'Ibra Diallo',country:'SN',number:9,role:3,head:2,skin:'#704034',ears:4,eye:6,eyeColor:'#4d2b20',eyeSize:49,eyeGap:42,eyeTilt:66,brow:1,browHeight:43,notch:2,nose:3,noseWidth:59,noseLength:35,lips:2,mouthWidth:61,hair:4,hairColor:'#231c21',hairDesign:2,beard:3,stash:2,expression:3,kit:6,kitColor:'#107655',trim:'#ffdd70',jewel:1}),
  player({name:'Cian Doyle',country:'IE',number:13,role:2,head:3,skin:'#f3c1ac',skinDetail:1,hair:3,hairColor:'#ad4e2e',eye:1,eyeColor:'#527255',brow:8,earSize:70,nose:5,beard:2,stash:1,kit:7,kitColor:'#127457',trim:'#efeee1',expression:2,neck:42}),
  player({name:'Baran Kaya',country:'TR',number:10,role:2,head:7,skin:'#d39070',hair:2,hairColor:'#312125',brow:4,browThick:66,nose:2,lips:1,eye:5,eyeColor:'#543522',beard:6,beardLength:41,stash:3,kit:2,collar:1,kitColor:'#a80829',expression:7,mark:1,sweat:28}),
  player({name:'Kenji Mori',country:'JP',number:7,role:3,head:1,skin:'#dca078',eye:3,eyeColor:'#30222a',brow:5,browThick:35,nose:8,lips:7,hair:14,hairColor:'#242029',beard:1,stash:1,expression:12,kit:11,kitColor:'#1f4c91',trim:'#f1f4e8',band:1}),
  player({name:'Léo Alves',country:'BR',number:21,role:3,head:6,chin:67,earSize:42,skin:'#a86951',skinDetail:2,hair:5,hairColor:'#352022',tipColor:'#eec380',dye:89,hairDesign:3,brow:7,notch:1,nose:6,lips:6,eye:0,eyeColor:'#755233',beard:8,stash:2,jewel:2,kit:0,collar:3,kitColor:'#eeb21e',bgColor:'#188362',trim:'#175b4b',expression:4}),
  player({name:'Mateo Rojas',country:'AR',number:11,role:2,skin:'#d59776',head:4,neck:45,eye:2,eyeColor:'#5f8742',brow:2,nose:9,lips:0,hair:16,hairColor:'#462523',beard:4,stash:7,kit:1,collar:1,kitColor:'#5c9bc2',trim:'#f9f6ee',band:2,expression:1}),
  player({name:'Jules Mbala',country:'FR',number:6,role:1,head:8,chin:42,skin:'#51302b',eye:4,eyeColor:'#352123',brow:6,nose:11,lips:4,hair:10,hairColor:'#231d20',beard:5,stash:17,kit:4,collar:4,kitColor:'#1a3059',trim:'#d93342',neck:68,expression:13}),
  player({name:'Sören Falk',country:'SE',number:1,role:0,skin:'#efb7a3',skinDetail:4,head:5,eye:8,eyeColor:'#6993b2',brow:9,browHeight:60,nose:7,lips:5,hair:11,hairColor:'#d6a457',browColor:'#975a36',beard:13,stash:1,kit:8,kitColor:'#76519c',trim:'#eadfae',expression:6}),
  player({name:'Nabil Ziani',country:'MA',number:22,role:0,head:0,skin:'#b87957',hair:9,hairColor:'#2e1c24',brow:4,nose:10,lips:3,eye:1,eyeColor:'#825b2f',beard:7,stash:0,kit:10,collar:3,kitColor:'#c33c30',trim:'#144336',sweat:39,expression:8}),
  player({name:'Kwame Mensah',country:'GH',number:5,role:1,head:2,skin:'#43282b',hair:8,hairColor:'#1e1821',brow:0,nose:3,lips:2,eye:5,eyeColor:'#3e2522',beard:12,stash:8,kit:9,collar:0,kitColor:'#39343a',trim:'#c29648',expression:6}),
  player({name:'Milo Petrović',country:'HR',number:8,role:2,head:3,skin:'#e5a484',hair:17,hairColor:'#784c38',brow:1,eye:2,nose:4,lips:7,eyeColor:'#708591',beard:11,stash:5,kit:5,collar:1,kitColor:'#aa242a',trim:'#f9f3dd',mark:6,expression:9}),
]


lineup.push(
  player({name:'Emirhan Kurt',country:'TR',number:17,role:3,skin:'#ce866b',head:9,width:55,hair:42,hairColor:'#302027',eye:17,eyeColor:'#352523',nose:14,noseBridge:67,noseWidth:45,ears:11,brow:13,notch:3,lips:15,beard:13,stash:12,kit:1,collar:3,kitColor:'#941f23',trim:'#efab30',expression:2,paint:3}),
  player({name:'Damián Luna',country:'UY',number:15,role:2,skin:'#ba7c5b',head:13,hair:23,hairColor:'#57352b',eye:3,eyeTilt:26,eyeColor:'#493728',brow:5,browHeight:65,nose:11,lips:10,ears:7,beard:18,stash:8,kit:5,kitColor:'#62a6b6',trim:'#ffffff',band:5,accent:'#ffffff',expression:7,sweat:44}),
  player({name:'Amadou Keita',country:'ML',number:16,role:0,skin:'#43282b',head:12,hair:32,hairColor:'#19141b',tipColor:'#d78f55',dye:29,eye:13,eyeColor:'#372220',brow:6,eyeHeight:63,nose:18,noseLength:38,lips:7,beard:21,stash:14,neck:60,ears:1,kit:2,kitColor:'#14816b',trim:'#f4ca52',expression:1,jewel:2}),
  player({name:'Rafael Silva',country:'PT',number:20,role:1,skin:'#c47b5e',head:5,hair:19,hairColor:'#281f23',eye:16,eyeSize:42,eyeColor:'#684429',brow:10,nose:17,lips:7,ears:2,beard:16,stash:31,kit:3,kitColor:'#12624d',trim:'#d93028',mask:1,collar:0,expression:7}),
  player({name:'Nolan Reed',country:'GB',number:3,role:1,skin:'#edc9ac',head:7,hair:31,hairColor:'#985832',eye:2,eyeColor:'#527997',brow:1,eyeGap:56,nose:4,lips:8,earHeight:43,beard:17,stash:22,kit:11,kitColor:'#1f2a49',trim:'#de2838',mark:7,expression:0,neck:71}),
  player({name:'Arjun Rao',country:'IN',number:23,role:2,skin:'#935137',head:10,hair:27,hairColor:'#211a1b',eye:8,eyeColor:'#46261e',brow:0,nose:13,lips:15,ears:4,beard:7,stash:5,kit:8,kitColor:'#3273c0',trim:'#f89440',jewel:4,expression:3}),
  player({name:'Taye Bako',country:'NG',number:19,role:1,skin:'#5e352c',head:15,hair:38,hairColor:'#211c21',brow:4,eye:5,eyeColor:'#332224',nose:3,noseWidth:63,lips:2,mouthWidth:64,beard:19,stash:1,eyewear:5,collar:1,kit:9,kitColor:'#239344',trim:'#cfe99e',expression:20}),
  player({name:'Enzo Riva',country:'IT',number:2,role:1,skin:'#df9b72',head:8,hair:18,hairColor:'#503022',eye:10,eyeColor:'#6e8549',brow:15,nose:2,lips:1,beard:2,stash:9,kit:8,kitColor:'#325588',trim:'#e6cc82',band:3,expression:2}),
  player({name:'Felix Jung',country:'DE',number:14,role:3,skin:'#e8ab94',head:11,hair:53,hairColor:'#a48252',eye:1,eyeColor:'#5d6d7a',brow:2,nose:9,lips:4,beard:1,stash:1,eyewear:8,kit:6,collar:3,kitColor:'#24272b',trim:'#eeeee1',expression:18}),
  player({name:'Dae-ho Kim',country:'KR',number:12,role:2,skin:'#e6aa83',head:2,hair:37,hairColor:'#221c23',eye:9,eyeColor:'#462b28',brow:1,nose:16,lips:10,beard:1,stash:1,kit:4,kitColor:'#c82e36',trim:'#303676',neckwear:1,accent:'#21212b',expression:1}),
  player({name:'Oisin Walsh',country:'IE',number:18,role:2,skin:'#f6c3ac',skinDetail:1,head:5,hair:25,hairColor:'#c96d35',brow:3,browColor:'#8e4122',eye:6,eyeColor:'#63977a',nose:6,lips:3,beard:22,stash:3,kit:3,kitColor:'#267559',trim:'#f2e2bc',mark:1,expression:1}),
  player({name:'Marcus Grant',country:'US',number:24,role:0,skin:'#b17254',head:1,hair:36,hairColor:'#341f20',eye:12,eyeColor:'#492d27',brow:8,nose:15,lips:7,beard:29,stash:32,jewel:1,kit:7,kitColor:'#542765',trim:'#ea977e',expression:3,neck:59})
)

