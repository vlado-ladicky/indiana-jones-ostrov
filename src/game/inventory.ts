import type { GameState } from './state'
import { isObject, isPart, OBJECTS, ITEMS, type Target, type ItemId } from './world'
import { visibleItems } from './state'
import { ACC } from './selectors'
import { addScore } from './effects'
export function inventory(
  s: GameState,
  action: { type: 'take'; id: Target } | { type: 'drop'; id: ItemId },
): GameState {
  if (action.type === 'take') {
    if (isObject(action.id)) {
      if (OBJECTS[action.id].loc !== s.loc) {
        s.message = 'To tu nevidíš.'
        return s
      }
      const refusals = {
        sedadla:
          '„Sedadlá si do inventára nedáš. Sú priskrutkované a ja odmietam niesť nábytok. Som rozprávač, nie sťahovák.“',
        palma: '„Palmu si nevezmeš. Je zakorenená a ja ti ju nebudem držať, kým ju vytrhneš.“',
        auto: '„Auto si do vrecka nedáš. Ani do inventára. A áno, Nemci by si to všimli, aj keby si sa tváril nenápadne.“',
        truhla: '„Tá truhla sa volá ťažká z dobrého dôvodu. Vezmi si obsah, nie nábytok.“',
        rozpis:
          '„Rozpis je pripevnený na stene. Prečítaj si ho ako človek, nie ako zlodej kancelárskych potrieb.“',
        napis:
          '„Nápis zo steny neodtrhneš. Je vyrytý. To je celá jeho osobnosť a ja ju rešpektujem.“',
        skrinka:
          '„Skrinka je súčasť bunkra. Jej obsah je iná vec – ak otvoríš zámok, čo by som ti vrelo odporúčal.“',
        sipky:
          '„Nápis pri kostre si nevezmeš. Kostra by protestovala, keby mohla. Ja protestujem za ňu.“',
        vojak: '„Vojaka si nevezmeš. Je na veži, má pušku a ja ti ho držať nebudem.“',
        prototyp:
          '„Prototyp si nevezmeš. Je to ponorka, nie suvenír. Nastúpiť do nej môžeš, keď bude kompletná.“',
      }
      s.message = refusals[action.id] || 'To si vziať nemôžeš.'
      return s
    }
    if (!visibleItems(s).includes(action.id)) {
      s.message = '„To tu nevidíš. Vymyslel si si to, alebo si len skúšal, či si všimnem?“'
      return s
    }
    if (action.id === 'diamant3' && !s.flags.rotorUvolneny) {
      s.message = s.inventory.includes('hasak')
        ? '„Rotor je prišraubovaný. Rukou ho nepovolíš. Som zvedavý, načo nosíš hasák, keď ho nechceš použiť.“'
        : '„Rotor je prišraubovaný. Rukou ho nepovolíš. Chcelo by to hasák – ten zo skladu, ak si ho ešte nevidel.“'
      return s
    }
    if (action.id === 'diamant4' && !s.flags.diamantDole) {
      s.message = s.inventory.includes('bic')
        ? '„Na súčiastku pri strope rukou nedosiahneš. Skús niečo dlhé a pružné. Bič, napríklad. Ten, čo nosíš všade.“'
        : '„Na súčiastku pri strope rukou nedosiahneš. Skús niečo dlhé a pružné. Bič, napríklad – ak si ho niekde nenechal.“'
      return s
    }
    if (s.inventory.length >= 5) {
      s.message =
        '„Viac neunesieš. Niečo odlož – a pamätaj si kam, lebo ja ti to pripomínať nebudem.“'
      return s
    }
    s.itemsAt[s.loc] = visibleItems(s).filter((i) => i !== action.id)
    s.inventory.push(action.id)
    s.message = `Vzal si ${ACC[action.id] || ITEMS[action.id].toLowerCase()}.`
    s.silent = true
    if (isPart(action.id) && action.id !== 'diamant5') addScore(s, `score_${action.id}`, 10)
    if (action.id === 'uniforma') s.flags.uniformaVzaty = true
    if (action.id === 'diamant2') s.flags.ventilVzaty = true
    if (action.id === 'diamant3') s.flags.rotorVzaty = true
    if (action.id === 'diamant4') s.flags.regulatorVzaty = true
    return s
  }

  if (!s.inventory.includes(action.id)) {
    s.message = 'To nenesieš.'
    return s
  }
  s.inventory = s.inventory.filter((i) => i !== action.id)
  if (action.id === 'uniforma') s.worn = false
  ;(s.itemsAt[s.loc] ??= []).push(action.id)
  s.message = `Položil si ${ACC[action.id] || ITEMS[action.id].toLowerCase()}.`
  s.silent = true
  return s
}
