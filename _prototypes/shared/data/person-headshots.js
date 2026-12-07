// Headshots in assets/headshots/<franchisee>/<person>.<extension>.
// The folder is the franchisee name, and the file is the person's name.
// Path is relative to both _prototypes/cst/ and _prototypes/leads/.
(function () {
  const HEADSHOT_DIR = "../../assets/headshots/";
  const HEADSHOT_FILES = {
  "argonne-capital": {
    "ben-ghriskey": "ben-ghriskey.png",
    "ben-nemo": "ben-nemo.png",
    "bill-weimar": "bill-weimar.png",
    "cindy-andersen": "cindy-andersen.png",
    "doug-shaw": "doug-shaw.png",
    "drew-frank": "drew-frank.png",
    "gordon-wyche": "gordon-wyche.png",
    "karl-f-jaeger": "karl-f-jaeger.png",
    "kelly-c-baltes": "kelly-c-baltes.png",
    "lawrence-bowers": "lawrence-bowers.png",
    "lyssa-hoganson": "lyssa-hoganson.png",
    "michael-a-klump": "michael-a-klump.png",
    "mike-wood": "mike-wood.png",
    "mitchell-brister": "mitchell-brister.png",
    "mo-bazian": "mo-bazian.png",
    "patrick-anderson": "patrick-anderson.png"
  },
  "dhanani-group": {
    "amin-dhanani": "amin-dhanani.png",
    "bill-ahrens": "bill-ahrens.png",
    "chad-magner": "chad-magner.png",
    "nicole-kress": "nicole-kress.png",
    "scott-owen": "scott-owen.png",
    "shoukat-dhanani": "shoukat-dhanani.png",
    "usman-dhanani": "usman-dhanani.png"
  },
  "flynn-group": {
    "aaron-kirkman": "aaron-kirkman.png",
    "ashley-fenn": "ashley-fenn.png",
    "billy-strunk": "billy-strunk.png",
    "brad-pettinger": "brad-pettinger.png",
    "dan-krebsbach": "dan-krebsbach.png",
    "dan-rieger": "dan-rieger.png",
    "david-lombardy": "david-lombardy.png",
    "eric-contizano": "eric-contizano.png",
    "greg-flynn": "greg-flynn.png",
    "jacqueline-lee": "jacqueline-lee.png",
    "jeff-baranco": "jeff-baranco.png",
    "jeremy-biser": "jeremy-biser.png",
    "jimmy-veazey": "jimmy-veazey.png",
    "john-roe": "john-roe.png",
    "jp-wiedemer": "jp-wiedemer.png",
    "kelly-cook": "kelly-cook.png",
    "lauren-leahy": "lauren-leahy.png",
    "lorin-cortina": "lorin-cortina.png",
    "mark-romano": "mark-romano.png",
    "patrick-eulberg": "patrick-eulberg.png",
    "rasheeda-clark": "rasheeda-clark.png",
    "richard-wallis": "richard-wallis.png",
    "ron-bellamy": "ron-bellamy.png"
  },
  "gps-hospitality": {
    "amelia-mcdonald": "amelia-mcdonald.png",
    "angie-occhipinti": "angie-occhipinti.png",
    "beth-fisher": "beth-fisher.png",
    "bobby-garner": "bobby-garner.png",
    "brian-arnold": "brian-arnold.png",
    "bryan-rohr": "bryan-rohr.png",
    "carmen-gianguzzo": "carmen-gianguzzo.png",
    "chantell-bernard": "chantell-bernard.png",
    "charles-colbert": "charles-colbert.png",
    "christy-wasdin": "christy-wasdin.png",
    "elizabeth-boggs": "elizabeth-boggs.png",
    "gary-thomas": "gary-thomas.png",
    "greg-comer": "greg-comer.png",
    "jen-forbes": "jen-forbes.png",
    "jessica-sommerfeldt": "jessica-sommerfeldt.png",
    "jim-barlow": "jim-barlow.png",
    "joe-waller": "joe-waller.png",
    "julie-henshaw": "julie-henshaw.png",
    "kevin-ray": "kevin-ray.png",
    "lisa-grier": "lisa-grier.png",
    "michael-lippert": "michael-lippert.png",
    "mike-kovac": "mike-kovac.png",
    "nick-myhre": "nick-myhre.png",
    "reid-neumann": "reid-neumann.png",
    "roger-wood": "roger-wood.png",
    "sally-detter": "sally-detter.png",
    "scott-jasinski": "scott-jasinski.png",
    "sheila-washington": "sheila-washington.png",
    "shelly-mckinnon": "shelly-mckinnon.png",
    "stephanie-skidmore": "stephanie-skidmore.png",
    "tiffany-howard": "tiffany-howard.png",
    "todd-bennett": "todd-bennett.png",
    "todd-jackson": "todd-jackson.png",
    "tom-bradley": "tom-bradley.png",
    "tom-garrett": "tom-garrett.png",
    "tom-wilson": "tom-wilson.png",
    "trish-farley": "trish-farley.png",
    "troy-theriot": "troy-theriot.png",
    "vickie-volan": "vickie-volan.png",
    "wendell-jones": "wendell-jones.png",
    "tom-davis": "tom-davis.webp"
  },
  "k-mac-enterprises-inc": {
    "jason-miller": "jason-miller.png",
    "matthew-parry": "matthew-parry.png",
    "theresa-estep": "theresa-estep.png"
  },
  "mbn-brands": {
    "anne-mulcahy": "anne-mulcahy.png",
    "kevin-mulcahy": "kevin-mulcahy.png",
    "leo-nolan": "leo-nolan.png",
    "trip-cowin": "trip-cowin.png",
    "wyatt-batchelor": "wyatt-batchelor.png",
    "austin-byrd": "austin-byrd.webp",
    "michael-mulcahy": "michael-mulcahy.webp"
  },
  "pacific-bells-llc": {
    "maggie-georgilas": "maggie-georgilas.png",
    "scott-shepherd": "scott-shepherd.png",
    "tom-cook": "tom-cook.png",
    "rick-nader": "rick-nader.webp"
  },
  "pilot-travel-centers": {
    "andy-lupo": "andy-lupo.png",
    "eva-rigamonti": "eva-rigamonti.png",
    "jamie-landis": "jamie-landis.png",
    "jeremy-osterstock": "jeremy-osterstock.png",
    "jesus-guerra": "jesus-guerra.png",
    "julius-cox": "julius-cox.png",
    "sean-marrero": "sean-marrero.png",
    "wendy-hamilton": "wendy-hamilton.png",
    "adam-wright": "adam-wright.webp"
  },
  "sun-holdings": {
    "anthony-schlemmer": "anthony-schlemmer.png",
    "christian-morath": "christian-morath.png",
    "david-fabian": "david-fabian.png",
    "dionna-jeffrey": "dionna-jeffrey.png",
    "guillermo-perales": "guillermo-perales.png",
    "jimmy-dang": "jimmy-dang.png",
    "justin-hart": "justin-hart.png",
    "karen-cundiff": "karen-cundiff.png",
    "laura-mcland": "laura-mcland.png",
    "louis-quartochi": "louis-quartochi.png",
    "mike-zmudosky": "mike-zmudosky.png",
    "robert-sanders": "robert-sanders.png",
    "rodney-conant": "rodney-conant.png"
  },
  "team-lyders": {
    "jini-foust": "jini-foust.png"
  },
  "amazing-seafood-kitchen-llc": {
    "kevin-davis": "kevin-davis.webp"
  },
  "ambrosia-qsr": {
    "amanda-blount": "amanda-blount.webp",
    "arturo-lopez": "arturo-lopez.webp",
    "beth-bernardo": "beth-bernardo.webp",
    "brandon-campbell": "brandon-campbell.webp",
    "dwane-carver": "dwane-carver.webp",
    "felipe-martinez": "felipe-martinez.webp",
    "jenn-viggue": "jenn-viggue.webp",
    "josh-johnson": "josh-johnson.webp",
    "leann-raschke": "leann-raschke.webp",
    "luke-pisors": "luke-pisors.webp",
    "nancy-binder": "nancy-binder.webp",
    "paul-abeline": "paul-abeline.webp",
    "pete-schultze": "pete-schultze.webp",
    "reuben-rentas": "reuben-rentas.webp",
    "sara-chaffos": "sara-chaffos.webp",
    "teresa-donich": "teresa-donich.webp"
  },
  "b-and-g-food-enterprises-llc": {
    "gregory-j-hamer-jr": "gregory-j-hamer-jr.webp"
  },
  "black-duck-partners": {
    "mike-dobrynio": "mike-dobrynio.webp"
  },
  "bluemont-group-llc": {
    "david-baumgartner": "david-baumgartner.webp"
  },
  "chunara-group-of-companies": {
    "ahmed-abouhalawa": "ahmed-abouhalawa.webp",
    "alana-smith": "alana-smith.webp",
    "eduardo-ortiz": "eduardo-ortiz.webp",
    "faisal-raja": "faisal-raja.webp",
    "haley-delonge": "haley-delonge.webp",
    "hiten-patel": "hiten-patel.webp",
    "javed-aswani": "javed-aswani.webp",
    "rasida-dobani": "rasida-dobani.webp"
  },
  "den-tex-central-inc": {
    "dawn-lafreeda": "dawn-lafreeda.webp"
  },
  "denco-enterprises-inc": {
    "gurbax-rai-marwah": "gurbax-rai-marwah.webp",
    "rahul-marwah": "rahul-marwah.webp",
    "rajni-marwah": "rajni-marwah.webp"
  },
  "diya-and-raishaan-holdings": {
    "sanjeev-khatau": "sanjeev-khatau.webp"
  },
  "doherty-enterprises": {
    "ed-choe": "ed-choe.webp"
  },
  "easy-mile-fitness": {
    "dave-bauer": "dave-bauer.webp",
    "john-patino": "john-patino.webp",
    "keishla-tejedor-rodriguez": "keishla-tejedor-rodriguez.webp",
    "mandi-castagnola": "mandi-castagnola.webp",
    "mike-paone": "mike-paone.webp",
    "nancy-noj": "nancy-noj.webp",
    "peter-amato": "peter-amato.webp",
    "philip-amato": "philip-amato.webp",
    "tomas-j": "tomas-j.webp"
  },
  "jones-petroleum": {
    "burt-jones": "burt-jones.webp"
  },
  "lemek-l-l-c": {
    "brian-j-lemek": "brian-j-lemek.webp"
  },
  "metro-franchising-commissary-llc": {
    "stuart-cohen": "stuart-cohen.webp"
  },
  "meyer-metz-restaurants-llc": {
    "metz-john-c": "metz-john-c.webp"
  },
  "patton-wings": {
    "brian-carmody": "brian-carmody.webp"
  },
  "pg1-restaurants": {
    "chris-daniels": "chris-daniels.webp",
    "cliff-brown": "cliff-brown.webp"
  },
  "premium-loaves": {
    "amanda-muentnich": "amanda-muentnich.webp",
    "andrew-donald": "andrew-donald.webp",
    "austen-epperson": "austen-epperson.webp",
    "beth-overholt": "beth-overholt.webp",
    "brent-herbeck": "brent-herbeck.webp",
    "bryan-kirchmeier": "bryan-kirchmeier.webp",
    "bryant-buford": "bryant-buford.webp",
    "carolyn-gaudio": "carolyn-gaudio.webp",
    "david-butts": "david-butts.webp",
    "dillon-wooden": "dillon-wooden.webp",
    "dylan-nein": "dylan-nein.webp",
    "felix-archer": "felix-archer.webp",
    "gena-willey": "gena-willey.webp",
    "holly-upton": "holly-upton.webp",
    "jason-sprenger": "jason-sprenger.webp",
    "jay-buban": "jay-buban.webp",
    "jeff-collier": "jeff-collier.webp",
    "jennifer-hill": "jennifer-hill.webp",
    "jerome-hranka": "jerome-hranka.webp",
    "jordan-thomas": "jordan-thomas.webp",
    "justin-montemar": "justin-montemar.webp",
    "katy-vaughan": "katy-vaughan.webp",
    "kirsten-gray": "kirsten-gray.webp",
    "luke-frichtl": "luke-frichtl.webp",
    "marc-largent": "marc-largent.webp",
    "mark-oertwig": "mark-oertwig.webp",
    "michael-riley-lawson": "michael-riley-lawson.webp",
    "nathan-hemstreet": "nathan-hemstreet.webp",
    "nolen-leiva": "nolen-leiva.webp",
    "patrick-ventura": "patrick-ventura.webp",
    "ryan-cortese": "ryan-cortese.webp"
  },
  "princess-street-partners": {
    "patricia-fisher": "patricia-fisher.webp",
    "rick-fisher": "rick-fisher.webp",
    "robert-smith": "robert-smith.webp",
    "stephanie-mauney": "stephanie-mauney.webp"
  },
  "quality-brand-group": {
    "adam-lewis": "adam-lewis.webp",
    "ann-johnson": "ann-johnson.webp",
    "anthony-vinci": "anthony-vinci.webp",
    "ashleigh-griffith": "ashleigh-griffith.webp",
    "david-williams": "david-williams.webp",
    "jim-valerio": "jim-valerio.webp",
    "patrick-droesch": "patrick-droesch.webp",
    "peter-kirsch": "peter-kirsch.webp",
    "pieter-niehaus": "pieter-niehaus.webp",
    "richie-perkins": "richie-perkins.webp",
    "rob-greenberg": "rob-greenberg.webp",
    "scott-mickelson": "scott-mickelson.webp",
    "suzan-lanni": "suzan-lanni.webp",
    "tim-nolan": "tim-nolan.webp"
  },
  "romulus-restaurants-l-l-c": {
    "chris-sumners": "chris-sumners.webp",
    "jonathan-d-perez": "jonathan-d-perez.webp",
    "nicholas-perry": "nicholas-perry.webp"
  },
  "rrh-den-llc": {
    "clyde-rucker": "clyde-rucker.webp"
  },
  "sailormen-inc": {
    "kara-nordstrom": "kara-nordstrom.webp"
  },
  "sbj": {
    "alex-brigino": "alex-brigino.webp",
    "ben-landis": "ben-landis.webp",
    "bhairvee-shavdia": "bhairvee-shavdia.webp",
    "bill-jesse": "bill-jesse.webp",
    "christian-ward": "christian-ward.webp",
    "erin-reger": "erin-reger.webp",
    "gus-spanos": "gus-spanos.webp",
    "jennifer-lin": "jennifer-lin.webp",
    "joe-scudiero": "joe-scudiero.webp",
    "john-dahlgren": "john-dahlgren.webp",
    "katelyn-wood": "katelyn-wood.webp",
    "matt-cole": "matt-cole.webp",
    "nicola-forman": "nicola-forman.webp",
    "nicolas-lopez": "nicolas-lopez.webp",
    "patrick-muller": "patrick-muller.webp",
    "porter-hall": "porter-hall.webp",
    "taylor-caswell-chen": "taylor-caswell-chen.webp",
    "tom-barber": "tom-barber.webp"
  },
  "southern-river-restaurants-llc": {
    "david-paradise": "david-paradise.webp"
  },
  "spartan-fitness-holdings": {
    "alexis-bond": "alexis-bond.png",
    "alicia-lavender": "alicia-lavender.png",
    "amy-blank": "amy-blank.png",
    "becky-hansen": "becky-hansen.png",
    "bradley-pagoto": "bradley-pagoto.png",
    "brian-cormican": "brian-cormican.png",
    "cheri-tennill": "cheri-tennill.png",
    "david-schuck": "david-schuck.png",
    "nikki-mcphail": "nikki-mcphail.png",
    "scott-faller": "scott-faller.png",
    "tanya-siuta": "tanya-siuta.png",
    "tara-sikes": "tara-sikes.png"
  },
  "southpaw": {
    "austin-hennessey": "austin-hennessey.webp",
    "brian-reyher": "brian-reyher.webp",
    "dan-pellissier": "dan-pellissier.webp",
    "deek-vonderhaar": "deek-vonderhaar.webp",
    "devon-fernandez": "devon-fernandez.webp",
    "erica-spector-wishnow": "erica-spector-wishnow.webp",
    "helen-cameron": "helen-cameron.png",
    "jeff-stewart": "jeff-stewart.webp",
    "jesse-moreland": "jesse-moreland.webp",
    "john-poppy": "john-poppy.webp",
    "judd-wishnow": "judd-wishnow.webp",
    "mike-murphy": "mike-murphy.webp",
    "steve-sanchioni": "steve-sanchioni.png",
    "tracy-pearsall": "tracy-pearsall.png",
    "trevor-nease": "trevor-nease.webp"
  },
  "spin-the-planet-enterprises": {
    "alec-butler": "alec-butler.webp",
    "carter-wiedeman": "carter-wiedeman.webp",
    "dan-cole": "dan-cole.webp",
    "daniel-kuhfuss": "daniel-kuhfuss.webp",
    "jacci-carlson": "jacci-carlson.webp",
    "jake-keelin": "jake-keelin.webp",
    "jamie-middleton-brown": "jamie-middleton-brown.webp",
    "jason-green": "jason-green.webp",
    "jen-johnstone": "jen-johnstone.webp",
    "jenn-gland": "jenn-gland.webp",
    "jeremy-dean": "jeremy-dean.webp",
    "jesse-haakenson": "jesse-haakenson.webp",
    "katie-lindgren": "katie-lindgren.webp",
    "katie-nelson": "katie-nelson.webp",
    "paul-lindgren": "paul-lindgren.webp",
    "randy-brumm": "randy-brumm.webp",
    "samantha-johnson": "samantha-johnson.webp",
    "vivianna-johnson": "vivianna-johnson.webp",
    "yari-gland": "yari-gland.webp"
  },
  "the-phoenix-organization": {
    "ana-shaw": "ana-shaw.webp",
    "felipe-astudillo": "felipe-astudillo.webp",
    "gary-levins": "gary-levins.webp",
    "gary-roskin": "gary-roskin.webp",
    "glenn-levins": "glenn-levins.webp",
    "jackie-finley": "jackie-finley.webp",
    "jonathan-kross": "jonathan-kross.webp",
    "nancy-caero": "nancy-caero.webp",
    "pam-faber": "pam-faber.webp",
    "rachel-levins": "rachel-levins.webp",
    "russ-lo-bello": "russ-lo-bello.webp"
  },
  "the-wolak-group": {
    "albert-hutchings": "albert-hutchings.webp",
    "bill-olsen": "bill-olsen.webp",
    "brian-wettering": "brian-wettering.webp",
    "britta-woellert": "britta-woellert.webp",
    "charee-dunkentell": "charee-dunkentell.webp",
    "daniel-webster": "daniel-webster.webp",
    "darlene-trepasso": "darlene-trepasso.webp",
    "david-brooks": "david-brooks.webp",
    "duane-serfass": "duane-serfass.webp",
    "edward-wolak": "edward-wolak.webp",
    "gina-mironti": "gina-mironti.webp",
    "guy-ruffo": "guy-ruffo.webp",
    "james-paquette": "james-paquette.webp",
    "joanne-pearson": "joanne-pearson.webp",
    "justin-thompson": "justin-thompson.webp",
    "kimberly-wolak": "kimberly-wolak.webp",
    "kristen-constantino": "kristen-constantino.webp",
    "lacey-dionne": "lacey-dionne.webp",
    "leslie-brooks": "leslie-brooks.webp",
    "marcel-calarco": "marcel-calarco.webp",
    "michele-gandia": "michele-gandia.webp",
    "raymond-mckenney": "raymond-mckenney.webp",
    "rebecca-schweigard": "rebecca-schweigard.webp",
    "sandra-gummoe": "sandra-gummoe.webp",
    "stephanie-ramirez": "stephanie-ramirez.webp",
    "steve-csete": "steve-csete.webp",
    "steve-libby": "steve-libby.webp",
    "terry-bilodeau": "terry-bilodeau.webp",
    "theresa-pratt": "theresa-pratt.webp",
    "tina-harp": "tina-harp.webp",
    "tom-santurri": "tom-santurri.webp",
    "tracy-bice": "tracy-bice.webp",
    "vivian-lyons": "vivian-lyons.webp"
  },
  "tmart-operations-i-llc": {
    "gary-gussel": "gary-gussel.webp"
  },
  "trilantic-capital-management": {
    "alex-abril": "alex-abril.webp",
    "amanda-misch": "amanda-misch.webp",
    "charles-fleischmann": "charles-fleischmann.webp",
    "charlie-ayres": "charlie-ayres.webp",
    "charnell-thomas": "charnell-thomas.webp",
    "cramer-eaves": "cramer-eaves.webp",
    "danny-james": "danny-james.webp",
    "david-coriell": "david-coriell.webp",
    "elliot-attie": "elliot-attie.webp",
    "erin-schneider": "erin-schneider.webp",
    "giulianna-ruiz": "giulianna-ruiz.webp",
    "grace-taylor": "grace-taylor.webp",
    "grady-davis": "grady-davis.webp",
    "harry-crosby": "harry-crosby.webp",
    "hunter-kingsbury": "hunter-kingsbury.webp",
    "imari-valentin": "imari-valentin.webp",
    "jamie-manges": "jamie-manges.webp",
    "jeremy-lynch": "jeremy-lynch.webp",
    "jerick-kuznia": "jerick-kuznia.webp",
    "julia-sidford": "julia-sidford.webp",
    "justin-clonts": "justin-clonts.webp",
    "kento-perera": "kento-perera.webp",
    "kristin-remus": "kristin-remus.webp",
    "li-zhang": "li-zhang.webp",
    "lily-laurencio": "lily-laurencio.webp",
    "linda-due": "linda-due.webp",
    "lindsay-ting": "lindsay-ting.webp",
    "luke-rossi": "luke-rossi.webp",
    "matthew-blossom": "matthew-blossom.webp",
    "matthew-close": "matthew-close.webp",
    "max-almodovar": "max-almodovar.webp",
    "michelle-demonte": "michelle-demonte.webp",
    "mike-qu": "mike-qu.webp",
    "mike-tyler": "mike-tyler.webp",
    "natalie-knipp": "natalie-knipp.webp",
    "patricia-cornejo": "patricia-cornejo.webp",
    "priyanka-vig": "priyanka-vig.webp",
    "sushene-swenson": "sushene-swenson.webp",
    "taylor-gladd": "taylor-gladd.webp",
    "ted-rosenwasser": "ted-rosenwasser.webp"
  },
  "wks-restaurant-group": {
    "andrew-feinour": "andrew-feinour.webp",
    "carlos-ortiz": "carlos-ortiz.webp",
    "dan-boose": "dan-boose.webp",
    "david-reif": "david-reif.webp",
    "jason-hudock": "jason-hudock.webp",
    "jay-spongberg": "jay-spongberg.webp",
    "jeff-fernley": "jeff-fernley.webp",
    "jessica-lao": "jessica-lao.webp",
    "mike-simmons": "mike-simmons.webp",
    "mireya-hernandez": "mireya-hernandez.webp",
    "paul-tanner": "paul-tanner.webp",
    "rich-kindred": "rich-kindred.webp",
    "roland-c-spongberg": "roland-c-spongberg.webp",
    "sharon-moeller": "sharon-moeller.webp",
    "trevor-fitzgerald": "trevor-fitzgerald.webp"
  }
};
  const FOLDER_ALIASES = {
    "love-s-travel-stops": "loves-travel-stops",
    "loves-travel-stops-and-country-stores": "loves-travel-stops",
    "pilot-travel-centers-llc": "pilot-travel-centers"
  };
  const LEGAL_SUFFIX = /-(inc|llc|l-l-c|l-p|corp|corporation|co)$/;

  function slugify(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function resolveFolder(ownerName) {
    let slug = slugify(ownerName);
    const seen = new Set();

    while (slug && !seen.has(slug)) {
      seen.add(slug);
      if (HEADSHOT_FILES[slug]) return slug;
      if (FOLDER_ALIASES[slug] && HEADSHOT_FILES[FOLDER_ALIASES[slug]]) return FOLDER_ALIASES[slug];
      if (!LEGAL_SUFFIX.test(slug)) break;
      slug = slug.replace(LEGAL_SUFFIX, "");
    }

    return "";
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getInitials(name) {
    const initials = String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
    return initials || "?";
  }

  window.resolvePersonHeadshotSrc = function resolvePersonHeadshotSrc(ownerName, personName) {
    const folder = resolveFolder(ownerName);
    if (!folder) return "";
    const file = HEADSHOT_FILES[folder][slugify(personName)];
    return file ? `${HEADSHOT_DIR}${folder}/${file}` : "";
  };

  window.getPersonAvatarMarkup = function getPersonAvatarMarkup({ className, name, ownerName, tag = "span" } = {}) {
    const safeTag = tag === "div" ? "div" : "span";
    const src = window.resolvePersonHeadshotSrc(ownerName, name);
    if (!src) {
      return `<${safeTag} class="${className}" aria-hidden="true">${escapeHtml(getInitials(name))}</${safeTag}>`;
    }

    return `<${safeTag} class="${className} has-headshot" aria-hidden="true"><img src="${escapeHtml(src)}" alt=""></${safeTag}>`;
  };
}());
