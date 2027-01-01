/* ============================================================================
 * Virat Pat Darshan — Grounded 4-Tier Cosmology Dataset & Ratanpuri Cross-Check
 * Authoritative Sources:
 *   - virat-pat-3d-spec-v2.md (Master 4-tier architecture & coordinates)
 *   - virat-pat-ratanpuri-crosscheck.md (6 verified divergences & 9 plates)
 *   - Srimad Bhagavatam (Canto 5, Ch. 16–25; Canto 12, Ch. 4 & 11) for classical
 *     Puranic details of the 14 Lokas, Saptadweepa, & Ananta-Sankarshan
 * Strictly read-only governance. Disputed readings preserved verbatim side-by-side.
 * ============================================================================ */
(function (global) {
  'use strict';

  const DIVERGENCES = [
    {
      id: 'div_sat_swaroop',
      nodeKey: 'sat_swaroop',
      area: 'Sat-Swaroop Citation',
      specReading: 'सु. 5/14',
      plateReading: 'Plate 6 (F Satswroop.jpg): खु० ५/१४ (Khulasa), plus कि० ८१/३, सनंध ३८/३३, ३४, प्र० हि० ३७/२४',
      note: 'Verify सु. vs खु. (likely Devanagari transcription slip). Both readings preserved.'
    },
    {
      id: 'div_paramdham_cit',
      nodeKey: 'paramdham',
      area: 'Paramdham Citation',
      specReading: 'परि. 3/18, 34/19–20, 43/60–61',
      plateReading: 'Plates 7 & 8 (G/H Paramdham): परि. ३/९८, परि. ३/९१, टी० ३४/१९–२०, परि. ४३/६०–६१, खु. १७/९,१२, खुलासा १६/८३, सा. १/२७',
      note: 'Plates 7 & 8 read परि. ३/९८ & ३/९१; verify परि. 3/18 vs 3/98.'
    },
    {
      id: 'div_noor_epithet',
      nodeKey: 'paramdham',
      area: 'Noor Sagar Epithet',
      specReading: 'Sahebi (Divine Brilliance)',
      plateReading: 'Plate 7 (G Paramdham.jpg): महेवी • नूर (Mahevi)',
      note: 'Verify Sahebi vs Mahevi in Kuljam Swaroop; both shown side-by-side.'
    },
    {
      id: 'div_sabalik_bahisht',
      nodeKey: 'sabalik',
      area: 'Sabalik 3rd Bahisht & Akhand Raas Citation',
      specReading: 'Mahamadi Bahisht · प्र. हि. 37/48,49',
      plateReading: 'Plate 4 (Color): भौरमयी बहिश्त तीसरी (सीधी अब्बल की) · Plate 5 (B&W): भांवरी बहिश्त तीसरी (अब्बल की) · Both cite प्र. हिं. ३४/४८, ४९, श्री रास ७/१, ८/१०, १३, ३४, खु. ५/१२, वृं. मु. ७५/१, १२, २८',
      note: 'Alternate Bahisht spellings and प्र. हि. 34 vs 37 preserved side-by-side.'
    },
    {
      id: 'div_avyakrit_islands',
      nodeKey: 'avyakrit',
      area: 'Avyakrit 4 Islands, 6th Bahisht & Citation',
      specReading: 'Nitya Vaikunth [B&W: Shiv Vaikunth] · Malkuti · प्र. हि. 24/12',
      plateReading: 'Plate 3 (B&W): शिव लोक (Shiv Lok) · Plate 9 (Color): नित्य वैकुंठ · Both read मत्स्युती बहिश्त छठवीं (तीसरी अब्बल की) · Cite प्र. हिं. ३४/१२, २९/६०, ३७/५६, ३७/२४, कि. ६५/१०, वृं. मु. ७१/२, ७२/५, ७२/११',
      note: 'Verify मत्स्युती vs Malkuti, शिव लोक vs Shiv Vaikunth, and प्र. हि. 24/12 vs 34/12.'
    },
    {
      id: 'div_kshar_footer',
      nodeKey: 'lok14',
      area: 'Kshar Footer Citation & Extras',
      specReading: 'Gita 9/25',
      plateReading: 'Plate 1 (Color): गीता १/२५ (possible misprint/blur) + क. हिं. २८/१९, २४/११, प्र. हि. ३७/२३–२४, ३५/१०, २९/१६, ३४/१०, संनंध ५/४०, सिं. ७/५, पुराण संहिता २४/२८–२९, माहेश्वर तन्त्र २०/२७, वृं. मु. ७२/१३–२९; ७३/१०–२६',
      note: 'Verify Gita 9/25 vs 1/25; complete Kuljam, Puran & Tantra citations attached.'
    }
  ];

  const ANTAHKARANA_MAPS = {
    plate: {
      label: 'Traditional Virat Pat Plate',
      citation: 'Plate 6 (F Satswroop.jpg) · प्र. हि. 37/24, Katha, Mundaka, Gita',
      sat_swaroop: 'Ahankar (Ego · Sat + Chit + Anand)',
      keval: 'Buddhi (Intellect · Anand)',
      sabalik: 'Chitta (Conscious Memory · Chit)',
      avyakrit: 'Man (Mind · Sat)'
    },
    pranami: {
      label: 'pranami.org (Virat Darshan)',
      citation: 'pranami.org/other-scriptures/virat',
      sat_swaroop: 'Mind (Man)',
      keval: 'Intellect (Buddhi)',
      sabalik: 'Chitta',
      avyakrit: 'Ego (Ahankar)'
    }
  };

  const OCEANS = [
    { id: 'sagar_noor', num: 1, name: 'Noor', meaning: 'Divine Brilliance · Sahebi [Plate 7: महेवी / Mahevi]', color: 0xE2E8F0 },
    { id: 'sagar_neer', num: 2, name: 'Neer', meaning: 'Divine Beauty', color: 0x38BDF8 },
    { id: 'sagar_ksheer', num: 3, name: 'Ksheer', meaning: 'Oneness (Wahidat)', color: 0xBAE6FD },
    { id: 'sagar_dadhi', num: 4, name: 'Dadhi', meaning: 'Singaar', color: 0x7DD3FC },
    { id: 'sagar_ghrit', num: 5, name: 'Ghrit', meaning: 'Divine Love (Ishq)', color: 0x93C5FD },
    { id: 'sagar_madhu', num: 6, name: 'Madhu', meaning: 'Divine Wisdom (Ilm)', color: 0x60A5FA },
    { id: 'sagar_ras', num: 7, name: 'Ras', meaning: 'Divine Relation (Nisbat)', color: 0x818CF8 },
    { id: 'sagar_meher', num: 8, name: 'Meher / Sarvaras', meaning: 'Divine Grace (Kripa)', color: 0x38BDF8 }
  ];

  const LOK_LIST = [
    { name: 'Satya', y: -15, rx: 14.2, rz: 10.6, key: 'satya', note: 'Tripartite crown: Brahma in Brahmapuri, Vishnu in Vaikunth Dham, Mahesh in Shivpuri' },
    { name: 'Tap', y: -21, rx: 15.6, rz: 11.6, key: 'lok_tap', note: 'Tapasvis & Vairaja ascetics absorbed in austerity; untouched by Naimittik Pralay' },
    { name: 'Jan', y: -27, rx: 17.0, rz: 12.6, key: 'lok_jan', note: 'Brahma’s four mind-born sons — Sanakadi (Sanaka, Sanandana, Sanatana, Sanat-kumara)' },
    { name: 'Mahar', y: -33, rx: 18.4, rz: 13.5, key: 'lok_mahar', note: 'Dharmaraj’s city, celestial ganas & great rishis; refuge above Svarga during Kalpa’s end' },
    { name: 'Svar', y: -39, rx: 19.8, rz: 14.4, key: 'lok_svar', note: 'Indrapuri (Amaravati) of the Devas — dissolved at the end of Brahma’s day in Naimittik Pralay' },
    { name: 'Bhuvar', y: -45, rx: 21.0, rz: 15.2, key: 'lok_bhuvar', note: 'Intermediate atmospheric plane of Pitrs (ancestors), Siddhas & Charanas; swept in Naimittik Pralay' },
    { name: 'Bhu', y: -51, rx: 22.6, rz: 16.2, key: 'bhu', gold: true, note: 'Earth / Mrityulok — Nitya Pralay · Saptadweepa (7 concentric continents & 7 oceans around Mt. Meru)' },
    { name: 'Atal', y: -57, rx: 21.2, rz: 15.3, key: 'lok_atal', note: '1st Bila-svarga — Balasura (son of Maya), creator of 96 mystic illusions & intoxicating enchantments' },
    { name: 'Vital', y: -63, rx: 19.8, rz: 14.4, key: 'lok_vital', note: '2nd Bila-svarga — Hatakeshwar Mahadev (Lord Shiva & Bhavani) & the golden Hataki River' },
    { name: 'Sutal', y: -69, rx: 18.3, rz: 13.4, key: 'lok_sutal', note: '3rd Bila-svarga — Righteous King Bali’s opulent kingdom guarded eternally by Lord Vamana' },
    { name: 'Talatal', y: -75, rx: 16.8, rz: 12.3, key: 'lok_talatal', note: '4th Bila-svarga — Mayasura, master architect of Tripura & lord of arcane fortresses and alchemy' },
    { name: 'Mahatal', y: -81, rx: 15.2, rz: 11.2, key: 'lok_mahatal', note: '5th Bila-svarga — Many-hooded Nagas born of Kadru (Kuhaka, Takshaka, Kaliya, Sushena)' },
    { name: 'Rasatal', y: -87, rx: 13.5, rz: 10.0, key: 'lok_rasatal', note: '6th Bila-svarga — Fierce Daitya & Danava clans: Nivatakavachas, Panis, Kaleyas & Hiranyapuravasis' },
    { name: 'Patal', y: -95, rx: 11.6, rz: 8.6, key: 'lok_patal', note: '7th Bila-svarga — Jewel-lit Nagalok of Vasuki, Shankha, Kulika & Mahashankha above Sheshshayi Narayan' }
  ];

  // 11 Registered Reference Plates: 4 Traditional Color + 3 Traditional B&W Architectural Blueprints + 4 Schematic Blueprints
  const REFERENCE_PLATES = [
    // 4 Traditional Color Plates (Nijanand / Ratanpuri)
    {
      id: 'trad-paramdham',
      category: 'Traditional Color Plate',
      title: 'Traditional Plate · श्री पूर्णब्रह्म अक्षरातीत का परमधाम',
      file: './plates/plate-trad-paramdham.jpg',
      caption: 'Original Nijanand / Ratanpuri Plate 7 (G Paramdham.jpg): 8 Oceans & 8 Lands, Rangmahal, Akshardham + 4 Chandni Chowks, Yamuna Ji (Bat Pul, Paat-Ghat, Kel Pul, 7 Ghats, Hindole in Vans), and 7 Vans. Reads महेवी • नूर and cites परि. ३/९८, ३४/१९–२०, ३/९१, ४३/६०–६१.'
    },
    {
      id: 'trad-keval-sabalik',
      category: 'Traditional Color Plate',
      title: 'Traditional Plate · श्री सबलिक ब्रह्म तथा श्री केवल ब्रह्म',
      file: './plates/plate-trad-keval-sabalik.jpg',
      caption: 'Original Ratanpuri Plate 4 (D Keval or Sablik brahm.jpg): Keval Brahma golden Simhasan & Paramdham reflection, Sabalik emerald lotus lake (भौरमयी बहिश्त तीसरी · सीधी अब्बल की), Akhand Raas, Braj Lila, and Chidananda Lahari + Shivakalyani Shakti.'
    },
    {
      id: 'trad-avyakrit',
      category: 'Traditional Color Plate',
      title: 'Traditional Plate · अव्याकृत ब्रह्म (चतुष्पाद · 7 स्तर)',
      file: './plates/plate-trad-avyakrit.jpg',
      caption: 'Original Ratanpuri Plate 9 (ca Avyakrut 1.jpg): 7 planes of Avyakrit Brahma — Raas & Braj reflections, 4 Islands (reading नित्य वैकुंठ & मत्स्युती बहिश्त छठवीं), Sumangala Shakti (Avaran/Vikshep), 7-band rainbow Voids & 5 Shaktis, Kaal-Niranjan, Par & Apar Pranav.'
    },
    {
      id: 'trad-kshar',
      category: 'Traditional Color Plate',
      title: 'Traditional Plate · क्षरपुरुष (महाविष्णु · अष्ट आवरण · लोक ब्रह्माण्ड)',
      file: './plates/plate-trad-kshar-purush.jpg',
      caption: 'Original Ratanpuri Plate 1 (A Kshar Purush-1.jpg): Mahavishnu, Chaturvyuha, Anek Brahmand, Sansar Vriksha, Two-Bird Tree, 7 Voids, Mahatattva, 4 Vedas, Ashta Avaran, all 14 Lokas (incl. Saptadweepa Bhu), and Sheshshayi Narayan.'
    },

    // 3 Traditional B&W Architectural Blueprints (Ratanpuri Plates 8, 6, 5)
    {
      id: 'bw-paramdham',
      category: 'Traditional B&W Blueprint',
      title: 'B&W Architectural Blueprint · श्री पूर्ण ब्रह्म अक्षरातीत तथा अक्षर ब्रह्म का परमधाम',
      file: './plates/plate-bw-paramdham.jpg',
      caption: 'Ratanpuri Plate 8 (H paramdham.jpg): High-contrast architectural line blueprint of 25 Paksha Paramdham, 8 alternating Oceans & Land Sections, Rangmahal (North), Akshardham with 4 Chandni Chowks (South), Pukhraj Pahad → Yamunaji → Hauj Kausar, Manik Pahad & Vans. Cites परि० ३/९८, ३/९१, ४३/६०–६१, खु० १७/९,१२, खुलासा १६/८३, टी० ३४/१९–२०, सा० १/२७.'
    },
    {
      id: 'bw-satswaroop',
      category: 'Traditional B&W Blueprint',
      title: 'B&W Architectural Blueprint · श्री अक्षर ब्रह्म का सत्स्वरूप',
      file: './plates/plate-bw-satswaroop.jpg',
      caption: 'Ratanpuri Plate 6 (F Satswroop.jpg): Authoritative B&W plate of Akshar Brahma Pad I (Sat-Swaroop) — Turiyatit / Nirmal Chetan (1st Akhir) & Mahakaran / Ishwari Srishti (2nd Akhir) — carrying the Antahkarana footnote (Sat-Swaroop=Ahankar, Keval=Buddhi, Sabalik=Chitta, Avyakrit=Man) and citing खु० ५/१४, कि० ८१/३, सनंध ३८/३३–३४, प्र० हि० ३७/२४, कठो०, मुण्ड०, गीता.'
    },
    {
      id: 'bw-keval-sabalik',
      category: 'Traditional B&W Blueprint',
      title: 'B&W Architectural Blueprint · केवल ब्रह्म का धाम ‘दिव्य ब्रह्मपुर’ व सबलिक ब्रह्म',
      file: './plates/plate-bw-keval-sabalik.jpg',
      caption: 'Ratanpuri Plate 5 (E Keval or Sablik brahm.jpg): Precision B&W blueprint of Divya Brahmapur (Keval Brahma + Anand Yogmaya) and Sabalik Brahma’s 4 layers — reading भांवरी बहिश्त तीसरी (अब्बल की), Akhand Raas, Braj Lila, and confirming Chidananda Lahari (वृं. मु. ७५/२८). Cites वृं. मु. ७५/१, १२, २८, रास ७/१, ८/१०, १३, ३४, खु. ५/१२, प्र. हिं. ३४/४८–४९.'
    },

    // 4 Schematic Technical Blueprints
    {
      id: 'plate-00',
      category: 'Schematic Blueprint',
      title: 'Blueprint 00 · Paramdham & Kshar Overview',
      file: './plates/00-paramdham-kshar-overview-diagram.jpg',
      caption: 'Schematic vertical hierarchy from Aksharateet Paramdham through Akshar Brahma to Kshar 14 Lok.'
    },
    {
      id: 'plate-01',
      category: 'Schematic Blueprint',
      title: 'Blueprint 01 · Aksharateet Paramdham (25 Paksha)',
      file: './plates/01-aksharateet-paramdham-25-paksha.jpg',
      caption: 'Schematic 25 Paksha radial blueprint with alternating 8 Oceans & 8 Land Sections.'
    },
    {
      id: 'plate-02',
      category: 'Schematic Blueprint',
      title: 'Blueprint 02 · Akshar Brahma (Chatushpad Vibhuti)',
      file: './plates/02-akshar-brahma-chatushpad.jpg',
      caption: 'Schematic four-fold vertical hierarchy and 7 nested planes of Avyakrit Brahma.'
    },
    {
      id: 'plate-03',
      category: 'Schematic Blueprint',
      title: 'Blueprint 03 · Kshar Purush, Brahmanda & 14 Lok',
      file: './plates/03-kshar-purush-14-lok.jpg',
      caption: 'Schematic Brahmanda cross-section, Ashta Avaran, 14 Lok stack, and Sheshshayi Narayan.'
    }
  ];

  const NODE_DATA = {
    overview: {
      eyebrow: 'Virat Pat Darshan · Full Cosmology',
      title: 'Kshar · Akshar · Aksharateet',
      gold: false,
      meta: [
        { text: 'Y: −105 to +120', cls: '' },
        { text: '4 Tiers', cls: 'slate' },
        { text: '3 Gold Landmarks', cls: 'gold' }
      ],
      description: 'Authoritative Y-up 3D cosmological stack from <strong>Aksharateet · Paramdham</strong> (25 Paksha · 7 Parikramas) at the crown, through <strong>Akshar Brahma</strong> (Chatushpad Vibhuti — residing within Paramdham, expanded vertically for spatial clarity) and <strong>Kshar Purush</strong> down to the <strong>14 Lok</strong> ovoid and <strong>Sheshshayi Narayan</strong> below Patal. Click any ring, mansion, island, shell, or Lok disc to inspect grounded scriptural details and verified Ratanpuri divergences.',
      features: [
        'Tier 1 (Y = +120, R = 60): 8 Oceans & 8 alternating Land Sections, Rang Mahal (North, 201 facets, 9 storeys + 10th Chandni), Akshardham (South, 4 Chandni Chowks), Pukhraj Pahad → Yamunaji (Bat Pul, Kel Pul, 7 Ghats each side, central Paat-Ghat) → Hauj Kausar.',
        'Tier 2 (Y = +30..+85): Expandable cylinder stack for Sat-Swaroop (2), Keval Brahma, Sabalik Brahma (4), and Avyakrit Brahma (7 nested rings).',
        'Tier 3 (Y = −10..+15): Moh-tattva & Hiranya Garbha → Mahavishnu / Adi Narayan, Chaturvyuha, and 5 concentric coverings (7 Voids → Mahatattva → Gayatri & 4 Vedas → Ashta Avaran → Prakrit Pralay).',
        'Tier 4 (Y = −15..−95): 14 Lok stepped ovoid (Satya tripartite → Bhu in champagne-gold → Patal) + Sheshshayi Narayan base node at Y = −105.'
      ],
      divergences: ['div_paramdham_cit', 'div_kshar_footer'],
      citation: '<strong>Study Note (Plate 1):</strong> “इस को पूर्णरूप से समझने के लिए ‘विराट पट दर्शन ग्रंथ’ का अध्ययन अति आवश्यक है।” · Verified against 9 <code>ratanpuri.in</code> plates & <code>pranami.org</code>.'
    },
    paramdham: {
      eyebrow: 'Tier 1 · Aksharateet',
      title: 'Paramdham · 25 Paksha & 7 Parikramas',
      gold: false,
      meta: [
        { text: 'Y = +120 · R = 60', cls: '' },
        { text: '8 Oceans · 8 Lands', cls: 'slate' }
      ],
      description: 'Supreme imperishable abode of Shri Purna Brahma Aksharateet. Structured as <strong>25 Paksha · 7 Parikramas</strong> within two alternating outer rings: 8 clockwise Oceans (<em>Aath Sagar</em>) alternating with 8 Land Sections (<em>Aath Bhoomi-Jimi</em> — two oceans flank one land section; two land sections flank one ocean).',
      features: [
        '1. Noor — Divine Brilliance (Sahebi [Plate 7: महेवी / Mahevi]) · 2. Neer — Divine Beauty',
        '3. Ksheer — Oneness (Wahidat) · 4. Dadhi — Singaar',
        '5. Ghrit — Divine Love (Ishq) · 6. Madhu — Divine Wisdom (Ilm)',
        '7. Ras — Divine Relation (Nisbat) · 8. Meher / Sarvaras — Divine Grace (Kripa)',
        'Inner nodes: Rang Mahal, Akshardham, Yamunaji, Pukhraj Pahad, Hauj Kausar, Manik Pahad, Paschim Chaugan, Kunj-Nikunj Van, Bado/Madhu/Maha/Taad Van, Forest & Jewel Canals, and 6 Groves.'
      ],
      divergences: ['div_paramdham_cit', 'div_noor_epithet'],
      citation: '<strong>Spec v2:</strong> परि. 3/18, 34/19–20, 43/60–61 · <strong>Ratanpuri Plates 7 &amp; 8:</strong> परि. ३/९८, परि. ३/९१, टी० ३४/१९–२०, परि. ४३/६०–६१, खु. १७/९,१२, खुलासा १६/८३, सा. १/२७.'
    },
    rang_mahal: {
      eyebrow: 'Tier 1 · North Landmark (Gold Reserve)',
      title: 'Rang Mahal · Aksharateet Supreme Abode',
      gold: true,
      meta: [
        { text: 'Y = +120 · North', cls: 'gold' },
        { text: '9 Storeys + 10th Chandni · 201 Facets', cls: 'slate' }
      ],
      description: 'The northern supreme palace of Aksharateet facing Akshardham across Yamunaji. Rises 9 covered storeys plus the open 10th <em>Chandni</em> terrace with 201 facets. Champagne-gold (<code>#D4AF37</code>) trim is reserved strictly for Rang Mahal, Akshardham, and Bhu.',
      features: [
        '9 covered Bhoms + 10th open Akashi Chandni terrace (201 facets).',
        'Key sanctuaries: Mool Milawa, Phool Baag, Noor Baag, and Lal Chabootara.',
        'Open the Detailed Paramdham Atlas link in the top bar to walk inside all 10 Bhoms.'
      ],
      divergences: ['div_paramdham_cit'],
      citation: '<strong>Kuljam Swaroop:</strong> परि. ३/९८ [spec: 3/18], परि. ३४/१९–२०, परि. ४३/६०–६१, खु. १७/९,१२, सा. १/२७.'
    },
    akshardham: {
      eyebrow: 'Tier 1 · South Landmark (Gold Reserve)',
      title: 'Akshardham · 4 Chandni Chowks',
      gold: true,
      meta: [
        { text: 'Y = +120 · South', cls: 'gold' },
        { text: '4 Directional Courtyards', cls: 'slate' }
      ],
      description: 'Akshar Brahma’s Rang Mahal situated on the southern bank facing Rang Mahal across Yamunaji, framed symmetrically by <strong>4 Chandni Chowks</strong> (one on each side: North, East, South, West).',
      features: [
        'Akshar Brahma’s Rang Mahal inside Paramdham (expanded vertically below as Tier 2 for spatial clarity).',
        'Surrounded by 4 luminous Chandni Chowks on all four sides.',
        'Connected to Rang Mahal across Yamunaji via Bat Pul, Paat-Ghat, and Kel Pul.'
      ],
      divergences: ['div_paramdham_cit'],
      citation: '<strong>Ratanpuri Plate 8:</strong> श्री पूर्ण ब्रह्म अक्षरातीत तथा अक्षर ब्रह्म का परमधाम · परि० ३/९८, ३/९१, ४३/६०–६१.'
    },
    yamunaji: {
      eyebrow: 'Tier 1 · Sacred River Axis',
      title: 'Yamunaji · Bat Pul, Kel Pul, 7 Ghats/Side & Paat-Ghat',
      gold: false,
      meta: [
        { text: 'Pukhraj → Hauj Kausar', cls: '' },
        { text: '2 Bridges · 14 Ghats + Paat-Ghat', cls: 'slate' }
      ],
      description: 'Radiant ice-blue river originating from <strong>Pukhraj Pahad</strong>, flowing between Rang Mahal (North) and Akshardham (South), spanned by <strong>Bat Pul</strong> and <strong>Kel Pul</strong> with <strong>7 Ghats on each side</strong> plus the central <strong>Paat-Ghat</strong>, before merging into <strong>Hauj Kausar Talaab</strong>.',
      features: [
        'Source: Pukhraj Pahad (western rise of the river corridor).',
        'Two bridges: Bat Pul and Kel Pul spanning between Rang Mahal and Akshardham.',
        'Ghats: 7 Ghats on the North bank + 7 Ghats on the South bank + central Paat-Ghat.',
        'Terminus: Hauj Kausar Talaab with concentric luminous ripple rings.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plate 7 (G Paramdham):</strong> Pukhraj Pahar → Yamunaji (Bat Pul, Paat-Ghat, Kel Pul, 7 Ghats each) → Houz Kousar.'
    },
    paramdham_vans: {
      eyebrow: 'Tier 1 · Peaks, Courtyards & Groves',
      title: 'Manik Pahad, Paschim Chaugan, Vans & 6 Groves',
      gold: false,
      meta: [
        { text: 'Y = +120', cls: '' },
        { text: '6 Groves · 5 Vans · Canals', cls: 'slate' }
      ],
      description: 'Remaining inner Paramdham geographical landmarks rendered strictly in cool ice-blue, slate, and silver geometry (zero green/olive per Design System).',
      features: [
        'Peaks & Plaza: Pukhraj Pahad, Manik Pahad, and Paschim Chaugan.',
        'Groves (6): Amrit Van, Jambu Van, Narangi Van, Anar Van, Limbui Van, and Kel Van.',
        'Vans & Canals: Kunj-Nikunj Van, Bado · Madhu · Maha · Taad Van, and Forest & Jewel Canals.'
      ],
      divergences: [],
      citation: '<strong>Paramdham Patdarshan &amp; Virat Pat Plate 7/8:</strong> 25 Paksha complete inner geography.'
    },
    sat_swaroop: {
      eyebrow: 'Tier 2 · Akshar Brahma · Pad I',
      title: 'Sat-Swaroop · Turiyatit & Mahakaran (2 Layers)',
      gold: false,
      meta: [
        { text: 'Y = +79 to +85', cls: '' },
        { text: 'Sat + Chit + Anand · 1st & 2nd Akhir', cls: 'slate' }
      ],
      dynamicAntahkarana: 'sat_swaroop',
      description: 'Uppermost pillar of Akshar Brahma’s <em>Chatushpad Vibhuti</em>, holding <strong>Sat + Chit + Anand</strong> in undivided serene brilliance across two transcendent planes. Directly reflects Aksharateet’s imperishable radiance into the lower pads of Akshar Brahma while granting supreme liberation beyond perishable time.',
      features: [
        'Layer 1 — Turiyatit / Nirmal Chetan: 1st Bahisht of Akhir; supreme station of Kaal-srishti liberation beyond all cosmic cycles.',
        'Layer 2 — Mahakaran: 2nd Bahisht of Akhir; Ishwari Srishti (Spec: सु. 5/14 · Plate 6: खु० ५/१४ [Khulasa]).',
        'Antahkarana mapping: Traditional Plate 6 (F Satswroop.jpg) = Ahankar (Ego · Sat+Chit+Anand) · pranami.org = Mind (Man).'
      ],
      divergences: ['div_sat_swaroop'],
      citation: '<strong>Spec v2:</strong> सु. 5/14, प्र. हि. 37/24 · <strong>Ratanpuri Plate 6 (F Satswroop):</strong> कि० ८१/३, सनंध ३८/३३, ३४, खु० ५/१४, प्र० हि० ३७/२४, कठो०, मुण्ड०, गीता.'
    },
    keval: {
      eyebrow: 'Tier 2 · Akshar Brahma · Pad II',
      title: 'Keval Brahma · Divya Brahmapur & Anand Yogmaya',
      gold: false,
      meta: [
        { text: 'Y = +70', cls: '' },
        { text: 'Buddhi (Intellect · Anand)', cls: 'slate' }
      ],
      dynamicAntahkarana: 'keval',
      description: '<strong>Divya Brahmapur</strong> — the luminous intellect-form (<em>Buddhi</em> reflecting Aksharatit · <em>Anand</em>) of Akshar Brahma, paired with <strong>Anand Yogmaya</strong>. Sustains the radiant reflection of Paramdham, Yamunaji, and the 7 Vans in unbroken bliss.',
      features: [
        'Keval Brahma enthroned in Divya Brahmapur, paired inseparably with Anand Yogmaya (bliss & divine reflection of Paramdham).',
        'Mirrors the celestial architecture of Rang Mahal, Yamunaji, and Paramdham’s groves without distortion.',
        'Consistently mapped to Buddhi (Intellect · Anand) across both Traditional Virat Pat Plates 5–6 and pranami.org.'
      ],
      divergences: [],
      citation: '<strong>Ratanpuri Plate 5 (E Keval or Sablik brahm):</strong> केवल ब्रह्म का धाम ‘दिव्य ब्रह्मपुर’ · प्र. हि. 37/24.'
    },
    sabalik: {
      eyebrow: 'Tier 2 · Akshar Brahma · Pad III',
      title: 'Sabalik Brahma (4 Layers · Chitta)',
      gold: false,
      meta: [
        { text: 'Y = +54 to +63', cls: '' },
        { text: 'Chitta (Conscious Memory · Chit)', cls: 'slate' }
      ],
      dynamicAntahkarana: 'sabalik',
      description: 'The four-layered <em>Chitta</em> (conscious memory · <em>Chit</em>, holding original <strong>Eternal Goloka</strong>) pillar of Akshar Brahma, unfolding from the emerald lotus lake of the <strong>3rd Bahisht of Abbal</strong> through the eternal <strong>Akhand Raas</strong> and <strong>Braj Lila</strong> down to the subtle wave of <strong>Chidananda Lahari</strong> and <strong>Shivakalyani Shakti</strong>.',
      features: [
        'Layer 1 — 3rd Bahisht of Abbal: Spec: Mahamadi Bahisht · Plate 4 (Color): भौरमयी बहिश्त तीसरी (सीधी अब्बल की) · Plate 5 (B&W): भांवरी बहिश्त तीसरी (अब्बल की).',
        'Layer 2 — Mahakaran: Eternal Akhand Raas Moonlit Mandala (4th of Abbal; Spec: प्र. हि. 37/48,49 · Plates 4–5: प्र. हिं. ३४/४८, ४९).',
        'Layer 3 — Karan: Eternal Braj Lila Meadow & Kadamba Groves (5th of Abbal).',
        'Layer 4 — Sukshma: Chidananda Lahari (वृं. मु. ७५/२८) + Shivakalyani Shakti (with Avyakrit Layer 1 serving as Sabalik’s Gross/Sthula plane).'
      ],
      divergences: ['div_sabalik_bahisht'],
      citation: '<strong>Plates 4 &amp; 5:</strong> श्री रास ७/१, ८/१०, १३, ३४; खु. ५/१२; प्र. हिं. ३४/४८, ४९ [spec: 37/48,49]; वृं. मु. ७५/१, १२, २८.'
    },
    avyakrit: {
      eyebrow: 'Tier 2 · Akshar Brahma · Pad IV',
      title: 'Avyakrit Brahma (7 Nested Planes)',
      gold: false,
      meta: [
        { text: 'Y = +30 to +50', cls: '' },
        { text: '7 Nested Rings · 4 Islands · 7 Voids', cls: 'slate' }
      ],
      dynamicAntahkarana: 'avyakrit',
      description: 'Seven nested architectural planes bridging Sabalik Brahma down to the threshold of Kshar Purush. Mapped to <em>Man</em> (Mind · <em>Sat</em>) on Traditional Plate 6 and to <em>Ego</em> (Ahankar) on <code>pranami.org</code>. Click any ring or island node to inspect its plane and verified plate readings.',
      features: [
        '1. Mahakaran (Turiyatit): Raas Lila reflection (प्र. हि. 29/60, 37/55 [Plates 3/9: 37/56]); explicitly the Gross (Sthula) plane of Sabalik.',
        '2. Shuddha Karan: Braj Lila reflection (प्र. हि. 37/54; Vishnu directed Lakshmi to Brajmandal/Goloka).',
        '3. Shuddha Sukshma: 4 Islands — Vishnu Lok, Nitya Vaikunth [Plate 3 B&W: शिव लोक (Shiv Lok); alternate: Shiv Vaikunth], Shwet Dweep, Pushkar Dweep; Adi Narayan’s highest station; 6th Bahisht (Spec: Malkuti · Plates 3/9: मत्स्युती बहिश्त छठवीं, तीसरी अब्बल की).',
        '4. Shuddha Sthula: Sumangala Shakti (Sadrupa Maya descending from Sabalik into Avyakrit’s Pure-Gross, distinct from Kshar Purush Yogmaya) flanked by Avaran & Vikshep; liberation of bal-swaroop devotees (Chaitanya Mahaprabhu, Madhusudan Saraswati, Narsi Mehta, Vallabhacharya) & sages/saints (Vishnu, Shiva, Sanakadi, Shukdev, Kabir ji; Spec: प्र. हि. 24/12 · Plates 3/9: प्र. हिं. ३४/१२).',
        '5. Karan: 7 Voids with 5 Shaktis (Vastavi, Anirvachaniya, Unmuni, Tuchchha, Shivakalyani); 7th Bahisht (Maharshis, 3rd of Akhir).',
        '6. Sukshma: Kaal-Niranjan (Adhyatma, Adhidaiv, Adhibhut) — Kshar’s Mahatattva reflects this.',
        '7. Sthula: Par Pranav Brahma (Jnana-maya, Gayatri & 5 Vedas, 8th Bahisht, 4th of Akhir) & Apar Pranav Brahma (Ajnana-maya, Rohini Shakti).'
      ],
      divergences: ['div_avyakrit_islands'],
      citation: '<strong>Plates 3 &amp; 9 (C Avyakrit / ca Avyakrut 1):</strong> प्र. हिं. २९/६०, ३७/५६, ३७/२४, ३४/१२ [spec: 24/12]; कि. ६५/१०; वृं. मु. ७१/२, ७२/५, ७२/११.'
    },
    kshar_purush: {
      eyebrow: 'Tier 3 · Kshar Purush',
      title: 'Origin, Chaturvyuha & 5 Concentric Coverings',
      gold: false,
      meta: [
        { text: 'Y = −10 to +15', cls: '' },
        { text: '5 Rings · Ashta Avaran (8)', cls: 'slate' }
      ],
      description: 'Perishable cosmic origin dome emerging beneath Apar Pranav and Rohini Shakti: <strong>Moh-tattva</strong> &amp; <strong>Hiranya Garbha</strong> → <strong>Mahavishnu / Adi Narayan</strong> (<em>Mahapralay</em>, <em>Ekoham Bahusyam</em>), orbited by the four-fold <strong>Chaturvyuha</strong> and enclosed by 5 concentric cosmic coverings. Governed by <strong>Lord Brahma’s 100-year cosmic lifespan (311.04 trillion human years · 36,000 Kalpas · 36 million Chaturyugas)</strong>, every Kshar Brahmanda undergoes partial dissolution (<em>Naimittik Pralay</em>) every 4.32 billion-year Kalpa and complete dissolution &amp; rebirth (<em>Prakritik Mahapralay</em>) at 100 Brahma years — while ultimately arising and dissolving within <strong>Avyakrit Akshar Brahma’s</strong> dream-cycle (<em>Swapna</em>).',
      features: [
        'Cosmic Time Limit & Cycles (Brahma’s Lifespan): 1 Chaturyuga = 4.32M yrs (Satya 1.728M · Treta 1.296M · Dvapara 864K · Kali 432K) · 14 Manvantaras (71 Chaturyugas each) = 1 Kalpa (1,000 Chaturyugas = 4.32B yrs → Naimittik Pralay) · 36,000 Kalpas (100 Brahma Years) = 311.04 trillion yrs → Prakritik Mahapralay & cosmic rebirth.',
        'Current Cosmic Position: 51st year of the current Brahma (2nd Parardha), 1st day (Shveta-Varaha Kalpa), 7th Manvantara (Vaivasvata), 28th Chaturyuga, Kali Yuga.',
        'Ultimate Limit (Pranami Tartam Sagar): Kshar Purush is the transient dream-creation (Swapna / Mauj) of Avyakrit Akshar Brahma; in Atyantika Mahapralay, countless Brahma cycles dissolve back into Akshar while Aksharateet Paramdham remains eternal.',
        'Chaturvyuha (भा. 12/11/21): Vasudev, Sankarshan, Pradyumna, Aniruddha.',
        'Ring 1 (Innermost): 7 Voids (causal) · Ring 2: Mahatattva (Vidya, Mahavidya, Sumana — subtle, reflecting Avyakrit’s Kaal-Niranjan).',
        'Ring 3: Gayatri & 4 Vedas (gross) · Ring 4: Ashta Avaran (8 coverings: earth, water, fire, air, space, mind, intellect, ego).',
        'Ring 5 (Outer Shell): Prakrit Pralay cosmic shell dissolving the entire Brahmanda at the end of Brahma’s 100-year lifespan.',
        'Context: Countless universes (Anek Brahmand), Two-Bird Tree metaphor (Jiva & Atma), and inverted Sansar Vriksha (Gita 15/1).'
      ],
      divergences: ['div_kshar_footer'],
      citation: '<strong>Plates 1 &amp; 2 (Kshar Purush):</strong> भा. १२/११/२१, क. हिं. २८/१९, २४/११, प्र. हि. ३७/२३–२४, ३५/१०, २९/१६, ३४/१०, संनंध ५/४०, सिं. ७/५, पुराण संहिता २४/२८–२९, माहेश्वर तन्त्र २०/२७, वृं. मु. ७२/१३–२९; ७३/१०–२६.'
    },
    lok14: {
      eyebrow: 'Tier 4 · Kshar · One Brahmanda',
      title: '14 Lok Stepped Ovoid & Sheshshayi Narayan',
      gold: false,
      meta: [
        { text: 'Y = −15 to −95', cls: '' },
        { text: '7 Upper · 7 Lower · Narayan Y = −105', cls: 'slate' }
      ],
      description: 'Fourteen stacked planetary planes (<em>Chaturdasha-loka</em>) descending from tripartite <strong>Satya Lok</strong> through champagne-gold <strong>Bhu</strong> (<em>Mrityulok</em> · <em>Saptadweepa</em>) and the seven subterranean <em>Bila-svarga</em> realms down to jewel-lit <strong>Patal</strong>, upheld from below by the separate base node <strong>Sheshshayi Narayan</strong> at <code>Y = −105</code>.',
      features: [
        'Upper 7 (Urdhva): Satya (Brahmapuri, Vaikunth Dham, Shivpuri), Tap (Tapasvis), Jan (Sanakadi), Mahar (Dharmaraj & ganas), Svar (Indrapuri · Naimittik Pralay), Bhuvar (Pitrs), Bhu (Saptadweepa · Nitya Pralay).',
        'Lower 7 (Adho / Bila-svarga): Atal (Balasura), Vital (Hatakeshwar Mahadev & Hataki River), Sutal (King Bali & Vamana), Talatal (Mayasura), Mahatal (Kadru’s Nagas), Rasatal (Nivatakavachas & Daityas), Patal (Vasuki, Shankha, Kulika Nagalok).',
        'Base Node (Y = −105): Sheshshayi Narayan (Ananta-Shesha, manifested from Sankarshan of the Chaturvyuha).'
      ],
      divergences: ['div_kshar_footer'],
      citation: '<strong>Spec v2 Footer:</strong> Gita 9/25 · <strong>Plate 1 (A Kshar Purush-1):</strong> गीता १/२५ [verify 9/25 vs 1/25] + full Kuljam/Puran/Tantra catalogue · <strong>Bhagavatam:</strong> Canto 5, Ch. 16–25.'
    },
    satya: {
      eyebrow: 'Tier 4 · Lok 1 of 14 (Crown · Urdhva)',
      title: '1. Satya Lok · Tripartite Abode of Brahma, Vishnu & Mahesh',
      gold: false,
      meta: [
        { text: 'Y = −15', cls: '' },
        { text: '3 Sectors · Survives Naimittik Pralay', cls: 'slate' }
      ],
      description: 'Supreme crown of the 14-Lok Brahmanda resting directly beneath the Kshar Purush cosmic dome, divided cleanly into three luminous realms of the cosmic Trimurti: <strong>Brahmapuri</strong> (Lord Brahma, Creator), <strong>Vaikunth Dham</strong> (Kshar-level Lord Vishnu, Preserver), and <strong>Shivpuri</strong> (Lord Mahesh / Shiva, Dissolver).',
      features: [
        'Sector 1 — Brahmapuri: Seat of four-faced Lord Brahma, Goddess Saraswati, and perfected Vedic sages.',
        'Sector 2 — Vaikunth Dham: Kshar-level celestial residence of Lord Vishnu (distinct from Nitya Vaikunth in Avyakrit’s Shuddha Sukshma).',
        'Sector 3 — Shivpuri (Kailash): Sovereign sanctuary of Lord Mahesh (Shiva) presiding over cosmic transformation.',
        'Endures untouched across Naimittik Pralay (end of Brahma’s day) and dissolves only in Prakrit / Mahapralay at the close of Brahma’s 100-year lifespan.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Tripartite Satya Lok crown · <strong>Srimad Bhagavatam:</strong> 2.5.39, 12.4.'
    },
    lok_tap: {
      eyebrow: 'Tier 4 · Lok 2 of 14 (Upper · Urdhva)',
      title: '2. Tap Lok · Realm of Perfected Tapasvis',
      gold: false,
      meta: [
        { text: 'Y = −21', cls: '' },
        { text: 'Upper Lok · Survives Naimittik Pralay', cls: 'slate' }
      ],
      description: 'Second highest plane of the Brahmanda, inhabited by radiant <strong>Tapasvis</strong> and <em>Vairaja</em> ascetics perfected through lifelong austerity (<em>tapas</em>), strict celibacy, and unwavering contemplation beyond sensory cravings.',
      features: [
        'Home of austere sages who transcend attachment to the fruits of worldly and heavenly enjoyment.',
        'Remains serene and unburned during Naimittik Pralay when the lower three worlds (Bhu, Bhuvar, Svar) dissolve.',
        'From Tap Lok, sages chant Vedic hymns and contemplate Lord Narayan through Brahma’s cosmic night.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Tap Lok (Tapasvis / ascetics) · <strong>Srimad Bhagavatam:</strong> 2.5.39, 12.4.'
    },
    lok_jan: {
      eyebrow: 'Tier 4 · Lok 3 of 14 (Upper · Urdhva)',
      title: '3. Jan Lok · Abode of the Sanakadi Sages',
      gold: false,
      meta: [
        { text: 'Y = −27', cls: '' },
        { text: 'Upper Lok · Brahma’s Mind-Born Sons', cls: 'slate' }
      ],
      description: 'Luminous upper sanctuary of Lord Brahma’s four mind-born sons — the <strong>Sanakadi</strong> (<em>Sanaka, Sanandana, Sanatana, and Sanat-kumara</em>) — eternal youthful <em>naishthika-brahmacharis</em> wholly absorbed in transcendental wisdom and devotion.',
      features: [
        'Seat of the Four Kumaras (Sanakadi), ever-youthful sages free from worldly passion and decay.',
        'Serves as the safe haven to which elevated rishis of Mahar Lok ascend when heat rises during Naimittik Pralay.',
        'In Virat Pat Darshan, ultimate liberation for Sanakadi and great sages reaches upward into Avyakrit’s Shuddha Sthula (प्र. हि. 24/12 [Plates 3/9: ३४/१२]).'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Jan Lok (Brahma’s mind-born sons / Sanakadi) · <strong>Srimad Bhagavatam:</strong> 2.5.39, 12.4.'
    },
    lok_mahar: {
      eyebrow: 'Tier 4 · Lok 4 of 14 (Upper · Urdhva)',
      title: '4. Mahar Lok · Dharmaraj’s City & Celestial Ganas',
      gold: false,
      meta: [
        { text: 'Y = −33', cls: '' },
        { text: 'Upper Lok · Threshold Above Svarga', cls: 'slate' }
      ],
      description: 'Elevated transitional plane immediately above Svar Lok, containing <strong>Dharmaraj’s city</strong>, celestial <strong>ganas</strong>, and exalted rishis (such as Bhrigu and other prajapatis) who uphold cosmic righteousness (<em>dharma</em>).',
      features: [
        'Virat Pat annotation: Dharmaraj’s city and celestial ganas overseeing cosmic order.',
        'Physically survives the floods of Naimittik Pralay, though intense heat rising from Svar Lok prompts its resident sages to ascend temporarily to Jan Lok.',
        'Marks the cosmic hinge separating the three perishable lower-upper worlds (Bhu, Bhuvar, Svar) from the four enduring higher worlds.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Mahar Lok (Dharmaraj’s city, ganas) · <strong>Srimad Bhagavatam:</strong> 2.5.39, 12.4.'
    },
    lok_svar: {
      eyebrow: 'Tier 4 · Lok 5 of 14 (Upper · Urdhva)',
      title: '5. Svar Lok · Indrapuri (Naimittik Pralay)',
      gold: false,
      meta: [
        { text: 'Y = −39', cls: '' },
        { text: 'Dissolved in Naimittik Pralay', cls: 'slate' }
      ],
      description: 'Golden celestial paradise of <strong>Indrapuri</strong> (Amaravati), governed by <strong>Indra</strong>, king of the Devas, and populated by devatas, gandharvas, apsaras, and pious souls reaping the merits of virtuous karma (<em>Gita 9/25</em>).',
      features: [
        'Splendid capital Indrapuri with celestial gardens, nectar, and luminous aerial courts.',
        'Subject to Naimittik Pralay: at the close of every Kalpa (one day of Brahma, 4.32 billion solar years), Svar, Bhuvar, and Bhu are engulfed by cosmic fire and inundation.',
        'Illustrates the Pranami & Gita teaching (Gita 9/25 [Plate 1: गीता १/२५]) that heavenly enjoyment remains within perishable Kshar.'
      ],
      divergences: ['div_kshar_footer'],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Svar Lok · Indrapuri (Naimittik Pralay) · Gita 9/25 [Plate 1: गीता १/२५].'
    },
    lok_bhuvar: {
      eyebrow: 'Tier 4 · Lok 6 of 14 (Upper · Urdhva)',
      title: '6. Bhuvar Lok · Intermediate Realm of the Pitrs',
      gold: false,
      meta: [
        { text: 'Y = −45', cls: '' },
        { text: 'Intermediate Sky · Pitrs & Siddhas', cls: 'slate' }
      ],
      description: 'Atmospheric and astral intermediate sphere spanning between Earth (Bhu) and Heaven (Svar), inhabited by departed <strong>Pitrs</strong> (ancestors), <em>Siddhas</em>, <em>Charanas</em>, <em>Vidyadharas</em>, and <em>Yakshas</em>.',
      features: [
        'Virat Pat annotation: Realm of the Pitrs (ancestors) worshipped through ancestral rites (Gita 9/25).',
        'Bridges the mortal earth-plane below with the solar and celestial orbits of Svar Lok above.',
        'Dissolved alongside Bhu and Svar during Naimittik Pralay at the close of Brahma’s day.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Bhuvar Lok (Pitrs / ancestors) · <strong>Srimad Bhagavatam:</strong> 2.5.38, 5.24.'
    },
    bhu: {
      eyebrow: 'Tier 4 · Lok 7 of 14 (Gold Reserve · Center)',
      title: '7. Bhu Lok · Earth / Mrityulok (Saptadweepa)',
      gold: true,
      meta: [
        { text: 'Y = −51', cls: 'gold' },
        { text: 'Nitya Pralay · 7 Continents & 7 Oceans', cls: 'slate' }
      ],
      description: 'The mortal terrestrial plane (<em>Mrityulok</em>) anchoring the exact waist of the 14-Lok Brahmanda between the 7 upper and 7 lower worlds. Marked with champagne-gold (<code>#D4AF37</code>) as the pivotal field of karma and spiritual awakening, structured as the classical <strong>Saptadweepa</strong>: <strong>7 concentric continents</strong> around golden <strong>Mount Meru</strong> separated by <strong>7 concentric oceans</strong>.',
      features: [
        '7 Concentric Continents (Saptadweepa): Jambudweepa (with Mt. Meru & Bharata-varsha), Plaksha, Shalmali, Kusha, Krauncha, Shaka, and Pushkara (bounded by Lokaloka mountain).',
        '7 Concentric Oceans (Sapta-samudra): Lavana (salt), Ikshu (sugarcane juice), Sura (wine), Ghrita (clarified butter), Ksheera (milk), Dadhi (curd-whey), and Shuddhodaka (pure sweet water).',
        'Subject to Nitya Pralay (continuous daily dissolution of mortal bodies) and Naimittik Pralay at Kalpa’s end.',
        'One of strictly three champagne-gold landmarks in the Virat Pat 3D system alongside Rang Mahal and Akshardham.'
      ],
      divergences: ['div_kshar_footer'],
      citation: '<strong>Spec v2:</strong> Gita 9/25 [Plate 1: गीता १/२५] · <strong>Srimad Bhagavatam:</strong> Canto 5, Ch. 1 &amp; 16–20 (Saptadweepa).'
    },
    lok_atal: {
      eyebrow: 'Tier 4 · Lok 8 of 14 (Lower · Bila-svarga 1)',
      title: '8. Atal Lok · Realm of Balasura',
      gold: false,
      meta: [
        { text: 'Y = −57', cls: '' },
        { text: 'Lower Lok (Adho) · 1st Bila-svarga', cls: 'slate' }
      ],
      description: 'First of the seven opulent subterranean realms (<em>Bila-svarga</em>) beneath Bhu, ruled by the formidable demon <strong>Balasura</strong> (Bala, son of Maya), master of ninety-six mystic illusions (<em>maya</em>).',
      features: [
        'Ruled by Balasura, whose mystic yawn manifests three classes of enchanting women and intoxicating potions.',
        'Those who partake of Atala’s intoxicating elixir become overwhelmed with pride and sensory potency, forgetting all spiritual aspiration.',
        'Like all seven Bila-svarga realms, its material opulence rivals heaven yet remains locked inside perishable darkness.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Atal (Balasura) · <strong>Srimad Bhagavatam:</strong> 5.24.16.'
    },
    lok_vital: {
      eyebrow: 'Tier 4 · Lok 9 of 14 (Lower · Bila-svarga 2)',
      title: '9. Vital Lok · Hatakeshwar Mahadev & Hataki River',
      gold: false,
      meta: [
        { text: 'Y = −63', cls: '' },
        { text: 'Lower Lok (Adho) · 2nd Bila-svarga', cls: 'slate' }
      ],
      description: 'Second subterranean realm, where <strong>Lord Shiva</strong> presides in his radiant form as <strong>Hatakeshwar Mahadev</strong> alongside Goddess <strong>Bhavani</strong>, attended by his celestial <em>bhuta-ganas</em>, blessing the realm with the golden <strong>Hataki River</strong>.',
      features: [
        'Presiding Deity: Hatakeshwar Mahadev (Shiva) with Bhavani, generating the creative potency of the realm.',
        'The sacred Hataki River flows here; fire consumes its waters and exhales luminous Hataka gold.',
        'Inhabitants adorn themselves in ornaments forged from brilliant Hataka gold amid gleaming subterranean halls.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Vital (Hatakeshwar Mahadev) · <strong>Srimad Bhagavatam:</strong> 5.24.17.'
    },
    lok_sutal: {
      eyebrow: 'Tier 4 · Lok 10 of 14 (Lower · Bila-svarga 3)',
      title: '10. Sutal Lok · Righteous Kingdom of King Bali',
      gold: false,
      meta: [
        { text: 'Y = −69', cls: '' },
        { text: 'Lower Lok (Adho) · 3rd Bila-svarga', cls: 'slate' }
      ],
      description: 'Third and most celebrated subterranean realm, the verdant, jewel-built empire of the pious Asura emperor <strong>King Bali</strong> (Mahabali), grandson of Prahlada, granted to him directly by <strong>Lord Vamana</strong> after his supreme surrender.',
      features: [
        'Ruled by King Bali, whose devotion and generosity surpassed the opulence of Indra’s heaven.',
        'Lord Vamana (Vishnu’s dwarf incarnation) stands eternally at Bali’s palace gate with club in hand as his divine doorkeeper and protector.',
        'Surpasses Svarga in splendor, free from anxiety and blessed by the direct presence of the Lord.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Sutal (King Bali) · <strong>Srimad Bhagavatam:</strong> 5.24.18–27.'
    },
    lok_talatal: {
      eyebrow: 'Tier 4 · Lok 11 of 14 (Lower · Bila-svarga 4)',
      title: '11. Talatal Lok · Citadels of Mayasura',
      gold: false,
      meta: [
        { text: 'Y = −75', cls: '' },
        { text: 'Lower Lok (Adho) · 4th Bila-svarga', cls: 'slate' }
      ],
      description: 'Fourth subterranean realm, the architectural stronghold of <strong>Mayasura</strong> (Maya Danava), supreme master of illusion, alchemy, and celestial fortification who crafted the legendary three flying cities (<em>Tripura</em>).',
      features: [
        'Governed by Mayasura, celebrated master of sorcery (maya-vidya) and cosmic engineering among the Danavas.',
        'Although Lord Shiva (Tripurari) destroyed Tripura for the welfare of the three worlds, Shiva graciously granted Mayasura protection over Talatala.',
        'Filled with labyrinthine subterranean fortresses, illusory gardens, and arcane workshops.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Talatal (Mayasura) · <strong>Srimad Bhagavatam:</strong> 5.24.28.'
    },
    lok_mahatal: {
      eyebrow: 'Tier 4 · Lok 12 of 14 (Lower · Bila-svarga 5)',
      title: '12. Mahatal Lok · Abode of Kadru’s Many-Hooded Nagas',
      gold: false,
      meta: [
        { text: 'Y = −81', cls: '' },
        { text: 'Lower Lok (Adho) · 5th Bila-svarga', cls: 'slate' }
      ],
      description: 'Fifth subterranean realm, a vast crystalline expanse inhabited by the wrathful, many-hooded <strong>Nagas born of Kadru</strong> (wife of sage Kashyapa), led by mighty serpent chieftains such as <strong>Kuhaka, Takshaka, Kaliya, and Sushena</strong>.',
      features: [
        'Inhabited by multi-hooded Nagas (descendants of Kadru) living in opulent subterranean palaces with their families.',
        'Despite great sensory enjoyment, the Nagas dwell in perpetual dread of Garuda, the eagle vehicle of Lord Vishnu.',
        'Marked by winding jewel-lit corridors and serpent sanctuaries.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Mahatal (Nagas born of Kadru) · <strong>Srimad Bhagavatam:</strong> 5.24.29.'
    },
    lok_rasatal: {
      eyebrow: 'Tier 4 · Lok 13 of 14 (Lower · Bila-svarga 6)',
      title: '13. Rasatal Lok · Nivatakavachas & Daitya Clans',
      gold: false,
      meta: [
        { text: 'Y = −87', cls: '' },
        { text: 'Lower Lok (Adho) · 6th Bila-svarga', cls: 'slate' }
      ],
      description: 'Sixth subterranean realm, deep cavern-strongholds of fierce <strong>Daitya</strong> and <strong>Danava</strong> warrior lineages — the invincible-armored <strong>Nivatakavachas</strong>, <strong>Panis</strong>, <strong>Kaleyas</strong>, and <strong>Hiranyapuravasis</strong> — perpetual adversaries of the Devas.',
      features: [
        'Home of the Nivatakavachas, Panis, Kaleyas, and Hiranyapuravasis, renowned for formidable martial might and armor.',
        'Though ferocious from birth, their pride is broken by Lord Vishnu’s Sudarshana chakra and the Vedic mantra-hymns chanted by Sarama, messenger of Indra.',
        'They dwell concealed like serpents within deep subterranean caverns.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Rasatal (Nivatakavachas &amp; daityas) · <strong>Srimad Bhagavatam:</strong> 5.24.30.'
    },
    lok_patal: {
      eyebrow: 'Tier 4 · Lok 14 of 14 (Lower · Bila-svarga 7)',
      title: '14. Patal Lok · Jewel-Lit Nagalok (Vasuki, Shankha, Kulika)',
      gold: false,
      meta: [
        { text: 'Y = −95', cls: '' },
        { text: 'Lowest of 14 Lokas · Nagaloka', cls: 'slate' }
      ],
      description: 'Seventh and deepest subterranean plane of the 14-Lok Brahmanda — sovereign <strong>Nagaloka</strong>, ruled by great multi-hooded serpent kings <strong>Vasuki</strong>, <strong>Shankha</strong>, <strong>Kulika</strong>, <em>Mahashankha</em>, <em>Shweta</em>, <em>Dhananjaya</em>, and <em>Dhritarashtra</em>.',
      features: [
        'Untouched by sunlight, Patal is bathed in dazzling prismatic radiance emitted by priceless crest-gems (nagamanis) set upon the serpents’ vast hoods.',
        'Sovereign seat of Vasuki, Shankha, Kulika, and elder Naga monarchs.',
        'Rests directly above the cosmic foundation node of Sheshshayi Narayan (30,000 yojanas below Patal in Bhagavatam 5.25).'
      ],
      divergences: ['div_kshar_footer'],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Patal (Vasuki, Shankha, Kulika Nagalok) · <strong>Srimad Bhagavatam:</strong> 5.24.31.'
    },
    narayan: {
      eyebrow: 'Tier 4 · +1 Foundation Base Node',
      title: '+1. Sheshshayi Narayan (from Sankarshan)',
      gold: false,
      meta: [
        { text: 'Y = −105', cls: '' },
        { text: 'Below Patal (Y = −95) · Chaturvyuha Sankarshan', cls: 'slate' }
      ],
      description: 'Separate foundational realm positioned distinctly below Patal along the vertical cosmic axis (30,000 <em>yojanas</em> beneath Patal in <em>Srimad Bhagavatam</em> 5.25). Manifested from <strong>Sankarshan</strong> of the Chaturvyuha (<code>भा. 12/11/21</code>), <strong>Ananta-Shesha / Sheshshayi Narayan</strong> effortlessly sustains all 14 planetary tiers upon His countless hoods like a single mustard seed.',
      features: [
        'Distinctly separated below Patal (Y = −105 vs Y = −95) as the +1 cosmic anchor of the 14-Lok Brahmanda.',
        'Manifested from Sankarshan — presiding lord of cosmic ego (ahamkara) and stabilizing support of the universe.',
        'Worshipped reverently by Lord Shiva and glorified eternally by sage Narada and celestial assemblies.',
        'At the close of each Kalpa, the fire of Naimittik Pralay issues forth as Rudra-fire from Sankarshan’s mouth.'
      ],
      divergences: [],
      citation: '<strong>Virat Pat Spec v2 &amp; Plates 1–2:</strong> Sheshshayi Narayan from Sankarshan (भा. १२/११/२१) · <strong>Srimad Bhagavatam:</strong> Canto 5, Ch. 25.'
    }
  };

  // ===========================================================================
  // ZONE_DESCRIPTIONS — Rich live educational entries for Realm Explorer Panel
  // Keyed by exact zone IDs across Enter Akshar (11) & Enter Kshar 14+1 (17)
  // ===========================================================================
  const ZONE_DESCRIPTIONS = {
    // ── AKSHAR BRAHMA (11 Zones) ──────────────────────────────────────────────
    'ak-all': {
      title: 'Akshar Brahma · Chatushpad Vibhuti (All 4 Pads)',
      subtitle: 'Tier 2 · Imperishable Four-Fold Cosmic Pillar (Residing Within Paramdham)',
      description: 'The complete Chatushpad Vibhuti (four-pillared glory) of Akshar Brahma — eternally seated within Akshardham inside Paramdham, expanded vertically here for spatial clarity. Descends seamlessly from undivided Sat-Swaroop (Pad I) through Keval Brahma’s Divya Brahmapur (Pad II) and Sabalik Brahma’s emerald lotus lake, Akhand Raas & Braj Lila (Pad III) down to Avyakrit Brahma’s seven nested planes (Pad IV) bridging into Kshar Purush.',
      highlights: [
        '4 Pillars: Pad I Sat-Swaroop (2 layers) · Pad II Keval Brahma (Divya Brahmapur) · Pad III Sabalik Brahma (4 layers) · Pad IV Avyakrit Brahma (7 layers)',
        'Traditional Plate 6 (F Satswroop.jpg) Antahkarana mapping: Sat-Swaroop = Ahankar (Sat+Chit+Anand), Keval = Buddhi (Anand), Sabalik = Chitta (Chit), Avyakrit = Man (Sat)',
        'pranami.org alternate Antahkarana mapping swaps Sat-Swaroop = Mind (Man) and Avyakrit = Ego (Ahankar) — toggleable in Virat Pat Refs',
        'Bridges the eternal bliss of Aksharateet Paramdham above with the perishable cosmic projection of Kshar Purush below'
      ],
      citation: 'Virat Pat Spec v2 · Ratanpuri Plates 3–6 & 9 (C Avyakrit, D/E Keval-Sablik, F Satswroop, ca Avyakrut 1) · प्र. हि. 37/24'
    },
    'ak-sat': {
      title: 'Pad I · Sat-Swaroop (Turiyatit & Mahakaran)',
      subtitle: 'Akshar Brahma Crown · 2 Luminous Layers · 1st & 2nd Bahisht of Akhir',
      description: 'The supreme uppermost pillar of Akshar Brahma, holding Sat, Chit, and Anand in tranquil, undivided radiance across two transcendent planes. Turiyatit / Nirmal Chetan forms the 1st Bahisht of Akhir where souls of Kaal-srishti attain liberation beyond time, while Mahakaran forms the 2nd Bahisht of Akhir housing Ishwari Srishti.',
      highlights: [
        'Layer 1 — Turiyatit / Nirmal Chetan: 1st Bahisht of Akhir; supreme liberation of Kaal-srishti',
        'Layer 2 — Mahakaran: 2nd Bahisht of Akhir; Ishwari Srishti',
        'Antahkarana Divergence: Plate 6 maps Sat-Swaroop to Ahankar (Ego · Sat+Chit+Anand); pranami.org maps it to Mind (Man)',
        'Preserved Citation Divergence: Spec reads सु. 5/14 · Ratanpuri Plate 6 (F Satswroop.jpg) reads खु० ५/१४ (Khulasa)'
      ],
      citation: 'Spec: सु. 5/14, प्र. हि. 37/24 · Plate 6 (F Satswroop.jpg): खु० ५/१४, कि० ८१/३, सनंध ३८/३३–३४, प्र० हि० ३७/२४, कठो०, मुण्ड०, गीता'
    },
    'ak-keval': {
      title: 'Pad II · Keval Brahma (Divya Brahmapur)',
      subtitle: 'Golden Simhasan · Buddhi (Intellect · Anand) · Anand Yogmaya',
      description: 'Divya Brahmapur, the crystalline sanctuary of Keval Brahma — the pure intellect-form (Buddhi · Anand) of Akshar Brahma. Enthroned upon the radiant golden Simhasan and paired inseparably with Anand Yogmaya, Keval Brahma holds the pristine, joyous reflection of Aksharateet’s Paramdham, Yamunaji, and the seven Vans.',
      highlights: [
        'Enthroned Keval Brahma paired with Anand Yogmaya sustaining unbroken divine bliss',
        'Luminous reflection inlay mirroring Rang Mahal, Yamunaji, and the groves of Paramdham',
        'Mapped identically to Buddhi (Intellect · Anand) across both Traditional Plates 5–6 and pranami.org'
      ],
      citation: 'Ratanpuri Plates 4 & 5 (D/E Keval or Sablik brahm): केवल ब्रह्म का धाम ‘दिव्य ब्रह्मपुर’ · प्र. हि. 37/24'
    },
    'ak-sabalik-lake': {
      title: 'Pad III.1 · Sabalik Emerald Lotus Lake & Waterfall',
      subtitle: 'Sabalik Brahma Layer 1 · Chitta (Conscious Memory) · 3rd Bahisht of Abbal',
      description: 'The uppermost expanse of Sabalik Brahma — the Chitta (conscious memory · Chit) aspect of Akshar Brahma. Traditional Plates 4 and 5 depict a lush, serene lotus lake fed by a cascading sacred waterfall, representing the 3rd Bahisht of Abbal where divine contemplation blossoms effortlessly.',
      highlights: [
        'Emerald lotus lake fed by the luminous waterfall descending from Divya Brahmapur above',
        'Preserved 3rd Bahisht Divergence — Spec: Mahamadi Bahisht · Plate 4 (Color): भौरमयी बहिश्त तीसरी (सीधी अब्बल की) · Plate 5 (B&W): भांवरी बहिश्त तीसरी (अब्बल की)',
        'Chitta (Conscious Memory · Chit) — consistent across both Traditional Plate and pranami.org'
      ],
      citation: 'Ratanpuri Plates 4 & 5 (D/E Keval or Sablik brahm) · खु. ५/१२ · वृं. मु. ७५/१, १२'
    },
    'ak-sabalik-raas': {
      title: 'Pad III.2 · Eternal Akhand Raas Moonlit Mandala',
      subtitle: 'Sabalik Brahma Layer 2 (Mahakaran) · 4th Bahisht of Abbal',
      description: 'The Mahakaran plane of Sabalik Brahma — the 4th Bahisht of Abbal — where the eternal Akhand Raas unfolds beneath luminous moonlight in the Chandni Van. Unlike the fleeting mortal world, this Raas mandala abides imperishably within Akshar’s conscious memory.',
      highlights: [
        'Eternal Akhand Raas (4th Bahisht of Abbal) radiating unbroken spiritual ecstasy',
        'Source of the Raas Lila reflection mirrored downward into Avyakrit Brahma’s Layer 1 (Mahakaran)',
        'Preserved Citation Divergence: Spec cites प्र. हि. 37/48,49 · Plates 4 & 5 both cite प्र. हिं. ३४/४८, ४९'
      ],
      citation: 'Spec: प्र. हि. 37/48,49 · Plates 4 & 5: प्र. हिं. ३४/४८, ४९, श्री रास ७/१, ८/१०, १३, ३४, खु. ५/१२, वृं. मु. ७५/१, १२'
    },
    'ak-sabalik-braj': {
      title: 'Pad III.3 · Braj Lila Meadow & Winding River',
      subtitle: 'Sabalik Brahma Layer 3 (Karan) · 5th Bahisht of Abbal',
      description: 'The Karan (causal) plane of Sabalik Brahma — the 5th Bahisht of Abbal — unfolding as verdant Vrindavan meadows, flowering Kadamba groves, pastoral Vraj pavilions, and a winding turquoise river within Akshar’s conscious memory (Chitta).',
      highlights: [
        'Layer 3 (Karan): Eternal Braj Lila meadow, winding river & Kadamba groves — 5th Bahisht of Abbal',
        'Inscribed Kuljam citation: प्र. हि. 37/48–49 [Plates 4–5: प्र. हिं. ३४/४८, ४९]',
        'Rests directly above Sabalik’s Sukshma plane of Chidananda Lahari & Shivakalyani Shakti'
      ],
      citation: 'Ratanpuri Plates 4 & 5 (D/E Keval or Sablik brahm): प्र. हि. 37/48–49 [३४/४८, ४९] · रास ७/१, ८/१०, १३, ३४ · खु. ५/१२'
    },
    'ak-sabalik-chid': {
      title: 'Pad III.4 · Chidananda Lahari & Shivakalyani Shakti',
      subtitle: 'Sabalik Brahma Layer 4 (Sukshma) · Wave of Conscious Bliss',
      description: 'The Sukshma (subtle) plane of Sabalik Brahma where expanding luminous waves of pure conscious bliss (Chidananda Lahari) radiate around the central sanctuary alongside the blooming pink-lotus shrine of Shivakalyani Shakti.',
      highlights: [
        'Chidananda Lahari — concentric waves of pure consciousness-bliss (वृं. मु. ७५/२८)',
        'Shivakalyani Shakti enthroned on a blooming pink lotus over shimmering eastern waters',
        'Transitions directly downward into Avyakrit Brahma Layer 1 (Mahakaran), which serves as Sabalik’s Gross (Sthula) bridge plane'
      ],
      citation: 'Ratanpuri Plate 5 (E Keval or Sablik brahm): वृं. मु. ७५/२८ · Plate 4 (Color): शिव कल्याणी शक्ति'
    },
    'ak-avy-raas': {
      title: 'Pad IV.1–2 · Avyakrit Sunlit Raas Valley & Goloka',
      subtitle: 'Avyakrit Layers 1 (Mahakaran Bridge) & 2 (Shuddha Karan · Goloka)',
      description: 'The uppermost two planes of Avyakrit Brahma bridging Pad III into Pad IV: Layer 1 (Mahakaran / Turiyatit) mirrors the reflected Raas Lila shown by Vishnu to Rama/Lakshmi and serves explicitly as Sabalik’s Gross (Sthula) plane, while Layer 2 (Shuddha Karan) reveals the verdant Goloka hills and Braj devotion sanctuary of the Veda-Richas.',
      highlights: [
        'Layer 1 (Mahakaran): Reflected Raas Lila — explicitly called the Gross (Sthula) plane of Sabalik Brahma (प्र. हि. 21/60 [Spec: 29/60], 37/55)',
        'Layer 2 (Shuddha Karan): Goloka contemplation & liberation abode of the Veda-Richas (प्र. हि. 37/54)',
        'Antahkarana note: Traditional Plate maps Avyakrit to Man (Mind · प्र. हि. 37/24); pranami.org maps it to Ego (Ahankar)'
      ],
      citation: 'Plates 3 & 9 (C Avyakrit / ca Avyakrut 1): प्र. हिं. २१/६० [२९/६०], ३७/५४–५६, ३७/२४'
    },
    'ak-avy-islands': {
      title: 'Pad IV.1–3 · Avyakrit 4 Island Palaces & Reflections',
      subtitle: 'Avyakrit Layers 1–3 (Mahakaran · Shuddha Karan · Shuddha Sukshma) · 6th Bahisht',
      description: 'Beneath the Raas Lila reflection (Layer 1, Gross plane of Sabalik) and the Braj Lila reflection (Layer 2, where Vishnu directed Lakshmi toward Brajmandal/Goloka), Avyakrit’s Shuddha Sukshma plane opens into four luminous Island Palaces set in a celestial ocean: Vishnu Lok, Nitya Vaikunth, Shwet Dweep, and Pushkar Dweep — the highest station of Adi Narayan and the 6th Bahisht.',
      highlights: [
        '4 Islands: (1) Vishnu Lok · (2) Nitya Vaikunth [Plate 3 B&W: शिव लोक (Shiv Lok); alternate spec note: Shiv Vaikunth] · (3) Shwet Dweep · (4) Pushkar Dweep',
        'Adi Narayan’s highest exalted station inside Akshar Brahma’s fourth pillar',
        'Preserved 6th Bahisht Divergence — Spec: Malkuti (3rd of Abbal) · Plates 3 & 9: मत्स्युती बहिश्त छठवीं (तीसरी अब्बल की)',
        'Upper reflection planes: Raas reflection (प्र. हि. 29/60, 37/55 [Plates 3/9: 37/56]) & Braj reflection (प्र. हि. 37/54)'
      ],
      citation: 'Plates 3 & 9 (C Avyakrit / ca Avyakrut 1): प्र. हिं. २९/६०, ३७/५६, ३७/२४, कि. ६५/१०, वृं. मु. ७१/२, ७२/५, ७२/११'
    },
    'ak-avy-sumangala': {
      title: 'Pad IV.4 · Sumangala Shakti, Avaran & Vikshep',
      subtitle: 'Avyakrit Layer 4 (Shuddha Sthula) · Liberation of Devotees & Sages',
      description: 'The Shuddha Sthula plane of Avyakrit Brahma, crowned by the pavilion of Sumangala Shakti flanked symmetrically by Avaran Shakti (power of veiling) and Vikshep Shakti (power of projection). Serves as the lofty liberation station for exalted bal-swaroop devotees and revered sages and saints.',
      highlights: [
        'Sumangala Shakti flanked by Avaran (veiling) and Vikshep (projecting) cosmic energies',
        'Liberation abode of bal-swaroop devotees: Chaitanya Mahaprabhu, Madhusudan Saraswati, Narsi Mehta, and Vallabhacharya',
        'Liberation station of exalted sages & saints: Vishnu, Shiva, Sanakadi, Shukdev, and Kabir ji',
        'Preserved Citation Divergence: Spec cites प्र. हि. 24/12 · Ratanpuri Plates 3 & 9 cite प्र. हिं. ३४/१२'
      ],
      citation: 'Spec: प्र. हि. 24/12 · Plates 3 & 9 (C Avyakrit / ca Avyakrut 1): प्र. हिं. ३४/१२, कि. ६५/१०, वृं. मु. ७१/२, ७२/५'
    },
    'ak-avy-rainbow': {
      title: 'Pad IV.5 · 7-Band Rainbow Voids & 5 Shaktis',
      subtitle: 'Avyakrit Layer 5 (Karan) · 7th Bahisht (Maharshis · 3rd of Akhir)',
      description: 'The Karan (causal) plane of Avyakrit Brahma, visualized across the traditional plates as a sweeping seven-band iridescent rainbow arch encompassing the 7 Voids governed by 5 subtle Shaktis — the 7th Bahisht (3rd Bahisht of Akhir) attained by realized Maharshis.',
      highlights: [
        '7 Concentric Voids (Shunya) rendered as the seven-band prismatic rainbow arch',
        'Governed by the 5 Shaktis: Vastavi, Anirvachaniya, Unmuni, Tuchchha, and Shivakalyani',
        '7th Bahisht — station of great Maharshis (3rd Bahisht of Akhir; सातवीं बहिश्त, तीसरी आखिर की on Plate 9)',
        'Serves as the causal blueprint reflected downward into Kshar Purush’s innermost 7 Voids ring'
      ],
      citation: 'Virat Pat Spec v2 · Plates 3 & 9 (C Avyakrit / ca Avyakrut 1): सातवीं बहिश्त (तीसरी आखिर की) · वृं. मु. ७२/५, ७२/११'
    },
    'ak-avy-kaal': {
      title: 'Pad IV.6 · Kaal-Niranjan & 3 Medallions',
      subtitle: 'Avyakrit Layer 6 (Sukshma) · Adhyatma · Adhidaiv · Adhibhut',
      description: 'The Sukshma (subtle) alpine horizon of Avyakrit Brahma, seat of Kaal-Niranjan overseeing the threefold cosmic framework of Adhyatma (subjective self), Adhidaiv (presiding cosmic powers), and Adhibhut (material phenomena). Kshar Purush’s Mahatattva reflects directly from this subtle plane.',
      highlights: [
        'Snow-capped alpine ridge & three medallions: Adhyatma, Adhidaiv, and Adhibhut',
        'Direct template from which Kshar Purush’s subtle Mahatattva (Vidya, Mahavidya, Sumana) is reflected',
        'Antahkarana note: Traditional Plate 6 maps Avyakrit to Man (Mind · Sat); pranami.org maps it to Ego (Ahankar)'
      ],
      citation: 'Virat Pat Spec v2 · Plates 3 & 9 (C Avyakrit / ca Avyakrut 1) · प्र. हिं. ३७/२४, वृं. मु. ७२/११'
    },
    'ak-avy-pranav': {
      title: 'Pad IV.7 · Par Pranav & Apar Pranav Twin Lakes',
      subtitle: 'Avyakrit Layer 7 (Sthula) · 8th Bahisht (4th of Akhir) → Threshold of Kshar',
      description: 'The lowest (Sthula / gross) threshold of Avyakrit Brahma, divided into twin sacred lakes: Par Pranav Brahma (Jnana-maya, radiant with Gayatri and the 5 Vedas, constituting the 8th Bahisht / 4th of Akhir) and Apar Pranav Brahma (Ajnana-maya, paired with Rohini Shakti), from which the perishable illusion of Kshar Purush emanates.',
      highlights: [
        'Par Pranav Brahma: Jnana-maya (knowledge-filled), Gayatri & 5 Vedas, 8th Bahisht (आठवीं बहिश्त · चौथी आखिर की)',
        'Apar Pranav Brahma: Ajnana-maya paired with Rohini Shakti — gateway into cosmic delusion',
        'Marks the exact boundary where imperishable Akshar projects downward into Kshar Purush’s Moh-tattva & Hiranya Garbha'
      ],
      citation: 'Virat Pat Spec v2 · Plates 3 & 9 (C Avyakrit / ca Avyakrut 1): आठवीं बहिश्त (चौथी आखिर की) · प्र. हिं. ३७/२४'
    },

    // ── KSHAR PURUSH & 14 + 1 REALMS (17 Zones) ──────────────────────────────
    'ks-all': {
      title: 'Kshar Purush · Brahmanda Realms',
      subtitle: 'Tiers 3 & 4 · Perishable Universe · 5 Coverings, 14 Lokas & Sheshshayi Narayan',
      description: 'The complete perishable cosmic egg (Brahmanda) emanating beneath Apar Pranav: crowned by Moh-tattva, Hiranya Garbha, Mahavishnu / Adi Narayan, and the Chaturvyuha; enclosed in five concentric coverings; housing all 14 planetary tiers from tripartite Satya Lok through Saptadweepa Bhu down to jewel-lit Patal; and anchored below by Sheshshayi Narayan. Kshar Purush is bound by Lord Brahma’s 100-year cosmic lifespan — 311.04 trillion human years spanning 36,000 Kalpas and 36 million Chaturyugas. Every 4.32 billion-year Kalpa (1,000 Chaturyugas, 14 Manvantaras) brings Naimittik Pralay; every 100 Brahma years brings Prakritik Mahapralay, dissolving and rebuilding the entire 14-Lok Brahmanda. We currently stand in Brahma’s 51st year, Shveta-Varaha Kalpa, 7th Manvantara, 28th Chaturyuga, Kali Yuga. Above Brahma, Kshar itself is the dream-play of Avyakrit Akshar Brahma, dissolving completely in Atyantika Mahapralay while eternal Aksharateet Paramdham remains untouched by time.',
      highlights: [
        'Cosmic Time Limit (Brahma’s 100 Years): 1 Chaturyuga = 4.32M yrs · 14 Manvantaras = 1 Kalpa (1,000 Chaturyugas = 4.32B yrs → Naimittik Pralay) · 36,000 Kalpas = 311.04 trillion yrs → Prakritik Mahapralay & rebirth (currently Year 51, 7th Manvantara, 28th Chaturyuga, Kali Yuga)',
        'Ultimate Limit (Akshar’s Dream-Cycle): Countless Brahma lifespans arise and dissolve within Avyakrit Akshar Brahma’s Swapna (dream-play), while Aksharateet Paramdham stands outside time',
        'Apex & Coverings: Mahavishnu, Chaturvyuha (भा. 12/11/21), Anek Brahmand, Two-Bird Tree, Sansar Vriksha (Gita 15/1), & 5 Concentric Coverings',
        '7 Upper Lokas (Urdhva): Satya (3 palaces), Tap, Jan, Mahar, Svar (Naimittik Pralay), Bhuvar, & Bhu (Saptadweepa · Nitya Pralay)',
        '7 Lower Lokas (Bila-svarga): Atal, Vital, Sutal, Talatal, Mahatal, Rasatal, & Patal + 1 Base: Sheshshayi Narayan (from Sankarshan)',
        'Plate 1 Study Note: “इस को पूर्णरूप से समझने के लिए ‘विराट पट दर्शन ग्रंथ’ का अध्ययन अति आवश्यक है।” · Footer: Gita 9/25 [Plate 1: गीता १/२५]'
      ],
      citation: 'Plates 1 & 2 (A/B Kshar Purush): क. हिं. २८/१९, २४/११, प्र. हि. ३७/२३–२४, ३५/१०, २९/१६, ३४/१०, संनंध ५/४०, सिं. ७/५, पुराण संहिता २४/२८–२९, माहेश्वर तन्त्र २०/२७, वृं. मु. ७२/१३–२९; ७३/१०–२६, भा. १२/११/२१, गीता ९/२५ [Plate 1: १/२५]'
    },
    'ks-apex': {
      title: 'Apex · Mahavishnu, Chaturvyuha & 5 Coverings',
      subtitle: 'Tier 3 · Kshar Purush Origin · Anek Brahmand · Sansar Vriksha',
      description: 'Emerging from Moh-tattva and Hiranya Garbha beneath Apar Pranav stands Mahavishnu / Adi Narayan (presiding over Mahapralay and the primal resolve Ekoham Bahusyam), manifested through the four-fold Chaturvyuha. Around this apex expand countless universes (Anek Brahmand), the Upanishadic Two-Bird Tree (Jiva & Atma), the inverted cosmic banyan Sansar Vriksha (Gita 15/1), and five concentric protective coverings.',
      highlights: [
        'Chaturvyuha (भा. 12/11/21): Vasudev, Sankarshan (source of Sheshshayi Narayan), Pradyumna, and Aniruddha',
        '5 Concentric Coverings (inner to outer): (1) 7 Voids (causal) · (2) Mahatattva (Vidya, Mahavidya, Sumana) · (3) Gayatri & 4 Vedas · (4) Ashta Avaran (earth, water, fire, air, space, mind, intellect, ego) · (5) Prakrit Pralay shell',
        'Visual Metaphors on Plate 1: Anek Brahmand (countless universes), Two-Bird Tree (Jiva/Atma), and inverted Sansar Vriksha (Gita 15/1)'
      ],
      citation: 'Plates 1 & 2 (A/B Kshar Purush) · भा. १२/११/२१ · Gita 15/1 · प्र. हि. ३७/२३–२४, ३५/१०, संनंध ५/४०, पुराण संहिता २४/२८–२९'
    },
    'ks-1-satya': {
      title: '1. Satya Lok · Brahmapuri, Vaikunth Dham & Shivpuri',
      subtitle: 'Tier 4 · Lok 1 of 14 (Urdhva Crown) · Tripartite Trimurti Abode',
      description: 'The supreme uppermost plane of the 14-Lok Brahmanda, crowned by three distinct celestial sanctuaries of the cosmic Trimurti: Brahmapuri (Lord Brahma, Creator), Vaikunth Dham (Kshar-level Lord Vishnu, Preserver), and Shivpuri / Kailash (Lord Mahesh / Shiva, Dissolver). Untouched by Naimittik Pralay, Satya Lok dissolves only in Prakrit Pralay at the end of Brahma’s 100-year lifespan.',
      highlights: [
        'Brahmapuri: Seat of four-faced Lord Brahma, Goddess Saraswati, and perfected Vedic sages',
        'Vaikunth Dham: Kshar-level abode of Lord Vishnu (distinct from Nitya Vaikunth in Avyakrit’s Shuddha Sukshma)',
        'Shivpuri (Kailash): Radiant sanctuary of Lord Mahesh (Shiva), master of cosmic dissolution and yoga',
        'Endures intact across Naimittik Pralay (Brahma’s night); dissolves only at Mahapralay / Prakrit Pralay'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 (Kshar Purush) · Srimad Bhagavatam 2.5.39, 12.4'
    },
    'ks-2-tap': {
      title: '2. Tap Lok · Abode of Perfected Tapasvis',
      subtitle: 'Tier 4 · Lok 2 of 14 (Upper · Urdhva) · Realm of Austerity',
      description: 'The second highest realm of the Brahmanda, inhabited by radiant Tapasvis and Vairaja ascetics who have conquered sensory desire through intense austerity (tapas) and unwavering meditation. Remains serene and unharmed during the fires of Naimittik Pralay.',
      highlights: [
        'Inhabited by perfected Tapasvis, renunciates, and Vairaja sages absorbed in spiritual discipline',
        'Situated above Jan Lok and directly below tripartite Satya Lok along the upper cosmic axis',
        'Survives Naimittik Pralay (end of Brahma’s day); sages here chant Vedic hymns through cosmic night'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 2.5.39, 12.4'
    },
    'ks-3-jan': {
      title: '3. Jan Lok · Abode of the Sanakadi Sages',
      subtitle: 'Tier 4 · Lok 3 of 14 (Upper · Urdhva) · Brahma’s Mind-Born Sons',
      description: 'Luminous upper plane inhabited by Lord Brahma’s four mind-born sons — the Sanakadi (Sanaka, Sanandana, Sanatana, and Sanat-kumara) — eternal youthful celibate sages immersed in pure wisdom. Serves as the elevated sanctuary to which rishis from Mahar Lok ascend during Naimittik Pralay.',
      highlights: [
        'Home of the Four Kumaras (Sanakadi): Sanaka, Sanandana, Sanatana, and Sanat-kumara',
        'Completely untouched by the cosmic fires and deluge of Naimittik Pralay',
        'Sanakadi’s higher spiritual liberation is traced in Virat Pat Darshan up to Avyakrit’s Shuddha Sthula (प्र. हि. 24/12 [Plates 3/9: ३४/१२])'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 2.5.39, 12.4'
    },
    'ks-4-mahar': {
      title: '4. Mahar Lok · Dharmaraj’s City & Celestial Ganas',
      subtitle: 'Tier 4 · Lok 4 of 14 (Upper · Urdhva) · Hinge Above Svarga',
      description: 'Elevated realm resting immediately above Svar Lok, home to Dharmaraj’s city, celestial ganas, and great rishis (such as Bhrigu and other prajapatis). Though physically spared by the floods of Naimittik Pralay, scorching heat rising from the three lower worlds compels its sages to ascend temporarily to Jan Lok.',
      highlights: [
        'Virat Pat annotation: Dharmaraj’s city and celestial ganas upholding cosmic law (dharma)',
        'Marks the boundary between the three Kalpa-perishable worlds (Bhu, Bhuvar, Svar) and the four enduring higher worlds',
        'Inhabitants ascend to Jan Lok during the fiery onset of Naimittik Pralay at the close of Brahma’s day'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 2.5.39, 12.4'
    },
    'ks-5-svar': {
      title: '5. Svar Lok · Indrapuri (Naimittik Pralay)',
      subtitle: 'Tier 4 · Lok 5 of 14 (Upper · Urdhva) · Celestial Paradise of the Devas',
      description: 'The golden heavenly kingdom of Indrapuri (Amaravati), governed by Indra, sovereign of the Devas, and populated by devatas, gandharvas, apsaras, and pious souls enjoying the rewards of virtuous karma. Despite its splendor, Svar Lok is swept away every Kalpa (4.32 billion solar years) during Naimittik Pralay.',
      highlights: [
        'Indrapuri — dazzling capital of Indra with Nandana gardens, celestial courts, and nectar',
        'Destroyed in Naimittik Pralay at the close of each day of Brahma (alongside Bhuvar and Bhu)',
        'Scriptural reminder (Gita 9/25 [Plate 1: गीता १/२५]): heavenly enjoyment remains temporary within perishable Kshar'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Gita 9/25 [Plate 1: गीता १/२५] · Srimad Bhagavatam 12.4'
    },
    'ks-6-bhuvar': {
      title: '6. Bhuvar Lok · Intermediate Realm of the Pitrs',
      subtitle: 'Tier 4 · Lok 6 of 14 (Upper · Urdhva) · Atmospheric & Ancestral Plane',
      description: 'The intermediate astral-atmospheric plane stretching between Earth (Bhu) and Heaven (Svar), inhabited by departed Pitrs (ancestors) honored through ancestral offerings, together with Siddhas, Charanas, Vidyadharas, and Yakshas.',
      highlights: [
        'Virat Pat annotation: Abode of the Pitrs (ancestors), referenced in Gita 9/25',
        'Spans the luminous atmospheric expanse between terrestrial Bhu and solar/heavenly Svar',
        'Engulfed alongside Bhu and Svar during Naimittik Pralay when Brahma enters cosmic sleep'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Gita 9/25 · Srimad Bhagavatam 2.5.38'
    },
    'ks-7-bhu': {
      title: '7. Bhu Lok · Earth / Mrityulok (Saptadweepa)',
      subtitle: 'Tier 4 · Lok 7 of 14 (Gold Landmark) · Nitya Pralay · 7 Continents & 7 Oceans',
      description: 'The mortal earthly plane (Mrityulok) poised at the center of the 14-Lok Brahmanda between the seven upper and seven lower worlds. Subject to Nitya Pralay (continuous daily dissolution of mortal beings), Bhu is structured according to Srimad Bhagavatam Canto 5 as Saptadweepa — seven concentric island-continents encircling golden Mount Meru, separated by seven distinct concentric oceans.',
      highlights: [
        '7 Concentric Continents (Saptadweepa): Jambudweepa (center with golden Mt. Meru & Bharata-varsha), Plaksha, Shalmali, Kusha, Krauncha, Shaka, and Pushkara',
        '7 Concentric Oceans (Sapta-samudra): Lavana (salt), Ikshu (sugarcane juice), Sura (wine), Ghrita (clarified butter), Ksheera (milk), Dadhi (curd-whey), and Shuddhodaka (sweet water)',
        'Nitya Pralay: continuous mortal cycle, yet uniquely the karmabhumi where souls awaken toward Aksharateet',
        'Champagne-gold (#D4AF37) landmark alongside Rang Mahal and Akshardham'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Gita 9/25 [Plate 1: गीता १/२५] · Srimad Bhagavatam Canto 5, Ch. 1 & 16–20'
    },
    'ks-8-atal': {
      title: '8. Atal Lok · Balasura’s Realm of Mystic Illusion',
      subtitle: 'Tier 4 · Lok 8 of 14 (Lower · 1st Bila-svarga)',
      description: 'First of the seven subterranean heavenly realms (Bila-svarga) beneath Bhu, ruled by the formidable demon Balasura (Bala, son of Maya), master of ninety-six mystic illusions (maya). Its alluring subterranean palaces and intoxicating potions entrap visitors in overwhelming sensory pride.',
      highlights: [
        'Ruled by Balasura (son of Maya), creator of 96 magical illusions',
        'From his yawn emerge three classes of enchanting women and an intoxicating elixir that breeds boundless sensory pride',
        'Opulent subterranean architecture (Bila-svarga) that surpasses outer appearances yet remains bound in Kshar illusion'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 5.24.16'
    },
    'ks-9-vital': {
      title: '9. Vital Lok · Hatakeshwar Mahadev & Hataki River',
      subtitle: 'Tier 4 · Lok 9 of 14 (Lower · 2nd Bila-svarga)',
      description: 'Second subterranean realm, presided over by Lord Shiva in his luminous form as Hatakeshwar Mahadev alongside Goddess Bhavani and his attendants. Here flows the sacred Hataki River, whose waters fire drinks and transforms into radiant Hataka gold adorning the realm’s inhabitants.',
      highlights: [
        'Presiding Lord: Hatakeshwar Mahadev (Shiva) with Bhavani, revered by subterranean attendants',
        'Sacred Hataki River: fire consumes its currents and exhales pure, gleaming Hataka gold',
        'Inhabitants wear dazzling ornaments forged from Hataka gold amid radiant subterranean sanctuaries'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 5.24.17'
    },
    'ks-10-sutal': {
      title: '10. Sutal Lok · King Bali’s Verdant Kingdom',
      subtitle: 'Tier 4 · Lok 10 of 14 (Lower · 3rd Bila-svarga)',
      description: 'Third and most glorious subterranean realm — the opulent, righteous kingdom of King Bali (Mahabali), grandson of Prahlada. Pleased by Bali’s complete self-surrender during the three-steps sacrifice, Lord Vamana bestowed Sutal upon him (surpassing even Indra’s Svarga) and stands eternally at Bali’s palace gate as his divine guardian.',
      highlights: [
        'Ruled by the pious, generous Asura emperor King Bali (Mahabali)',
        'Lord Vamana (Vishnu) personally stands club-in-hand at Bali’s palace gate as eternal protector',
        'Verdant gardens and golden citadels surpassing Svarga in serenity and splendor'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 5.24.18–27'
    },
    'ks-11-talatal': {
      title: '11. Talatal Lok · Fortresses of Mayasura',
      subtitle: 'Tier 4 · Lok 11 of 14 (Lower · 4th Bila-svarga)',
      description: 'Fourth subterranean realm, governed by Mayasura (Maya Danava), supreme architect of the Asuras and master of sorcery and alchemy who built the three legendary flying cities of Tripura. Though Lord Shiva (Tripurari) destroyed Tripura for cosmic welfare, he graciously granted Mayasura protection over Talatala.',
      highlights: [
        'Domain of Mayasura, master cosmic architect of Tripura and lord of arcane alchemy (maya-vidya)',
        'Protected by Lord Shiva’s grace after the destruction of Tripura',
        'Filled with towering subterranean citadels, illusory halls, and enchanted fortifications'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 5.24.28'
    },
    'ks-12-mahatal': {
      title: '12. Mahatal Lok · Kadru’s Many-Hooded Nagas',
      subtitle: 'Tier 4 · Lok 12 of 14 (Lower · 5th Bila-svarga)',
      description: 'Fifth subterranean realm, a vast jeweled labyrinth inhabited by the powerful, many-hooded Nagas born of Kadru (wife of sage Kashyapa), led by formidable serpent chieftains Kuhaka, Takshaka, Kaliya, and Sushena. Though sporting in immense subterranean luxury, they remain perpetually wary of Garuda.',
      highlights: [
        'Inhabited by multi-hooded Nagas descended from Kadru — Kuhaka, Takshaka, Kaliya, Sushena, and kin',
        'Opulent subterranean palaces and serpent groves filled with material splendor',
        'Residents live in constant vigilance against Garuda, the eagle vehicle of Lord Vishnu'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 5.24.29'
    },
    'ks-13-rasatal': {
      title: '13. Rasatal Lok · Nivatakavachas & Daitya Clans',
      subtitle: 'Tier 4 · Lok 13 of 14 (Lower · 6th Bila-svarga)',
      description: 'Sixth subterranean realm, deep shadowed fortress-caverns housing formidable Daitya and Danava warrior clans — the armored Nivatakavachas, Panis, Kaleyas, and Hiranyapuravasis — ancient foes of the Devas who dwell concealed in serpentine tunnels, humbled only by Lord Vishnu’s chakra and Sarama’s Vedic hymns.',
      highlights: [
        'Stronghold of the Nivatakavachas (clad in impenetrable armor), Panis, Kaleyas, and Hiranyapuravasis',
        'Fierce adversaries of the Devas dwelling within vast subterranean caverns',
        'Their martial pride is quelled by Vishnu’s Sudarshana chakra and the Vedic mantras of Sarama'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 5.24.30'
    },
    'ks-14-patal': {
      title: '14. Patal Lok · Jewel-Lit Nagalok (Vasuki · Shankha · Kulika)',
      subtitle: 'Tier 4 · Lok 14 of 14 (Lowest · 7th Bila-svarga)',
      description: 'The seventh and deepest of the fourteen planetary tiers — sovereign Nagaloka, ruled by the towering multi-hooded serpent monarchs Vasuki, Shankha, Kulika, Mahashankha, Shweta, Dhananjaya, and Dhritarashtra. Untouched by sunlight, Patal glows eternally with dazzling prismatic illumination cast by priceless crest-gems (nagamanis) crowning their hoods.',
      highlights: [
        'Ruled by sovereign Naga kings: Vasuki, Shankha, Kulika, Mahashankha, Shweta, Dhananjaya, and Dhritarashtra',
        'Perpetually illuminated by radiant crest-jewels (nagamanis) embedded on colossal serpent hoods',
        'Lowest tier of the 14-Lok ovoid, poised directly above Sheshshayi Narayan’s cosmic foundation'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · Srimad Bhagavatam 5.24.31'
    },
    'ks-15-narayan': {
      title: '+1 Base · Sheshshayi Narayan (from Sankarshan)',
      subtitle: 'Tier 4 · Separate Foundation Node · 30,000 Yojanas Below Patal',
      description: 'The distinct +1 foundational realm situated beneath Patal along the cosmic axis (30,000 yojanas below Patal in Srimad Bhagavatam 5.25). Manifested from Sankarshan of the Chaturvyuha (भा. 12/11/21), Ananta-Shesha / Sheshshayi Narayan effortlessly upholds all 14 planetary realms upon His countless coiled hoods like a tiny mustard seed.',
      highlights: [
        'Manifested from Sankarshan of the Chaturvyuha (भा. 12/11/21) as the stabilizing anchor of the Brahmanda',
        'Sustains the entire 14-Lok stack effortlessly upon His thousand hoods like a single mustard seed',
        'Revered by Lord Shiva and glorified endlessly by sage Narada and celestial assemblies',
        'Source of the Rudra-fire that initiates Naimittik Pralay at the close of each Kalpa'
      ],
      citation: 'Virat Pat Spec v2 & Plates 1–2 · भा. १२/११/२१ · Srimad Bhagavatam Canto 5, Ch. 25'
    }
  };

  global.ViratPatData = {
    DIVERGENCES,
    ANTAHKARANA_MAPS,
    OCEANS,
    LOK_LIST,
    REFERENCE_PLATES,
    NODE_DATA,
    ZONE_DESCRIPTIONS
  };
})(window);
