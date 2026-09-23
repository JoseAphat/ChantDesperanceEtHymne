export type HistoireChant = {
  titre: string;      // titre du chant (affiché dans la liste des histoires)
  auteur?: string;    // auteur ou compositeur
  annee?: string;     // année d'écriture
  texte: string;      // l'histoire (utilisez \n\n pour séparer les paragraphes)
references?: { label: string; url: string }[];
};

/**
 * Clé = catégorie + "-" + id du chant
 * La catégorie doit être EXACTEMENT la même que la prop `category`
 * passée à SongListScreen (ex: "Chant d'Esperance Francais").
 * L'id doit être le même que l'id du chant dans vos données (ChantDF).
 */
export const histoires: Record<string, HistoireChant> = {
  "Chant d'Esperance Francais-1": {
    titre: "Gloire à Dieu notre Créateur",
    auteur: "Thomas Ken",
    annee: "1674",

    texte:
      "Le texte : les paroles originales ont été écrites par l'évêque anglais Thomas Ken (1637–1711) en 1674 pour les étudiants du Winchester College.\n\n" +
      "C'était à l'origine la dernière strophe d'un hymne plus long consacré au matin et au soir.\n\n" +
      "La musique : la mélodie est attribuée à Louis Bourgeois (vers 1510–1561), un compositeur célèbre associé au Psautier de Genève de Jean Calvin au XVIe siècle.\n\n" +
      "La portée : cette courte strophe, connue comme une doxologie universelle, est chantée dans de nombreuses traditions chrétiennes pour exprimer une louange solennelle à la Trinité.\n\n" +
      "Elle rend hommage au Père, au Fils et au Saint-Esprit.",

    references: [
  {
    label: "Lire plus",
    url: "https://www.churchofjesuschrist.org/media/music/songs/praise-god-from-whom-all-blessings-flow?lang=fra",
  },
],
  },

  "Chant d'Esperance Francais-2": {
    titre: "Grand Dieu, nous te bénissons",
    auteur: "Ignaz Franz",
    annee: "1768",

    texte:
      "Le célèbre cantique « Grand Dieu, nous te bénissons » a été écrit par le théologien catholique et auteur de cantiques Ignaz Franz.\n\n" +
      "Le texte allemand est basé sur le « Te Deum laudamus », un texte latin datant du IVe siècle et considéré comme l'un des plus anciens chants de la chrétienté.\n\n" +
      "Le cantique comporte au total 11 strophes. Cependant, les strophes centrales sont rarement chantées en raison de leur texte relativement difficile et lourd.\n\n" +
      "Malgré cette particularité, ces strophes témoignent de l'ancienneté du texte original.\n\n" +
      "Le nouveau recueil de cantiques évangélique est élaboré dans le cadre d'un travail commun entre les Églises régionales et les associations musicales.\n\n" +
      "Au fil des années, Ignaz Franz a régulièrement modifié et adapté le texte du cantique.\n\n" +
      "La version publiée en 1774 dans le recueil de cantiques de l'archiduchesse autrichienne Marie-Thérèse est celle qui ressemble le plus à la version actuelle du Gesangbuch évangélique.\n\n" +
      "La version mélodique la plus couramment utilisée aujourd'hui remonte notamment à l'adaptation de Johann Gottfried Schicht, publiée dans l'« Allgemeines Choralbuch » en 1819.\n\n" +
      "Elle est également liée au recueil de cantiques « Cantate » de Heinrich Bone, publié à Mayence en 1852.\n\n" +
      "Malgré ses origines catholiques, ce cantique a depuis longtemps dépassé les frontières confessionnelles.\n\n" +
      "Depuis le XXe siècle, il est également régulièrement chanté dans les cultes protestants, notamment comme chant de louange et lors d'occasions joyeuses.\n\n" +
      "Dans le Gesangbuch évangélique (EG), il porte le numéro 331. Il fait également partie des chants proposés pour la célébration de la Saint-Michel, le 29 septembre.",

    references: [
  {
    label: "Lire plus",
    url: "https://www.ekd.de/eg-331-grosser-gott-wir-loben-dich-87752.htm",
  },
],
  },
};

// Récupère l'histoire d'un chant (undefined s'il n'y en a pas)
export const getHistoire = (
  category: string,
  id: string | number
): HistoireChant | undefined => histoires[`${category}-${id}`];

// Récupère toutes les histoires d'une catégorie, triées par numéro
export const getHistoiresByCategory = (category: string) =>
  Object.entries(histoires)
    .filter(([key]) => key.startsWith(`${category}-`))
    .map(([key, h]) => ({
      key,
      numero: key.slice(category.length + 1),
      ...h,
    }))
    .sort((a, b) => Number(a.numero) - Number(b.numero));