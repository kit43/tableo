import { ProductItem, ArticleItem, CustomerReview, FAQItem } from '../types';

export const PRODUCTS: ProductItem[] = [
  {
    id: 1,
    name: "PANIER ESSENTIEL DE LA SEMAINE",
    background: "#F9E3A0",
    image: "images/7657063/pexels-photo-7657063.jpeg",
    badge: "COUP DE POUCE",
    badgeColor: "#D9A441",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "IDÉAL 4 PERSONNES",
      "FICHES RECETTES INCLUSES",
      "DISPO CHEZ NOS PARTENAIRES"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#2F5D50" },
    price: 65.00,
    unit: "panier complet",
    format: "Famille Active (4-5 pers)",
    producer: "Collectif Producteurs d'Ontario",
    description: "Conçu pour enlever la charge mentale des courses de la semaine. Ce panier réunit nos produits essentiels vérifiés en formats familiaux, accompagnés de 3 fiches recettes rapides (moins de 25 minutes) et d'idées pour les boîtes à lunch des enfants."
  },
  {
    id: 2,
    name: "ŒUFS FRAIS DE FERME D'ONTARIO",
    background: "#EFE2CE",
    image: "images/33982117/pexels-photo-33982117.jpeg",
    badge: "ESSENTIEL",
    badgeColor: "#7A9E7E",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "PLATEAU FAMILIAL (24 ŒUFS)",
      "PRODUCTEUR PARTENAIRE ONTARIO",
      "PARFAIT PETIT-DÉJ & LUNCHS"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#C96E4B" },
    price: 11.20,
    unit: "plateau de 24",
    format: "Plateau familial (24 gros œufs)",
    producer: "Ferme Avicole Graydon, St. Marys (ON)",
    description: "Œufs bruns catégorie A d'élevage soigné en liberté en Ontario. Coquille solide, jaune généreux, parfaits pour les déjeuners pressés et la préparation des muffins de la semaine."
  },
  {
    id: 3,
    name: "VOLAILLE FERMIÈRE (DÉCOUPES FAMILIALES)",
    background: "#F5D0C1",
    image: "images/5769376/pexels-photo-5769376.jpeg",
    badge: "CHAÎNE DU FROID",
    badgeColor: "#71320F",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "FORMAT ÉCONOMIQUE 1,5 KG",
      "TRAÇABILITÉ GARANTIE",
      "3 REPAS EN 1 SEULE CUISSON"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#71320F" },
    price: 24.50,
    unit: "paquet de 1,5 kg",
    format: "Lot 1,5 kg (poitrines & hauts de cuisse)",
    producer: "Éleveurs Réunis de la Péninsule du Niagara",
    description: "Volaille fermière nourrie au grain végétal d'Ontario, conditionnée sous vide pour préserver toute sa fraîcheur. Idéal pour préparer en une seule fois le dîner du mardi et les lunchs du mercredi."
  },
  {
    id: 4,
    name: "RIZ JASMIN PARFUMÉ FORMAT FAMILIAL",
    background: "#DCE8DC",
    image: "images/31555433/pexels-photo-31555433.jpeg",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "SAC DE 4 KG • LONGUE CONSERVATION",
      "BASE REPAS RAPIDE",
      "EXCELLENT COÛT PAR PORTION"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#2F5D50" },
    price: 13.90,
    unit: "sac de 4 kg",
    format: "Sac familial 4 kg",
    producer: "Mouture Sélection Partenaire",
    description: "Riz jasmin naturellement parfumé de qualité supérieure. Grains entiers, cuisson inratable en casserole ou cuiseur. La colonne vertébrale des repas simples du soir."
  },
  {
    id: 5,
    name: "DUO POMMES & POIRES SPÉCIAL BOÎTE À LUNCH",
    background: "#CBE3DB",
    image: "images/36991620/pexels-photo-36991620.jpeg",
    badge: "SPÉCIAL ENFANTS",
    badgeColor: "#7A9E7E",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "SAC DE 3 KG • CALIBRE LUNCHBOX",
      "VERGERS PARTENAIRES ONTARIO",
      "ZÉRO GASPILLAGE"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#2F5D50" },
    price: 9.80,
    unit: "sac de 3 kg",
    format: "Sac mixte 3 kg (calibre enfant)",
    producer: "Vergers de la Baie Georgienne (ON)",
    description: "Calibre idéal pour les petites mains : les enfants finissent leur fruit sans rien jeter. Pommes croquantes et poires juteuses sélectionnées dans les vergers ontariens."
  },
  {
    id: 6,
    name: "SAC DE LÉGUMES RACINES (POMMES DE TERRE, CAROTTES, OIGNONS)",
    background: "#EFE2CE",
    image: "images/12072446/pexels-photo-12072446.jpeg",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "FORMAT COMBINÉ 5 KG",
      "CONSERVATION FACILE",
      "BASE SOUPES, PURÉES & RÔTIS"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#593B08" },
    price: 12.50,
    unit: "sac combiné 5 kg",
    format: "Lot 5 kg (2kg patates, 2kg carottes, 1kg oignons)",
    producer: "Maraîchers des Terres Noires (Holland Marsh, ON)",
    description: "Le trio incontournable pour la cuisine de tous les jours. Légumes récoltés à maturité, lavés avec soin, prêts pour rôtis au four, soupes veloutées ou purées réconfortantes."
  },
  {
    id: 7,
    name: "PÂTES ARTISANALES DE BLÉ DUR (LOT FAMILLE)",
    background: "#F9E3A0",
    image: "images/13796741/pexels-photo-13796741.jpeg",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "LOT DE 3 X 500G",
      "CUISSON 10 MINUTES",
      "IDÉAL SOIR DE SEMAINE PRESSÉ"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#C96E4B" },
    price: 8.75,
    unit: "lot de 3 x 500 g",
    format: "Trio 1,5 kg (Fusilli, Penne, Coquilles)",
    producer: "Pastificio Partenaire d'Ontario",
    description: "Tréfilées au bronze pour une texture qui retient parfaitement les sauces. Lot familial économique, prêt en 10 minutes pour calmer les appétits des retours d'école."
  },
  {
    id: 8,
    name: "SAUCE TOMATE MIJOTÉE SANS SUCRE AJOUTÉ",
    background: "#F5D0C1",
    image: "images/5379435/pexels-photo-5379435.jpeg",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "DUO 2 X 650 ML",
      "INGRÉDIENTS SIMPLES & VRAIS",
      "BASE PÂTES, PIZZAS & MIJOTÉS"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#8E164F" },
    price: 9.90,
    unit: "duo 2 x 650 ml",
    format: "Duo de bocaux en verre 2 x 650 ml",
    producer: "Conserverie Partenaire de Leamington (ON)",
    description: "Tomates de plein champ mûries au soleil, huile végétale, oignons, sel de mer et basilic. Aucun agent conservateur ni sucre ajouté : le goût de la vraie sauce maison."
  },
  {
    id: 9,
    name: "LÉGUMINEUSES & HARICOTS ROUGES (LOT ÉCO)",
    background: "#DCE8DC",
    image: "images/13620783/pexels-photo-13620783.jpeg",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "RICHE EN PROTÉINES & FIBRES",
      "RESPECT DU BUDGET FAMILIAL",
      "REPÈRE CUISINE DU MONDE"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#2F5D50" },
    price: 7.60,
    unit: "lot de 3 sachets",
    format: "Lot 3 x 450 g (Haricots rouges, pois chiches, lentilles)",
    producer: "Cultures Légumières du Sud-Ouest ontarien",
    description: "Des protéines végétales saines, économiques et chaleureuses. Parfaites pour les chilis familiaux, les salades repas et les mijotés traditionnels des familles d'ici et d'ailleurs."
  },
  {
    id: 10,
    name: "FLOCONS D'AVOINE ENTIERS & DÉJEUNER EXPRESS",
    background: "#F3E8D3",
    image: "images/27490597/pexels-photo-27490597.jpeg",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "FORMAT 2 KG",
      "AVOINE 100% CANADIENNE",
      "GRUAU, MUFFINS MAISON & COLLATIONS"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#593B08" },
    price: 7.20,
    unit: "sac de 2 kg",
    format: "Sac refermable 2 kg",
    producer: "Meunerie Avoinière Canadienne",
    description: "Flocons d'avoine entiers issus des plaines canadiennes. Idéaux pour un bol de gruau chaud en 3 minutes, des muffins du dimanche ou des barres énergétiques maison."
  },
  {
    id: 11,
    name: "PACK COLLATIONS D'ÉCOLE (SANS ARACHIDES)",
    background: "#CBE3DB",
    image: "images/5852274/pexels-photo-5852274.jpeg",
    badge: "APPROUVÉ ÉCOLE",
    badgeColor: "#008E7C",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "10 PORTIONS PRATIQUES",
      "CERTIFIÉ SANS ARACHIDES (ONTARIO)",
      "GAIN DE TEMPS LE MATIN"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#008E7C" },
    price: 14.50,
    unit: "boîte de 10 portions",
    format: "Coffret 10 collations individuelles",
    producer: "Atelier Collations Saines d'Ontario",
    description: "Respecte à 100% la politique stricte sans arachides ni fruits à coque des écoles d'Ontario. Moins de stress le matin au moment de glisser le goûter dans le sac d'école."
  },
  {
    id: 12,
    name: "HUILE DE CUISSON POLYVALENTE PREMIÈRE PRESSION",
    background: "#F9E3A0",
    image: "images/10059902/pexels-photo-10059902.jpeg",
    availability_status: "DISPONIBILITÉ PARTENAIRE",
    features: [
      "FORMAT 1 LITRE",
      "CUISSON & ASSAISONNEMENT",
      "QUALITÉ CONTRÔLÉE"
    ],
    button: { text: "AJOUTER AU PANIER", background: "#2F5D50" },
    price: 10.40,
    unit: "bouteille de 1 L",
    format: "Bouteille verre 1 litre",
    producer: "Pressoir Artisanal Partenaire",
    description: "Huile de cuisson saine, au point de fumée élevé et goût subtil. Idéale pour les cuissons au four, rôtis de légumes, poêlées express ou vinaigrettes du midi."
  }
];

