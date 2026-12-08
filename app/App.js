// Dagens sikkerhetshendelser – versjon 2 (ekte saker, arkiv, Norge-filter)
// Expo-prosjekt i mappen app/. Kan fortsatt limes inn som App.js i snack.expo.dev.
// Bruker bare innebygde React Native-komponenter – ingen ekstra pakker.

import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  LayoutAnimation,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';

// Sett inn GitHub-brukernavnet og reponavnet ditt her, f.eks. 'olanordmann/sikkerhetshendelser'.
// Så lenge det står BRUKERNAVN/REPONAVN, vises eksempelsakene under.
const REPO = 'slaqkjb/Sikkerhetshendelser';

const BASE = REPO.includes('BRUKERNAVN')
  ? null
  : 'https://raw.githubusercontent.com/' + REPO + '/main/';

const KATEGORIER = {
  helse: { navn: 'Helse', farge: '#0E9F6E' },
  finans: { navn: 'Finans', farge: '#2563EB' },
  offentlig: { navn: 'Offentlig', farge: '#7C3AED' },
  teknologi: { navn: 'Teknologi', farge: '#0891B2' },
  industri: { navn: 'Industri', farge: '#B45309' },
  energi: { navn: 'Energi', farge: '#CA8A04' },
  transport: { navn: 'Transport', farge: '#4F46E5' },
  handel: { navn: 'Handel', farge: '#DB2777' },
  utdanning: { navn: 'Utdanning', farge: '#0D9488' },
  annet: { navn: 'Annet', farge: '#6B7280' },
};

const ALVORLIGHET = {
  kritisk: { navn: 'Kritisk', farge: '#DC2626' },
  hoy: { navn: 'Høy', farge: '#EA580C' },
  middels: { navn: 'Middels', farge: '#CA8A04' },
};

// EKSEMPELDATA – oppdiktede saker som bare viser hvordan appen ser ut.
// Samme struktur som serveren skal levere senere.
const EKSEMPELSAKER = [
  {
    id: '1',
    tittel: 'Løsepengeangrep mot nordisk sykehuskjede',
    kategori: 'helse',
    alvorlighet: 'kritisk',
    status: 'bekreftet',
    norge: true,
    sammendrag:
      'Pasientsystemer er nede ved flere klinikker etter et løsepengeangrep natt til i dag.',
    tekst:
      'Kjeden oppdaget kryptering av servere i natt og koblet deler av nettverket fra. Planlagte timer utsettes, mens akuttfunksjoner går på papirrutiner. Det er foreløpig uklart om pasientdata er hentet ut. Angriperne skal ha kommet inn via en fjernaksessløsning uten flerfaktor.',
    betydning:
      'Sjekk at all fjernaksess har flerfaktor, og at nødrutiner på papir er øvd.',
    kilder: [
      { navn: 'Eksempelkilde 1', url: 'https://www.bleepingcomputer.com' },
      { navn: 'Eksempelkilde 2', url: 'https://nsm.no' },
    ],
  },
  {
    id: '2',
    tittel: 'Betalingsformidler varsler om lekkasje av kortdata',
    kategori: 'finans',
    alvorlighet: 'hoy',
    status: 'bekreftet',
    sammendrag:
      'Rundt 200 000 kunder kan være berørt etter innbrudd hos en underleverandør.',
    tekst:
      'Innbruddet skjedde hos en underleverandør som håndterer kundeservice. Navn, e-post og de fire siste sifrene i kortnummer er eksponert. Fullt kortnummer og PIN skal ikke være berørt. Selskapet har varslet tilsynsmyndigheten og kontakter kundene direkte.',
    betydning:
      'Vent phishing som utnytter saken. Varsle ansatte om falske «kortet ditt er sperret»-meldinger.',
    kilder: [{ navn: 'Eksempelkilde 1', url: 'https://therecord.media' }],
  },
  {
    id: '3',
    tittel: 'Kritisk sårbarhet i mye brukt VPN-produkt utnyttes aktivt',
    kategori: 'teknologi',
    alvorlighet: 'kritisk',
    status: 'bekreftet',
    sammendrag:
      'Leverandøren har sluppet nødoppdatering. Angrep er observert mot utsatte enheter.',
    tekst:
      'Sårbarheten lar en angriper kjøre kode uten å logge inn. Myndighetene anbefaler å oppdatere umiddelbart og gå gjennom logger for tegn på kompromittering de siste to ukene. Enheter som ikke kan oppdateres, bør tas av nett.',
    betydning:
      'Kartlegg om produktet finnes hos dere eller hos driftsleverandøren, og be om bekreftelse på patching.',
    kilder: [
      { navn: 'Eksempelkilde 1', url: 'https://www.cisa.gov' },
      { navn: 'Eksempelkilde 2', url: 'https://www.securityweek.com' },
    ],
  },
  {
    id: '4',
    tittel: 'Kommune stengte nettsider etter mistenkt datainnbrudd',
    kategori: 'offentlig',
    alvorlighet: 'middels',
    status: 'ubekreftet',
    norge: true,
    sammendrag:
      'Kommunen undersøker unormal aktivitet. Omfanget er ikke kjent.',
    tekst:
      'Nettsider og enkelte selvbetjeningsløsninger ble tatt ned som et føre-var-tiltak. Kommunen sier det er for tidlig å si om personopplysninger er på avveie. Saken er foreløpig bare omtalt av én kilde.',
    betydning: 'Ingen tiltak nå. Følg med på om saken blir bekreftet.',
    kilder: [{ navn: 'Eksempelkilde 1', url: 'https://www.digi.no' }],
  },
  {
    id: '5',
    tittel: 'Produksjonsstans hos industrikonsern etter angrep på styringssystemer',
    kategori: 'industri',
    alvorlighet: 'hoy',
    status: 'bekreftet',
    sammendrag:
      'To fabrikker står etter at angripere kom seg fra kontornettet til produksjonsnettet.',
    tekst:
      'Angrepet startet med en phishing-e-post til en ansatt i administrasjonen. Derfra beveget angriperne seg videre til systemer som styrer produksjonen. Konsernet regner med flere dagers stans.',
    betydning:
      'Et nytt eksempel på hvorfor kontornett og kritiske systemer bør være adskilt.',
    kilder: [{ navn: 'Eksempelkilde 1', url: 'https://www.securityweek.com' }],
  },
];

