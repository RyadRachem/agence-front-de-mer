export interface Commune {
  name: string;
  isCoastal?: boolean;
}

export interface Wilaya {
  code: string;
  name: string;
  communes: Commune[];
}

export const wilayas: Wilaya[] = [
  {
    code: '15',
    name: 'Tizi Ouzou',
    communes: [
      // Communes côtières (en tête de liste)
      { name: 'Azeffoun', isCoastal: true },
      { name: 'Aït Chafâa', isCoastal: true },
      { name: 'Akerrou', isCoastal: true },
      { name: 'Tigzirt', isCoastal: true },
      { name: 'Iflissen', isCoastal: true },
      { name: 'Mizrana', isCoastal: true },
      { name: 'Makouda', isCoastal: true },
      // Autres communes (ordre alphabétique)
      { name: 'Abi Youcef' },
      { name: 'Aghribs' },
      { name: 'Agouni Gueghrane' },
      { name: 'Aïn El Hammam' },
      { name: 'Aïn Zaouia' },
      { name: 'Aït Aggouacha' },
      { name: 'Aït Aïssa Mimoun' },
      { name: 'Aït Bouaddou' },
      { name: 'Aït Boumahdi' },
      { name: 'Aït Khellili' },
      { name: 'Aït Mahmoud' },
      { name: 'Aït Oumalou' },
      { name: 'Aït Toudert' },
      { name: 'Aït Yahia' },
      { name: 'Aït Yahia Moussa' },
      { name: 'Aït Yenni' },
      { name: 'Aït Zmenzer' },
      { name: 'Akbil' },
      { name: 'Assi Youcef' },
      { name: 'Azazga' },
      { name: 'Beni Aïssi' },
      { name: 'Beni Douala' },
      { name: 'Beni Ziki' },
      { name: 'Boghni' },
      { name: 'Boudjima' },
      { name: 'Bounouh' },
      { name: 'Bouzeguène' },
      { name: 'Draâ Ben Khedda' },
      { name: 'Draâ El Mizan' },
      { name: 'Freha' },
      { name: 'Frikat' },
      { name: 'Iboudraren' },
      { name: 'Idjeur' },
      { name: 'Iferhounène' },
      { name: 'Ifigha' },
      { name: 'Illilten' },
      { name: 'Illoula Oumalou' },
      { name: 'Imsouhel' },
      { name: 'Irdjen' },
      { name: 'Larbaâ Nath Irathen' },
      { name: 'Mâatkas' },
      { name: 'Mechtras' },
      { name: 'Mekla' },
      { name: "M'Kira" },
      { name: 'Ouacif' },
      { name: 'Ouadhia' },
      { name: 'Ouaguenoun' },
      { name: 'Sidi Namane' },
      { name: 'Souamaâ' },
      { name: 'Souk El Thenine' },
      { name: 'Tadmaït' },
      { name: 'Timizart' },
      { name: 'Tirmitine' },
      { name: 'Tizi Gheniff' },
      { name: "Tizi N'Tleta" },
      { name: 'Tizi Ouzou' },
      { name: 'Tizi Rached' },
      { name: 'Yakouren' },
      { name: 'Yatafen' },
      { name: 'Zekri' },
    ],
  },
];

/** Helper: get communes for a given wilaya name */
export function getCommunesByWilaya(wilayaName: string): Commune[] {
  return wilayas.find((w) => w.name === wilayaName)?.communes ?? [];
}

/** Helper: get all commune names for Tizi Ouzou (default wilaya) */
export function getTiziOuzouCommunes(): string[] {
  return getCommunesByWilaya('Tizi Ouzou').map((c) => c.name);
}
