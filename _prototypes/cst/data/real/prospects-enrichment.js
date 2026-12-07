/**
 * Wefranch Prospects snapshot, 2026-12-07. The table supplies reported totals
 * and the franchise profile links. The org charts supply names, titles, and
 * the reporting lines listed below. Location records come from the base data.
 */
(function () {
  const brands = {
    "wendys": { name: "Wendy's", publicId: "dzwp" },
    "arbys": { name: "Arby's", publicId: "dqq3" },
    "7-brew": { name: "7 Brew", publicId: "mqpp" },
    "baskin-robbins": { name: "Baskin-Robbins", publicId: "d5y9" },
    "wing-stop": { name: "Wingstop", publicId: "d5v0" },
    "dunkin": { name: "Dunkin'", publicId: "gr3q" },
    "taco-johns": { name: "Taco John's", publicId: "e1xq" },
    "subway": { name: "Subway", publicId: "dnw8" },
    "little-caesar": { name: "Little Caesars", publicId: "dkm9" },
    "charleys-philly-steaks": { name: "Charleys Philly Steaks", publicId: "gxz3" },
    "kfc-non-traditional": { name: "KFC Non-Traditional", publicId: "37r8" },
    "nothing-bundt-cakes": { name: "Nothing Bundt Cakes", publicId: "g07r" },
    "kfc-traditional": { name: "KFC Traditional", publicId: "emoz" },
    "taco-bell-traditional": { name: "Taco Bell Traditional", publicId: "5zkm" },
    "sonic": { name: "Sonic", publicId: "d8xo" },
    "jimmy-johns": { name: "Jimmy John's", publicId: "g09k" },
    "burger-king": { name: "Burger King", publicId: "ev74" },
    "churchs-chicken": { name: "Church's Chicken", publicId: "e7y1" },
    "panera-bread": { name: "Panera Bread", publicId: "g9m0" },
    "buffalo-wild-wings": { name: "Buffalo Wild Wings", publicId: "evml" }
  };

  // Keys are prototype IDs. The hand-maintained Subway examples keep their
  // IDs so existing saved views and links still resolve.
  const updates = {
    yqy8z: { units: 2459, brands: ["wendys", "arbys", "7-brew"] },
    w1oxo: { units: 1332, contacts: 8, brands: ["baskin-robbins"] },
    vvo6: { units: 596, brands: ["arbys"] },
    qxjw: { contacts: 41 },
    emve: { units: 378, brands: ["wing-stop"] },
    "4q68m": { units: 418, contacts: 7, brands: ["7-brew"] },
    "6l687": { units: 324, contacts: 4, brands: ["7-brew"] },
    swplt: { units: 372, contacts: 9, brands: ["dunkin", "wendys", "arbys"] },
    swlvs: {
      units: 376, contacts: 3, brands: ["dunkin", "arbys", "taco-johns"],
      linkedin: "https://www.linkedin.com/company/love's-travel-stops/"
    },
    ll3oq: { units: 176, contacts: 15, brands: ["baskin-robbins"] },
    xrqw: { units: 204, brands: ["arbys"] },
    qxqzn: { units: 227, brands: ["wendys"] },
    gl66: {
      units: 147, contacts: 3,
      brands: ["subway", "little-caesar", "arbys", "baskin-robbins", "charleys-philly-steaks", "kfc-non-traditional"]
    },
    zvlm: { units: 92, brands: ["nothing-bundt-cakes"] },
    yqo3p: { units: 177, brands: ["wendys"] },
    kwknr: { units: 613, brands: ["little-caesar", "wing-stop"] },
    epm6: { units: 131, contacts: 6, brands: ["kfc-traditional", "taco-bell-traditional"] },
    "25n5": { contacts: 4 },
    "02613": { units: 89, contacts: 3, brands: ["wendys"] },
    "8nkko": { units: 97, brands: ["sonic"] },
    "028r": { units: 110, brands: ["subway"] },
    x9mq: { units: 67, contacts: 5, brands: ["subway", "jimmy-johns"] },
    pr1kx: {
      units: 123, contacts: 7, brands: ["burger-king", "kfc-traditional"],
      linkedin: "https://www.linkedin.com/company/mbn-brands/"
    },
    "4qv1m": { units: 149, contacts: 16, brands: ["taco-bell-traditional"] },
    "45po": { units: 47, brands: ["baskin-robbins"] },
    n32rl: { units: 84, contacts: 15, brands: ["baskin-robbins", "churchs-chicken", "nothing-bundt-cakes"] },
    "9oq60": { units: 41, brands: ["baskin-robbins"] },
    "2ov04": { units: 57, brands: ["wing-stop"], linkedin: "https://www.linkedin.com/company/aurify-kingstar/" },
    swcmp: {
      units: 29, brands: ["sonic", "dunkin", "wendys", "panera-bread", "baskin-robbins"],
      linkedin: "https://www.linkedin.com/company/compass-group-north-america"
    },
    swsdx: { units: 32, brands: ["dunkin", "panera-bread", "buffalo-wild-wings", "baskin-robbins"] },
    swjns: { units: 46, contacts: 5, brands: ["dunkin", "burger-king"] }
  };

  // [profile key, name, title, manager profile key]; trailing fields can be absent.
  const additionalContacts = {
    w1oxo: [["jessica-r-horne", "Jessica Horne", "Director of Development", "shoukat-dhanani"]],
    qxjw: [["tom-davis", "Tom Davis", "Director of Construction", "michael-lippert"]],
    "4q68m": [["sam-fiori", "Sam Fiori", "President"]],
    "6l687": [["rick-nader", "Rick Nader", "President"]],
    swplt: [["adam-wright", "Adam Wright", "Chief Executive Officer"]],
    swlvs: [["frank-love", "Frank Love"]],
    ll3oq: [["david-williams", "David Williams", "Chairman", "ann-johnson"]],
    gl66: [["adam-chonko", "Adam Chonko"], ["cynthia-montoya", "Cynthia Montoya"]],
    epm6: [["ron-hindman", "Ron Hindman", "", "ryan-androes"]],
    "25n5": [["al-bilello", "Al Bilello", "", "stuart-cohen"], ["jerico-reyes", "Jerico Reyes", "", "stuart-cohen"]],
    "02613": [["ed-choe", "Ed Choe"]],
    x9mq: [["dominic-depaola", "Dominic Depaola"], ["mathew-miller", "Mathew Miller"], ["timothy-hager", "Timothy Hager"]],
    pr1kx: [
      ["michael-mulcahy", "Michael Mulcahy", "Partner", "kevin-mulcahy"],
      ["austin-byrd", "Austin Byrd", "Front Range Holdings - CEO", "leo-nolan"]
    ],
    "4qv1m": [
      ["deek-vonderhaar", "Deek VonderHaar", "Executive Vice President, Taco Bell", "judd-wishnow"],
      ["jeff-stewart-southpaw", "Jeff Stewart", "Executive Vice President, Dunkin’", "judd-wishnow"],
      ["dan-pellissier", "Dan Pellissier", "Vice President of Real Estate", "judd-wishnow"],
      ["mike-murphy", "Mike Murphy", "Vice President of Construction", "judd-wishnow"],
      ["tracy-pearsall", "Tracy Pearsall", "Vice President of Human Resources", "erica-spector-wishnow"],
      ["helen-cameron", "Helen Cameron", "Chief Administrative Officer", "erica-spector-wishnow"],
      ["steve-sanchioni", "Steve Sanchioni", "Chief Financial Officer", "erica-spector-wishnow"],
      ["austin-hennessey", "Austin Hennessey", "Director of Operations, Taco Bell Louisville", "deek-vonderhaar"],
      ["jesse-moreland", "Jesse Moreland", "Vice President of Operations, Taco Bell Atlanta & Louisiana", "deek-vonderhaar"],
      ["john-poppy", "John Poppy", "Vice President, Taco Bell Ohio", "deek-vonderhaar"],
      ["trevor-nease", "Trevor Nease", "Vice President of Operations, Taco Bell Mid-Atlantic", "deek-vonderhaar"],
      ["brian-reyher", "Brian Reyher", "Vice President of Operations, Dunkin’ East", "jeff-stewart-southpaw"],
      ["devon-fernandez", "Devon Fernandez", "Vice President of Operations, Dunkin’ East", "jeff-stewart-southpaw"]
    ],
    n32rl: [
      ["alana-smith-nothingbundtcakes", "Alana Smith"],
      ["eduardo-ortiz-nothingbundtcakes", "Eduardo Ortiz"],
      ["faisal-raja-nothingbundtcakes", "Faisal Raja"],
      ["haley-delonge-nothingbundtcakes", "Haley DeLonge"],
      ["javed-aswani-nothingbundtcakes", "Javed Aswani"],
      ["rasida-dobani-nothingbundtcakes", "Rasida Dobani"],
      ["ahmed-abouhalawa", "Ahmed Abouhalawa", "", "kadirali-chunara"],
      ["hiten-patel", "Hiten Patel", "", "kadirali-chunara"],
      ["jay-shah", "Jay Shah", "Senior Director of Operations", "kadirali-chunara"],
      ["shams-sam-charania", "Shams (Sam) Charania", "Operating Partner", "kadirali-chunara"],
      ["shamshuddin-sam-virani", "Shamshuddin (Sam) Virani", "Operating Partner", "kadirali-chunara"],
      ["zain-veerani", "Zain Veerani", "Operating Partner", "kadirali-chunara"]
    ],
    swjns: [["bill-jones", "Bill Jones", "CEO"]]
  };

  for (const owner of window.cstDumpData?.owners || []) {
    const update = updates[owner.publicId];
    if (!update) continue;

    if (update.units) owner.unitsCount = Math.max(owner.unitsCount || 0, update.units);
    if (update.contacts) owner.contactsCount = Math.max(owner.contactsCount || 0, update.contacts);
    if (update.linkedin && !owner.linkedinUrl) owner.linkedinUrl = update.linkedin;
    if (additionalContacts[owner.publicId]) owner.prospectsContacts = additionalContacts[owner.publicId];

    const existing = owner.concepts || [];
    const existingSlugs = new Set(existing.map((concept) => concept.slug));
    const additions = (update.brands || [])
      .filter((slug) => !existingSlugs.has(slug))
      .map((slug) => ({ ...brands[slug], slug }));
    if (additions.length) {
      owner.mappedConcepts = existing;
      owner.concepts = [...existing, ...additions];
    }
  }
}());