// Dato på formen '2026-12-08' i telefonens tidssone
function idag() {
  const d = new Date();
  const to = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + to(d.getMonth() + 1) + '-' + to(d.getDate());
}

function visDato(dato) {
  try {
    const d = new Date(dato + 'T12:00:00').toLocaleDateString('nb-NO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return d.charAt(0).toUpperCase() + d.slice(1);
  } catch (e) {
    return dato;
  }
}

function visKlokke(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const to = (n) => String(n).padStart(2, '0');
  return to(d.getHours()) + ':' + to(d.getMinutes());
}

export default function App() {
  const mork = useColorScheme() === 'dark';
  const f = mork ? FARGER.mork : FARGER.lys;

  const [saker, setSaker] = useState([]);
  const [oppdatert, setOppdatert] = useState(null);
  const [datoer, setDatoer] = useState([]); // dager som finnes i arkivet, nyeste først
  const [valgtDato, setValgtDato] = useState(null); // null = siste utgave
  const [laster, setLaster] = useState(true);
  const [feil, setFeil] = useState(null);
  const [filter, setFilter] = useState('alle');
  const [aapen, setAapen] = useState(null);

  async function hent(dato) {
    setFeil(null);
    if (!BASE) {
      setSaker(EKSEMPELSAKER);
      setLaster(false);
      return;
    }
    setLaster(true);
    try {
      const svar = await fetch(dato ? BASE + 'arkiv/' + dato + '.json' : BASE + 'saker.json');
      if (!svar.ok) throw new Error('HTTP ' + svar.status);
      const data = await svar.json();
      setSaker(Array.isArray(data) ? data : data.saker || []);
      setOppdatert(data.oppdatert || null);
    } catch (e) {
      setSaker([]);
      setFeil('Klarte ikke å hente sakene. Dra ned for å prøve igjen.');
    } finally {
      setLaster(false);
    }
    // Arkivoversikten er valgfri: finnes den ikke ennå, skjules bare pilene.
    try {
      const svar = await fetch(BASE + 'arkiv/index.json');
      if (svar.ok) setDatoer((await svar.json()).datoer || []);
    } catch (e) {}
  }

  useEffect(() => {
    hent(null);
  }, []);

  const posisjon = valgtDato ? Math.max(datoer.indexOf(valgtDato), 0) : 0;
  const harEldre = posisjon < datoer.length - 1;
  const harNyere = posisjon > 0;
  const vistDato = valgtDato || datoer[0] || idag();

  function byttDag(nyPosisjon) {
    const dato = nyPosisjon === 0 ? null : datoer[nyPosisjon];
    setValgtDato(dato);
    setAapen(null);
    setFilter('alle');
    hent(dato);
  }

  const synlige = useMemo(() => {
    if (filter === 'alle') return saker;
    if (filter === 'norge') return saker.filter((s) => s.norge);
    return saker.filter((s) => s.kategori === filter);
  }, [saker, filter]);

  function veksle(id) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAapen(aapen === id ? null : id);
  }

  // Vis bare kategorier som faktisk har saker denne dagen
  const brukte = Object.keys(KATEGORIER).filter((k) => saker.some((s) => s.kategori === k));
  const filtervalg = [
    ['alle', 'Alle'],
    ...(saker.some((s) => s.norge) ? [['norge', '🇳🇴 Norge']] : []),
    ...brukte.map((k) => [k, KATEGORIER[k].navn]),
  ];

  return (
    <View style={[styles.skjerm, { backgroundColor: f.bakgrunn }]}>
      <StatusBar barStyle={mork ? 'light-content' : 'dark-content'} />

      <View style={styles.topp}>
        <Text style={[styles.overskrift, { color: f.tekst }]}>
          {valgtDato ? 'Sikkerhetshendelser' : 'Dagens sikkerhetshendelser'}
        </Text>
        <View style={styles.datorad}>
          <Pressable
            disabled={!harEldre}
            onPress={() => byttDag(posisjon + 1)}
            hitSlop={12}
            style={[styles.pilknapp, { borderColor: f.kant, opacity: harEldre ? 1 : 0.25 }]}>
            <Text style={[styles.piltekst, { color: f.tekst }]}>‹</Text>
          </Pressable>
          <View style={styles.datoboks}>
            <Text style={[styles.dato, { color: f.tekst }]}>{visDato(vistDato)}</Text>
            {!!oppdatert && (
              <Text style={[styles.oppdatert, { color: f.dempet }]}>
                Oppdatert kl. {visKlokke(oppdatert)}
              </Text>
            )}
          </View>
          <Pressable
            disabled={!harNyere}
            onPress={() => byttDag(posisjon - 1)}
            hitSlop={12}
            style={[styles.pilknapp, { borderColor: f.kant, opacity: harNyere ? 1 : 0.25 }]}>
            <Text style={[styles.piltekst, { color: f.tekst }]}>›</Text>
          </Pressable>
        </View>
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterrad}>
          {filtervalg.map(([nokkel, navn]) => {
            const valgt = filter === nokkel;
            return (
              <Pressable
                key={nokkel}
                onPress={() => setFilter(nokkel)}
                style={[
                  styles.filterknapp,
                  { backgroundColor: valgt ? f.tekst : f.kort, borderColor: f.kant },
                ]}>
                <Text style={{ color: valgt ? f.bakgrunn : f.tekst, fontWeight: '600' }}>
                  {navn}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.liste}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => hent(valgtDato)} />}>
        {!BASE && (
          <Text style={[styles.merknad, { color: f.dempet }]}>
            Eksempeldata – sakene er oppdiktet
          </Text>
        )}

        {laster && <ActivityIndicator style={{ marginTop: 40 }} />}
        {feil && <Text style={[styles.tom, { color: f.dempet }]}>{feil}</Text>}
        {!laster && !feil && synlige.length === 0 && (
          <Text style={[styles.tom, { color: f.dempet }]}>Ingen saker å vise.</Text>
        )}

        {synlige.map((sak) => {
          const kat = KATEGORIER[sak.kategori] || { navn: sak.kategori, farge: '#6B7280' };
          const alv = ALVORLIGHET[sak.alvorlighet] || ALVORLIGHET.middels;
          const erAapen = aapen === sak.id;
          return (
            <Pressable
              key={sak.id}
              onPress={() => veksle(sak.id)}
              style={[styles.kort, { backgroundColor: f.kort, borderColor: f.kant }]}>
              <View style={styles.merkerad}>
                <View style={[styles.merke, { backgroundColor: kat.farge }]}>
                  <Text style={styles.merketekst}>{kat.navn}</Text>
                </View>
                <View style={styles.alvor}>
                  <View style={[styles.prikk, { backgroundColor: alv.farge }]} />
                  <Text style={{ color: f.dempet, fontSize: 13 }}>{alv.navn}</Text>
                </View>
                {!!sak.norge && <Text style={styles.flagg}>🇳🇴</Text>}
                {sak.status === 'ubekreftet' && (
                  <Text style={[styles.ubekreftet, { color: f.dempet, borderColor: f.kant }]}>
                    Ubekreftet
                  </Text>
                )}
                <Text style={[styles.pil, { color: f.dempet }]}>{erAapen ? '▲' : '▼'}</Text>
              </View>

              <Text style={[styles.tittel, { color: f.tekst }]}>{sak.tittel}</Text>
              <Text style={[styles.sammendrag, { color: f.dempet }]}>{sak.sammendrag}</Text>

              {erAapen && (
                <View style={[styles.detaljer, { borderTopColor: f.kant }]}>
                  <Text style={[styles.broedtekst, { color: f.tekst }]}>{sak.tekst}</Text>

                  {!!sak.betydning && (
                    <View style={[styles.betydning, { backgroundColor: f.bakgrunn }]}>
                      <Text style={[styles.etikett, { color: f.dempet }]}>HVA BETYR DET?</Text>
                      <Text style={[styles.broedtekst, { color: f.tekst }]}>{sak.betydning}</Text>
                    </View>
                  )}

                  <Text style={[styles.etikett, { color: f.dempet, marginTop: 14 }]}>KILDER</Text>
                  {(sak.kilder || []).map((kilde, i) => (
                    <Pressable key={i} onPress={() => Linking.openURL(kilde.url)} hitSlop={6}>
                      <Text style={[styles.kilde, { color: f.lenke }]}>{kilde.navn} ↗</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const FARGER = {
  lys: {
    bakgrunn: '#F3F4F6',
    kort: '#FFFFFF',
    kant: '#E5E7EB',
    tekst: '#111827',
    dempet: '#6B7280',
    lenke: '#2563EB',
  },
  mork: {
    bakgrunn: '#0B0F17',
    kort: '#161B26',
    kant: '#273043',
    tekst: '#F3F4F6',
    dempet: '#9CA3AF',
    lenke: '#60A5FA',
  },
};

const styles = StyleSheet.create({
  skjerm: { flex: 1, paddingTop: 64 },
  topp: { paddingHorizontal: 20, marginBottom: 14 },
  overskrift: { fontSize: 26, fontWeight: '800', marginBottom: 12 },
  datorad: { flexDirection: 'row', alignItems: 'center' },
  datoboks: { flex: 1, alignItems: 'center' },
  dato: { fontSize: 16, fontWeight: '700' },
  oppdatert: { fontSize: 12, marginTop: 2 },
  pilknapp: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  piltekst: { fontSize: 24, lineHeight: 28, fontWeight: '600' },
  flagg: { marginLeft: 8, fontSize: 14 },
  filterrad: { paddingHorizontal: 16, paddingBottom: 12 },
  filterknapp: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    marginHorizontal: 4,
  },
  liste: { paddingHorizontal: 16, paddingBottom: 40 },
  merknad: { fontSize: 12, textAlign: 'center', marginBottom: 10 },
  tom: { textAlign: 'center', marginTop: 40, fontSize: 15 },
  kort: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  merkerad: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  merke: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  merketekst: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  alvor: { flexDirection: 'row', alignItems: 'center', marginLeft: 10 },
  prikk: { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  ubekreftet: {
    marginLeft: 10,
    fontSize: 12,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  pil: { marginLeft: 'auto', fontSize: 11 },
  tittel: { fontSize: 17, fontWeight: '700', lineHeight: 23, marginBottom: 6 },
  sammendrag: { fontSize: 15, lineHeight: 21 },
  detaljer: { marginTop: 14, paddingTop: 14, borderTopWidth: 1 },
  broedtekst: { fontSize: 15, lineHeight: 22 },
  betydning: { marginTop: 14, padding: 12, borderRadius: 10 },
  etikett: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginBottom: 6 },
  kilde: { fontSize: 15, fontWeight: '600', paddingVertical: 5 },
});
