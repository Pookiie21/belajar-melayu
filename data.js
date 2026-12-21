// Contenu des leçons : [malais, français, variantes acceptées (facultatif)]. Malais standard (Bahasa Melayu, Malaisie).
export const UNITS = [
  { id: 'salam', titre: 'Bonjour & politesse', emoji: '👋',
    coutume: { titre: 'Le salam', texte: "En Malaisie on se salue souvent en serrant doucement la main, puis on pose la main sur son cœur. Si un homme ne te tend pas la main, ce n'est pas impoli : pose juste ta main sur ton cœur en souriant. Et « Selamat » souhaite que tout se passe bien : Selamat pagi = bonne matinée !" },
    words: [['Selamat pagi', 'Bonjour (le matin)'], ['Selamat petang', "Bonjour (l'après-midi)"], ['Selamat malam', 'Bonsoir'], ['Terima kasih', 'Merci'], ['Sama-sama', 'De rien'], ['Ya', 'Oui'], ['Tidak', 'Non'], ['Maaf', 'Pardon / désolé'], ['Apa khabar?', 'Comment ça va ?'], ['Khabar baik', 'Ça va bien'], ['Jumpa lagi', 'À bientôt']],
    phrases: [['Terima kasih banyak', 'Merci beaucoup'], ['Apa khabar awak?', 'Comment tu vas ?'], ['Khabar baik terima kasih', 'Ça va bien, merci']] },

  { id: 'moi', titre: 'Se présenter', emoji: '🙋‍♀️',
    coutume: { titre: 'Encik, Puan, Cik', texte: "Pour parler poliment à quelqu'un, on ajoute un titre avant son prénom : Encik pour un homme, Puan pour une femme mariée, Cik pour une jeune femme. Entre jeunes, « awak » (tu) suffit. Toi tu seras Cik Anaïs 😌" },
    words: [['Saya', 'Je / moi'], ['Awak', 'Tu / toi'], ['Nama', 'Nom'], ['Perancis', 'France'], ['Pelajar', 'Étudiant(e)'], ['Pelatih', 'Stagiaire'], ['Kawan', 'Ami(e)'], ['Encik', 'Monsieur'], ['Puan', 'Madame'], ['Selamat berkenalan', 'Enchantée']],
    phrases: [['Nama saya Anaïs', "Je m'appelle Anaïs"], ['Saya dari Perancis', 'Je viens de France'], ['Saya pelatih', 'Je suis stagiaire'], ['Siapa nama awak?', "Comment tu t'appelles ?", ['Nama awak siapa?']]] },

  { id: 'nombres', titre: 'Les nombres', emoji: '🔢',
    coutume: { titre: 'Montrer avec le pouce', texte: "Pointer quelqu'un ou quelque chose avec l'index, c'est mal vu. Les Malaisiens montrent avec le pouce, les autres doigts repliés. Essaie, c'est trop mignon !" },
    words: [['Satu', '1'], ['Dua', '2'], ['Tiga', '3'], ['Empat', '4'], ['Lima', '5'], ['Enam', '6'], ['Tujuh', '7'], ['Lapan', '8'], ['Sembilan', '9'], ['Sepuluh', '10'], ['Seratus', '100'], ['Seribu', '1000']],
    phrases: [['Dua kopi', 'Deux cafés'], ['Tiga orang', 'Trois personnes']] },

  { id: 'argent', titre: "L'argent", emoji: '💸',
    coutume: { titre: 'Négocier, oui mais…', texte: "La monnaie c'est le ringgit (RM). Au marché et chez les petits vendeurs on peut négocier avec le sourire, mais jamais dans les magasins ni au resto. On donne et on reçoit l'argent avec la main droite." },
    words: [['Berapa harga?', 'Combien ça coûte ?'], ['Ringgit', 'Ringgit (la monnaie)'], ['Duit', 'Argent'], ['Mahal', 'Cher'], ['Murah', 'Pas cher'], ['Tunai', 'Espèces'], ['Kad', 'Carte'], ['Beli', 'Acheter'], ['Ini', 'Ceci'], ['Itu', 'Cela']],
    phrases: [['Saya mahu ini', 'Je veux ceci'], ['Boleh kurang sikit?', 'Vous pouvez baisser un peu ?'], ['Mahal sangat', 'Très cher']] },

  { id: 'resto', titre: 'Au restaurant', emoji: '🍜',
    coutume: { titre: 'La main droite', texte: "On mange et on passe les plats avec la main droite, la gauche est réservée à l'hygiène. Beaucoup de restos sont halal : pas de porc ni d'alcool. Et pour emporter, on dit « tapau » !" },
    words: [['Makan', 'Manger'], ['Minum', 'Boire'], ['Air', 'Eau'], ['Air kosong', 'Eau plate'], ['Pedas', 'Épicé'], ['Sedap', 'Délicieux'], ['Kedai makan', 'Petit restaurant'], ['Tapau', 'À emporter'], ['Lapar', 'Avoir faim'], ['Dahaga', 'Avoir soif']],
    phrases: [['Saya mahu air kosong', "Je veux de l'eau plate"], ['Tolong jangan pedas', "Pas épicé s'il vous plaît"], ['Minta bil', "L'addition s'il vous plaît"], ['Sedap sangat', 'Trop bon']] },

  { id: 'bouffe', titre: 'La nourriture', emoji: '🥥',
    coutume: { titre: 'Nasi lemak & durian', texte: "Le plat national c'est le nasi lemak : riz cuit au lait de coco, sambal, anchois, cacahuètes et œuf. Le durian est le roi des fruits… mais il sent tellement fort qu'il est interdit dans les hôtels et les transports 😂" },
    words: [['Nasi', 'Riz'], ['Mi', 'Nouilles'], ['Ayam', 'Poulet'], ['Ikan', 'Poisson'], ['Udang', 'Crevette'], ['Sayur', 'Légumes'], ['Buah', 'Fruit'], ['Kelapa', 'Noix de coco'], ['Telur', 'Œuf'], ['Teh tarik', 'Thé au lait "tiré"'], ['Nasi lemak', 'Riz au coco (plat national)']],
    phrases: [['Satu nasi lemak', 'Un nasi lemak'], ['Saya suka ikan', "J'aime le poisson"], ['Dua teh tarik', 'Deux thés tarik']] },

  { id: 'plage', titre: 'La plage', emoji: '🏖️',
    coutume: { titre: 'Les penyu 🐢', texte: "Les tortues de mer (penyu) pondent sur les plages de Malaisie, surtout à Terengganu, mais aussi à Penang : Pantai Kerachut, dans le parc national de Penang, abrite un sanctuaire de tortues. Elles sont protégées : on ne les touche pas, pas de lumière la nuit près des nids. Et hors des plages touristiques, on se couvre un peu (t-shirt, short long)." },
    words: [['Pantai', 'Plage'], ['Laut', 'Mer'], ['Pasir', 'Sable'], ['Matahari', 'Soleil'], ['Panas', 'Chaud'], ['Berenang', 'Nager'], ['Ombak', 'Vague'], ['Pulau', 'Île'], ['Penyu', 'Tortue de mer'], ['Karang', 'Corail']],
    phrases: [['Saya suka pantai', "J'aime la plage"], ['Panas sangat hari ini', "Il fait très chaud aujourd'hui", ['Hari ini panas sangat']], ['Jom berenang', 'Allons nager']] },

  { id: 'mer', titre: 'La mer & le bateau', emoji: '⛵',
    coutume: { titre: 'Respecter la mer', texte: "Les pêcheurs (nelayan) ont beaucoup de traditions liées à la mer. La mousson du nord-est (novembre à mars) rend la côte Est dangereuse. Penang est sur la côte Ouest : attention aux orages et aux grains venant de Sumatra, fréquents notamment en avril-mai et en octobre-novembre. Écoute toujours la météo (cuaca) avant de sortir !" },
    words: [['Bot', 'Petit bateau'], ['Kapal', 'Navire (gros bateau)'], ['Pelabuhan', 'Port'], ['Jeti', 'Jetée'], ['Angin', 'Vent'], ['Ribut', 'Tempête'], ['Cuaca', 'Météo'], ['Nelayan', 'Pêcheur'], ['Air pasang', 'Marée haute'], ['Air surut', 'Marée basse'], ['Jaket keselamatan', 'Gilet de sauvetage']],
    phrases: [['Cuaca cerah hari ini', "Il fait beau aujourd'hui", ['Hari ini cuaca cerah']], ['Angin kuat', 'Le vent est fort'], ['Bot di jeti', 'Le bateau est à la jetée']] },

  { id: 'stage', titre: 'Mon stage à bord', emoji: '⚓',
    coutume: { titre: 'La hiérarchie', texte: "À bord on respecte beaucoup la hiérarchie : on dit « Kapten » au capitaine et « Encik » ou « Tuan » aux chefs. On demande avant d'agir, et un « terima kasih » après chaque aide fait toujours plaisir." },
    words: [['Kapten', 'Capitaine'], ['Anak kapal', "Membre d'équipage"], ['Dek', 'Pont (du bateau)'], ['Enjin', 'Moteur'], ['Tali', 'Corde'], ['Sauh', 'Ancre'], ['Haluan', 'Proue (avant)'], ['Buritan', 'Poupe (arrière)'], ['Layar', 'Voile'], ['Bahaya', 'Danger'], ['Hati-hati!', 'Attention !'], ['Kerja', 'Travail']],
    phrases: [['Saya pelatih baru', 'Je suis la nouvelle stagiaire'], ['Boleh tolong saya?', "Tu peux m'aider ?"], ['Saya tidak faham', 'Je ne comprends pas'], ['Tolong cakap perlahan sikit', 'Parlez un peu plus lentement svp']] },

  { id: 'directions', titre: 'Les directions', emoji: '🧭',
    coutume: { titre: 'Le « lah »', texte: "Tu vas entendre « lah » partout à la fin des phrases : « Okay lah ! », « Tak apa lah ! » (pas grave). Ça adoucit la phrase, ça ne veut rien dire en soi. Utilise-le et tout le monde va t'adorer." },
    words: [['Di mana?', 'Où ?'], ['Kiri', 'Gauche'], ['Kanan', 'Droite'], ['Terus', 'Tout droit'], ['Dekat', 'Près'], ['Jauh', 'Loin'], ['Sini', 'Ici'], ['Sana', 'Là-bas'], ['Tandas', 'Toilettes'], ['Jalan', 'Rue']],
    phrases: [['Di mana tandas?', 'Où sont les toilettes ?'], ['Belok kiri', 'Tourne à gauche'], ['Jalan terus', 'Va tout droit'], ['Tak apa lah', 'Pas grave']] },

  { id: 'transports', titre: 'Les transports', emoji: '🚕',
    coutume: { titre: 'Grab & wagons roses', texte: "Là-bas tout le monde utilise Grab (comme Uber) : prix fixé à l'avance, c'est le plus sûr. Dans les trains de Kuala Lumpur il y a des wagons réservés aux femmes, souvent en rose." },
    words: [['Teksi', 'Taxi'], ['Bas', 'Bus'], ['Kereta', 'Voiture'], ['Kapal terbang', 'Avion'], ['Lapangan terbang', 'Aéroport'], ['Stesen', 'Gare / station'], ['Tiket', 'Billet'], ['Pergi', 'Aller'], ['Berhenti', "S'arrêter"], ['Pukul berapa?', 'À quelle heure ?']],
    phrases: [['Saya mahu pergi ke pelabuhan', 'Je veux aller au port'], ['Berhenti di sini', 'Arrêtez-vous ici'], ['Satu tiket ke Kuala Lumpur', 'Un billet pour Kuala Lumpur']] },

  { id: 'marche', titre: 'Le marché', emoji: '🛍️',
    coutume: { titre: 'Le pasar malam', texte: "Le pasar malam (marché de nuit) c'est LE truc à faire : stands de bouffe, jus frais, vêtements… Les chaussures (kasut) s'enlèvent avant d'entrer chez quelqu'un ou dans une mosquée, alors prends des sandales faciles !" },
    words: [['Pasar', 'Marché'], ['Pasar malam', 'Marché de nuit'], ['Besar', 'Grand'], ['Kecil', 'Petit'], ['Merah', 'Rouge'], ['Biru', 'Bleu'], ['Hijau', 'Vert'], ['Kuning', 'Jaune'], ['Putih', 'Blanc'], ['Hitam', 'Noir'], ['Baju', 'Vêtement'], ['Kasut', 'Chaussures']],
    phrases: [['Saya mahu baju biru itu', 'Je veux ce vêtement bleu'], ['Ada saiz kecil?', 'Vous avez une petite taille ?'], ['Cantik sangat', 'Très joli']] },

  { id: 'penang', titre: 'Penang, ta ville', emoji: '🏮',
    coutume: { titre: 'La perle de l\'Orient', texte: "Penang (Pulau Pinang) c'est une île reliée au continent par deux ponts et un ferry. Sa ville, George Town, est classée UNESCO : un mélange malais, chinois et indien. Tu y entendras beaucoup de hokkien et d'anglais, mais le malais marche partout. C'est LA capitale de la street food (char kuey teow, laksa, cendol), il y a du street art à chasser dans les ruelles, la plage de Batu Ferringhi et Penang Hill en funiculaire. Dans les temples et à la mosquée : épaules et genoux couverts." },
    words: [['Bandar', 'Ville'], ['Jambatan', 'Pont'], ['Feri', 'Ferry'], ['Bukit', 'Colline'], ['Kuil', 'Temple hindou'], ['Tokong', 'Temple chinois'], ['Masjid', 'Mosquée'], ['Gerai', 'Stand de rue'], ['Lukisan dinding', 'Peinture murale'], ['Kopitiam', 'Café traditionnel'], ['Char kuey teow', 'Nouilles sautées de Penang'], ['Laksa', 'Soupe de nouilles aigre-piquante au poisson'], ['Cendol', 'Dessert glacé au coco']],
    phrases: [['Saya tinggal di Pulau Pinang', "J'habite à Penang"], ['Jom pergi ke George Town', 'Allons à George Town'], ['Minta satu cendol', "Un cendol s'il vous plaît"]] },

  { id: 'urgences', titre: 'Urgences & santé', emoji: '🚑',
    coutume: { titre: 'Le 999', texte: "Le numéro d'urgence en Malaisie c'est le 999 (le 112 marche aussi depuis un portable). Les pharmacies (farmasi) sont partout et les pharmaciens parlent souvent anglais. Et prends des cachets contre le mal de mer, je te connais 😘" },
    words: [['Tolong!', 'Au secours !'], ['Sakit', 'Malade / avoir mal'], ['Doktor', 'Médecin'], ['Hospital', 'Hôpital'], ['Ubat', 'Médicament'], ['Farmasi', 'Pharmacie'], ['Polis', 'Police'], ['Kecemasan', 'Urgence'], ['Sakit kepala', 'Mal de tête'], ['Sakit perut', 'Mal au ventre'], ['Mabuk laut', 'Mal de mer']],
    phrases: [['Panggil doktor', 'Appelez un médecin'], ['Saya mabuk laut', "J'ai le mal de mer"], ['Di mana farmasi?', 'Où est la pharmacie ?']] },

  { id: 'coeur', titre: 'Les mots du cœur', emoji: '💖',
    coutume: { titre: 'Au revoir… à la malaisienne', texte: "Celui qui part dit « Selamat tinggal » (reste bien), celui qui reste dit « Selamat jalan » (bonne route). Moi je te dis Selamat jalan, et tu me réponds Selamat tinggal… mais pas trop longtemps hein ❤️ En public, on reste discret sur les câlins." },
    words: [['Sayang', 'Chéri(e)'], ['Cinta', 'Amour (passion)'], ['Hati', 'Cœur'], ['Rindu', 'Manquer (quelqu\'un)'], ['Cantik', 'Belle'], ['Bahagia', 'Heureux / heureuse'], ['Senyum', 'Sourire'], ['Selamat tinggal', 'Au revoir (quand on part)'], ['Selamat jalan', 'Bon voyage'], ['Jaga diri', 'Prends soin de toi']],
    phrases: [['Saya sayang awak', "Je t'aime"], ['Saya rindu awak', 'Tu me manques'], ['Awak sangat cantik', 'Tu es très belle', ['Awak cantik sangat']], ['Jumpa lagi sayang', 'À bientôt chérie']] },
];

// Parcours : leçons + checkpoints qui révisent tout depuis le début.
export const PATH = [
  'salam', 'moi', 'nombres', { cp: 1, titre: 'Checkpoint 1' },
  'argent', 'resto', 'bouffe', { cp: 2, titre: 'Checkpoint 2' },
  'plage', 'mer', 'stage', { cp: 3, titre: 'Checkpoint 3' },
  'directions', 'transports', 'marche', 'penang', { cp: 4, titre: 'Checkpoint 4' },
  'urgences', 'coeur', { cp: 5, titre: 'Grand examen final' },
];

export const MSG = {
  bon: ['Bravo Anaïs ! 🎉', 'Trop forte mon cœur 💖', 'Bagus! (= génial !)', 'Pandai! (= intelligente !)', 'Tu parles déjà comme une locale 😎', 'Ouiii c\'est ça !', 'Betul! (= exact !)'],
  faux: ['Presque… c\'était :', 'Bof bof 😅 la bonne réponse :', 'Pas grave, retiens bien :', 'Hmm non, c\'était :'],
  combo: ['Combo ! T\'es en feu 🔥', 'Hebat! (= trop forte !) 🔥', 'Personne ne t\'arrête 🐢💨'],
};
