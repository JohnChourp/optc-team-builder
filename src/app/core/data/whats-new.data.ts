/**
 * The player-facing release history, newest first: the RECENT entries. Older ones
 * live in frozen files under `whats-new-archive/` (1amndjnwh9t), because players
 * download this file again on every release. `npm run whats-new:growth` holds its
 * size limit and says what to do when it is reached.
 *
 * A TypeScript constant rather than a fetched JSON on purpose: every prefetched
 * asset in this repo is unhashed, and a mid-deploy window where ngsw.json is the
 * new build while an asset body is still the old one is exactly what makes a
 * service-worker install fail. Shipping this in the bundle removes that class of
 * problem for the changelog.
 *
 * Generated once from the full git history (121 releases, 780 commits). Each new
 * release appends ONE entry at the top - the past never changes, so nothing below
 * the newest entry is ever regenerated.
 */
export interface WhatsNewBullet {
  en: string;
  el: string;
}

export interface WhatsNewEntry {
  version: string;
  date: string;
  /** False when the release only touched tooling, tests, docs or dependencies. */
  userVisible: boolean;
  headline: WhatsNewBullet;
  summaryEn: string;
  summaryEl: string;
  added: WhatsNewBullet[];
  improved: WhatsNewBullet[];
  fixed: WhatsNewBullet[];
}

