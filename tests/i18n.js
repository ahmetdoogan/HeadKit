import assert from 'node:assert/strict'
import {groups as catalog, lineup, sanitize} from '../src/art/catalog.js'
import {lang, t, preferredLanguage, setLanguage, onLanguageChange} from '../src/ui/i18n.js'
import {categories, labels, countries, region, playerName} from '../src/ui/design.js'
import {groups} from '../src/ui/options.js'
import {Panel} from '../src/ui/panel.js'
import {mixButton} from '../src/ui/shuffle.js'

assert.equal(preferredLanguage(null, null, 'tr-TR'), 'tr')
assert.equal(preferredLanguage(null, null, 'en-US'), 'en')
assert.equal(preferredLanguage(null, null, 'es'), 'en')
assert.equal(preferredLanguage('invalid', 'en', 'tr'), 'en')
assert.equal(preferredLanguage('tr', 'en', 'de'), 'tr')
assert.equal(preferredLanguage('en', 'tr', 'tr'), 'en')

const recipe = JSON.stringify(lineup.map(sanitize))
const player = sanitize(lineup[0])
const initial = lang
const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
const saved = new Map()
let changes = 0
const off = onLanguageChange(() => changes++)
const pages = () => categories.map(({id, pages}) => [id, pages.map(page => page.slice(1))])
const original = pages()
const panel = Object.create(Panel.prototype)
panel.api = {hist:{c:player}, run:{angle:0, pitch:0, lookX:0, lookY:0, orbit:false, paused:false}}
panel.dynamic = {}
try {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable:true, value:{setItem:(k,v) => saved.set(k,v)}
  })
  for (const code of ['tr', 'en', 'tr', 'en']) {
    setLanguage(code)
    assert.equal(lang, code)
    assert.equal(saved.get('headkit.language'), code)
    assert.equal(saved.size, 1)
    const previous = changes
    setLanguage(code)
    setLanguage('invalid')
    assert.equal(changes, previous)
    assert.equal(groups.expression[12], t('Göz kırpma', 'Wink'))
    assert.equal(groups.role[0], t('Kaleci', 'Goalkeeper'))
    assert.equal(categories[2].name, t('Saç', 'Hair'))
    assert.equal(labels.skin, t('Ten rengi', 'Skin tone'))
    assert.equal(region('DE'), t('Almanya', 'Germany'))
    assert.ok(countries().includes('TR'))
    assert.equal(playerName('Aras Demir','TR'), 'ARAS DEMİR')
    assert.ok(mixButton().includes(t('Karıştır','Shuffle')))
    assert.deepEqual(pages(), original)
    assert.deepEqual(Object.keys(groups).sort(), Object.keys(catalog).sort())
    for (const [name, options] of Object.entries(catalog)) {
      assert.equal(groups[name].length, options.length, name)
      for (const label of groups[name]) assert.ok(label?.trim(), name)
    }
    categories.forEach(({pages}, i) => pages.forEach((page,j) => {
      panel.index=i
      panel.pages={[i]:j}
      for (const key of page.slice(1)) {
        const html=panel.field(key)
        assert.doesNotMatch(html, /undefined|\[object Object\]/, key)
        if (code==='en') assert.doesNotMatch(html, /[ıİşŞğĞçÇ]/, key)
      }
    }))
    assert.equal(JSON.stringify(lineup.map(sanitize)), recipe)
  }
  assert.ok(changes>=3)
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){ throw Error('Storage disabled') }})
  setLanguage('tr')
  assert.equal(lang, 'tr')
} finally {
  off()
  setLanguage(initial)
  if(storage) Object.defineProperty(globalThis,'localStorage',storage)
  else delete globalThis.localStorage
}
console.log('English and Turkish controls, option indices, preferences and player data verified')
