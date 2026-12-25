/* ============================================================================
 * Brahma Vani — Shri Kuljam Swaroop Tartam Mantra, Glossary & Realm Chaupais
 * Sourced directly from the user's verified Drive library (02-kuljam-swaroop):
 *   - tartam-mantra.md (6 Opening Verses of Kuljam Swaroop, p. 2 & Singar p. 1245)
 *   - glossary.md (30 core Kuljam Swaroop terms + verse-record counts)
 *   - Virat Pat Darshan scripture citations (Prakash Hindustani, Khulasa, Raas, Vritti Muktavali)
 * ============================================================================ */
(function (global) {
  'use strict';

  const TARTAM_VERSES = [
    {
      num: 1,
      hi: 'निजनाम श्री जी साहिब जी, अनादि अछरातीत ।\nसो तो अब जाहेर भए, सब विध वतन सहीत ॥१॥',
      translit: 'Nijnām Shrī Jī Sāhib Jī, anādi Achharātīt. So to ab jāher bhae, sab vidh vatan sahīt.',
      en: 'My true name is Shri Ji Sahib Ji, the beginningless One beyond Akshar. That very One has now become manifest, together with the true home (Paramdham) in all its fullness.'
    },
    {
      num: 2,
      hi: 'श्री श्यामाजी वर सत्य हैं, सदा सत सुख के दातार ।\nविनती एक जो वल्लभा, मो अंगना की अविधार ॥२॥',
      translit: 'Shrī Shyāmājī var satya hain, sadā sat sukh ke dātār. Vinatī ek jo Vallabhā, mo angnā kī avidhār.',
      en: 'Shri Shyamaji’s Beloved is true, the giver of eternal, true joy for all time. This is the one prayer of Vallabha, the soul-bride: hold and accept it.'
    },
    {
      num: 3,
      hi: 'वानी मेरे पिउकी, न्यारी जो संसार ।\nनिराकार के पार थे, तिन पार के भी पार ॥३॥',
      translit: 'Vānī mere piukī, nyārī jo sansār. Nirākār ke pār the, tin pār ke bhī pār.',
      en: 'The speech of my Beloved is apart from this world. It comes from beyond the formless, and from beyond even that beyond.'
    },
    {
      num: 4,
      hi: 'अंग उत्कण्ठा उपजी, मेरे करना एह विचार ।\nए सत वानी मथ के, लेऊँ जो इन को सार ॥४॥',
      translit: 'Ang utkanthā upjī, mere karnā eh vichār. E sat vānī math ke, leūn jo in ko sār.',
      en: 'A longing has risen in me: I must reflect on this. I will churn this true speech and take out its essence.'
    },
    {
      num: 5,
      hi: 'इन सार में कई सत सुख, सो मैं निरने करूँ निरधार ।\nए सुख देऊँ ब्रह्मसृष्ट को, तो मैं अंगना नार ॥५॥',
      translit: 'In sār mein kaī sat sukh, so main nirne karūn nirdhār. E sukh deūn Brahmasrisht ko, to main angnā nār.',
      en: 'In this essence lie many true joys. I will settle and determine them. If I give this joy to the divine souls (Brahmasrishti), then I am truly the soul-bride.'
    },
    {
      num: 6,
      hi: 'जब ए सुख अंग में आवहीं, तब छूट जाए विकार ।\nआयो आनन्द अखण्ड घर को, श्री अछरातीत भरतार ॥६॥',
      translit: 'Jab e sukh ang mein āvahīn, tab chhūt jāe vikār. Āyo ānand akhand ghar ko, Shrī Achharātīt bhartār.',
      en: 'When this joy enters the being, all inner faults fall away. The bliss of the unbroken home has come; Shri Aksharatit is the Husband.'
    }
  ];

  const KULJAM_GLOSSARY = [
    { term: 'Hak', hi: 'हक', meaning: 'The True One; Shri Raj Ji, ultimate reality', count: 3204 },
    { term: 'Ruh', hi: 'रूह', meaning: 'Soul, celestial soul', count: 3132 },
    { term: 'Ishq', hi: 'इस्क / इश्क', meaning: 'Divine love, intense longing for the Beloved', count: 2960 },
    { term: 'Arsh', hi: 'अर्स', meaning: 'Throne; the awakened heart of a Momin as Arsh', count: 2332 },
    { term: 'Khel', hi: 'खेल', meaning: 'The perishable world-play / game of creation', count: 1636 },
    { term: 'Mashuq', hi: 'मासूक', meaning: 'The Beloved (Hak as supreme Beloved)', count: 1430 },
    { term: 'Momin', hi: 'मोमिन', meaning: 'Believer; celestial soul who recognises Hak', count: 1197 },
    { term: 'Hukum', hi: 'हुकम', meaning: 'Command, divine will and order of Hak', count: 836 },
    { term: 'Baka', hi: 'बका', meaning: 'Eternity, imperishable supreme realm', count: 809 },
    { term: 'Ilam', hi: 'इलम', meaning: 'Knowledge, especially Beshak Ilam (doubt-free knowledge)', count: 789 },
    { term: 'Maya', hi: 'माया', meaning: 'Delusion, perishable world-play of Kshar', count: 605 },
    { term: 'Meher', hi: 'मेहेर / मेहर', meaning: 'Grace and mercy of Hak (pronounced Mahir in Meher Sagar)', count: 496 },
    { term: 'Vatan', hi: 'वतन', meaning: 'True home, original eternal abode (Paramdham)', count: 437 },
    { term: 'Nisbat', hi: 'निसबत', meaning: 'Eternal original bond / relation of the soul with Hak', count: 428 },
    { term: 'Ashiq', hi: 'आसिक', meaning: 'The lover (celestial soul in devotion to Hak)', count: 308 },
    { term: 'Qayamat', hi: 'कयामत / कायम', meaning: 'Resurrection / awakening, standing before Hak; also eternal (qayam)', count: 288 },
    { term: 'Khilvat', hi: 'खिलवत', meaning: 'Solitude, intimate privacy with Hak', count: 271 },
    { term: 'Haqiqat', hi: 'हकीकत', meaning: 'Reality, inner truth behind all scriptures', count: 265 },
    { term: 'Fana', hi: 'फना', meaning: 'Perishable, annihilation of ego / mortal world', count: 247 },
    { term: 'Wahadat', hi: 'वाहेदत', meaning: 'Oneness, indivisible unity of Hak', count: 246 },
    { term: 'Marfat', hi: 'मारफत', meaning: 'Gnosis, direct inner recognition of Hak', count: 226 },
    { term: 'Tartam', hi: 'तारतम', meaning: 'The revealing knowledge that opens all scriptures and distinguishes Kshar, Akshar & Aksharateet', count: 214 },
    { term: 'Akshar', hi: 'अछर / अक्षर', meaning: 'Imperishable; Akshar Brahma, below Aksharateet', count: 171 },
    { term: 'Jagni', hi: 'जागनी', meaning: 'Awakening of celestial souls in the mortal world', count: 154 },
    { term: 'Josh', hi: 'जोस / जोश', meaning: 'Divine ardour / zeal, awakening power of Hak', count: 112 },
    { term: 'Aksharateet', hi: 'अछरातीत', meaning: 'Beyond Akshar; Shri Raj Ji / Supreme Lord of Paramdham', count: 70 },
    { term: 'Shariat', hi: 'शरीयत', meaning: 'Outer law / external discipline path', count: 70 },
    { term: 'Paramdham', hi: 'परमधाम', meaning: 'Eternal supreme abode, true home (Vatan)', count: 42 },
    { term: 'Tariqat', hi: 'तरीकत', meaning: 'Inner spiritual path of devotion', count: 28 },
    { term: 'Sundarsath', hi: 'सुन्दरसाथ', meaning: 'The celestial companions / Brahmasrishti souls', count: 4 }
  ];

  const REALM_CHAUPAIS = {
    paramdham: {
      ref: 'Shri Tartam Mantra · Verses 1 & 6 (Kuljam Swaroop, p. 2)',
      hi: 'निजनाम श्री जी साहिब जी, अनादि अछरातीत ।\nसो तो अब जाहेर भए, सब विध वतन सहीत ॥१॥',
      en: 'My true name is Shri Ji Sahib Ji, the beginningless One beyond Akshar. That very One has now become manifest, together with the eternal home (Paramdham) in all its fullness.'
    },
    aksharAll: {
      ref: 'Shri Tartam Mantra · Verse 3 (Kuljam Swaroop, p. 2)',
      hi: 'वानी मेरे पिउकी, न्यारी जो संसार ।\nनिराकार के पार थे, तिन पार के भी पार ॥३॥',
      en: 'Tartam distinguishes perishable Kshar, imperishable Akshar Brahma (Chatushpad Vibhuti), and Shri Aksharateet Paramdham far beyond both.'
    },
    akSatSwaroop: {
      ref: 'Prakash Hindustani 37/24 · Khulasa 5/14',
      hi: 'भिस्त अव्वल रूहो अक्स, ए जो होसी भिस्त नई ।\nभिस्त होसी दूजी फरिश्तों, जो गिरे जब्रूत से कही ॥',
      en: 'Sat-Swaroop (Pad I) holds Turiyatit Nirmal Chetan (1st Bahisht of Akhir) and Mahakaran Ishwari Srishti (2nd Bahisht of Akhir), reflecting pure witnessing consciousness.'
    },
    akKeval: {
      ref: 'Vritti Muktavali 75/9 · Raas 7/1',
      hi: 'योगमायानो देह धरीने, श्री श्यामाजी भया तैयार ।\nतक्षण तिहां तेणे ठामे, मारे साथे कीधो सिणगार ॥',
      en: 'Keval Brahma (Pad II · Divya Brahmapur) is the radiant intellect of Akshar Brahma, paired with Anand Yogmaya in unbroken awareness.'
    },
    akSabalik: {
      ref: 'Prakash Hindustani 37/48–49 · Khulasa 5/13 · Vritti Muktavali 75/28',
      hi: 'ब्रज लीला सो बांधी सुरत, अखंड भई चढ़ आई चित ।\nब्रज रास दोऊ ब्रह्माण्ड, ए ब्रह्म लीला भई अखंड ॥',
      en: 'Sabalik Brahma (Pad III · Chitta) holds Mahamadi Bahisht, eternal Akhand Raas, Braj Lila, and the subtle wave of Chidananda Lahari with Shivakalyani Shakti.'
    },
    akAvyakrit: {
      ref: 'Prakash Hindustani 24/12 · 37/24 (7 Nested Planes of Avyakrit)',
      hi: 'यामें महाविष्णु मन, मन थे त्रिगुन ताथें थिर चर सब उतपन ।',
      en: 'Avyakrit Brahma (Pad IV) unfolds seven nested planes — from Turiyatit Raas & the 4 Islands to Sumangala Shakti (Avaran & Vikshep), 7 Voids + 5 Shaktis, Kaal-Niranjan, and Par/Apar Pranav feeding Kshar.'
    },
    ksharAll: {
      ref: 'Shri Tartam · Gita 15/1 · Kuljam Swaroop (Maya & Khel)',
      hi: 'अंग उत्कण्ठा उपजी, मेरे करना एह विचार ।\nए सत वानी मथ के, लेऊँ जो इन को सार ॥४॥',
      en: 'Kshar Purush encompasses the perishable 14+1 Brahmanda enclosed by Ashta Avaran and Prakrit Pralay — churned and transcended through Tartam Brahmgyan.'
    },
    ksharBhu: {
      ref: 'Shri Tartam Mantra · Verses 5–6 · Jagni (Awakening in Pruthvi Lok)',
      hi: 'जब ए सुख अंग में आवहीं, तब छूट जाए विकार ।\nआयो आनन्द अखण्ड घर को, श्री अछरातीत भरतार ॥६॥',
      en: 'Pruthvi / Bhu Lok is the Karma-Bhumi where souls awaken (Jagni). Karma moves the Jiva upward or downward among the 14 Lokas, while Tartam awakens the soul to its eternal home, Paramdham.'
    },
    ksharUpper: {
      ref: 'Virat Pat Darshan · Urdhva Lokas (Satya → Bhuvar) · Naimittik & Prakrit Pralay',
      hi: 'इन सार में कई सत सुख, सो मैं निरने करूँ निरधार ।\nए सुख देऊँ ब्रह्मसृष्ट को, तो मैं अंगना नार ॥५॥',
      en: 'The upper Lokas (Bhuvar, Svar, Mahar, Jan, Tap, Satya) reward virtuous Karma and Tapasya, yet still dissolve in Naimittik or Prakrit Pralay — only Paramdham is eternal (Baka).'
    },
    ksharLower: {
      ref: 'Virat Pat Darshan · Adho Lokas (Atal → Patal) & +1 Sheshshayi Narayan',
      hi: 'माया खेल सब फना है, बका धाम निज वतन ।',
      en: 'The seven subterranean Lokas (Atal, Vital, Sutal, Talatal, Mahatal, Rasatal, Patal) rest above Sheshshayi Narayan on the cosmic ocean — magnificent yet perishable realms within Kshar.'
    },
    lok1Satya: {
      ref: 'Mahamati Sukti [041] · Virat Pat · 1. Satya Lok (Crown of Kshar)',
      hi: 'इन सार में कई सत सुख, सो मैं निरने करूँ निरधार ।',
      en: 'Even Satya Lok of Brahma, Vishnu, and Mahesh dissolves in Prakrit Pralay; Sadguru awakens the soul to distinguish this perishable height from the imperishable Abode.'
    },
    lok2Tap: {
      ref: 'Mahamati Sukti [003] & [007] · 2. Tap Lok (Austerity & Inner Purity)',
      hi: 'तप और साधना से मन शुद्ध होता है, पर परमधाम केवल निज प्रेम से मिलता है ।',
      en: 'If your inner-self is not clean and pure, mere outward discipline cannot realize the Lord; until you master your own mind, the Supreme remains veiled.'
    },
    lok3Jan: {
      ref: 'Mahamati Sukti [001] & [067] · 3. Jan Lok (Sanakadi Wisdom)',
      hi: 'आत्म-पहचान बिना पूर्णब्रह्म की प्राप्ति नहीं होती ।',
      en: 'It is necessary to recognize your own self; to fathom the ocean of the world and Bhagwat, only the key of Tartam Mantra is adequate.'
    },
    lok4Mahar: {
      ref: 'Mahamati Sukti [013] & [015] · 4. Mahar Lok (Court of Dharma)',
      hi: 'सदा स्मरण रखो कि प्रभु बाल्यकाल से वृद्धावस्था तक तुम्हें देख रहे हैं ।',
      en: 'Inculcate noble attributes and renounce immoral deeds; always keep in mind that the Lord observes every deed from childhood to old age.'
    },
    lok5Svar: {
      ref: 'Mahamati Sukti [014] & [048] · 5. Svar Lok (Indrapuri & Naimittik Pralay)',
      hi: 'क्षणिक ब्रह्माण्ड के खेल को देखकर तुरंत परमधाम की ओर सुरत लगाओ ।',
      en: 'Overcome the fleeting attractions of heavenly and worldly pleasures; Svar Lok dissolves at Naimittik Pralay, so turn toward the eternal Supreme Abode.'
    },
    lok6Bhuvar: {
      ref: 'Mahamati Sukti [064] & [068] · 6. Bhuvar Lok (Pitrs & Ancestors)',
      hi: 'सद्गुरु से पूछो कि इस संसार से जाने के बाद आत्मा कहाँ निवास करती है ?',
      en: 'Inquire from your Sadguru where the soul dwells after leaving the world — who are you, where have you come from, and where is your real home?'
    },
    lok8Atal: {
      ref: 'Mahamati Sukti [006] & [024] · 8. Atal Lok (Balasura & 96 Maya Powers)',
      hi: 'प्रभु और तुम्हारे बीच माया का पर्दा तुम्हारी ही रचना है ।',
      en: 'The curtain of delusion (Maya) between the Lord and yourself is your own creation; only with the Lord’s grace and protection can we transcend illusion.'
    },
    lok9Vital: {
      ref: 'Mahamati Sukti [005] & [057] · 9. Vital Lok (Hatakeshwar & Golden Hataki)',
      hi: 'तुम स्वयं प्रभु से दूर हो, प्रभु तुमसे दूर नहीं हैं ।',
      en: 'Even amidst rivers of gold, you yourself keep away from the Lord; He is never away from you and is attained only through pure devotion.'
    },
    lok10Sutal: {
      ref: 'Mahamati Sukti [052] & [045] · 10. Sutal Lok (King Mahabali’s Surrender)',
      hi: 'अहंकार और अभिमान त्यागकर प्रभु के चरणों में समर्पण ही सच्ची भक्ति है ।',
      en: 'Renounce ego and arrogance; like King Bali’s complete surrender before Vamana, when the soul’s sight connects to the Lord, true submission awakens.'
    },
    lok11Talatal: {
      ref: 'Mahamati Sukti [032] & [033] · 11. Talatal Lok (Mayasura’s Hall of Illusions)',
      hi: 'सत्य स्वप्न को देख सकता है, पर स्वप्न सत्य को नहीं देख सकता ।',
      en: 'The truth can visualize the dream, but a dream cannot visualize the truth — Maya Sabha’s dazzling illusions cannot quench the soul’s thirst without a Sadguru.'
    },
    lok12Mahatal: {
      ref: 'Mahamati Sukti [059] & [025] · 12. Mahatal Lok (Kadru’s Nagas)',
      hi: 'प्रेम में रमी हुई आत्मा अग्नि, शस्त्र या नाग से भयभीत नहीं होती ।',
      en: 'The beloved soul anchored in divine love fears neither fire, spear, lion, nor serpent; by the Lord’s mercy all inner foes lose their strength.'
    },
    lok13Rasatal: {
      ref: 'Mahamati Sukti [037] & [044] · 13. Rasatal Lok (Nivatakavachas & Daityas)',
      hi: 'जीवात्मा सांसारिक कर्मों में बंधकर अंत में अपने ही कर्मों को दोष देती है ।',
      en: 'By feeding anger and egoistic pride, souls bind themselves in lower realms; extinguish the fires of attachment and arrogance to rise free.'
    },
    lok14Patal: {
      ref: 'Mahamati Sukti [010] & [030] · 14. Patal Lok (Jewel-Lit Nagalok of Vasuki)',
      hi: 'माया के गहन संसार से मुक्ति के लिए पूर्णब्रह्म से प्रार्थना करो ।',
      en: 'Though jewel-lit Nagalok glows beneath the earth, pray to the Supreme Lord for release from the delusive world — inside this body resides an ocean-like soul.'
    },
    lok15Shesh: {
      ref: 'Mahamati Sukti [040] & [009] · +1 Base: Sheshshayi Narayan',
      hi: 'सदा युगल स्वरूप (श्री राज-श्यामाजी) के पावन चरणों से जुड़े रहो ।',
      en: 'Sheshshayi Narayan upholds the entire 14-Lok Brahmanda from beneath Patal; anchor your heart at the sacred feet of the Eternal Divine Couple beyond all oceans.'
    },
    meherSagar: {
      ref: 'Granth Sagar · Meher Sagar (8th Ocean, PDF p. 1240 · 15 Prakaran · 1,128 Chaupais)',
      hi: 'और सागर जो मेहेर का, सो सोभा अति लेत ।\nलेहेरें आवें मेहर सागर, खूबी सुख समेत ॥१॥\nहुकम मेहेर के हाथ में, जोस मेहेर के अंग ।\nइस्क आवे मेहेर से, बेसक इलम तिन संग ॥२॥',
      en: 'And the Ocean of Meher — its glory is beyond measure. Command (Hukum), zeal (Josh), divine love (Ishq), and doubt-free knowledge (Beshak Ilam) all flow from Meher.'
    }
  };

  // Authentic Verbatim Mahamati Prannathji Suktis (from 400-suktis-english-part1.txt, Shri Prannath Mission)
  const MAHAMATI_SUKTIS = [
    { num: '001', page: 'p.7', text: 'It is necessary to recognise your own-self, without this the Supreme Lord cannot be realised.' },
    { num: '002', page: 'p.7', text: 'The human life is meant for achieving the eternity; do not waste it in worthless activities.' },
    { num: '005', page: 'p.7', text: 'You yourself are keeping away from the Lord; He is not away from you.' },
    { num: '006', page: 'p.8', text: 'The curtain of delusion between the Lord and yourself is your own creation.' },
    { num: '009', page: 'p.8', text: 'Always remain attached with the sacred feet of the Divine Couple (Shri Raj-Shyama Ji), you will get purified by it.' },
    { num: '013', page: 'p.8', text: 'Inculcate the noble attributes and renounce immoral deeds.' },
    { num: '017', page: 'p.9', text: 'Neither look backwards, nor care for others, keep yourself focussed on the Supreme Abode.' },
    { num: '027', page: 'p.10', text: 'O my companions, together you listen, get awakened, ponder over it and recognise your Sadguru.' },
    { num: '030', page: 'p.11', text: 'In this point sized physical body, ocean like vast soul resides.' },
    { num: '032', page: 'p.11', text: 'The truth can visualise the dream but vice versa is not possible.' },
    { num: '034', page: 'p.11', text: 'Only a true master (Sadguru) can enable you to distinguish between the illusive world and the Eternal Lord.' },
    { num: '037', page: 'p.12', text: 'The soul keeps tying herself in worldly affairs, ultimately weeps by accusing the actions.' },
    { num: '041', page: 'p.12', text: 'Sadguru is he who can make you comprehend the beyond; distinguish between this perishable and the imperishable Abode, thereby clarifying all doubts of mind.' },
    { num: '048', page: 'p.13', text: 'You must instantly reach the Supreme Abode after viewing momentary play of this universe.' },
    { num: '057', page: 'p.15', text: 'Supreme Lord can be realised only with true devotion.' },
    { num: '064', page: 'p.15', text: 'Enquire from your sadguru, where the soul dwells after leaving the world.' },
    { num: '067', page: 'p.16', text: 'To understand the ocean of this false world and Bhagwat, only the key of Tartam Mantra is adequate.' },
    { num: '068', page: 'p.16', text: 'Who are you, where from you have come and where is your real home? How will you comprehend Shri Krishna? Ponder over all these.' }
  ];

  // All 8 Oceans of Paramdham in exact clockwise order (Ratanpuri Plate 7 verbatim English labels + Meher Sagar)
  const EIGHT_SAGARS = [
    { num: 1, hi: 'नूर सागर', en: 'Noor Sagar', plateLabel: 'DIVINE BRILLIANCE', note: 'Epithet dual reading: Sahebi (spec) vs. महेवी • नूर / Mahevi (Ratanpuri Plate 7).' },
    { num: 2, hi: 'शोभा सागर', en: 'Shobha Sagar', plateLabel: 'DIVINE BEAUTY', note: 'Ocean of eternal radiant splendor and divine beauty.' },
    { num: 3, hi: 'एकता / हद-अदद सागर', en: 'Ekta / Wahadat Sagar', plateLabel: 'ONENESS', note: 'Ocean of non-duality of hearts and indivisible unity.' },
    { num: 4, hi: 'शृंगार सागर', en: 'Singar Sagar', plateLabel: 'SINGAR', note: 'Ocean of divine adornment of Shri Raj Ji & Shri Shyamaji.' },
    { num: 5, hi: 'इश्क सागर', en: 'Ishq Sagar', plateLabel: 'DIVINE LOVE', note: 'Ocean of supreme, unceasing divine love (Ishq).' },
    { num: 6, hi: 'इलम सागर', en: 'Ilam Sagar', plateLabel: 'DIVINE WISDOM', note: 'Ocean of Beshak Ilam (doubt-free divine knowledge).' },
    { num: 7, hi: 'निसबत सागर', en: 'Nisbat Sagar', plateLabel: 'DIVINE RELATION', note: 'Ocean of the eternal original bond between soul and Hak (Sagar pp. 1237–1240).' },
    { num: 8, hi: 'मेहेर सागर', en: 'Meher Sagar', plateLabel: 'DIVINE GRACE', note: '8th & crowning ocean ("सागर आठमा मेहेर का", pp. 1240–1244): source from which Hukum, Josh, Ishq & Ilam flow.' }
  ];

  // All 6 Verified Citation & Label Divergences (virat-pat-ratanpuri-crosscheck-2026-12-23.md)
  // Both documented readings are preserved side-by-side without guessing sacred wording.
  const RATANPURI_DIVERGENCES = [
    {
      id: 'div-satswaroop',
      area: 'Pad I · Sat-Swaroop Citation',
      specReading: 'सु. 5/14',
      plateReading: 'Plate 6 reads खु० ५/१४ (Khulasa), plus कि० ८१/३, सनंध ३८/३३–३४, प्र० हि० ३७/२४',
      matchPrefix: ['ak-sat', 'akshar-sat-swaroop']
    },
    {
      id: 'div-paramdham',
      area: 'Paramdham & 25 Paksha Citation',
      specReading: 'परि. 3/18',
      plateReading: 'Plates 7 & 8 read परि. ३/९८, परि. ३/९१, परि. ४३/६०–६१, खु. १७/९,१२, टी० ३४/१९–२०, सा. १/२७',
      matchPrefix: ['inner-rangmahal', 'inner-akshardham', 'parikrama-']
    },
    {
      id: 'div-noor-sagar',
      area: '8 Sagars · Noor Sagar Epithet',
      specReading: 'Sahebi (Noor Sagar)',
      plateReading: 'Plate 7 reads महेवी • नूर (Mahevi · DIVINE BRILLIANCE)',
      matchPrefix: ['parikrama-7']
    },
    {
      id: 'div-sabalik',
      area: 'Pad III · Sabalik 3rd Bahisht & Akhand Raas',
      specReading: 'Mahamadi Bahisht · प्र. हि. 37/48–49',
      plateReading: 'Plate 4: भौरमयी बहिश्त तीसरी; Plate 5: भांवरी बहिश्त तीसरी · प्र. हिं. ३४/४८–४९, रास ७/१, ८/१०,१३,३४, खु. ५/१२, वृं. मु. ७५/१,१२,२८',
      matchPrefix: ['ak-sab', 'akshar-sabalik']
    },
    {
      id: 'div-avyakrit',
      area: 'Pad IV · Avyakrit Islands, 6th Bahisht & Citation',
      specReading: 'Nitya Vaikunth [Shiv Vaikunth] · Malkuti · प्र. हि. 24/12',
      plateReading: 'Plate 3 (B&W): शिव लोक; Plate 9 (Color): नित्य वैकुंठ · both read मत्स्युती बहिश्त · प्र. हिं. ३४/१२, २९/६०, ३७/५६, ३७/२४, कि. ६५/१०',
      matchPrefix: ['ak-avy', 'akshar-avyakrit']
    },
    {
      id: 'div-kshar',
      area: 'Kshar Purush · Footer Citations',
      specReading: 'Gita 9/25',
      plateReading: 'Plate 1 reads गीता १/२५ + क. हिं. २८/१९, २४/११, प्र. हि. ३७/२३–२४, ३५/१०, २९/१६, ३४/१०, संनंध ५/४०, सिं. ७/५, पुराण संहिता २४/२८–२९, माहेश्वर तन्त्र २०/२७, वृं. मु. ७२/१३–२९; ७३/१०–२६',
      matchPrefix: ['ks-all', 'ks-apex', 'kshar-purush']
    }
  ];

  function getChaupaiForId(id) {
    if (!id) return REALM_CHAUPAIS.paramdham;
    if (id === 'parikrama-7' || id.includes('sagar')) return REALM_CHAUPAIS.meherSagar;
    if (id.startsWith('ak-sat') || id === 'akshar-sat-swaroop') return REALM_CHAUPAIS.akSatSwaroop;
    if (id.startsWith('ak-keval') || id === 'akshar-keval') return REALM_CHAUPAIS.akKeval;
    if (id.startsWith('ak-sab') || id === 'akshar-sabalik') return REALM_CHAUPAIS.akSabalik;
    if (id.startsWith('ak-avy') || id === 'akshar-avyakrit') return REALM_CHAUPAIS.akAvyakrit;
    if (id.startsWith('ak-') || id.startsWith('akshar-')) return REALM_CHAUPAIS.aksharAll;
    const lokMap = {
      'ks-1-satya': REALM_CHAUPAIS.lok1Satya, 'lok-satya': REALM_CHAUPAIS.lok1Satya,
      'ks-2-tap': REALM_CHAUPAIS.lok2Tap, 'lok-tap': REALM_CHAUPAIS.lok2Tap,
      'ks-3-jan': REALM_CHAUPAIS.lok3Jan, 'lok-jan': REALM_CHAUPAIS.lok3Jan,
      'ks-4-mahar': REALM_CHAUPAIS.lok4Mahar, 'lok-mahar': REALM_CHAUPAIS.lok4Mahar,
      'ks-5-svar': REALM_CHAUPAIS.lok5Svar, 'lok-svar': REALM_CHAUPAIS.lok5Svar,
      'ks-6-bhuvar': REALM_CHAUPAIS.lok6Bhuvar, 'lok-bhuvar': REALM_CHAUPAIS.lok6Bhuvar,
      'ks-7-bhu': REALM_CHAUPAIS.ksharBhu, 'lok-bhu': REALM_CHAUPAIS.ksharBhu,
      'ks-8-atal': REALM_CHAUPAIS.lok8Atal, 'lok-atal': REALM_CHAUPAIS.lok8Atal,
      'ks-9-vital': REALM_CHAUPAIS.lok9Vital, 'lok-vital': REALM_CHAUPAIS.lok9Vital,
      'ks-10-sutal': REALM_CHAUPAIS.lok10Sutal, 'lok-sutal': REALM_CHAUPAIS.lok10Sutal,
      'ks-11-talatal': REALM_CHAUPAIS.lok11Talatal, 'lok-talatal': REALM_CHAUPAIS.lok11Talatal,
      'ks-12-mahatal': REALM_CHAUPAIS.lok12Mahatal, 'lok-mahatal': REALM_CHAUPAIS.lok12Mahatal,
      'ks-13-rasatal': REALM_CHAUPAIS.lok13Rasatal, 'lok-rasatal': REALM_CHAUPAIS.lok13Rasatal,
      'ks-14-patal': REALM_CHAUPAIS.lok14Patal, 'lok-patal': REALM_CHAUPAIS.lok14Patal,
      'ks-15-narayan': REALM_CHAUPAIS.lok15Shesh, 'kshar-sheshshayi': REALM_CHAUPAIS.lok15Shesh
    };
    if (lokMap[id]) return lokMap[id];
    if (id.startsWith('ks-') || id.startsWith('kshar-')) return REALM_CHAUPAIS.ksharAll;
    return REALM_CHAUPAIS.paramdham;
  }

  function getDivergencesForId(id) {
    if (!id) return [];
    return RATANPURI_DIVERGENCES.filter((d) => d.matchPrefix.some((p) => id.startsWith(p)));
  }

  // 12 Chronological Story Arcs of Mahamati Prannathji & Shri Devchandraji (Episodes 1–59 <-> Kuljam Swaroop)
  // Sourced from verified Drive cross-references.md & serial-kuljam-links.md (zero unverified raw OCR!)
  const BEETAK_SERIAL_ARCS = [
    { arc: 1, eps: 'Ep. 1–4', title: 'Cosmos & The Soul’s Seeking', granths: 'Tartam (p. 2) · Prakash · Sagar', pages: 'pp. 2; 87–348; 1148–1244', summary: 'The four eternal questions awaken: Who am I, where did I come from, what is my true form, and where is Sachchidanand Parabrahma found?' },
    { arc: 2, eps: 'Ep. 5–7', title: 'Haridas & Shri Bhagwat Contemplation', granths: 'Granth Raas', pages: 'pp. 2–86', summary: 'Shri Devchandraji’s deep longing through the Shrimad Bhagwat opens the door to the Akhand Raas revelation.' },
    { arc: 3, eps: 'Ep. 8–11', title: 'Tartam Mantra & Jagni (Awakening)', granths: 'Tartam · Prakash · Kirantan', pages: 'pp. 2; 87–348; 565–753', summary: 'Shri Raj Ji bestows the Tartam Mantra — the supreme key distinguishing Kshar, Akshar, and Aksharateet Paramdham.' },
    { arc: 4, eps: 'Ep. 12–15', title: 'Meheraj Thakur (Mahamati) & Arabia Voyage', granths: 'Granth Shatritu', pages: 'pp. 178–201', summary: 'Young Meheraj Thakur’s devotion and trials across the seas deepen viraha (divine longing) for the Beloved.' },
    { arc: 5, eps: 'Ep. 16–18', title: 'Prison Vani Revelation', granths: 'Raas · Prakash · Shatritu', pages: 'pp. 2–348', summary: 'In Jamnagar prison, divine Brahma Vani pours forth directly through Mahamati Prannathji.' },
    { arc: 6, eps: 'Ep. 19–28', title: 'Jagni Travels Across Gujarat & Diu', granths: 'Kalash (Guj/Hin) · Khulasa', pages: 'pp. 202–247; 349–415; 754–841', summary: 'Mahamati awakens Sundarsath souls across Surat, Diu, and Gujarat, revealing the unity of Hindu and Islamic scriptures.' },
    { arc: 7, eps: 'Ep. 29–32', title: 'Haridwar Kumbh Mela Discourse', granths: 'Kirantan · Sanandh · Khulasa', pages: 'pp. 416–841', summary: 'At the Haridwar Kumbh Mela, Mahamati establishes the truth of Aksharateet Parabrahma before assembled scholars.' },
    { arc: 8, eps: 'Ep. 33–37', title: 'Delhi & Emperor Aurangzeb Dialogue', granths: 'Sanandh · Khulasa · Marfat Sagar', pages: 'pp. 416–563; 754–841; 1488–1579', summary: 'Mahamati delivers the message of Haqiqat and scriptural harmony in Delhi through Granth Sanandh.' },
    { arc: 9, eps: 'Ep. 38–44', title: 'Seeking a Dharmic Protector King', granths: 'Sagar (Nisbat & Meher) · Khilvat', pages: 'pp. 842–933; 1148–1244', summary: 'Journeying through Bundelkhand in search of a righteous sovereign who will uphold Dharma and Jagni.' },
    { arc: 10, eps: 'Ep. 44–48', title: 'Maharaja Chhatrasal of Bundelkhand', granths: 'Beetak Historical Chronicle', pages: 'Bundelkhand Meeting', summary: 'Maharaja Chhatrasal meets Mahamati Prannathji, receives divine blessings, and becomes the devoted protector of Panna.' },
    { arc: 11, eps: 'Ep. 49–56', title: 'Panna Dham & Final Granths Revealed', granths: 'Parikarma · Sagar · Singar · Sindhi · Marfat · Qyamatnama', pages: 'pp. 754–1644', summary: 'In sacred Panna (Padmavati Puri), the complete map of Paramdham (Parikarma, Sagar, Singar) and Qyamatnama are revealed.' },
    { arc: 12, eps: 'Ep. 57–59', title: 'Compilation of Shri Kuljam Swaroop Sahib', granths: 'All 14 Granths (18,758 Verses)', pages: 'pp. 2–1644', summary: 'All 14 Granths of Brahma Vani are enshrined together as Shri Kuljam Swaroop Sahib — the eternal living guide to Paramdham.' }
  ];

  global.BrahmaVaniData = {
    TARTAM_VERSES,
    KULJAM_GLOSSARY,
    REALM_CHAUPAIS,
    MAHAMATI_SUKTIS,
    EIGHT_SAGARS,
    RATANPURI_DIVERGENCES,
    BEETAK_SERIAL_ARCS,
    getChaupaiForId,
    getDivergencesForId
  };
})(window);