export const ARTICLES: ArticleItem[] = [
  {
    id: 1,
    title: "5 BOÎTES À LUNCH VARIÉES ET SANS ARACHIDES POUR LA SEMAINE D'ÉCOLE",
    category: "BOÎTES À LUNCH ENFANTS",
    category_color: "#CBE3DB",
    image_description: "Cinq boîtes à lunch compartimentées colorées prêtes pour l'école",
    image_url: "images/5852274/pexels-photo-5852274.jpeg",
    prepTime: "15 min le soir",
    servings: "1 semaine d'école",
    summary: "Comment organiser 5 lunchboxes complètes, équilibrées et strictement conformes aux politiques scolaires ontariennes sans y passer 2 heures.",
    content: [
      "En Ontario, les politiques scolaires interdisent formellement les arachides et fruits à coque pour protéger la santé des élèves.",
      "Lundi : Mini sandwich au poulet rôti du panier Tabléo, bâtonnets de carottes croquantes, quartier de pomme ontarienne et biscuit à l'avoine maison.",
      "Mardi : Riz sauté aux petits légumes et œuf brouillé servi froid dans un contenant hermétique, duo de poires en tranches.",
      "Mercredi : Wrap garni de purée d'haricots rouges, sauce tomate mijotée et dés de cheddar ontarien, compote sans sucre.",
      "Jeudi : Pâtes courtes en salade froide avec dés de légumes racines cuits et dés de volaille, collation approuvée école Tabléo.",
      "Vendredi : Boîte 'déstructurée' : œuf dur de ferme tranché, pain pita, bâtonnets de carotte et quartier de pomme."
    ],
    tips: [
      "Préparez les œufs durs et le riz dès le dimanche soir pour gagner 15 minutes chaque matin.",
      "Arrosez les tranches de pommes d'une goutte de jus de citron pour éviter qu'elles ne brunissent."
    ]
  },
  {
    id: 2,
    title: "NOUVEAUX ARRIVANTS EN ONTARIO : COMPRENDRE LES FORMATS, COUPES ET REPÈRES EN ÉPICERIE",
    category: "NOUVEAUX ARRIVANTS ONTARIO",
    category_color: "#F9E3A0",
    image_description: "Guide visuel des produits locaux d'Ontario sur une table en bois",
    image_url: "images/37083826/pexels-photo-37083826.jpeg",
    prepTime: "Lecture 6 min",
    servings: "Toute la famille",
    summary: "Repérer les bonnes coupes de viande, les labels locaux 'Foodland Ontario', les unités impériales vs métriques et éviter les pièges de prix à la caisse.",
    content: [
      "Arriver dans une nouvelle province signifie réapprendre ses repères d'épicerie : livres (lbs) versus kilogrammes (kg), taxes TVH de 13% appliquées ou non selon que le produit est de première nécessité ou préparé.",
      "Chez TABLÉO, tous nos produits de base sont 100% détaxés conformément aux règles fiscales canadiennes sur les aliments essentiels.",
      "Repère découpe poulet : le 'haut de cuisse' (thigh) est souvent plus moelleux et économique que la poitrine ('breast').",
      "Format familial : en Ontario, acheter en conditionnement de 1,5 kg à 4 kg permet une économie moyenne de 22% par portion.",
      "L'Équipe d'accompagnement TABLÉO est à votre écoute pour vous traduire ou vous expliquer chaque format avant validation."
    ],
    tips: [
      "Regardez toujours le prix aux 100g ou par kg plutôt que le prix facial.",
      "Chez Tabléo, le prix affiché est garanti sans mauvaise surprise à la livraison."
    ]
  },
  {
    id: 3,
    title: "COMMENT CUISINER 1 POULET FERMIER POUR 3 REPAS DIFFÉRENTS SANS SE LASSER",
    category: "RESPECT DU BUDGET",
    category_color: "#F5D0C1",
    image_description: "Poulet rôti, riz sauté et wraps pour le lendemain",
    image_url: "images/6210898/pexels-photo-6210898.jpeg",
    prepTime: "25 min prépa",
    servings: "3 repas pour 4 pers",
    summary: "La technique en or pour rentabiliser votre volaille fermière d'Ontario : 1 seule cuisson au four le mardi, 3 festins jusqu'au vendredi.",
    content: [
      "Repas 1 (Mardi soir) : Cuisson dorée au four sur une plaque avec le sac de légumes racines (pommes de terre et carottes arrosées d'un filet d'huile). Repas chaud, croustillant et complet.",
      "Repas 2 (Mercredi soir) : Effiloché de poulet sauté à la poêle avec notre sauce tomate mijotée et les pâtes artisanales. Un gratin réconfortant prêt en 12 minutes chrono.",
      "Repas 3 (Jeudi midi) : Wraps froids pour les lunchs ou riz sauté express anti-gaspillage avec le riz jasmin parfumé et un œuf brouillé.",
      "Résultat budgétaire : un coût de revient inférieur à 3,25 $ CAD par personne et par repas pour de la vraie volaille fermière d'Ontario !"
    ],
    tips: [
      "Gardez les os pour faire un bouillon maison riche en collagène en 30 minutes.",
      "Séparez les portions cuites dans des contenants en verre dès la sortie du four."
    ]
  },
  {
    id: 4,
    title: "SOIR DE SEMAINE PRESSÉ : LA PLAQUE DE LÉGUMES RACINES ET ŒUFS AU FOUR EN 20 MINUTES",
    category: "REPAS EN 20 MIN",
    category_color: "#DCE8DC",
    image_description: "Plaque de cuisson sortant du four avec pommes de terre, carottes et œufs",
    image_url: "images/12072444/pexels-photo-12072444.jpeg",
    prepTime: "20 min",
    servings: "4 personnes",
    summary: "Zéro vaisselle : coupez vos légumes racines, enfournez sur plaque, cassez les œufs 4 minutes avant la fin. Les enfants adorent tremper leur pain !",
    content: [
      "Préchauffez votre four à 200°C (400°F).",
      "Émincez 3 pommes de terre moyennes et 3 carottes du sac de légumes racines Tabléo en fines rondelles.",
      "Mélangez dans un saladier avec 2 cuillères d'huile de cuisson Tabléo, une pincée de sel et du thym séché.",
      "Étalez sur une plaque chemisée de papier cuisson et faites rôtir 15 minutes jusqu'à ce que les bords soient dorés.",
      "Créez 4 petits puits avec une spatule, cassez-y délicatement 4 œufs frais de ferme. Remettez au four 4 à 5 minutes pour un blanc pris et un jaune bien coulant.",
      "Servez directement la plaque au centre de la table pour une ambiance conviviale."
    ],
    tips: [
      "Tranchez les légumes à la mandoline pour une cuisson ultra-rapide et uniforme.",
      "Servez avec un peu de sauce tomate chaude sur le côté."
    ]
  },
  {
    id: 5,
    title: "ASTUCES ANTI-GASPILLAGE : QUE FAIRE AVEC LES RESTES DE RIZ ET DE FRUITS DE LA SEMAINE ?",
    category: "ANTI-GASPILLAGE",
    category_color: "#EFE2CE",
    image_description: "Galettes de riz dorées et compote maison dans des bocaux",
    image_url: "images/27490597/pexels-photo-27490597.jpeg",
    prepTime: "10 min",
    servings: "4 portions dessert ou goûter",
    summary: "Transformer le surplus de riz du jeudi en galettes croustillantes et les pommes un peu flétries en compote cannelle onctueuse.",
    content: [
      "Le riz jasmin cuit de la veille a la texture idéale pour former des galettes dorées : mélangez 2 tasses de riz froid avec 1 œuf battu de ferme et un filet de sauce tomate.",
      "Poêlez 3 minutes de chaque côté dans une cuillère d'huile chaude : vous obtenez des galettes croustillantes à l'extérieur et fondantes à l'intérieur.",
      "Pour les fruits : épluchez les pommes et poires un peu mûres, coupez en dés et faites mijoter 12 minutes à feu doux avec 2 cuillères d'eau et une pincée de cannelle. Aucun sucre nécessaire !",
      "Versez dans des pots en verre hermétiques : vos collations saines pour le lundi suivant sont prêtes."
    ],
    tips: [
      "Ne jetez jamais le riz cuit : au congélateur, il se conserve 1 mois et se saute directement dans la poêle sans décongélation préalable."
    ]
  },
  {
    id: 6,
    title: "RENCONTRE AVEC NOS PARTENAIRES PRODUCTEURS : COMMENT NOUS VÉRIFIONS LA QUALITÉ",
    category: "PARTENAIRES PRODUCTEURS",
    category_color: "#DCE8DC",
    image_description: "Producteur local en Ontario tenant une caisse de récolte fraîche",
    image_url: "images/5425803/pexels-photo-5425803.jpeg",
    prepTime: "Reportage terrain",
    servings: "Transparence totale",
    summary: "Découvrez notre protocole de sélection en 5 points chez nos partenaires maraîchers, meuniers et aviculteurs en Ontario.",
    content: [
      "Chez TABLÉO, nous refusons les intermédiaires spéculatifs. Nous travaillons main dans la main avec des exploitations familiales de la péninsule du Niagara, du comté de Simcoe et de Holland Marsh.",
      "Point 1 : Respect rigoureux du bien-être animal et des pratiques d'agriculture raisonnée.",
      "Point 2 : Cueillette ou conditionnement à la commande pour garantir une fraîcheur maximale sans stockage en chambre froide pendant des semaines.",
      "Point 3 : Transparence absolue des coûts : nos partenaires producteurs sont rémunérés au juste prix, permettant à nos familles de payer le vrai prix sans marge cachée.",
      "Point 4 : Visites inopinées et audit d'hygiène régulier par notre Équipe d'accompagnement.",
      "Point 5 : En cas de pépin météorologique ou de rupture, le contact est direct : nous prévenons immédiatement chaque famille."
    ],
    tips: [
      "Vous êtes producteur en Ontario ? Vous pouvez postuler directement depuis notre page Accompagnement !"
    ]
  }
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 1,
    author: "Sophie & Marc L.",
    location: "Ottawa (Orléans)",
    rating: 5,
    verified: true,
    product: "Panier Essentiel de la Semaine",
    comment: "« Depuis qu'on commande chez Tabléo… on se casse beaucoup moins la tête ! Les fiches recettes de 20 minutes m'ont sauvée plusieurs soirs de semaine où les enfants avaient des cours de natation. Les œufs et les pommes sont incomparables avec ceux des grandes surfaces. »",
    date: "Il y a 3 jours"
  },
  {
    id: 2,
    author: "Amadou D.",
    location: "Mississauga (Peel)",
    rating: 5,
    verified: true,
    product: "Panier Essentiel + Riz Jasmin 4kg",
    comment: "« Nouveaux arrivants à Toronto, nous étions perdus dans les allées immenses des supermarchés. La sélection courte et l'absence totale de frais cachés nous rassurent énormément. La volaille d'Ontario est très tendre et le riz jasmin a un parfum formidable. »",
    date: "Il y a 5 jours"
  },
  {
    id: 3,
    author: "Hélène B.",
    location: "London (Ontario)",
    rating: 5,
    verified: true,
    product: "Pack Collations d'École & Légumes Racines",
    comment: "« Quel soulagement d'avoir des collations 100% approuvées pour l'école sans se demander s'il y a des traces de noix. Le service d'accompagnement a répondu en 10 minutes sur WhatsApp pour un changement de créneau. On recommande les yeux fermés. »",
    date: "Il y a 1 semaine"
  },
  {
    id: 4,
    author: "Christian & Julie V.",
    location: "Sudbury",
    rating: 5,
    verified: true,
    product: "Panier Essentiel (Grande Tablée)",
    comment: "« Avec 4 enfants à la maison, le budget courses explosait. Avec Tabléo, on sait exactement ce qu'on dépense, la substitution est vérifiée par SMS avant d'être actée, et le sac de 5kg de légumes racines tient toute la semaine sans pourrir. »",
    date: "Il y a 1 semaine"
  }
];

