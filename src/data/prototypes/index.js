// Shared case studies use the same live experience and original frame library.
export const demos = {
  kulud: ['45', 'Kulud Pharmacy', '#901d35', 'Shop, upload a sample prescription and track deliveries.'],
  bfare: ['03', 'Bfare', '#006956', 'Book a ride, drive a route or send a parcel.'],
  revivee: ['20', 'Revivee', '#28388c', 'Find a charger, start a session or manage a station.'],
  resumee: ['01', 'Resumee', '#6032cc', 'Build, style and export a sample résumé.'],
  glowjoin: ['05', 'GlowJoin', '#135a9f', 'Call a contact, send a message or schedule a meeting.'],
  pacha: ['08', 'Pacha', '#147448', 'Discover products, check out and manage returns.'],
  metrash: ['21', 'Metrash', '#083955', 'Explore digital documents, traffic payments and renewals.'],
  atlantis: ['46', 'Atlantis RCM', '#155bc3', 'Review claims, resolve denials and record payments.'],
  rides: ['22', 'Ride Sharing', '#096669', 'Match with other passengers and split the fare.']
}

const keys = Object.fromEntries(Object.entries(demos).map(([key,[id]])=>[id,key]))
export const demoKey = id => ({'02':'revivee','41':'resumee'})[id] || keys[id]
export const hasPrototype = id => Boolean(demoKey(id))
const libraries = import.meta.glob('./*.json')

export async function loadPrototype(id) {
  const key = demoKey(id)
  const load = libraries['./'+key+'.json']
  return load ? (await load()).default : {title:demos[key][1],screens:[],flows:[]}
}
