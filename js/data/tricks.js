// For each vocabulary word: a memory trick, a very simple sentence, and its meaning. One line per word: word | trick | French | English.
const TRICKS = Object.fromEntries(`
bonjour | bon = good, jour = day. Good day! | Bonjour, ça va ? | Hello, how are you?
bonsoir | bon = good, soir = evening. | Bonsoir, madame. | Good evening, madam.
salut | Think of a salute: you raise your hand to say hi. | Salut, ça va ? | Hi, how are you?
au revoir | revoir = see again. “Until we see again.” | Au revoir, à demain ! | Goodbye, see you tomorrow!
merci | Like “mercy”: someone was kind to you, so you say merci. | Merci beaucoup. | Thank you very much.
s’il vous plaît | Word for word: “if it pleases you”. | Un café, s’il vous plaît. | A coffee, please.
oui | Sounds like “we”. We say yes! | Oui, c’est moi. | Yes, it’s me.
non | Like “no”, but it ends in your nose. | Non, merci. | No, thank you.
enchanté | Like “enchanted”: happy to meet you. | Enchanté, je m’appelle Paul. | Pleased to meet you, my name is Paul.
et vous ? | et = and, vous = you. The t in et is silent. | Ça va bien, et vous ? | I’m well, and you?
un ingénieur, une ingénieure | Almost “engineer”. | Je suis ingénieur. | I am an engineer.
un technicien, une technicienne | Almost “technician”. The woman’s form ends in a clear “en”. | Le technicien est là. | The technician is here.
un collègue, une collègue | Same as “colleague”. | C’est mon collègue. | He is my colleague.
le travail | Like “travel”: you travel to work every day. | J’aime mon travail. | I like my work.
une usine | A place where people use machines: use + ine. | Je travaille dans une usine. | I work in a factory.
une entreprise | Same as “enterprise”, a business. | C’est une grande entreprise. | It is a big company.
français, française | The ç sounds like s. The final s is silent, but in française you hear z. | Il est français. | He is French.
canadien, canadienne | Like “Canadian”. The man’s form ends in the nose. | Elle est canadienne. | She is Canadian.
iranien, iranienne | Like “Iranian”. The man’s form ends in the nose. | Il est iranien. | He is Iranian.
nouveau, nouvelle | Like “novel”: something new. | C’est un nouveau collègue. | He is a new colleague.
dix | Sounds like “dees”. A decade has ten years. | J’ai dix minutes. | I have ten minutes.
vingt | Only three sounds: v, a and the nose. The g and t are silent. | J’ai vingt ans. | I am twenty.
trente | Starts like “three”: 3 and trente, 30. | J’ai trente euros. | I have thirty euros.
quarante | Think of a quarantine: at first it lasted forty days. | Il a quarante ans. | He is forty.
cinquante | Starts like cinq (5): cinq, cinquante. | C’est cinquante euros. | It is fifty euros.
cent | One dollar has a hundred cents. | J’ai cent euros. | I have a hundred euros.
un an | Like “annual”: every year. | J’habite ici depuis un an. | I have lived here for a year.
un numéro de téléphone | numéro = number. The word order is “number of telephone”. | C’est mon numéro de téléphone. | It is my phone number.
une adresse | Like “address”, with one d and an e at the end. | Voici mon adresse. | Here is my address.
un enfant | Like “infant”, a small child. | J’ai un enfant. | I have a child.
une voiture | Think of a voyage in a car: both start with “vwa”. | Ma voiture est rouge. | My car is red.
travailler | travail = work. Add -er to make the verb. | Je travaille ici. | I work here.
habiter | Like “inhabit”. The h is silent. | J’habite à Paris. | I live in Paris.
parler | A parliament is a place where people speak. | Je parle anglais. | I speak English.
étudier | Like “study”. French é often stands for an English s. | J’étudie le français. | I study French.
aimer | Like “amiable”: a friendly person who is easy to love. | J’aime le café. | I like coffee.
écouter | Think of an echo: you listen to it. | J’écoute la radio. | I listen to the radio.
chercher | Like “search”. | Je cherche mon livre. | I am looking for my book.
une ville | Like “village”, but bigger. | J’aime cette ville. | I like this city.
un bureau | English uses “bureau” for an office too. | Je suis au bureau. | I am at the office.
avec | A coffee with milk: un café avec du lait. | Tu viens avec moi ? | Are you coming with me?
aussi | Sounds like “oh, see!” Oh, see, me too! | Moi aussi. | Me too.
un café | The drink and the place have the same name. | Je voudrais un café. | I would like a coffee.
un thé | Like “tea”, but say “tay”. | Un thé, s’il vous plaît. | A tea, please.
l’eau (f.) | Three letters, one sound: “oh”. Oh, I need water! | Je bois de l’eau. | I drink water.
le pain | Looks like “pain”, but it is good bread. The end is in your nose. | J’aime le pain. | I like bread.
un sandwich | The same word as in English. | Je mange un sandwich. | I am eating a sandwich.
le fromage | From + age: good cheese comes from age. | J’adore le fromage. | I love cheese.
le poulet | Like “poultry”. A pullet is a young hen. | Je mange du poulet. | I am eating chicken.
l’addition (f.) | The waiter adds up the prices: an addition. | L’addition, s’il vous plaît. | The bill, please.
je voudrais | The polite way to say je veux (I want). Learn it as one piece. | Je voudrais un thé. | I would like a tea.
combien | Think “combine”: put it all together, how much is it? | C’est combien ? | How much is it?
sur place ou à emporter ? | sur place = on the spot. emporter = to carry away. | Sur place, s’il vous plaît. | Eat in, please.
une heure | Like “hour”. The h is silent in both languages. | Il est une heure. | It is one o’clock.
midi | mi = middle, di = day. The middle of the day. | Il est midi. | It is noon.
minuit | mi = middle, nuit = night. The middle of the night. | Il est minuit. | It is midnight.
le matin | A matinee is a show early in the day. | Je travaille le matin. | I work in the morning.
l’après-midi | après = after, midi = noon. After noon! | Je suis libre l’après-midi. | I am free in the afternoon.
le soir | It is in bonsoir. A soirée is an evening party. | Je lis le soir. | I read in the evening.
se lever | A lever lifts things. You lift yourself out of bed. | Je me lève à sept heures. | I get up at seven.
aller | An alley is a small street where you go. | Je vais au travail. | I am going to work.
en bus | en + transport = by: en bus, en train, en voiture. | Je viens en bus. | I come by bus.
tôt | Sounds like “toe”. On tiptoe: it is early and people sleep. | Il est tôt. | It is early.
tard | Like “tardy”, which means late. | Il est tard. | It is late.
qui | Sounds like “key”. Who has the key? | Qui est-ce ? | Who is it?
quoi, que | que starts a question. quoi stands alone or at the end. | C’est quoi ? | What is it?
où | Sounds like “oo”. Oo, where are we? The accent means where. | Où est la gare ? | Where is the station?
quand | Think “when can we go?”: quand is close to “can”. | C’est quand ? | When is it?
pourquoi | pour = for, quoi = what. “For what?” | Pourquoi tu pars ? | Why are you leaving?
parce que | Pourquoi asks, parce que answers. Both start with p. | Parce que je suis fatigué. | Because I am tired.
comment | You comment on how things are. | Comment ça va ? | How are you?
commencer | Like “commence”, to start. | Le film commence. | The film is starting.
je m’appelle | Word for word: “I call myself”. | Je m’appelle Marie. | My name is Marie.
un rendez-vous | English uses “rendezvous” for a meeting too. | J’ai un rendez-vous à midi. | I have an appointment at noon.
répéter | Like “repeat”. | Répétez, s’il vous plaît. | Please repeat.
le père | Like “paternal”. Père and paternal start with p. | Mon père est ingénieur. | My father is an engineer.
la mère | Like “maternal”. Mère and maternal start with m. | Ma mère parle français. | My mother speaks French.
les parents | The same word as in English. The ts is silent. | Mes parents sont ici. | My parents are here.
le frère | Like “fraternity”, a brotherhood. | J’ai un frère. | I have a brother.
la sœur | Like “sorority”, a sisterhood. | Ma sœur est petite. | My sister is small.
le mari | A mari is a married man. | Mon mari travaille. | My husband is working.
la femme | Like “female”. Written femme, but said “fahm”. | Ma femme est canadienne. | My wife is Canadian.
le fils | The l is silent and the s is not: “feess”. | Mon fils a dix ans. | My son is ten.
la fille | fils = son, fille = daughter. In fille you hear a y at the end. | Ma fille est à l’école. | My daughter is at school.
un ami, une amie | Like “amiable”, friendly. | C’est mon ami. | He is my friend.
marié, mariée | Like “married”. Both forms sound the same. | Je suis marié. | I am married.
célibataire | Like “celibate”. It only means not married. | Il est célibataire. | He is single.
un fruit | Same word, but the t is silent. | Je mange un fruit. | I am eating a piece of fruit.
un légume | Beans are legumes. In French, every vegetable is one. | J’aime les légumes. | I like vegetables.
une pomme | The mark on an iPhone: une pomme. | Je mange une pomme. | I am eating an apple.
une tomate | Like “tomato”, with e at the end. | La tomate est rouge. | The tomato is red.
une pomme de terre | pomme = apple, terre = earth. An apple from the earth! | J’aime les pommes de terre. | I like potatoes.
la viande | A vendor sells meat at the market: vendor, viande. | Je ne mange pas de viande. | I don’t eat meat.
le poisson | Two s: poisson is fish. One s: poison is poison! | J’aime le poisson. | I like fish.
le lait | It is in café au lait and latte: coffee with milk. | Un café avec du lait. | A coffee with milk.
un œuf | You hear the f in one egg: un œuf. In des œufs, the f is silent. | Je mange un œuf. | I am eating an egg.
le riz | Like “rice”, but the z is silent: “ree”. | J’aime le riz. | I like rice.
un kilo de | Always kilo + de, without the: un kilo de riz. | Un kilo de pommes, s’il vous plaît. | A kilo of apples, please.
une bouteille de | Like “bottle”. Then de, as in “a bottle of”. | Une bouteille d’eau, s’il vous plaît. | A bottle of water, please.
cher, chère | If you cherish something, it is dear to you. Dear can also mean expensive. | C’est trop cher. | It is too expensive.
prendre | A surprise takes you: sur + pris, from prendre. | Je prends un café. | I’ll have a coffee.
faire | An affair is something you do: à faire = to do. | Je fais du sport. | I do sport.
boire | A beverage is something you drink. Boire also starts with b. | Je bois un thé. | I am drinking a tea.
manger | A manger is the box that farm animals eat from. | Je mange à midi. | I eat at noon.
le petit déjeuner | petit = small. The “small lunch” in the morning. | Je prends le petit déjeuner. | I am having breakfast.
le déjeuner | petit déjeuner is the small meal. Déjeuner is the big one at noon. | Le déjeuner est à midi. | Lunch is at noon.
le dîner | Like “dinner”. | Le dîner est prêt. | Dinner is ready.
un dessert | Same word. Two s sound like s. One s, désert, is the dry place. | Je voudrais un dessert. | I would like a dessert.
un jus | The start of “juice”. The s is silent. | Un jus de pomme, s’il vous plaît. | An apple juice, please.
le sucre | Like “sucrose”, a kind of sugar. | Un café sans sucre. | A coffee without sugar.
faire la cuisine | cuisine = cooking. “To do the cooking.” | J’aime faire la cuisine. | I like cooking.
j’ai faim | Like “famine”. French people have hunger: j’ai. | J’ai faim, on mange ? | I’m hungry, shall we eat?
j’ai soif | French people have thirst. Soif ends in f: “swaf”. | J’ai soif, je voudrais de l’eau. | I’m thirsty, I would like some water.
une rue | A street on every French map: Rue de Paris. | C’est une petite rue. | It is a small street.
une banque | Like “bank”. | La banque est ouverte. | The bank is open.
une pharmacie | Like “pharmacy”. Look for the green cross. | Où est la pharmacie ? | Where is the pharmacy?
une école | Like “school”. French é often stands for an English s. | L’école est près d’ici. | The school is near here.
un hôpital | The hat on ô stands for a lost s: hospital. | Il est à l’hôpital. | He is in hospital.
la gare | Like “garage”: a garage for trains. | La gare est loin. | The station is far.
un parc | Like “park”, with c. | Je marche dans le parc. | I walk in the park.
un magasin | Looks like “magazine”, but it is a shop. | Le magasin est fermé. | The shop is closed.
une bibliothèque | A bibliography is a list of books. Biblio means books. | Je lis à la bibliothèque. | I read at the library.
à côté de | côté = side. “At the side of.” | C’est à côté de la banque. | It is next to the bank.
en face de | Face to face with something. | C’est en face de la gare. | It is opposite the station.
près de | Like “approach”: to come near. | J’habite près de la gare. | I live near the station.
loin de | Long starts with l too: a long way, loin. | C’est loin de la ville. | It is far from the city.
derrière | Your derriere is behind you! | C’est derrière l’école. | It is behind the school.
à gauche | The first letter of gauche is g: “go” left. | La banque est à gauche. | The bank is on the left.
à droite | You hear the t: droite is right. | La gare est à droite. | The station is on the right.
tout droit | No t sound at the end: droit is straight, droite is right. | Continuez tout droit. | Go straight on.
tourner | Like “turn”. | Tournez à droite. | Turn right.
continuer | Like “continue”. | Je continue. | I am continuing.
traverser | Like “traverse”, to go across. | Traversez la rue. | Cross the street.
le feu | feu = fire. A traffic light burns red like a fire. | Le feu est rouge. | The light is red.
un pont | A pontoon is a floating bridge. | Le pont est vieux. | The bridge is old.
un arrêt de bus | arrêt = stop. Police “arrest” someone: they stop them. | Où est l’arrêt de bus ? | Where is the bus stop?
un billet | A ticket is a small bill of paper: billet. | Un billet pour Paris, s’il vous plaît. | A ticket to Paris, please.
à pied | A pedestrian goes on foot. | Je viens à pied. | I come on foot.
un vélo | Like “velocity”, speed. | J’ai un vélo. | I have a bike.
premier, première | A film premiere is the first show. | C’est la première rue à gauche. | It is the first street on the left.
un manteau | A mantle is an old word for a coat. | Mon manteau est noir. | My coat is black.
une chemise | A chemise is a light shirt in English too. | La chemise est blanche. | The shirt is white.
un pantalon | Like “pants”. In French it is only one: un pantalon. | Ce pantalon est grand. | These trousers are big.
une robe | A judge wears a robe, a kind of long dress. | J’aime cette robe. | I like this dress.
des chaussures (f.) | “Show sure”: show me sure shoes for the snow. | Mes chaussures sont noires. | My shoes are black.
des bottes (f.) | Like “boots”. | J’ai des bottes. | I have boots.
des gants (m.) | A gauntlet is a strong glove. | Où sont mes gants ? | Where are my gloves?
un chapeau | A chaperone and a chapeau both cover you. | Il a un chapeau. | He has a hat.
noir, noire | A film noir is a dark film. | Le chat est noir. | The cat is black.
blanc, blanche | A blank page is white. | Le pain blanc est bon. | White bread is good.
rouge | Rouge is red makeup. | Le feu est rouge. | The light is red.
vert, verte | Vegetables are green: both start with ve. | La pomme est verte. | The apple is green.
la taille | A tailor asks for your size. | Quelle taille ? | What size?
essayer | An essay was first an attempt, a try. | Je peux essayer ? | Can I try it on?
il fait froid | Froid and freeze both start with fr. | Il fait froid ce matin. | It is cold this morning.
il fait chaud | “It makes hot.” The word is in chauffage, heating. | Il fait chaud ici. | It is hot here.
il fait beau | beau = beautiful. | Il fait beau aujourd’hui. | The weather is nice today.
il pleut | “Pluh”: like a drop that falls in water. | Il pleut beaucoup. | It is raining a lot.
il neige | Neige and snow both have the n sound. | Il neige en hiver. | It snows in winter.
le vent | A vent lets air move. | Il y a du vent. | It is windy.
l’hiver (m.) | Animals hibernate in winter. | J’aime l’hiver. | I like winter.
le printemps | prin = first, temps = time. The first time of the year. | C’est le printemps. | It is spring.
l’été (m.) | “Eh-tay”: tea with ice in summer. | Il fait chaud en été. | It is hot in summer.
l’automne (m.) | Like “autumn”. The m is silent. | J’adore l’automne. | I love autumn.
demain | main is in it: tomorrow is the main day! | À demain ! | See you tomorrow!
le week-end | The same word as in English. | Bon week-end ! | Have a good weekend!
rester | False friend: not rest, but stay. The rest is what stays. | Je reste ici. | I am staying here.
vouloir | A volunteer wants to help. | Je veux un café. | I want a coffee.
pouvoir | It is close to “power”: the power to do something. | Je peux entrer ? | Can I come in?
venir | An avenue leads you as you come. | Tu viens ? | Are you coming?
sortir | On signs in every building: Sortie = Exit. | Je sors ce soir. | I am going out tonight.
d’accord | Like “accord”: we agree. | D’accord, à demain. | OK, see you tomorrow.
désolé, désolée | Like “desolate”: very sad. Both forms sound the same. | Je suis désolé. | I am sorry.
avec plaisir | avec = with, plaisir = pleasure. | Oui, avec plaisir ! | Yes, with pleasure!
peut-être | peut = can, être = be. “Can be”, so maybe. | Peut-être demain. | Maybe tomorrow.
le cinéma | Like “cinema”. | On va au cinéma ? | Shall we go to the cinema?
une fête | The hat on ê stands for a lost s: like “feast”. | C’est la fête ! | It’s a party!
ce soir | ce = this, soir = evening. | Je travaille ce soir. | I am working this evening.
libre | Like “liberty”. | Tu es libre demain ? | Are you free tomorrow?
occupé, occupée | Like “occupied”. | Je suis occupé. | I am busy.
grand, grande | Like “grand”. You hear the d only in grande. | Mon frère est grand. | My brother is tall.
petit, petite | English says “petite” for a small woman. | Le café est petit. | The café is small.
jeune | Like “junior”, a young person. | Elle est jeune. | She is young.
vieux, vieille | The word vieux has an x, like an ex: something old. | Ma voiture est vieille. | My car is old.
les cheveux (m.) | One tiny hair hides in it: cheveu. All your hair is plural. | Elle a les cheveux noirs. | She has black hair.
les yeux (m.) | One eye is un œil. Two eyes: les yeux, “lay zyuh”. | Il a les yeux verts. | He has green eyes.
des lunettes (f.) | lune = moon. Two little moons on your face! | Je porte des lunettes. | I wear glasses.
sympa | Short for sympathique. Think of a sympathetic friend. | Il est sympa. | He is nice.
sérieux, sérieuse | Like “serious”. | C’est un collègue sérieux. | He is a serious colleague.
drôle | Like “droll”, funny. | Ce film est drôle. | This film is funny.
toujours | tous = all, jours = days. All the days: always. | Il est toujours en retard. | He is always late.
souvent | Like a souvenir: something you often remember. | Je viens souvent ici. | I often come here.
parfois | par = by, fois = times. By times: sometimes. | Parfois, je marche. | Sometimes I walk.
jamais | “Zha-meh”: no way, never! It goes with ne. | Je ne fume jamais. | I never smoke.
un appartement | Like “apartment”, with two p. | L’appartement est petit. | The apartment is small.
une pièce | A room is a piece of the home. | C’est une grande pièce. | It is a big room.
une chambre | Like “chamber”, a private room. | La chambre est calme. | The bedroom is quiet.
une cuisine | The room where you make French cuisine. | Je suis dans la cuisine. | I am in the kitchen.
une salle de bain | salle = room (like saloon), bain = bath. | Où est la salle de bain ? | Where is the bathroom?
un salon | Like “saloon”, a big room for people. | Le salon est grand. | The living room is big.
louer | Sounds like “lway”. À louer on a sign = to rent. | Je loue un appartement. | I rent an apartment.
le loyer | It comes from louer, to rent. Not a lawyer! | Le loyer est cher. | The rent is expensive.
le propriétaire | Like “proprietor”, the owner. | J’appelle le propriétaire. | I am calling the landlord.
un étage | Like “stage”, a level. French é often stands for an English s. | J’habite au premier étage. | I live on the first floor.
un meuble | Like “movable”: things you move into a home. | C’est un beau meuble. | It is a nice piece of furniture.
le chauffage | chaud = hot. The heating makes the room chaud. | Le chauffage ne marche pas. | The heating does not work.
interdit, interdite | Inter + dit (said): someone said no! | C’est interdit. | It is forbidden.
calme | Like “calm”, but you say the l. | La rue est calme. | The street is quiet.
hier | Close to “year”. Yesterday also starts with y. | J’ai travaillé hier. | I worked yesterday.
réparer | Like “repair”. | Je répare la machine. | I am repairing the machine.
finir | Like “finish”. | J’ai fini. | I have finished.
voir | revoir = see again, so voir = see. | Je vois la mer. | I see the sea.
un problème | Like “problem”. | Il y a un problème. | There is a problem.
une machine | The same word: “mah-sheen”. | La machine est en panne. | The machine is broken down.
une pompe | Like “pump”. | La pompe marche bien. | The pump works well.
un capteur | It captures a signal. | Le capteur est nouveau. | The sensor is new.
un câble | Like “cable”. | Le câble est trop court. | The cable is too short.
un rapport | Like “report”. | J’écris un rapport. | I am writing a report.
vérifier | Like “verify”. | Je vérifie le câble. | I am checking the cable.
marcher | People march: they walk. A machine marche too: it works. | Ça marche ! | It works!
en panne | The pan is empty: the stove is en panne! | Ma voiture est en panne. | My car has broken down.
connaître | A connoisseur knows something very well. | Je connais cette ville. | I know this city.
savoir | Savvy people know things. | Je ne sais pas. | I don’t know.
lire | Think of a library, where you read. | Je lis un livre. | I am reading a book.
écrire | Like “scribe”, a person who writes. | J’écris un message. | I am writing a message.
aider | Like “aid”. | Je peux vous aider ? | Can I help you?
appeler | Like je m’appelle: “I call myself”. | J’appelle un taxi. | I am calling a taxi.
attendre | False friend: not attend, but wait. | J’attends le bus. | I am waiting for the bus.
trouver | A treasure trove is something you find. | J’ai trouvé la clé. | I found the key.
perdre | Think of perdition: to be lost. | J’ai perdu ma clé. | I lost my key.
une clé | Clé means key, and it opens a clue. | Où est ma clé ? | Where is my key?
un livre | A library is full of livres. | J’aime ce livre. | I like this book.
un ordinateur | It puts data in order. | Mon ordinateur est lent. | My computer is slow.
tout de suite | English says “toot sweet” for right now! | J’arrive tout de suite. | I’m coming right away.
la tête | The hat on ê sits on top, like a hat on a head. | J’ai mal à la tête. | I have a headache.
le dos | A dossier has a name on its back. The s in dos is silent. | J’ai mal au dos. | My back hurts.
le ventre | A ventriloquist speaks from the belly. | J’ai mal au ventre. | I have a stomach ache.
la gorge | A gorge is a narrow place, like your throat. | J’ai mal à la gorge. | I have a sore throat.
une dent | A dentist looks after your dents. | J’ai mal aux dents. | I have toothache.
la main | Manual work is done by hand. | Donne-moi la main. | Give me your hand.
le pied | A pedal is for your foot. | J’ai mal au pied. | My foot hurts.
malade | A malady is an illness. | Je suis malade. | I am ill.
la fièvre | Like “fever”. | J’ai de la fièvre. | I have a fever.
fatigué, fatiguée | Like “fatigue”, being very tired. | Je suis fatigué. | I am tired.
un médecin | False friend: not the medicine, but the doctor. | Je vais chez le médecin. | I am going to the doctor.
un médicament | A medical thing you take: a medicine. | Je prends un médicament. | I am taking a medicine.
une ordonnance | The doctor orders a medicine for you. | Vous avez une ordonnance ? | Do you have a prescription?
se reposer | Like “repose”, to rest. | Je me repose. | I am resting.
un voyage | The same word as in English. | Bon voyage ! | Have a good trip!
partir | When friends part, they leave. | Je pars demain. | I am leaving tomorrow.
arriver | Like “arrive”. | Le train arrive. | The train is arriving.
entrer | Like “enter”. | Entrez, s’il vous plaît. | Come in, please.
descendre | Like “descend”. | Je descends ici. | I am getting off here.
monter | You go up a mountain: mount, monter. | Je monte dans le bus. | I am getting on the bus.
tomber | If you tumble, you fall. | Attention, tu vas tomber ! | Careful, you are going to fall!
visiter | Like “visit”, but only for places. | Je visite Paris. | I am visiting Paris.
un hôtel | Like “hotel”. The h is silent, so un links: “uhⁿ noh-tel”. | L’hôtel est cher. | The hotel is expensive.
un avion | Like “aviation”. | Je prends l’avion. | I am taking the plane.
un train | The same word, but it ends in your nose. | Le train est en retard. | The train is late.
une photo | The same word as in English. | Je prends une photo. | I am taking a photo.
la semaine dernière | semaine = week, dernière = last. Last comes at the end. | J’étais malade la semaine dernière. | I was ill last week.
plus | Like + in maths: plus is more. | C’est plus grand. | It is bigger.
moins | Like “minus”. | C’est moins cher. | It is cheaper.
meilleur, meilleure | Ameliorate means make better: the same “meil”. | C’est le meilleur café. | It is the best coffee.
rapide | Like “rapid”. | Le train est rapide. | The train is fast.
lent, lente | False friend: not lent money, but slow. L for lazy. | Le bus est lent. | The bus is slow.
facile | Facilitate means make easy. | C’est facile. | It is easy.
difficile | Like “difficult”. It is facile with dif in front. | C’est difficile. | It is difficult.
bon marché | “Good market”: a good price. | C’est bon marché. | It is cheap.
bruyant, bruyante | bruit = noise. Brrr, what a noise! | La rue est bruyante. | The street is noisy.
la mer | A mermaid lives in the sea. | J’aime la mer. | I like the sea.
la montagne | Like “mountain”. | J’aime la montagne. | I like the mountains.
la campagne | People go to camp in the countryside. | J’habite à la campagne. | I live in the countryside.
réserver | Like “reserve”. | Je voudrais réserver une chambre. | I would like to book a room.
un poste | A post is a job. La poste is the post office. | Je cherche un poste. | I am looking for a position.
un emploi | Like “employ”. | Je cherche un emploi. | I am looking for a job.
une expérience | Like “experience”. | J’ai de l’expérience. | I have experience.
un diplôme | Like “diploma”. | J’ai un diplôme. | I have a degree.
une compétence | If you are competent, you have the skill. | C’est une compétence importante. | It is an important skill.
un entretien | entre = between: a talk between two people. | J’ai un entretien demain. | I have an interview tomorrow.
un projet | Like “project”, without the c. | C’est un grand projet. | It is a big project.
une équipe | A team needs equipment: équipe, equip. | J’aime mon équipe. | I like my team.
un salaire | Like “salary”. | C’est un bon salaire. | It is a good salary.
responsable de | Like “responsible”, then de. | Je suis responsable de l’équipe. | I am in charge of the team.
gérer | A general manages an army. Both words start with ge. | Je gère le projet. | I manage the project.
apprendre | An apprentice learns a job. | J’apprends le français. | I am learning French.
à temps plein | temps = time, plein = full (like plenty). | Je travaille à temps plein. | I work full-time.
un formulaire | A form, with a longer name. | Voici le formulaire. | Here is the form.
remplir | “Replenish” means fill up again. | Je remplis le formulaire. | I am filling in the form.
une carte | Like “card”. A cartographer makes maps, the other meaning. | Je paie par carte. | I am paying by card.
un passeport | Like “passport”. | Voici mon passeport. | Here is my passport.
un compte | You count your money in it. | Je voudrais ouvrir un compte. | I would like to open an account.
une date de naissance | A new start is a renaissance: re + birth. | Quelle est votre date de naissance ? | What is your date of birth?
un permis de conduire | permis = permit. A conductor leads, conduire = to drive. | J’ai mon permis de conduire. | I have my driving licence.
une signature | The same word. The gn sounds like ny. | Il faut une signature. | A signature is needed.
un guichet | “Ghee-sheh”: go there and get your ticket. | Allez au guichet deux. | Go to counter two.
ouvrir | On shop doors: Ouvert = Open. | La banque ouvre à neuf heures. | The bank opens at nine.
lentement | lent = slow, -ment = -ly. Slow-ly. | Parlez lentement, s’il vous plaît. | Please speak slowly.
comprendre | If you comprehend, you understand. | Je ne comprends pas. | I don’t understand.
bienvenue | bien = well, venue = come. Well-come! | Bienvenue au Canada ! | Welcome to Canada!
je suis | The s is silent: “swee”. I am sweet! | Je suis canadien. | I am Canadian.
j’ai trente ans | In French you have your years: j’ai, not je suis. | J’ai trente ans, et toi ? | I am thirty, and you?
quel âge ? | “What age do you have?” Always with avoir. | Tu as quel âge ? | How old are you?
je parle | From parler, as in parliament. The e is silent. | Je parle un peu français. | I speak a little French.
j’aime | “Zhem”: a gem is something you like. | J’aime la musique. | I like music.
le prénom | pré = before, nom = name. The name before the name. | Mon prénom est Marie. | My first name is Marie.
le nom | Like “name”. The m only sends the o to your nose. | Quel est votre nom ? | What is your surname?
la date de naissance | A new start is a renaissance: re + birth. | Quelle est votre date de naissance ? | What is your date of birth?
le lieu de naissance | in lieu of = in place of. Lieu is a place. | Mon lieu de naissance est Paris. | My place of birth is Paris.
le pays | Two beats: “pay-ee”. You pay to enter a country? | C’est un beau pays. | It is a beautiful country.
la langue | Like “language”. It also means tongue. | Le français est une belle langue. | French is a beautiful language.
l’adresse mail (f.) | adresse = address. Mail comes after it. | C’est mon adresse mail. | It is my email address.
la musique | Like “music”. | J’écoute de la musique. | I am listening to music.
le sport | Same word, but the t is silent. | J’aime le sport. | I like sport.
italien, italienne | Like “Italian”. The man’s form ends in the nose. | Il est italien. | He is Italian.
allemand, allemande | You hear the d only in allemande. | Elle est allemande. | She is German.
la carte d’identité | Card of identity. | Voici ma carte d’identité. | Here is my ID card.
quel est ton nom ? | quel = what, ton = your, nom = name. | Quel est ton nom ? | What is your name?
j’habite à | à + city: à Paris, à Québec. | J’habite à Québec. | I live in Québec City.
le quartier | A quarter is a part of a city. | J’aime mon quartier. | I like my neighbourhood.
la rue | A street on every French map: Rue de Paris. | C’est une petite rue. | It is a small street.
la plage | A plage is flat, like a plate of sand. | On va à la plage ? | Shall we go to the beach?
l’université (f.) | Like “university”. English -ty is often French -té. | Je suis à l’université. | I am at university.
j’adore | Like “adore”. Stronger than j’aime. | J’adore le chocolat. | I love chocolate.
je déteste | Like “detest”. | Je déteste le froid. | I hate the cold.
nager | Think of a Navy swimmer: na, nager. | J’aime nager. | I like swimming.
danser | Like “dance”, with s. | J’aime danser. | I like dancing.
le mari, la femme | A mari is a married man. Femme is like “female”. | Le mari et la femme sont ici. | The husband and wife are here.
un infirmier, une infirmière | An infirmary is a place for sick people. | Ma sœur est infirmière. | My sister is a nurse.
un informaticien, une informaticienne | A person who works with information. | Mon ami est informaticien. | My friend is an IT specialist.
un professeur, une professeure | Like “professor”, but for any teacher. | Mon professeur est sympa. | My teacher is nice.
`.trim().split('\n').map(l => l.split(' | ')).map(([k, ...v]) => [k, v]));
