// Thèmes du jeu : un décor (clé d'image `bg`) et ses 16 objets (clés d'images).
// Le thème « Les Backrooms » est en attente (voir ROADMAP.md et js/archive/backrooms.js).
const TYPES=['ours','chaussette','livre','ballon','voiture','casquette','basket','crayon','tasse','reveil','cube','robot','casque','gourde','dino','chausson'];
const CUISINE=['casserole','poele','louche','fouet','pomme','banane','carotte','lait','confiture','assiette','bol','theiere','grillepain','manique','pain','fromage'];
const ZOMBIES=['zcaissiere','zgarcon','zpapy','zjoggeuse','zchef','zchien','zmain','cerveau','lampe','talkie','conserve','trousse','sacados','batte','jerrican','cadenas'];
const ARENE=['cowgirl','barman','catcheur','mecano','ninja','pirate','savante','yeti','bombe','coffre','trophee','bouclier','gant','eclair','soin','canon'];
const RETRO=['manette','cartouche','portable','joystick','borne','tele','disquette','baladeur','piece','coeur','chevalier','astronaute','grenouille','dragon','magicien','pilote'];
const POPART=['lunettes','telephone','rouge','escarpin','instantane','glace','pasteque','vinyle','rouleau','tube','lampebureau','burger','noeud','pendule','ananas','parapluie'];
const PAPYRUS=['scarabee','chatassis','pyramide','masque','amphore','papyrus','encrier','lotus','chameau','crocodile','ibis','sarcophage','collier','sablier','barque','palmier'];
const BUANDERIE=['lessive','adoucissant','pince','fer','panier','socquette','tshirt','serviettes','pull','jean','cintre','spray','eponge','seau','brosse','savon'];
const BRICOLAGE=['marteau','tournevis','cle','tenaille','scie','perceuse','metre','niveau','pinceau','peinture','rouleaupeinture','caisse','clous','chantier','gants','ruban'];
const SALON=['telecommande','coussin','plaid','lampesalon','vase','cadre','bouquins','plante','bougie','horloge','audio','gamepad','cafe','journal','lorgnons','mules'];
const SALOON=['stetson','santiag','etoilesherif','fercheval','lasso','harmonica','cartes','jetons','revolver','petrole','cactus','sacor','selle','bandana','tonnelet','chariot'];
const TAVERNE=['corne','glaive','cruche','chaudron','cuisse','michegauloise','meule','pommes','rondache','casquebronze','torque','lyre','miel','gerbe','serpe','bougeoir'];
const THAILANDE=['tuktuk','elephantbois','chapeauconique','noixcoco','mangue','pitaya','nouilles','pirogue','ombrelle','lampion','orchidee','masquedore','tambourthai','gantsboxe','tongsthai','vapeur'];
const INDES=['turban','bouilloire','sitar','elephantfete','diya','oeillets','epices','naan','bangles','babouches','plumepaon','tabla','rickshaw','mausolee','cerfvolantinde','sari'];
const JAPON=['theierefonte','ramen','sushis','hashi','eventail','kokeshi','maneki','chochin','bonsai','kimono','geta','toupie','furin','grue','bento','koinobori'];
const SCIENCES=['scimicroscope','scifiole','scieprouvettes','scimolecule','sciaimant','sciloupe','sciampoule','scibalance','sciglobe','sciplanetes','scilunettes','scibunsen','sciadn','scipetri','scipile','scirobot'];
const CARAVELLES=['carnavire','carboussole','carlonguevue','carcarte','carastrolabe','carsablier','carancre','carbarre','carcoffre','carperroquet','carcordage','carbouteille','carglobe','carplume','carepices','carlanterne'];
const GRECE=['greamphore','grelaurier','grelyre','greparchemin','gresandales','grecasque','greboucliercivette','grechouette','greraisin','greolivier','grecolonne','gresablier','gremasque','grebouclier','gretorche','gretrireme'];
const METAL=['metguitare','metbasse','metcaisse','metbaguettes','metmicro','metampli','metcasque','metmediator','metbottes','metblouson','metbracelet','metbague','metvinyle','metbillet','metpedale','metbandana'];
const FLORE=['flotournesol','flotulipe','flomarguerite','flocactus','flomonstera','flofougere','flochampignon','flogland','flopin','flonenuphar','flobleuets','flobambou','flobonsai','flotrefle','flocoquelicot','flocarnivore'];
const COUTURE=['coubobine','couciseaux','coude','coupelote','coumetre','couboutons','coulaine','couaiguilles','coumachine','coufer','coutissu','coumannequin','coufermeture','coucraie','couboite','coutambour'];
const DISCO=['disboule','dispatin','dischaussure','dislunettes','displatine','disvinyle','disperruque','dispatte','dischemise','dismicro','disradio','discocktail','dismedaillon','dislave','dismaracas','dischapeau'];
// un thème = un décor et ses 16 objets ; ils alternent d'un niveau à l'autre
const PLAGE=['seauplage','pelle','rateau','ballonplage','bouee','tongs','solaires','creme','drap','paille','coquillage','etoilemer','crabe','tuba','palmes','esquimau'];
const MONTAGNE=['sacrando','chaussurerando','tente','thermos','boussole','carte','frontale','jumelles','piolet','corde','bonnet','moufles','duvet','rechaud','gruyere','sonnaille'];
const ASTRO=['longuevue','globe','saturne','croissant','soleil','astre','comete','sablier2','astrolabe','orrery','carteciel','loupe','grimoire','plume','lanterne','meteorite'];
const ESPACE=['fusee','casqueastro','gantspatial','botteastro','oxygene','droide','soucoupe','satellite','radio','torche','clespatiale','nourriture','cristal','caisson','drone','capsule'];
const MONTGOLFIERE=['montgolf','nacelle','bruleur','lest','ancre','echelle','girouette','cerfvolant','nuage','oiseau','aviateur','foulard','piquenique','chambrephoto','altimetre','mancheair'];
const REVES=['lunedort','nuagereve','mouton','oreiller','champignon','lapin','attrapereves','etoiledort','cledor','porte','arcenciel','baleine','licorne','masquenuit','hautdeforme','poissonaile'];
const ANIMAUX=['lion','elephant','girafe','zebre','singe','tigre','panda','koala','kangourou','hippo','rhino','renard','loup','toucan','hibou','tortue'];
const MUSIQUE=['guitare','violon','tambour','trompette','saxo','piano','accordeon','flute','harpe','maracas','tambourin','xylophone','micro','note','metronome','cymbales'];
const FRATERNITE=['poignee','coeurrouge','colombe','olivier','bracelet','anneaux','puzzle','miche','marmite','parapluiecouleurs','pousse','enveloppe','ronde','dons','pont','arbre'];
export const THEMES=[{nom:'Chambre',bg:'bg',types:TYPES,fin:'Chambre rangée !'},{nom:'Cuisine',bg:'cuisine',types:CUISINE,fin:'Cuisine rangée !'},{nom:'Zombies',bg:'super',types:ZOMBIES,fin:'Magasin sécurisé !'},{nom:'Arène',bg:'arene',types:ARENE,fin:'Victoire dans l’arène !'},
  {nom:'Années 90',bg:'retro',types:RETRO,fin:'Partie gagnée !'},
  {nom:'Pop art',bg:'popart',types:POPART,fin:'Atelier rangé !'},
  {nom:'Papyrus',bg:'papyrus',types:PAPYRUS,fin:'Salle du scribe rangée !'},
  {nom:'Buanderie',bg:'buanderie',types:BUANDERIE,fin:'Linge rangé !'},{nom:'Bricolage',bg:'bricolage',types:BRICOLAGE,fin:'Atelier rangé !'},{nom:'Salon',bg:'salon',types:SALON,fin:'Salon rangé !'},
  {nom:'Plage',bg:'plage',types:PLAGE,fin:'Plage rangée !'},{nom:'Montagne',bg:'montagne',types:MONTAGNE,fin:'Campement rangé !'},{nom:'Astronomie',bg:'astro',types:ASTRO,fin:'Observatoire rangé !'},{nom:'Espace',bg:'lune',types:ESPACE,fin:'Base lunaire rangée !'},
  {nom:'Montgolfière',bg:'montgolfiere',types:MONTGOLFIERE,fin:'Prêt à décoller !'},{nom:'Rêves',bg:'reves',types:REVES,fin:'Fais de beaux rêves !'},{nom:'Musique',bg:'musique',types:MUSIQUE,fin:'La scène est prête !'},{nom:'Animaux',bg:'savane',types:ANIMAUX,fin:'Savane rangée !'},
  {nom:'Fraternité',bg:'fraternite',types:FRATERNITE,fin:'Ensemble, c’est mieux !'},
  {nom:'Saloon',bg:'saloon',types:SALOON,fin:'Saloon rangé !'},
  {nom:'Taverne gauloise',bg:'taverne',types:TAVERNE,fin:'Taverne rangée !'},
  {nom:'Thaïlande',bg:'thailande',types:THAILANDE,fin:'Marché rangé !'},
  {nom:'Les Indes',bg:'indes',types:INDES,fin:'Palais rangé !'},
  {nom:'Japon',bg:'japon',types:JAPON,fin:'Maison rangée !'},
  {nom:'Les sciences',bg:'sciences',types:SCIENCES,fin:'Labo rangé !'},
  {nom:'Les caravelles',bg:'caravelles',types:CARAVELLES,fin:'Pont rangé !'},
  {nom:'Grèce antique',bg:'grece',types:GRECE,fin:'Agora rangée !'},
  {nom:'Metal rock',bg:'metal',types:METAL,fin:'Scène rangée !'},
  {nom:'La flore',bg:'flore',types:FLORE,fin:'Serre rangée !'},
  {nom:'La couture',bg:'couture',types:COUTURE,fin:'Atelier rangé !'},
  {nom:'Disco',bg:'disco',types:DISCO,fin:'Piste dégagée !'}];
// force = -1 : les thèmes alternent avec les niveaux ; sinon, thème choisi par le joueur

// force = -1 : les thèmes alternent avec les niveaux ; sinon, thème choisi par le joueur
let force=-1;
export const forcer=i=>{force=i>=0&&i<THEMES.length?i:-1};
export const theme=level=>THEMES[force>=0?force:level%THEMES.length];
export const LEVELS=[{orders:6,types:5,extra:1},{orders:10,types:7,extra:2},{orders:15,types:10,extra:3},{orders:20,types:12,extra:4},{orders:24,types:16,extra:4}];
