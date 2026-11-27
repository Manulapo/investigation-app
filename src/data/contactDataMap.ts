import robertData from './contacts/robert.json'
import beatriceData from './contacts/beatrice.json'
import edgarData from './contacts/edgar.json'
import marthaData from './contacts/martha.json'
import locData from './contacts/loc.json'
import labData from './contacts/lab.json'
import thomasData from './contacts/thomas.json'
import minaData from './contacts/mina.json'
import edonisPharmaData from './contacts/edonispharma.json'
import claraData from './contacts/clara.json'
import marcusData from './contacts/marcus.json'
import elenaData from './contacts/elena.json'
import rustyData from './contacts/rusty.json'
import damienData from './contacts/damien.json'
import ginoData from './contacts/gino.json'
import luisData from './contacts/luis.json'
import slickData from './contacts/slick.json'
import bankData from './contacts/bank.json'
import type { StoryContact } from '../types'

export const contactDataMap: Record<string, StoryContact> = {
  robert: robertData,
  beatrice: beatriceData,
  edgar: edgarData,
  martha: marthaData,
  loc: locData,
  lab: labData,
  thomas: thomasData,
  mina: minaData,
  edonispharma: edonisPharmaData,
  clara: claraData,
  marcus: marcusData,
  elena: elenaData,
  rusty: rustyData,
  damien: damienData,
  gino: ginoData,
  luis: luisData,
  slick: slickData,
  bank: bankData,
}
