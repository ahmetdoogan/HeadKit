import {groups as tr} from '../art/catalog.js'
import {t,onLanguageChange} from './i18n.js'

// Option indices are part of the saved player format. Keep the order in art/catalog.js.
const en={
  expression:[
    'Calm','Determined','Smile','Cheerful','Laughing','Goal celebration','Proud','Focused',
    'Angry','Surprised','Worried','Sad','Wink','Playful','Tired','Disappointed',
    'Tearful','Protesting','Skeptical','Whistling','Composed','Smug','Catching breath','Delighted'
  ],
  head:[
    'Angular','Oval','Wide','Diamond','Long','Round','Pointed','Square',
    'Chiseled','High forehead','Narrow jaw','Triangle','Strong jaw','Heart','Oblong','Compact'
  ],
  skinDetail:['Natural','Freckles','Moles','Rosy cheeks','Tan lines','Speckles','Dimples','Cleft chin','Vitiligo'],
  ears:['Classic','Small','Prominent','Pointed','Round','Attached','Narrow','Wide lobes','Flared','Asymmetric','Curved','Long'],
  hair:[
    'Side part','Reverse part','Brush up','Wavy','Short curls','Skin fade','Short afro','Afro',
    'Braids','Curls','Locs','Spikes','Mohawk','Fringe','Center part','Tousled',
    'Top knot','Slick back','Long waves','Crew cut','Bald','Shaved','Short braids','Mullet',
    'Short part','French crop','Pompadour','Wavy top','Forelock','Inward curls','Twin braids','Waves',
    'Flat top','Wide afro','Curly mohawk','Braided bun','Long braids','Double wave','Side braids','Low fade',
    'Swept back','Ponytail','Single curl','Long straight','Asymmetric','Thin on top','Blunt fringe','Messy curls',
    'Twin buns','Spiked crest','Classic waves','Short fringe','Afro puff','Hard part','Receding','Short layers'
  ],
  hairDesign:['None','Single line','Double line','Lightning','Wave','Triple line'],
  eye:[
    'Almond','Large','Narrow','Slanted','Downturned','Deep-set','Round','Heavy lids','Arched',
    'Flat','Flared','Slim oval','Hooded','Angular','Upturned','Sleepy','Wide open','Piercing'
  ],
  brow:[
    'Bushy','Straight','Thin','Arched','Thick','Sharp','Short','Furrowed','Natural',
    'Raised','Messy','None','Fine arch','Angular','Asymmetric','Tapered','Long','Soft'
  ],
  notch:['None','Left','Right','Double','Both brows'],
  nose:[
    'Angular','Short','Aquiline','Wide','Slim','Upturned','Round','Long','Flat','Crooked',
    'Straight','Blunt','Snub','Hooked','Long arch','Wide tip','Low bridge','Button','Broad base','Pointed'
  ],
  lips:[
    'Natural','Thin','Full','Bow','Wide','Narrow','Curved','Full lower lip',
    'Asymmetric','Soft','Full upper lip','Small','Downturned','Defined','Long and thin','Cupid’s bow'
  ],
  beard:[
    'Viking','Clean-shaven','Stubble','Short beard','Chinstrap','Goatee','Boxed','Round','Anchor',
    'Circle beard','Sideburns','Pointed','Balbo','Heavy stubble','Full','French','Light shadow',
    'Scruffy','Thin line','Sailor','T-shaped','Soul patch','Royale','Captain','Forked',
    'Long square','Under the chin','Framed','Braided','Curly','Long sideburns','Thin goatee','Razor cut'
  ],
  stash:[
    'Classic','None','Slim','Waxed','Handlebar','Bushy','Horseshoe','Parted','Short',
    'Fine line','Brush','Downturned','English','Slim handlebar','Pencil','Chevron','Hungarian',
    'Walrus','Straight','Fan','Short parted','Angular','Curved','Slim horseshoe','Upturned',
    'French','Double','Messy','Short brush','Drooping','Wavy','Sparse','Thick chevron'
  ],
  eyewear:['None','Round','Square','Aviators','Sunglasses','Sports','Goggles','Hexagonal','Thin metal'],
  mask:['None','Carbon','White','Team color','Nose strip','Half mask'],
  jewel:['None','Stud','Hoop','Double hoop','Black','Star','Bar'],
  jewelSide:['Both ears','Left','Right'],
  piercing:['None','Nose stud','Nose ring','Septum','Brow','Double brow'],
  band:['None','Thin band','Wide band','Double band','Captain','Training','Beanie'],
  neckwear:['None','Neck warmer','Scarf','Gold chain','Silver chain','Turtleneck'],
  mark:[
    'None','Brow scar','Cheek scar','Nose scar','Stitches','Scratch','Bandage',
    'Brow tape','Bruise','Forehead tape','Chin tape','Small cut'
  ],
  markSide:['Right','Left'],
  paint:['None','Under eyes','Two stripes','Single line','Flag','Three stripes'],
  kit:['Solid','Stripes','Hoops','Diagonal','Halves','Checks','Raglan','Band','Pinstripes','Gradient','Zigzag','Classic'],
  collar:['Crew neck','V-neck','Polo','Double stripe','Stand collar','Narrow neck'],
  backdrop:['Locker room','Tunnel','Floodlights','Studio','Paper','Solid color'],
  idle:['Natural','Pre-match','Out of breath','Relaxed','Look at camera'],
  role:['Goalkeeper','Defender','Midfielder','Forward']
}

export let groups=t(tr,en)
onLanguageChange(()=>{groups=t(tr,en)})
