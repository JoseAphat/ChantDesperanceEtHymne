export type HistoireChant = {
  titre: string; 
  auteur?: string; 
  annee?: string; 
  texte: string; 
  references?: { label: string; url: string }[];
};


export const histoires: Record<string, HistoireChant> = {
  "Chant d'Esperance Francais-1": {
    titre: "Gloire à Dieu notre Créateur",
    auteur: "Thomas Ken",
    annee: "1674",

    texte: `
Le texte : les paroles originales ont été écrites par l'évêque anglais Thomas Ken (1637–1711) en 1674 pour les étudiants du Winchester College.

C'était à l'origine la dernière strophe d'un hymne plus long consacré au matin et au soir.

La musique : la mélodie est attribuée à Louis Bourgeois (vers 1510–1561), un compositeur célèbre associé au Psautier de Genève de Jean Calvin au XVIe siècle.

La portée : cette courte strophe, connue comme une doxologie universelle, est chantée dans de nombreuses traditions chrétiennes pour exprimer une louange solennelle à la Trinité.

Elle rend hommage au Père, au Fils et au Saint-Esprit.
`,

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

    texte: `
Le célèbre cantique « Grand Dieu, nous te bénissons » a été écrit par le théologien catholique et auteur de cantiques Ignaz Franz.

Le texte allemand est basé sur le « Te Deum laudamus », un texte latin datant du IVe siècle et considéré comme l'un des plus anciens chants de la chrétienté.

Le cantique comporte au total 11 strophes. Cependant, les strophes centrales sont rarement chantées en raison de leur texte relativement difficile et lourd.

Malgré cette particularité, ces strophes témoignent de l'ancienneté du texte original.

Le nouveau recueil de cantiques évangélique est élaboré dans le cadre d'un travail commun entre les Églises régionales et les associations musicales.

Au fil des années, Ignaz Franz a régulièrement modifié et adapté le texte du cantique.

La version publiée en 1774 dans le recueil de cantiques de l'archiduchesse autrichienne Marie-Thérèse est celle qui ressemble le plus à la version actuelle du Gesangbuch évangélique.

La version mélodique la plus couramment utilisée aujourd'hui remonte notamment à l'adaptation de Johann Gottfried Schicht, publiée dans l'« Allgemeines Choralbuch » en 1819.

Elle est également liée au recueil de cantiques « Cantate » de Heinrich Bone, publié à Mayence en 1852.

Malgré ses origines catholiques, ce cantique a depuis longtemps dépassé les frontières confessionnelles.

Depuis le XXe siècle, il est également régulièrement chanté dans les cultes protestants, notamment comme chant de louange et lors d'occasions joyeuses.

Dans le Gesangbuch évangélique (EG), il porte le numéro 331. Il fait également partie des chants proposés pour la célébration de la Saint-Michel, le 29 septembre.
`,

    references: [
      {
        label: "Lire plus",
        url: "https://www.ekd.de/eg-331-grosser-gott-wir-loben-dich-87752.htm",
      },
    ],
  },
  /** 
"Chant d'Esperance Francais-3": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-4": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-5": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-6": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-7": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-8": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-9": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-10": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-11": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-12": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-13": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-14": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-15": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-16": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-17": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-18": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-19": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-20": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-21": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-22": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-23": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-24": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-25": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
"Chant d'Esperance Francais-26": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-27": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-28": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-29": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-30": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-31": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-32": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-33": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-34": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-35": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-36": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-37": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-38": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-39": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-40": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-41": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-42": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-43": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-44": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-45": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-46": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-47": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-48": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-49": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-50": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
"Chant d'Esperance Francais-51": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-52": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-53": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-54": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-55": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-56": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-57": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-58": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-59": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-60": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-61": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-62": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-63": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-64": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-65": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-66": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-67": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-68": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-69": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-70": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-71": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-72": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-73": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-74": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-75": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-76": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-77": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-78": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-79": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
*/
 

"Chant d'Esperance Francais-80": {
  titre: "Quel ami fidèle et tendre",
  auteur: "Joseph Medlicott Scriven",
  annee: "1857",
  texte: `
  Joseph Medlicott Scriven est né le 10 septembre 1819.Il est poète et de nationalité Irlandaise. Joseph est issu d’une famille riche et prospère. Mais sa vie sera faite de difficulté. La fiancée de Joseph Scriven s’est noyée par accident à la veille de leur mariage en 1843…Episode difficile. Son repos il le trouvera dans le seigneur. Joseph consacre sa vie entière à aider les pauvres et à servir le Seigneur.  En 1845, à l’âge de 25 ans, il a quitté son pays d’origine et a émigré au Canada. Deux ans plus tard il revient en Irlande quant il apprend la maladie de sa mère.
  « Quel ami fidèle et tendre » (What a friend we have in Jésus) a été écrite pour son réconfort personnel et celui de sa mère. En 1869, Scriven publia un recueil de 115 hymnes et autres vers qui n’incluait pas « Quel ami fidele et tendre ». La vie de Joseph Scriven a été une succession d’épisode douloureux. Vers 1857, il s’installa près de Port Hope en Ontario où il tomba de nouveau amoureux et devait se marier, mais en août 1860, sa fiancée tomba subitement malade d’une pneumonie et mourut. Il a ensuite consacré le reste de sa vie au tutorat, à la prédication et à l’aide aux autres. Un voisin qui l’assistait dans sa maladie trouva une copie de nombreuses chansons chrétiennes…Parmi ses chansons figurait : Quel ami fidèle et tendre. La musique fut écrite par Charles C. Converse, l’hymne fut publié et reçut un accueil très favorable.
  Joseph a consacré le reste de sa vie au tutorat, à la prédication et à l’aide aux autres. Scriven s’est noyé en 1886 à l’âge de 66 ans. On ignore si sa mort était un accident ou un suicide, car il souffrait d’une grave dépression à l’époque. Un ami a raconté : « Nous l’avons laissé vers minuit. Je me suis retiré dans une pièce voisine, pas pour dormir, mais pour regarder et attendre. Vous pouvez imaginer ma surprise et ma consternation lorsque, en visitant la pièce, je l’ai trouvée vide. Une trace de l’homme disparu, jusqu’à peu après midi, le corps a été découvert dans l’eau à proximité, sans vie et froid dans la mort.
`,

  references: [
    {
      label: "Lire plus",
      url: "https://alleluia-event.com/histoire-dun-cantique-quel-ami-fidele-et-tendre-de-joseph-scriven/",
    },
  ],
},
/*
"Chant d'Esperance Francais-81": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-82": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-83": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-84": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-85": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-86": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-87": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-88": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-89": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-90": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-91": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-92": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-93": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-94": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-95": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-96": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-97": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-98": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-99": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-100": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
"Chant d'Esperance Francais-101": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-102": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-103": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-104": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-105": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-106": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-107": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-108": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-109": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-110": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-111": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-112": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-113": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-114": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-115": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-116": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-117": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-118": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-119": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-120": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-121": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-122": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-123": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-124": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-125": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-126": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-127": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-128": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-129": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-130": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-131": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-132": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-133": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-134": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-135": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-136": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-137": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-138": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-139": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-140": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-141": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-142": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-143": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-144": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-145": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-146": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-147": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-148": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-149": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
*/

"Chant d'Esperance Francais-150": {
  titre: "Miséricorde insondable",
  auteur: "William True Sleeper",
  annee: "1887",
  texte: `
  Écrit en **1887**, « **Jésus, je viens** » est un cantique d’invitation profondément personnel, né du désir de l’évangéliste **Elisha A. Stebbins** de voir un jeune homme se donner à Christ. Il demanda à **William T. Sleeper** d’en écrire les paroles, que Stebbins mit lui-même en musique.

Sleeper était un fidèle ministre de l’Église congrégationaliste qui a contribué à l’implantation d’églises dans le **Massachusetts et le Maine**.

Le ton doux et suppliant de la mélodie souligne le thème de l’abandon de la servitude, de la tristesse et de l’agitation intérieure, pour trouver en Christ la liberté et la joie.

Ce cantique nous invite chacun à trouver la délivrance en **Jésus**, qui accueille avec grâce tous ceux qui viennent à Lui.
`,

  references: [
    {
      label: "Lire plus",
      url: "https://hymnsforworship.org/sdah-292-jesus-come/",
    },
  ],
},
/*

"Chant d'Esperance Francais-151": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-152": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-153": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-154": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-155": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-156": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-157": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-158": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-159": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-160": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
/** */

"Chant d'Esperance Francais-161": {
  titre: "Comme une terre altérée",
  auteur: "Daniel Whittle",
  annee: "1883",

  texte: `
L’auteur : Daniel Whittle est un évangéliste américain du 19ᵉ siècle qui a écrit de nombreux cantiques évangéliques. Le cantique « Comme une terre altérée » fait suite à sa conversion pendant la guerre civile aux États-Unis (1861-1865). Sa mère, fervente chrétienne, avait placé un Nouveau Testament dans une poche du havresac qu’elle avait préparé pour lui. En captivité, il le trouve et cette lecture change sa vie. Voici ce qu’il écrit : « J’ai lu tout le livre – Matthieu, Marc, Luc, jusqu’à l’Apocalypse. Chaque partie m’intéressait et, à ma grande surprise, j’ai découvert que je pouvais le comprendre d’une manière que je n’avais jamais connue auparavant. Quand j’ai eu terminé l’Apocalypse, j’ai recommencé à Matthieu et j’ai relu le livre. Et ainsi, pendant des jours, j’ai continué à lire, avec un intérêt constant ; et sans imaginer encore devenir chrétien, je voyais clairement dans ce que je lisais la voie du salut par le Christ. »

Un jour, allongé sur un lit d’hôpital, un jeune homme supplie Whittle de prier pour lui, mais ce dernier refuse. Le jeune homme insiste et supplie encore Whittle de prier pour lui alors qu’il est en train de mourir. Whittle écrit à ce sujet : « Je me suis mis à genoux et j’ai pris la main du garçon dans la mienne. En quelques mots brisés, j’ai confessé mes péchés et demandé au Christ de me pardonner. J’ai cru sur-le-champ qu’il le faisait. J’ai ensuite prié sincèrement pour le garçon. Il est devenu silencieux et a pressé ma main pendant que je priais et implorais les promesses de Dieu. Quand je me suis relevé, il était mort. Son visage reflétait la paix. Je ne peux que croire que Dieu, qui s’est servi de lui pour m’amener au Sauveur, s’est servi de moi pour l’amener à faire confiance au précieux sang de Christ et trouver le pardon ».

Daniel Whittle a travaillé ensuite pour l’évangéliste Dwight L. Moody et servi en tant qu’évangéliste.

Le compositeur : James McGranahan est un musicien et compositeur américain surtout connu pour ses différents hymnes (ex : « Oh, quel bonheur de le connaître » ou « La croix reste debout »). Il en a composé plus de 25. McGranahan a composé la plupart des airs des chants du major Daniel Webster Whittle, dont le célèbre «Je ne sais pourquoi dans sa grâce» (écrit en 1883).

Le sujet de l’hymne « Comme une terre altérée » prend appui sur les « pluies de bénédiction » dont il est question dans Ezéchiel 34.26-27. C’est à la suite d’une méditation biblique sur ce passage que ce chant a été écrit.
`,

  references: [
    {
      label: "Lire plus",
      url: "https://evangile21.thegospelcoalition.org/article/comme-une-terre-alteree-ailes-de-la-foi-145/",
    },
  ],
},
/*
"Chant d'Esperance Francais-162": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-163": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-164": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-165": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-166": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-167": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-168": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-169": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-170": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-171": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-172": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-173": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-174": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-175": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-176": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-177": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-178": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-179": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-180": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
*/
"Chant d'Esperance Francais-181": {
  titre: "Quel Repos céleste",
  auteur: "Horatio Spafford",
  annee: "1873",

  texte: `
« Sauvée seule ». Ainsi était formulé le télégramme par lequel Mme Spafford informait son mari que leurs quatre filles s’étaient noyées dans la collision de deux navires.

Horatio Spafford, avocat aisé, possédait beaucoup de biens immobiliers dans la ville de Chicago. Mais le soir du 8 octobre 1871, un incendie se déclare et brûle jusqu’au matin du 10 octobre. La ville, dont les bâtiments sont essentiellement construits en bois, est ravagée. La famille Spafford est privée de tous ses biens immobiliers. Le fils de 4 ans étant mort de la scarlatine au début de cette même année, la famille est durement éprouvée.
Deux ans après l’incendie, Horatio décide d’emmener sa famille en Europe pour des vacances et lui-même aiderait l’évangéliste Moody dans sa tournée en Angleterre. Au moment du départ, il est rappelé à Chicago pour ses affaires et sa famille doit partir sans lui. Le 2 novembre 1873, le navire « Ville du Havre » entre en collision avec un autre navire, et en l’espace de 12 minutes, le bateau coule. Mme Spafford voit ses quatre filles se noyer sous ses yeux mais réussit à s’accrocher à une planche.
Arrivée au pays de Galles, Mme Spafford envoie donc ce fameux télégramme à son mari. Celui-ci décide immédiatement de la rejoindre et prend le prochain navire en partance pour l’Europe.
Un soir au cours du voyage, le capitaine vient frapper à sa porte :  « Nous nous trouvons actuellement au-dessus du lieu où vos filles ont péri. » Horatio Spafford regarde quelques instants les eaux troubles, puis retourne dans sa cabine et écrit le texte suivant sur la base des paroles de la Sunamite (2 Rois 4:26)
`,

  references: [
    {
      label: "Lire plus",
      url: "https://promesses.org/histoire-du-cantique-quel-repos-celeste/",
    },
  ],
},
/*
"Chant d'Esperance Francais-182": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-183": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-184": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-185": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-186": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-187": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-188": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-189": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-190": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-191": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-192": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-193": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-194": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
*/
"Chant d'Esperance Francais-195": {
  titre: "J’ai soif de ta présence",
  auteur: "Annie Sherwood Hawks",
  annee: "1918",

  texte: `
  Annie Sherwood Hawks (28 mai 1835- 3 janvier 1918) publia à l’âge de 14 ans son premier poème. En 1857 elle se maria avec Charles H. Hawks et rejoignirent la « Hanson Place Baptist Church »  de Brooklyn, dont le pasteur Robert Lowry (1826-1899), était lui-même un auteur prolixe de cantiques. Il l’encouragea à écrire des cantiques lui promettant d’en composer la musique.

Annie Hawks composa en avril 1872 un de ses cantiques les plus célèbres, « I need thee every hour » (J’ai soif de ta présence ), dans des circonstances très simples que nous rapporte l’auteur :

« Je me rappelle bien ce matin-là. Très occupée à mon ménage et chargée de soucis, je me sentais réjouie par la présence de mon Maître et je me disais : « Soit dans la joie, soit dans la peine, comment peut-on vivre sans lui ? Alors cette pensée, ou plutôt cette prière me remplit l’esprit : Chaque jour, à chaque heure Oh ! J’ai besoin de toi ! Assise près de la fenêtre, en cette matinée d’été claire et embaumée, j’étais si pénétrée de ce sentiment que je ne pus m’empêcher de tracer ces mots sur un morceau de papier. J’ajoutai d’autres lignes à cette phrase et me trouvai avoir écrit un petit poème, tel que vous le connaissez ».

Ce poème fut mis en musique par R. Lowry et commença par être chanté lors d’une rencontre des Écoles du dimanche à Cincinnati.

I need thee every hour,
most gracious Lord;
no tender voice like thine
can peace afford.

Refrain : I need thee, O I need thee,
every hour I need thee!
O bless me now, my Savior–
I come to thee!

I need thee every hour;
stay thou near by;
temptations lose their power
when thou art nigh.

I need thee every hour;
teach me thy will,
and thy rich promises
in me fulfill.

I need thee every hour,
Most Holy One;
O make me thine indeed,
thou blessed Son.

Il fut apprécié et se répandit rapidement dans d’autres villes au grand étonnement de l’auteur :

« Ce succès fut pour moi une surprise et une grande joie. J’avais peine à croire que ce que j’avais éprouvé avec tant de force, d’autres personnes l’éprouvaient également.  Et après plusieurs années, quand une douloureuse épreuve s’abattit sur moi, je sus mieux que jamais combien vraies et réconfortantes peuvent être les paroles d’un cantique. Maintenant encore, au culte du temple, il me semble à peine possible qu’il m’ait été donné à moi de les écrire, mais je ne cesse de les faire miennes de tout mon cœur ».

Après trois enfants et 400 cantiques elle décéda le 3 janvier 1918.

L’adaptation française des paroles de ce cantique est due (1877) à Auguste Glardon (1839-1922). D’abord missionnaire aux Indes, puis pasteur en Suisse, il contribua par ses traductions à faire connaître de nombreux cantiques du Réveil anglais ou américain.

La traduction de ce cantique est née elle-même de plusieurs expériences de foi profondément incarnées dans une réalité difficile :

– « J’ai soif de ta présence… Dans ma faiblesse immense… » : les fièvres d’une maladie tropicale ;

-« Jours d’orage, d’obscurité, d’effroi… » : la mousson dévastatrice ;
-« Des ennemis dans l’ombre rôdent autour de moi… » : les animaux sauvages et surtout les rumeurs calomnieuses répandues pour le discréditer ;
-« Ô Jésus, ta présence, c’est la vie et la paix, la paix dans la souffrance et la vie à jamais. » : la mort de son petit garçon de cinq ans, Adrien, et la foi de que l’auteur avait en un Dieu proche de toute notre réalité humaine.  
`,

  references: [
    {
      label: "Lire plus",
      url: "https://topmessages.topchretien.com/texte/jai-soif-de-ta-presence/",
    },
  ],
},

/*
"Chant d'Esperance Francais-196": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-197": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-198": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-199": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-200": {
  titre: "",
  auteur: "",
  annee: "",
  texte:``,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
"Chant d'Esperance Francais-201": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-202": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-203": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-204": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-205": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-206": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-207": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-208": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-209": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-210": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-211": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
*/
"Chant d'Esperance Francais-212": {
  titre: "Debout Sainte cohorte",
  auteur: "George Duffield Jr.",
  annee: "1858.",

  texte: `
Le cantique « Debout, Sainte cohorte (Stand up, stand up for Jesus) » est l’un des hymnes chrétiens associés à l’appel à la fidélité, au courage et à la fermeté dans la foi. Il a été écrit en 1858 par George Duffield (1818–1888), pasteur et prédicateur américain, à la suite d’un événement marquant qui toucha profondément sa communauté chrétienne.

L’histoire de ce cantique est étroitement liée à celle de Dudley A. Tyng (1825–1858), un jeune prédicateur connu pour son engagement courageux contre certains problèmes sociaux de son époque, notamment l’esclavage. Le 30 mars 1858, Tyng prêcha devant une assemblée d’environ cinq mille personnes à Philadelphie. Son message encourageait les auditeurs à prendre position avec courage pour ce qu’ils considéraient comme juste.

Peu après cette prédication, Tyng retourna à la ferme familiale pour aider aux travaux. Il fut accidentellement pris dans une machine agricole et subit une grave blessure au bras. Celui-ci dut être amputé, mais son état se détériora et il mourut quelques jours plus tard.
`,

  references: [
    {
      label: "Lire plus",
      url: "https://jesus-sauve-aujourd-hui.over-blog.com/article-18721503.html#google_vignette",
    },
  ],
},
/*

"Chant d'Esperance Francais-213": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-214": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-215": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-216": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-217": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-218": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-219": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-220": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-221": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-222": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-223": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-224": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-225": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-226": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-227": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-228": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-229": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-230": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-231": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-232": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-233": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-234": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-235": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-236": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-237": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-238": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-239": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-240": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-241": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-242": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-243": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-244": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-245": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-246": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-247": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-248": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-249": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-250": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
*/
  "Chant d'Esperance Francais-251": {
    titre: "Je ne sais pas le jour",
    auteur: "Philip Bliss",
    annee: "1873",

    texte: `
Philip Bliss a eu une vie éclair mais terriblement bien remplie. Il est né dans la cabane en bois d'une pauvre famille chrétienne en 1838. À 10 ans, il commence à travailler. À 11 ans, il quitte définitivement la maison pour gagner sa vie. Doué, il sait profiter d'une scolarité irrégulière pour devenir maître d'école à 18 ans.

Il apprend aussi la musique. Sous l'influence de plusieurs musiciens évangélistes puis de Lucie, qu'il va épouser, il devient professeur de musique et commence à composer divers chants dont des cantiques. Il est aussi un chanteur à la voix impressionnante.

À 30 ans, il découvre la prédication du talentueux évangéliste Moody. Ce jour-là, l'équipe musicale n'est pas à la hauteur et Philip propose ses services. C'est le début d'une collaboration fructueuse.

Pendant 7 ans, Bliss chante de plus en plus souvent dans les campagnes d'évangélisation. Il compose les paroles et/ou la musique de nombreux cantiques de réveil. Aujourd'hui encore, une dizaine de ses chants font partie des classiques évangéliques.

En 1873, il écrit un poème « I know not the hour when my Lord will come », en français « Je ne sais pas le jour où je verrai mon Roi ». Il y affirme que, par contre, il est sûr de le voir.

Son ami Granaham compose la musique peu après lors d'une nuit agitée. L'inspiration ne vient pas. Il s'effondre près de son piano et dort un peu. Il se réveille brutalement et écrit d'un trait la musique.

Pendant trois ans, Philip et Lucie aiment interpréter ce chant. Le 28 décembre 1876, il rappelle que personne n'est sûr du moment de sa mort.

Le 29 décembre, ils prennent tous les deux le train pour rejoindre Moody à Chicago, deux jours plus tôt que prévu. Il neige et pleut fortement. Miné par une crue torrentielle, un pont s'effondre sous le passage du train.

Les wagons en bois tombent dans le ravin et s'enflamment.

Philip peut s'échapper par la fenêtre, mais voyant que sa femme est restée coincée, il retourne pour l'aider. En vain. Il meurt brûlé à ses côtés comme de nombreuses autres personnes.

Il a 38 ans. Il entre dans la gloire du Roi annoncée par son chant.

Dieu a rappelé à lui cet incroyable talent dont la voix et les chants puissants ont conduit de nombreuses personnes au salut. Un service en sa mémoire la semaine suivante attire 12 000 personnes reconnaissantes à Dieu pour le ministère de cette courte vie.

Mais ses cantiques invitent toujours à se préparer à rencontrer notre Dieu et à se tourner vers lui !
`,

    references: [
      {
        label: "Lire plus",
        url: "https://ekklesia5.over-blog.com/2018/03/histoire-d-un-cantique-je-ne-sais-pas-le-jour.html",
      },
    ],
  },
  /*
  
  "Chant d'Esperance Francais-252": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-253": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-254": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-255": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-256": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-257": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-258": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-259": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-260": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-261": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-262": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-263": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-264": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-265": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-266": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-267": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-268": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-269": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-270": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-271": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-272": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-273": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-274": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-275": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-276": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-277": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-278": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-279": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-280": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-281": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-282": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-283": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-284": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-285": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-286": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-287": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-288": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-289": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-290": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-291": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-292": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-293": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-294": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
**/
"Chant d'Esperance Francais-295": {
  titre: "Tel que je suis",
  auteur: "Charlotte Elliott",
  annee: "9 mai 1822",

  texte: `
  C’était une femme pleine d’amertume. Charlotte Elliott, de Brighton an Angleterre. Sa santé était brisée et son infirmité l’avait endurcie. « Si Dieu m’aimait » murmurait-elle, « Il ne m’aurait pas traitée de la sorte ».
Voulant l’aider, un pasteur suisse du nom de César Malan, lui rendit visite le 9 mai 1822. Pendant le repas, Charlotte perdit le contrôle d’elle-même et éclata en violent accès de colère, râlant contre Dieu et contre sa famille. Sa famille embarrassée, quitta la pièce, et le Docteur Malan, seul avec elle, la regarda par-dessus la table.

-« Tu es fatiguée de toi, n’est-ce pas ? » dit-il enfin.« Tu t’accroches à ta haine et à la colère, parce que tu n’as rien d’autre au monde à quoi t’accrocher. Par conséquent, tu es devenue aigrie, amère et rancunière. »
-« Quel est votre remède ? » dit Charlotte.
-« La foi que tu essaies de mépriser. »

Alors que l’entretien progressait, Charlotte se radoucit. « Si je voulais devenir une chrétienne et posséder la paix et la joie qui sont les vôtres » dit-elle enfin,

-« Que devrais-je faire ? »
-« Tu te donnerais à Dieu, telle que tu es maintenant, avec tes luttes et tes craintes, tes haines et tes amours, ton orgueil et ta honte. »
-« Je devrai venir à Dieu telle que je suis ? Est-ce bien cela ? »

Charlotte est venue à Dieu telle qu’elle était. Son cœur fut changé ce jour-là et, au fil des jours, elle découvrit et s’appropria ce passage de la Bible, Évangile selon Jean 6:37, comme un verset spécialement pour elle, où Jésus dit :

« … je ne mettrai pas dehors celui qui vient à moi ».

Elle composa ensuite le cantique, « Just as I am » connu dans le monde entier et traduit en de nombreuses langues, dont le « Tel que je suis » français  :
`,


  references: [
    {
      label: "Lire plus",
      url: "https://www.croirepublications.com/nos-blogs/un-jour-dans-lhistoire/9-mai-1822-charlotte-elliott-tel-que-je-suis/",
    },
  ],
},
/*

"Chant d'Esperance Francais-296": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-297": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-298": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
**/

"Chant d'Esperance Francais-299": {
  titre: "Roc séculaire",
  auteur: "Auguste Toplady",
  annee: "1740",

  texte: `
L'auteur de Rock of Ages - cantique portant le titre de : Roc séculaire - est Auguste Toplady de l'église française de Leicester Square, à Londres, poète et écrivain. Il se promenait un jour à Burrington Combe... quand il fut surpris par un orage aussi soudain que violent. Il passait à ce moment auprès d'une roche haute d'une centaine de pieds, qu'on montre encore aux visiteurs, et qui se dresse au bord de la route; il observa qu'une grosse crevasse partageait la roche de haut en bas, et c'est dans ce creux du rocher qu'il chercha un refuge.
Là, à l'abri, comme il attendait que la tempête eût passé, il eut tout le loisir de se livrer à la méditation, et de composer son cantique. Il écrivit au crayon sur un carton qui existe encore dans la bibliothèque d'un collectionneur :

Roc séculaire - Brisé pour moi
Sur le calvaire - Je viens à toi
Tu sais mes chutes - O mon Sauveur;
Tu vois mes luttes - Et ma douleur.
`,
  references: [
    {
      label: "Lire plus",
      url: "https://www.croirepublications.com/nos-blogs/un-jour-dans-lhistoire/4-novembre-1740-toplady-au-creux-dun-rocher/",
    },
  ],
},
/*
"Chant d'Esperance Francais-300": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-301": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-302": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-303": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-304": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-305": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-306": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-307": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-308": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-309": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-310": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-311": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-312": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-313": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-314": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-315": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-316": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-317": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-318": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-319": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-320": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-321": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-322": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-323": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-324": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-325": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-326": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-327": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-328": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-329": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-330": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-331": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-332": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-333": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},

"Chant d'Esperance Francais-334": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
 

"Chant d'Esperance Francais-335": {
  titre: "",
  auteur: "",
  annee: "",

  texte: `
`,

  references: [
    {
      label: "Lire plus",
      url: "",
    },
  ],
},
**/
};


export const getHistoire = (
  category: string,
  id: string | number
): HistoireChant | undefined => histoires[`${category}-${id}`];

/**
 * Récupère toutes les histoires d'une catégorie,
 * triées par numéro.
 */
export const getHistoiresCEFByCategory = (category: string) =>
  Object.entries(histoires)
    .filter(([key]) => key.startsWith(`${category}-`))
    .map(([key, h]) => ({
      key,
      numero: key.slice(category.length + 1),
      ...h,
    }))
    .sort((a, b) => Number(a.numero) - Number(b.numero));