export const WHATS_NEW_ENTRIES: readonly WhatsNewEntry[] = [
  {
    version: '0.12.10',
    date: '2026-12-25',
    userVisible: true,
    headline: {
      en: 'Two cards you can read again, and a Hide button that looks like a button',
      el: 'Δύο κάρτες που διαβάζονται ξανά, και μια «Απόκρυψη» που μοιάζει με κουμπί',
    },
    summaryEn:
      'The first card of **Auto Team Builder** and of **Character Boxes** had an almost white background under white and gold letters, so it was very hard to read. It now has the same dark background as the cards around it. On **Auto Team Builder** and **Manual Team Builder**, the Hide button of the **How this page works** card is a gold, rounded button again.',
    summaryEl:
      'Η πρώτη κάρτα στο **Auto Team Builder** και στα **Character Boxes** είχε σχεδόν άσπρο φόντο κάτω από άσπρα και χρυσά γράμματα, και διαβαζόταν πολύ δύσκολα. Τώρα έχει το ίδιο σκούρο φόντο με τις κάρτες γύρω της. Στο **Auto Team Builder** και στο **Manual Team Builder**, το κουμπί «Απόκρυψη» της κάρτας **Πώς δουλεύει αυτή η σελίδα** είναι πάλι χρυσό και στρογγυλό.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'On **Auto Team Builder**, the **first card**, with the title and the line that says if you are ready to build, is dark, and all its words can be read.',
        el: 'Στο **Auto Team Builder**, η **πρώτη κάρτα**, με τον τίτλο και τη γραμμή που λέει αν είσαι έτοιμος για build, είναι σκούρα και διαβάζονται όλα τα γράμματά της.',
      },
      {
        en: 'On **Character Boxes**, the **first card**, with the title and the number of your boxes, is dark, and all its words can be read.',
        el: 'Στα **Character Boxes**, η **πρώτη κάρτα**, με τον τίτλο και τον αριθμό των boxes σου, είναι σκούρα και διαβάζονται όλα τα γράμματά της.',
      },
      {
        en: 'On **Auto Team Builder** and **Manual Team Builder**, the Hide button of the **How this page works** card was a grey square with its letters against the edge. It is a gold, rounded button again, and wider, so it is easier to tap.',
        el: 'Στο **Auto Team Builder** και στο **Manual Team Builder**, το κουμπί «Απόκρυψη» της κάρτας **Πώς δουλεύει αυτή η σελίδα** ήταν ένα γκρι τετράγωνο με τα γράμματα κολλημένα στην άκρη. Είναι πάλι χρυσό και στρογγυλό, και πιο φαρδύ, οπότε πατιέται πιο εύκολα.',
      },
    ],
  },
  {
    version: '0.12.9',
    date: '2026-12-25',
    userVisible: true,
    headline: {
      en: 'The New Year Captains now show their real boosts',
      el: 'Οι πρωτοχρονιάτικοι Captains δείχνουν πλέον τα πραγματικά τους boosts',
    },
    summaryEn:
      'Five of the new Captains of 0.12.8 showed wrong or missing boosts on **Captain Coverage** and on their **character pages**, because their abilities are written in a new way that the app could not read. Straw Hat Pirates - Pirates Sailing Toward a Giant Dream, for example, seemed to boost only Strikers, by ATK ×1.25, when it boosts everyone by ATK ×5.5 and HP ×1.3. **Auto Team Builder** now also reads which crew the new Captains ask for.',
    summaryEl:
      'Πέντε από τους νέους Captains της 0.12.8 έδειχναν λάθος ή ελλιπή boosts στο **Captain Coverage** και στη **σελίδα χαρακτήρα** τους, γιατί οι ικανότητές τους γράφονται με νέο τρόπο που η εφαρμογή δεν μπορούσε να διαβάσει. Οι Straw Hat Pirates - Pirates Sailing Toward a Giant Dream, για παράδειγμα, φαινόταν να ενισχύουν μόνο Strikers, με ATK ×1.25, ενώ ενισχύουν τους πάντες με ATK ×5.5 και HP ×1.3. Το **Auto Team Builder** διαβάζει πλέον και ποιο πλήρωμα ζητούν οι νέοι Captains.',
    added: [],
    improved: [
      {
        en: 'On the **website**, the page that presents the app, optcteambuilder.com/tools/optc-team-builder, now has pictures of five screens, with a short text for each.',
        el: 'Στο **site**, η σελίδα που παρουσιάζει την εφαρμογή, optcteambuilder.com/tools/optc-team-builder, έχει πλέον εικόνες από πέντε οθόνες, με ένα μικρό κείμενο για την καθεμία.',
      },
    ],
    fixed: [
      {
        en: 'On **Captain Coverage**, the **cards** and the **tier help** now have the right numbers for five Captains: Straw Hat Pirates - Pirates Sailing Toward a Giant Dream, ATK ×5.5 and HP ×1.3. Loki - Accursed Prince Chained in the Underworld, ATK ×6 and HP ×1.65. St. Killingham & St. Sommers - Holy Knights in Control of Lives, ATK ×5.5 and HP ×1.3 in their combined form. Yamato - Child of Ogres Fighting Against Destiny, HP ×1.3 besides ATK ×5.5. And the small extra boost of St. Shamrock & St. Gunko - Holy Knights Threatening Elbaph now says that it needs 4 characters with certain tags. The **Captain tiers on their character pages** show the same.',
        el: 'Στο **Captain Coverage**, οι **κάρτες** και η **βοήθεια των tiers** έχουν πλέον τα σωστά νούμερα για πέντε Captains: Straw Hat Pirates - Pirates Sailing Toward a Giant Dream, ATK ×5.5 και HP ×1.3. Loki - Accursed Prince Chained in the Underworld, ATK ×6 και HP ×1.65. St. Killingham & St. Sommers - Holy Knights in Control of Lives, ATK ×5.5 και HP ×1.3 όταν παίζουν μαζί, στη μορφή Combined. Yamato - Child of Ogres Fighting Against Destiny, HP ×1.3 εκτός από το ATK ×5.5. Και το μικρό έξτρα boost των St. Shamrock & St. Gunko - Holy Knights Threatening Elbaph γράφει πλέον ότι θέλει 4 χαρακτήρες με συγκεκριμένα tags. Τα ίδια δείχνουν και τα **tiers του Captain στη σελίδα τους**.',
      },
      {
        en: 'On **Auto Team Builder**, when you ask for both leaders to cover the whole team, the search now also looks for the crew that the six new Captains ask for, such as 4 characters with certain tags for Loki. The check of a finished team on **Manual Team Builder** and **Saved Teams** counts that crew too.',
        el: 'Στο **Auto Team Builder**, όταν ζητάς και οι δύο leaders να καλύπτουν όλη την ομάδα, η αναζήτηση ψάχνει πλέον και το πλήρωμα που ζητούν οι έξι νέοι Captains, για παράδειγμα 4 χαρακτήρες με συγκεκριμένα tags για τον Loki. Το μετράει και ο έλεγχος μιας έτοιμης ομάδας στα **Manual Team Builder** και **Saved Teams**.',
      },
      {
        en: 'In the **tier help** on **Captain Coverage**, 15 older Captains said that the crew needs one character for each of some tags, when it needs that many characters with any of them. For example, Yamato - Dragon-Trusting White Wolf now says 2+ [Land of Wano Arc] [Mythical Zoan-type].',
        el: 'Στη **βοήθεια των tiers** του **Captain Coverage**, 15 παλιότεροι Captains έγραφαν ότι το πλήρωμα θέλει έναν χαρακτήρα για κάθε tag, ενώ θέλει τόσους χαρακτήρες με οποιοδήποτε από αυτά τα tags. Για παράδειγμα, ο Yamato - Dragon-Trusting White Wolf γράφει πλέον 2+ [Land of Wano Arc] [Mythical Zoan-type].',
      },
    ],
  },
  {
    version: '0.12.8',
    date: '2026-12-25',
    userVisible: true,
    headline: {
      en: '9 new characters, and a missing Captain tier for Basil Hawkins',
      el: '9 νέοι χαρακτήρες, και ένα Captain tier που έλειπε από τον Basil Hawkins',
    },
    summaryEn:
      'The New Year batch brings 9 new characters to **Characters**, **Captain Coverage** and both team builders, among them Loki, Silvers Rayleigh and a new Straw Hat Pirates card. Also, Basil Hawkins - Laughing at the Scapegoat boosts ATK more when your characters have [TND] or [WANO] orbs, and the app did not show it. The **tier help** on **Captain Coverage** and the **Captain tiers on his character page** now list it as Tier 2.',
    summaryEl:
      'Το πρωτοχρονιάτικο batch φέρνει 9 νέους χαρακτήρες στους **Χαρακτήρες**, στο **Captain Coverage** και στους δύο team builders, ανάμεσά τους τον Loki, τον Silvers Rayleigh και μια νέα κάρτα Straw Hat Pirates. Επίσης, ο Basil Hawkins - Laughing at the Scapegoat δίνει μεγαλύτερο ATK όταν οι χαρακτήρες σου έχουν [TND] ή [WANO] orbs, και η εφαρμογή δεν το έδειχνε. Η **βοήθεια των tiers** στο **Captain Coverage** και τα **tiers του Captain στη σελίδα του** το γράφουν πλέον ως Tier 2.',
    added: [
      {
        en: '9 new characters on **Characters**, **Captain Coverage**, **Manual Team Builder** and **Auto Team Builder**: Straw Hat Pirates - Pirates Sailing Toward a Giant Dream, St. Shamrock & St. Gunko - Holy Knights Threatening Elbaph, Loki - Accursed Prince Chained in the Underworld, St. Killingham & St. Sommers - Holy Knights in Control of Lives, Scopper Gaban - Axe to Fell the Immortal, Ripley - Words of Scolding and Evaluation, Silvers Rayleigh - Dark King Aiding the Aspiring Young Ones, Portgas D. Ace - Son of a Demon and Yamato - Child of Ogres Fighting Against Destiny. The last two have no picture yet.',
        el: '9 νέοι χαρακτήρες στους **Χαρακτήρες** και στα **Captain Coverage**, **Manual Team Builder** και **Auto Team Builder**: Straw Hat Pirates - Pirates Sailing Toward a Giant Dream, St. Shamrock & St. Gunko - Holy Knights Threatening Elbaph, Loki - Accursed Prince Chained in the Underworld, St. Killingham & St. Sommers - Holy Knights in Control of Lives, Scopper Gaban - Axe to Fell the Immortal, Ripley - Words of Scolding and Evaluation, Silvers Rayleigh - Dark King Aiding the Aspiring Young Ones, Portgas D. Ace - Son of a Demon και Yamato - Child of Ogres Fighting Against Destiny. Οι δύο τελευταίοι δεν έχουν ακόμα εικόνα.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'On **Captain Coverage**, the **tier help** of Basil Hawkins - Laughing at the Scapegoat now has a Tier 2: ATK ×4.5 and HP ×1.25 when your characters have [TND] or [WANO] orbs. It listed only Tier 1, with ATK ×3.75. The **Captain tiers on his character page** show it too.',
        el: 'Στο **Captain Coverage**, η **βοήθεια των tiers** του Basil Hawkins - Laughing at the Scapegoat έχει πλέον και Tier 2: ATK ×4.5 και HP ×1.25 όταν οι χαρακτήρες σου έχουν [TND] ή [WANO] orbs. Έγραφε μόνο το Tier 1, με ATK ×3.75. Το δείχνουν και τα **tiers του Captain στη σελίδα του**.',
      },
    ],
  },
  {
    version: '0.12.7',
    date: '2026-12-24',
    userVisible: true,
    headline: {
      en: 'Captain Ability filters now count only the normal ability',
      el: 'Τα φίλτρα Captain Ability μετρούν πλέον μόνο την κανονική ικανότητα',
    },
    summaryEn:
      'Some Captains have a second, stronger form, the Boosted Ability. The **Captain Ability** filters on **Characters**, **Character Boxes**, **Captain Coverage** and **Manual Team Builder**, and the **Captain ability requirements** on **Auto Team Builder**, counted it as if it always worked, so 10 characters came up for effects or values they normally do not have. Now they count only the normal ability.',
    summaryEl:
      'Κάποιοι Captains έχουν και μια δεύτερη, πιο δυνατή μορφή, το Boosted Ability. Τα φίλτρα **Captain Ability** στους **Χαρακτήρες** και στα **Character Boxes**, **Captain Coverage** και **Manual Team Builder**, και τα **Captain ability requirements** στο **Auto Team Builder**, τη μετρούσαν σαν να ισχύει πάντα, οπότε 10 χαρακτήρες έβγαιναν για ικανότητες ή τιμές που κανονικά δεν έχουν. Τώρα μετρούν μόνο την κανονική ικανότητα.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The **Captain Ability** filters on **Characters**, **Character Boxes**, **Captain Coverage** and **Manual Team Builder**, and the **Captain ability requirements** on **Auto Team Builder**, no longer count what a character does only with its Boosted Ability. For example, Sandersonia & Marigold - The Snake-Snake Fruit Sisters no longer come up for Paralysis: normally they only boost ATK.',
        el: 'Τα φίλτρα **Captain Ability** στους **Χαρακτήρες** και στα **Character Boxes**, **Captain Coverage** και **Manual Team Builder**, και τα **Captain ability requirements** στο **Auto Team Builder**, δεν μετρούν πια όσα κάνει ένας χαρακτήρας μόνο με το Boosted Ability του. Για παράδειγμα, οι Sandersonia & Marigold - The Snake-Snake Fruit Sisters δεν βγαίνουν πια στο Paralysis: κανονικά δίνουν μόνο ATK.',
      },
      {
        en: 'On the **character page**, the **Captain Ability Effects** list of these 10 characters now names only their normal effects, and is gone for the two that have none. The full ability text, with the Boosted Ability, is still there.',
        el: 'Στη **σελίδα χαρακτήρα**, η λίστα **Captain Ability Effects** αυτών των 10 χαρακτήρων δείχνει πλέον μόνο τις κανονικές τους ικανότητες, και λείπει στους δύο που δεν έχουν καμία. Ολόκληρο το κείμενο, μαζί με το Boosted Ability, είναι ακόμα εκεί.',
      },
    ],
  },
  {
    version: '0.12.6',
    date: '2026-12-24',
    userVisible: true,
    headline: {
      en: 'Team Coverage now shows each leader on its own',
      el: 'Η Κάλυψη ομάδας δείχνει πλέον κάθε leader χωριστά',
    },
    summaryEn:
      'With two different leaders, the **Team Coverage** panel of a complete team matched their tiers by number, so it could say a tier was covered when it was not. On **Captain Coverage**, **Manual Team Builder**, **Saved Teams** and **Auto Team Builder**, your Captain and your Friend Captain now have a list each, and every tier says Covered or Not covered. The Android app now needs Android 8 or newer.',
    summaryEl:
      'Με δύο διαφορετικούς leaders, το πλαίσιο **Κάλυψη ομάδας** μιας πλήρους ομάδας ταίριαζε τα tiers τους με τον αριθμό τους, οπότε μπορούσε να γράψει ότι ένα tier καλύπτεται ενώ δεν καλυπτόταν. Στα **Captain Coverage**, **Manual Team Builder**, **Saved Teams** και **Auto Team Builder**, ο Captain και ο Friend Captain έχουν πλέον από μία λίστα, και κάθε tier γράφει «Καλύπτεται» ή «Δεν καλύπτεται». Το Android app θέλει πλέον Android 8 ή νεότερο.',
    added: [],
    improved: [
      {
        en: 'In the team comparison on **Auto Team Builder**, **Captain tiers** is now **Leader tiers**. It counts what your Captain and your Friend Captain each cover, without the Boosted Ability tiers.',
        el: 'Στη σύγκριση ομάδων του **Auto Team Builder**, το **Captain tiers** λέγεται πλέον **Tiers των leaders**. Μετρά όσα καλύπτει ο Captain και όσα καλύπτει ο Friend Captain, χωρίς τα tiers του Boosted Ability.',
      },
      {
        en: 'The **Android app** now installs on Android 8 or newer. On Android 7, keep the version you have, skip any update the app offers, or use the website.',
        el: 'Το **Android app** εγκαθίσταται πλέον σε Android 8 ή νεότερο. Σε Android 7, κράτα την έκδοση που έχεις και αγνόησε τις ενημερώσεις που προτείνει το app, ή χρησιμοποίησε το site.',
      },
    ],
    fixed: [
      {
        en: "The **Team Coverage** panel on **Captain Coverage**, **Manual Team Builder**, **Saved Teams** and **Auto Team Builder** no longer puts your Captain's text beside a tier your Friend Captain covers. If the same character leads twice, you still see one list.",
        el: 'Το πλαίσιο **Κάλυψη ομάδας** στα **Captain Coverage**, **Manual Team Builder**, **Saved Teams** και **Auto Team Builder** δεν βάζει πια το κείμενο του Captain δίπλα σε tier που καλύπτει ο Friend Captain. Αν ο ίδιος χαρακτήρας είναι και στις δύο θέσεις, βλέπεις ακόμα μία λίστα.',
      },
      {
        en: 'In the same **Team Coverage** panel, a tier that works only when the character is your Captain no longer counts for your Friend Captain. This changes 36 characters, such as Imu - Occupant of the Empty Throne, Tier 3.',
        el: 'Στο ίδιο πλαίσιο **Κάλυψη ομάδας**, ένα tier που ισχύει μόνο όταν ο χαρακτήρας είναι ο Captain σου δεν μετρά πια για τον Friend Captain. Αφορά 36 χαρακτήρες, όπως ο Imu - Occupant of the Empty Throne στο Tier 3.',
      },
    ],
  },
  {
    version: '0.12.5',
    date: '2026-12-24',
    userVisible: true,
    headline: {
      en: 'Captain tiers with a condition now also show the HP boost',
      el: 'Τα tiers των Captain που έχουν όρο δείχνουν πλέον και το HP',
    },
    summaryEn:
      "Many Captains boost ATK more when a condition is met, for example when a character has a beneficial orb, while their HP boost is always on. On **Captain Coverage**, the **tier help** you open with the \"?\" listed only the ATK for such a tier, as if the HP were lost. It now lists the HP too, and so do the **Captain tiers on a character's page** and the **Team Coverage** panel of a complete team. This changes 422 characters. The HP and ATK on the **character cards** were already right and stay the same.",
    summaryEl:
      'Πολλοί Captain δίνουν μεγαλύτερο ATK όταν ισχύει ένας όρος, για παράδειγμα όταν ο χαρακτήρας έχει beneficial orb, ενώ το HP τους ισχύει πάντα. Στο **Captain Coverage**, η **βοήθεια του tier** που ανοίγεις με το «?» έγραφε για ένα τέτοιο tier μόνο το ATK, σαν να χανόταν το HP. Τώρα γράφει και το HP, και το ίδιο κάνουν τα **tiers του Captain στη σελίδα κάθε χαρακτήρα** και το πλαίσιο **Κάλυψη ομάδας** μιας πλήρους ομάδας. Αφορά 422 χαρακτήρες. Τα HP και ATK στις **κάρτες χαρακτήρων** ήταν ήδη σωστά και μένουν ίδια.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'On **Captain Coverage**, the **tier help** of 422 characters now lists the HP boost that applies whatever the condition of the tier. Kaido - Beast Ruler of Wano, Tier 3, now reads ATK ×5 and HP ×1.25, not only ATK ×5.',
        el: 'Στο **Captain Coverage**, η **βοήθεια των tiers** 422 χαρακτήρων γράφει πλέον και το HP που ισχύει ανεξάρτητα από τον όρο του tier. Ο Kaido - Beast Ruler of Wano, στο Tier 3, γράφει πλέον ATK ×5 και HP ×1.25, όχι μόνο ATK ×5.',
      },
      {
        en: "The **Captain tiers on a character's page** list the same HP boost, and so does the **Team Coverage** panel of a complete team on **Captain Coverage**, **Manual Team Builder**, **Saved Teams** and **Auto Team Builder**.",
        el: 'Τα **tiers του Captain στη σελίδα κάθε χαρακτήρα** γράφουν το ίδιο HP, όπως και το πλαίσιο **Κάλυψη ομάδας** μιας πλήρους ομάδας στα **Captain Coverage**, **Manual Team Builder**, **Saved Teams** και **Auto Team Builder**.',
      },
    ],
  },
  {
    version: '0.12.4',
    date: '2026-12-18',
    userVisible: true,
    headline: {
      en: '3 new characters join the roster',
      el: '3 νέοι χαρακτήρες μπαίνουν στη λίστα',
    },
    summaryEn: 'The nightly check of the game\'s data brought in 3 new characters: Wyper - Inherited Ancestral Will, Ganfor - Fury Towards the False Kami and Gedatsu - Impeding Swamp Challenge. They are already everywhere the app lists characters - search, Characters, Captain Coverage, both team builders and the ability filters - with their Captain Ability, special and potentials read and sorted like every other card. Nothing else in the app changed in this release.',
    summaryEl: 'Ο νυχτερινός έλεγχος των δεδομένων του παιχνιδιού έφερε 3 νέους χαρακτήρες: Wyper - Inherited Ancestral Will, Ganfor - Fury Towards the False Kami και Gedatsu - Impeding Swamp Challenge. Βρίσκονται ήδη παντού όπου η εφαρμογή δείχνει χαρακτήρες - στην αναζήτηση, στα Characters, στο Captain Coverage, και στους δύο team builders και στα φίλτρα ικανοτήτων - με το Captain Ability, το special και τα potentials τους διαβασμένα και ταξινομημένα όπως κάθε άλλης κάρτας. Τίποτε άλλο δεν άλλαξε σε αυτή την έκδοση.',
    added: [
      {
        en: 'Wyper - Inherited Ancestral Will (6-star PSY Striker/Shooter), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the **ability filters** and on **Captain Coverage** the same way every other character does.',
        el: 'Wyper - Inherited Ancestral Will (6 αστέρων PSY Striker/Shooter), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα **φίλτρα ικανοτήτων** και στο **Captain Coverage** όπως κάθε άλλος χαρακτήρας.',
      },
      {
        en: 'Ganfor - Fury Towards the False Kami (5-star PSY Slasher/Striker), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the **ability filters** and on **Captain Coverage** the same way every other character does.',
        el: 'Ganfor - Fury Towards the False Kami (5 αστέρων PSY Slasher/Striker), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα **φίλτρα ικανοτήτων** και στο **Captain Coverage** όπως κάθε άλλος χαρακτήρας.',
      },
      {
        en: 'Gedatsu - Impeding Swamp Challenge (5-star PSY Fighter/Striker), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the **ability filters** and on **Captain Coverage** the same way every other character does.',
        el: 'Gedatsu - Impeding Swamp Challenge (5 αστέρων PSY Fighter/Striker), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα **φίλτρα ικανοτήτων** και στο **Captain Coverage** όπως κάθε άλλος χαρακτήρας.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.12.3',
    date: '2026-12-17',
    userVisible: true,
    headline: {
      en: "Updates on the website no longer download the whole What's new history again",
      el: 'Οι ενημερώσεις στην ιστοσελίδα δεν ξανακατεβάζουν όλο το ιστορικό του What\'s new',
    },
    summaryEn:
      "The **What's new** pop-up in the **side menu** still lists every version, but on the website an update no longer downloads all of them again. It brings only the newest notes, about 7 KB instead of 190 KB, starting with the update after this one. On a slow connection the pop-up also tells you when older versions are still loading, instead of staying empty.",
    summaryEl:
      "Το αναδυόμενο παράθυρο **What's new** στο **πλαϊνό μενού** δείχνει ακόμα κάθε έκδοση, αλλά στην ιστοσελίδα μια ενημέρωση δεν τις κατεβάζει πια όλες ξανά. Φέρνει μόνο τις πιο νέες σημειώσεις, περίπου 7 KB αντί για 190 KB, από την επόμενη ενημέρωση και μετά. Σε αργή σύνδεση, το παράθυρο σου λέει και πότε φορτώνουν ακόμα οι παλαιότερες εκδόσεις, αντί να μένει άδειο.",
    added: [],
    improved: [
      {
        en: "The **What's new** pop-up in the **side menu** keeps its older versions on your device, so on the website each update downloads about 180 KB less.",
        el: "Το αναδυόμενο παράθυρο **What's new** στο **πλαϊνό μενού** κρατά τις παλαιότερες εκδόσεις στη συσκευή σου, οπότε στην ιστοσελίδα κάθε ενημέρωση κατεβάζει περίπου 180 KB λιγότερα.",
      },
      {
        en: "The **What's new** pop-up in the **side menu** tells you when older versions are still loading, and what to try if they could not be loaded.",
        el: "Το αναδυόμενο παράθυρο **What's new** στο **πλαϊνό μενού** σου λέει πότε φορτώνουν ακόμα οι παλαιότερες εκδόσεις, και τι να δοκιμάσεις αν δεν μπόρεσαν να φορτωθούν.",
      },
    ],
    fixed: [],
  },
  {
    version: '0.12.2',
    date: '2026-12-16',
    userVisible: true,
    headline: {
      en: 'Auto Team Builder has a switch for full Captain ability coverage again',
      el: 'Το Auto Team Builder έχει ξανά διακόπτη για την πλήρη κάλυψη Captain ability',
    },
    summaryEn:
      'On **Auto Team Builder**, the settings next to **Allow any Friend Captain** have a **Full Captain ability coverage** switch again. It starts on, so your builds stay the same. Turn it off and a character counts when a Captain boosts it; for a dual Captain that boosts only ATK, either side is enough. You no longer need **Import preset JSON** for that.',
    summaryEl:
      'Στο **Auto Team Builder**, οι ρυθμίσεις δίπλα στο **Επίτρεψε οποιονδήποτε Friend Captain** έχουν ξανά διακόπτη **Πλήρης κάλυψη Captain ability**. Ξεκινά ανοιχτός, οπότε οι ομάδες σου χτίζονται όπως πριν. Αν τον κλείσεις, ένας χαρακτήρας μετράει όταν τον ενισχύει ένας Captain· σε dual Captain που ενισχύει μόνο ATK, αρκεί η μία πλευρά. Δεν χρειάζεσαι πια την **Εισαγωγή preset JSON** γι\' αυτό.',
    added: [
      {
        en: 'On **Auto Team Builder**, a **Full Captain ability coverage** switch in the builder settings turns the strict coverage rule on or off.',
        el: 'Στο **Auto Team Builder**, ο διακόπτης **Πλήρης κάλυψη Captain ability** στις ρυθμίσεις του builder ανοίγει ή κλείνει τον αυστηρό κανόνα κάλυψης.',
      },
    ],
    improved: [
      {
        en: 'On **Auto Team Builder**, the label at the top of the screen says **strict mode: Captain Ability tier coverage** while the switch is on, instead of **flexible fallback enabled**.',
        el: 'Στο **Auto Team Builder**, η ετικέτα στην κορυφή της οθόνης γράφει **strict mode: Κάλυψη Captain Ability tiers** όσο ο διακόπτης είναι ανοιχτός, αντί για **με flexible fallback**.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.12.1',
    date: '2026-12-14',
    userVisible: true,
    headline: {
      en: 'Auto Team Builder says when one side of a dual Captain is enough',
      el: 'Το Auto Team Builder λέει πότε αρκεί η μία πλευρά ενός dual Captain',
    },
    summaryEn:
      'On **Auto Team Builder**, a dual Captain set to **Both sides** does not always count your team the same way. Usually a character counts only when both sides of the Captain boost it. One side is enough when the Captain boosts only ATK and the builder runs without full Captain ability coverage: when a preset you imported with **Import preset JSON** turns it off, or when the builder has to relax it to find a team. The screen has no switch for it. The Captain\'s **character card** in the **results list** now says so: **Uses both sides (either side counts)**. Otherwise it still says **Uses both sides**. Nothing else changed: the same teams, the same numbers.',
    summaryEl:
      'Στο **Auto Team Builder**, ένας dual Captain με **Και οι δύο πλευρές** δεν μετράει πάντα την ομάδα σου με τον ίδιο τρόπο. Συνήθως ένας χαρακτήρας μετράει μόνο αν τον ενισχύουν και οι δύο πλευρές του Captain. Αρκεί η μία πλευρά όταν ο Captain ενισχύει μόνο ATK και ο builder τρέχει χωρίς full Captain ability coverage: όταν το κλείνει ένα preset που έφερες με το **Import preset JSON**, ή όταν ο builder πρέπει να το χαλαρώσει για να βρει ομάδα. Η οθόνη δεν έχει διακόπτη γι\' αυτό. Η **κάρτα χαρακτήρα** του Captain στη **λίστα αποτελεσμάτων** το λέει πλέον: **Με τις δύο πλευρές (αρκεί η μία)**. Αλλιώς γράφει ακόμα **Με τις δύο πλευρές**. Τίποτε άλλο δεν άλλαξε: ίδιες ομάδες, ίδια νούμερα.',
    added: [],
    improved: [
      {
        en: 'On **Auto Team Builder**, the Captain\'s **character card** in the **results list** says **Uses both sides (either side counts)** when one side of a dual Captain is enough for a character to count.',
        el: 'Στο **Auto Team Builder**, η **κάρτα χαρακτήρα** του Captain στη **λίστα αποτελεσμάτων** γράφει **Με τις δύο πλευρές (αρκεί η μία)** όταν αρκεί η μία πλευρά ενός dual Captain για να μετρήσει ένας χαρακτήρας.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.12.0',
    date: '2026-12-11',
    userVisible: true,
    headline: {
      en: 'Import your box from a screenshot: the app recognises your characters by their portraits',
      el: 'Import του κουτιού σου από screenshot: η εφαρμογή αναγνωρίζει τους χαρακτήρες σου από τα πορτρέτα τους',
    },
    summaryEn:
      'In **Settings**, **Import from screenshots** under **Import Inventory** did not work: it stopped with an error whatever picture you gave it. Now you give it a screenshot of the game\'s **Character Box**, the screen with five portraits in each row, and the app finds each portrait and tells you which character it is. You see your portrait next to the character it found, untick any that is wrong, and then save them to a character box. When the app is not sure, it says so and leaves the choice to you. Your screenshot stays on your device. On the website, the first import downloads about 45 MB of character pictures.',
    summaryEl:
      'Στις **Ρυθμίσεις**, το **Import από screenshots** στο **Import Inventory** δεν δούλευε: σταματούσε με σφάλμα όποια εικόνα κι αν του έδινες. Τώρα του δίνεις ένα screenshot από το **Character Box** του παιχνιδιού, την οθόνη με πέντε πορτρέτα σε κάθε σειρά, και η εφαρμογή βρίσκει κάθε πορτρέτο και σου λέει ποιος χαρακτήρας είναι. Βλέπεις το πορτρέτο σου δίπλα στον χαρακτήρα που βρήκε, βγάζεις το τικ από όποιον είναι λάθος, και μετά τους αποθηκεύεις σε ένα κουτί χαρακτήρων. Όταν η εφαρμογή δεν είναι σίγουρη, το λέει και αφήνει την επιλογή σε σένα. Το screenshot σου μένει στη συσκευή σου. Στο site, το πρώτο import κατεβάζει περίπου 45 MB εικόνες χαρακτήρων.',
    added: [
      {
        en: 'In **Settings**, the **Review inventory import** list shows each portrait of your screenshot next to the character the app found, with a tick you can remove. Portraits the app is not sure about have a yellow background and are not imported until you tick a character.',
        el: 'Στις **Ρυθμίσεις**, η λίστα **Review inventory import** δείχνει κάθε πορτρέτο του screenshot σου δίπλα στον χαρακτήρα που βρήκε η εφαρμογή, με ένα τικ που μπορείς να βγάλεις. Τα πορτρέτα για τα οποία η εφαρμογή δεν είναι σίγουρη έχουν κίτρινο φόντο και δεν μπαίνουν, αν δεν βάλεις τικ σε χαρακτήρα.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'In **Settings**, **Import from screenshots** under **Import Inventory** works: it recognises your characters by their portraits instead of looking for names, which the game does not print on that screen.',
        el: 'Στις **Ρυθμίσεις**, το **Import από screenshots** στο **Import Inventory** δουλεύει: αναγνωρίζει τους χαρακτήρες σου από τα πορτρέτα τους, αντί να ψάχνει ονόματα, που το παιχνίδι δεν γράφει σε εκείνη την οθόνη.',
      },
      {
        en: 'In **Settings**, the text of **Import Inventory** no longer promises to import ships, because it never did.',
        el: 'Στις **Ρυθμίσεις**, το κείμενο του **Import Inventory** δεν υπόσχεται πια import για ships, γιατί δεν το έκανε ποτέ.',
      },
    ],
  },
];