export const FAQ_LIST: FAQItem[] = [
  {
    question: "QUE SIGNIFIE « DISPONIBILITÉ PARTENAIRE » SUR LES FICHES PRODUITS ?",
    answer: "En toute transparence, TABLÉO fonctionne à la commande avec des partenaires producteurs sélectionnés en Ontario. Dès votre commande soumise avant mercredi 20h, nous validons la disponibilité réelle auprès des fermes et vous confirmons votre panier final sans surprise."
  },
  {
    question: "QUE SE PASSE-T-IL SI UN PRODUIT VENAIT À MANQUER CHEZ UN PARTENAIRE ?",
    answer: "Aucune mauvaise surprise : selon le choix indiqué lors de votre validation de commande, nous vous proposons soit un remplacement équivalent avec votre accord préalable (par SMS ou courriel), soit un remboursement intégral immédiat, soit un avoir sur votre prochain panier Famille."
  },
  {
    question: "POURQUOI VOTRE SÉLECTION EST-ELLE AUSSI COURTE AU DÉMARRAGE ?",
    answer: "Nous privilégions la qualité avant la vitesse. Cette sélection courte nous permet de garantir une fraîcheur irréprochable, des prix justes et un accompagnement aux petits soins pour nos familles fondatrices en Ontario avant d'élargir l'offre."
  },
  {
    question: "QUELS SONT LES FRAIS ET LES DÉLAIS DE LIVRAISON EN ONTARIO ?",
    answer: "Tous les frais (5,00 $ CAD pour notre livraison planifiée ou gratuit en point de retrait partenaire) et le seuil de panier sont affichés clairement avant que vous ne validiez votre commande. Les commandes sont regroupées par cycles hebdomadaires pour optimiser les coûts et garantir la fraîcheur."
  }
];
