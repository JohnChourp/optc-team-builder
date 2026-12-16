/**
 * The player-facing release history, newest first.
 *
 * A TypeScript constant rather than a fetched JSON on purpose: every prefetched
 * asset in this repo is unhashed, and a mid-deploy window where ngsw.json is the
 * new build while an asset body is still the old one is exactly what makes a
 * service-worker install fail. Shipping this in the bundle removes that class of
 * problem for the changelog, and it is small enough that it costs nothing.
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
  {
    version: '0.11.2',
    date: '2026-12-11',
    userVisible: true,
    headline: {
      en: 'The Crew Forge cards say what they mean, in words you can read, and 4 new characters',
      el: 'Οι κάρτες του Crew Forge λένε αυτό που εννοούν, με κανονικές λέξεις, και 4 νέοι χαρακτήρες',
    },
    summaryEn:
      'On **Crew Forge**, two lists of cards showed internal words stuck to the name, such as "Sub 5sub • matched" or "friendCaptain". The cards in **Recognized slots** now say how each character was found, and the cards in **Ranked team results** say **Captain**, **Friend Captain** or **Sub** on a line of their own. How your screenshot is read and which teams you get have not changed. 4 new characters also join the roster on the **Characters** screen.',
    summaryEl:
      'Στο **Crew Forge**, δύο λίστες με κάρτες έδειχναν εσωτερικές λέξεις κολλημένες στο όνομα, όπως «Sub 5sub • matched» ή «friendCaptain». Οι κάρτες στα **Αναγνωρισμένα slots** λένε πλέον πώς βρέθηκε κάθε χαρακτήρας, και οι κάρτες στα **Ranked αποτελέσματα ομάδων** γράφουν **Captain**, **Friend Captain** ή **Sub** σε δική τους γραμμή. Ο τρόπος που διαβάζεται το screenshot σου και οι ομάδες που παίρνεις δεν άλλαξαν. Στην οθόνη **Χαρακτήρες** μπαίνουν και 4 νέοι χαρακτήρες.',
    added: [
      {
        en: '4 new characters on the **Characters** screen: **Charlotte Linlin - Innocent Girl** (6-star PSY Striker/Powerhouse), **Streusen - Failed Piratical Cook** (5-star PSY Driven/Slasher), **Sister Carmel - Holy Woman Bringing Peace** (5-star PSY Driven/Shooter) and **Shirahoshi & Mansherry - Race-Crossing Friendship** (6+ star INT,PSY Cerebral/Striker).',
        el: '4 νέοι χαρακτήρες στην οθόνη **Χαρακτήρες**: **Charlotte Linlin - Innocent Girl** (6 αστέρων PSY Striker/Powerhouse), **Streusen - Failed Piratical Cook** (5 αστέρων PSY Driven/Slasher), **Sister Carmel - Holy Woman Bringing Peace** (5 αστέρων PSY Driven/Shooter) και **Shirahoshi & Mansherry - Race-Crossing Friendship** (6+ αστέρων INT,PSY Cerebral/Striker).',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'On **Crew Forge**, each card in **Recognized slots** says **Matched**, **Uncertain match**, **Your pick**, **Empty slot** or **No profile** under its name, in English and in Greek.',
        el: 'Στο **Crew Forge**, κάθε κάρτα στα **Αναγνωρισμένα slots** γράφει κάτω από το όνομά της **Ταίριαξε**, **Αβέβαιη αντιστοίχιση**, **Δική σου επιλογή**, **Κενή θέση** ή **Χωρίς προφίλ**, στα ελληνικά και στα αγγλικά.',
      },
      {
        en: 'On **Crew Forge**, the **character cards** in **Ranked team results** show **Captain**, **Friend Captain** or **Sub** under the character name, instead of an internal word stuck to it.',
        el: 'Στο **Crew Forge**, οι **κάρτες χαρακτήρων** στα **Ranked αποτελέσματα ομάδων** δείχνουν **Captain**, **Friend Captain** ή **Sub** κάτω από το όνομα του χαρακτήρα, αντί για μια εσωτερική λέξη κολλημένη σε αυτό.',
      },
    ],
  },
  {
    version: '0.11.1',
    date: '2026-12-10',
    userVisible: true,
    headline: {
      en: 'Sixteen fixes on screen: nothing cut off, covered or pushed past the window',
      el: 'Δεκαέξι διορθώσεις στην οθόνη: τίποτα δεν κόβεται, δεν καλύπτεται και δεν βγαίνει έξω από το παράθυρο',
    },
    summaryEn:
      'This release fixes sixteen things that showed wrong on screen. The **ship pop-up** no longer stacks its cards, **Rumble Characters** fits the window again, the slot buttons of **Auto Team Rumble Builder** sit in the card corner, **Saved Teams** shows names on one line, and **Character Overrides** in **Settings** compares your edits with the app data properly. The guide and tool pages get a **Home** button in place of a menu button that did nothing, and **Home**, the legal pages and the character page no longer hide or push down their content.',
    summaryEl:
      'Αυτή η έκδοση διορθώνει δεκαέξι πράγματα που φαίνονταν λάθος στην οθόνη. Το **αναδυόμενο παράθυρο των ships** δεν στοιβάζει πια τις κάρτες του, οι **Rumble χαρακτήρες** χωράνε ξανά στο παράθυρο, τα κουμπιά των θέσεων στο **Auto Team Rumble Builder** κάθονται στη γωνία της κάρτας, οι **Αποθηκευμένες ομάδες** δείχνουν τα ονόματα σε μία γραμμή, και το **Character Overrides** στις **Ρυθμίσεις** συγκρίνει σωστά τις αλλαγές σου με τα δεδομένα της εφαρμογής. Οι σελίδες οδηγών και εργαλείων παίρνουν κουμπί **Home** στη θέση ενός κουμπιού μενού που δεν έκανε τίποτα, και η **Αρχική**, οι νομικές σελίδες και η σελίδα χαρακτήρα δεν κρύβουν και δεν σπρώχνουν πια προς τα κάτω το περιεχόμενό τους.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'In the **ship pop-up**, the ship cards no longer print on top of each other on phones and narrow windows.',
        el: 'Στο **αναδυόμενο παράθυρο των ships**, οι κάρτες των ships δεν τυπώνονται πια η μία πάνω στην άλλη σε κινητά και στενά παράθυρα.',
      },
      {
        en: 'On **Rumble Characters**, the title no longer makes the page wider than the window on laptops and tablets, so **Reset** and the last column of **character cards** are on screen again.',
        el: 'Στους **Rumble χαρακτήρες**, ο τίτλος δεν κάνει πια τη σελίδα πιο φαρδιά από το παράθυρο σε laptop και tablet, οπότε το **Reset** και η τελευταία στήλη με τις **κάρτες χαρακτήρων** φαίνονται ξανά.',
      },
      {
        en: 'On **Auto Team Rumble Builder**, the edit and remove buttons of a **team slot** sit in the corner of the card and no longer cover the character picture.',
        el: 'Στο **Auto Team Rumble Builder**, τα κουμπιά επεξεργασίας και αφαίρεσης μιας **θέσης της ομάδας** κάθονται στη γωνία της κάρτας και δεν καλύπτουν πια την εικόνα του χαρακτήρα.',
      },
      {
        en: 'On **Saved Teams**, the name and notes of a team use the full width of the card again, instead of a narrow column with a letter or two per line.',
        el: 'Στις **Αποθηκευμένες ομάδες**, το όνομα και οι σημειώσεις μιας ομάδας πιάνουν ξανά όλο το πλάτος της κάρτας, αντί για μια στενή στήλη με ένα-δύο γράμματα σε κάθε γραμμή.',
      },
      {
        en: 'In **Settings**, **Character Overrides** lists what each of your edits changes compared with the app data, instead of saying that every edit matches it.',
        el: 'Στις **Ρυθμίσεις**, το **Character Overrides** δείχνει τι αλλάζει κάθε αλλαγή σου σε σχέση με τα δεδομένα της εφαρμογής, αντί να λέει ότι κάθε αλλαγή ταυτίζεται με αυτά.',
      },
      {
        en: 'In **Settings**, while the app data loads, **Character Overrides** says it is comparing your edits, instead of briefly claiming that your characters are no longer in the app data.',
        el: 'Στις **Ρυθμίσεις**, όσο φορτώνουν τα δεδομένα της εφαρμογής, το **Character Overrides** λέει ότι συγκρίνει τις αλλαγές σου, αντί να γράφει για λίγο ότι οι χαρακτήρες σου δεν υπάρχουν πια στα δεδομένα.',
      },
      {
        en: 'An old link to the **Account** page now takes you to **Settings** instead of a page that was not found.',
        el: 'Ένας παλιός σύνδεσμος για τη σελίδα **Λογαριασμός** σε πηγαίνει πλέον στις **Ρυθμίσεις**, αντί για μια σελίδα που δεν βρέθηκε.',
      },
      {
        en: 'On the guide and tool pages, such as **How to Build an OPTC Team**, a **Home** button takes you back to the start page, in place of a menu button that did nothing.',
        el: 'Στις σελίδες οδηγών και εργαλείων, όπως το **How to Build an OPTC Team**, ένα κουμπί **Home** σε πηγαίνει πίσω στην αρχική σελίδα, στη θέση ενός κουμπιού μενού που δεν έκανε τίποτα.',
      },
      {
        en: 'On **Home**, the end of the page no longer hides behind the bar at the bottom of the screen, and the title and text of **Your data** wrap instead of being cut off with «…».',
        el: 'Στην **Αρχική**, το τέλος της σελίδας δεν κρύβεται πια πίσω από τη μπάρα στο κάτω μέρος της οθόνης, και ο τίτλος και το κείμενο του **Τα δεδομένα σου** συνεχίζουν στην επόμενη γραμμή αντί να κόβονται με «…».',
      },
      {
        en: 'On the legal pages, such as **Privacy** and **Terms**, and on a **character page**, the title sits next to the back button again instead of on a line below it.',
        el: 'Στις νομικές σελίδες, όπως το **Απόρρητο** και οι **Όροι**, και στη **σελίδα ενός χαρακτήρα**, ο τίτλος κάθεται ξανά δίπλα στο κουμπί επιστροφής αντί για μια γραμμή πιο κάτω.',
      },
    ],
  },
  {
    version: '0.11.0',
    date: '2026-12-08',
    userVisible: true,
    headline: {
      en: 'Crew Forge builds your teams without freezing the page, and you can cancel a build',
      el: 'Το Crew Forge φτιάχνει τις ομάδες σου χωρίς να παγώνει η σελίδα, και μπορείς να ακυρώσεις ένα build',
    },
    summaryEn:
      'On **Crew Forge**, **Build teams** froze the whole page while it worked, and with 12 units on your roster that lasted about 8 minutes. Now the same build takes about 12 seconds on a desktop computer in our test, gives exactly the same teams, and the page keeps answering the whole time. On a phone it takes longer, but you can still scroll and cancel. A new **Cancel build** button next to **Build teams** stops a build and puts back what the **Ranked team results** list showed before. A build also stops on its own when the units on your roster change, or when you leave **Crew Forge**.',
    summaryEl:
      'Στο **Crew Forge**, το **Δημιουργία ομάδων** πάγωνε όλη τη σελίδα όσο δούλευε, και με 12 χαρακτήρες στο roster σου αυτό κρατούσε περίπου 8 λεπτά. Τώρα το ίδιο build παίρνει περίπου 12 δευτερόλεπτα σε υπολογιστή στη δική μας δοκιμή, βγάζει ακριβώς τις ίδιες ομάδες, και η σελίδα απαντά όλη την ώρα. Στο κινητό αργεί περισσότερο, αλλά μπορείς και πάλι να κάνεις scroll και να το ακυρώσεις. Ένα νέο κουμπί **Ακύρωση build** δίπλα στο **Δημιουργία ομάδων** σταματά ένα build και φέρνει πίσω ό,τι έδειχνε πριν η λίστα **Ranked αποτελέσματα ομάδων**. Ένα build σταματά και μόνο του όταν αλλάξουν οι χαρακτήρες του roster σου ή όταν φύγεις από το **Crew Forge**.',
    added: [
      {
        en: 'On **Crew Forge**, a **Cancel build** button next to **Build teams** stops a build and puts back what the **Ranked team results** list showed before.',
        el: 'Στο **Crew Forge**, ένα κουμπί **Ακύρωση build** δίπλα στο **Δημιουργία ομάδων** σταματά ένα build και φέρνει πίσω ό,τι έδειχνε πριν η λίστα **Ranked αποτελέσματα ομάδων**.',
      },
    ],
    improved: [
      {
        en: 'On **Crew Forge**, **Build teams** is many times faster: with 12 units on your roster, about 12 seconds instead of about 8 minutes on a desktop computer, with exactly the same teams.',
        el: 'Στο **Crew Forge**, το **Δημιουργία ομάδων** είναι πολλές φορές πιο γρήγορο: με 12 χαρακτήρες στο roster σου, περίπου 12 δευτερόλεπτα αντί για περίπου 8 λεπτά σε υπολογιστή, με ακριβώς τις ίδιες ομάδες.',
      },
      {
        en: 'On **Crew Forge**, a build stops on its own when the units on your roster change, after a new screenshot or a corrected slot, or when you leave **Crew Forge**.',
        el: 'Στο **Crew Forge**, ένα build σταματά μόνο του όταν αλλάξουν οι χαρακτήρες του roster σου, μετά από νέο screenshot ή μια διορθωμένη θέση, ή όταν φύγεις από το **Crew Forge**.',
      },
    ],
    fixed: [
      {
        en: 'On **Crew Forge**, the page no longer freezes while **Build teams** works: you can scroll, tap and cancel during the build.',
        el: 'Στο **Crew Forge**, η σελίδα δεν παγώνει πια όσο δουλεύει το **Δημιουργία ομάδων**: μπορείς να κάνεις scroll, να πατάς και να ακυρώσεις όσο τρέχει το build.',
      },
    ],
  },
  {
    version: '0.10.9',
    date: '2026-12-08',
    userVisible: true,
    headline: {
      en: 'Captain Coverage reads the Boosted Ability of 49 Captains as a tier of its own',
      el: 'Το Captain Coverage διαβάζει το Boosted Ability 49 Captains ως δικό του tier',
    },
    summaryEn:
      '49 Captains have a **Boosted Ability**, a second, stronger version of their Captain ability. It was read as part of the normal ability, so for about 40 of them Tier 1 on **Captain Coverage** showed the Boosted numbers, and the **Captain ATK boost** and **Captain HP boost** sorts on **Characters** and **Character Boxes** used them. Now the Boosted Ability is a tier of its own, marked **Branch state: Boosted Ability**, and Tier 1 is always the normal ability. The **character cards** in the **results list** follow the tier you pick, and a **Friend Captain** gives its Boosted bonus only when the tier you picked is a Boosted one. The sorts and **Auto Team Builder** use the normal ability. Tier numbers move for some of these Captains, so check a tier you picked for them before.',
    summaryEl:
      '49 Captains έχουν **Boosted Ability**, μια δεύτερη, πιο δυνατή εκδοχή του Captain ability τους. Διαβαζόταν ως κομμάτι του κανονικού ability, οπότε για περίπου 40 από αυτούς το Tier 1 στο **Captain Coverage** έδειχνε τα νούμερα του Boosted, και οι ταξινομήσεις **Captain ATK boost** και **Captain HP boost** στους **Χαρακτήρες** και στα **Boxes χαρακτήρων** τα χρησιμοποιούσαν. Τώρα το Boosted Ability είναι δικό του tier, με την ένδειξη **Μορφή: Boosted Ability**, και το Tier 1 είναι πάντα το κανονικό ability. Οι **κάρτες χαρακτήρων** της **λίστας αποτελεσμάτων** ακολουθούν το tier που διαλέγεις, και ένας **Friend Captain** δίνει το Boosted μπόνους του μόνο όταν το tier που διάλεξες είναι Boosted. Οι ταξινομήσεις και το **Auto Team Builder** χρησιμοποιούν το κανονικό ability. Οι αριθμοί των tiers αλλάζουν για κάποιους από αυτούς τους Captains, οπότε έλεγξε ένα tier που είχες διαλέξει για αυτούς.',
    added: [],
    improved: [
      {
        en: 'On **Captain Coverage**, the Boosted Ability of 49 Captains is a tier of its own, marked **Branch state: Boosted Ability**, and Tier 1 is always their normal ability.',
        el: 'Στο **Captain Coverage**, το Boosted Ability 49 Captains είναι δικό του tier, με την ένδειξη **Μορφή: Boosted Ability**, και το Tier 1 είναι πάντα το κανονικό τους ability.',
      },
      {
        en: 'On **Captain Coverage**, "by approximately 5.25x" counts as ×5.25: Kaido (#4034) gets his Boosted ATK ×5.25, and Jewelry Bonney (#4139) gets her [INT] and Cerebral ATK ×4.75 and ×5.25.',
        el: 'Στο **Captain Coverage**, το «by approximately 5.25x» μετράει ως ×5.25: ο Kaido (#4034) παίρνει το Boosted ATK ×5.25, και η Jewelry Bonney (#4139) το ATK ×4.75 και ×5.25 για [INT] και Cerebral.',
      },
    ],
    fixed: [
      {
        en: 'On **Captain Coverage**, the **character cards** in the **results list** no longer show the Boosted numbers with Tier 1 picked for these Captains; they show the numbers of the tier you pick.',
        el: 'Στο **Captain Coverage**, οι **κάρτες χαρακτήρων** της **λίστας αποτελεσμάτων** δεν δείχνουν πια τα νούμερα του Boosted όταν είναι επιλεγμένο το Tier 1 για αυτούς τους Captains· δείχνουν τα νούμερα του tier που διαλέγεις.',
      },
      {
        en: 'On **Captain Coverage**, a **Friend Captain** with a Boosted Ability gives its Boosted bonus only when the tier you picked for your Captain is a Boosted one, and its normal bonus otherwise.',
        el: 'Στο **Captain Coverage**, ένας **Friend Captain** με Boosted Ability δίνει το Boosted μπόνους του μόνο όταν το tier που διάλεξες για τον Captain σου είναι Boosted, αλλιώς δίνει το κανονικό του μπόνους.',
      },
      {
        en: 'On **Characters** and **Character Boxes**, the **Captain ATK boost** and **Captain HP boost** sorts use the normal Captain ability, and so does **Auto Team Builder**.',
        el: 'Στους **Χαρακτήρες** και στα **Boxes χαρακτήρων**, οι ταξινομήσεις **Captain ATK boost** και **Captain HP boost** χρησιμοποιούν το κανονικό Captain ability, όπως και το **Auto Team Builder**.',
      },
    ],
  },
  {
    version: '0.10.8',
    date: '2026-12-05',
    userVisible: true,
    headline: {
      en: 'Auto Team Builder says "Both sides" for dual Captains, in your language',
      el: 'Το Auto Team Builder γράφει «Και οι δύο πλευρές» για τους dual Captains, στη γλώσσα σου',
    },
    summaryEn:
      'On **Auto Team Builder**, the Captain\'s branch choice for a dual Captain now reads **Both sides** instead of **Both**. When a built team uses both sides, the Captain\'s **character card** in the **results list** says **Uses both sides** instead of "Starts as Both", and a Captain you place in the **team slots** shows **Both sides**. Before, the card and the slot showed the English word "Both" even in Greek. Only the wording changed: the numbers stay the same.',
    summaryEl:
      'Στο **Auto Team Builder**, η επιλογή branch του Captain για έναν dual Captain γράφει πλέον **Και οι δύο πλευρές** αντί για **Και οι δύο**. Όταν μια ομάδα χρησιμοποιεί και τις δύο πλευρές, η **κάρτα χαρακτήρα** του Captain στη **λίστα αποτελεσμάτων** γράφει **Με τις δύο πλευρές** αντί για «Ξεκινά ως Both», και ένας Captain που βάζεις στις **θέσεις της ομάδας** δείχνει **Και οι δύο πλευρές**. Πριν, η κάρτα και η θέση έδειχναν την αγγλική λέξη «Both» ακόμα και στα ελληνικά. Άλλαξε μόνο η διατύπωση: τα νούμερα μένουν ίδια.',
    added: [],
    improved: [
      {
        en: 'On **Auto Team Builder**, the Captain\'s branch choice for a dual Captain reads **Both sides** instead of **Both**.',
        el: 'Στο **Auto Team Builder**, η επιλογή branch του Captain για έναν dual Captain γράφει **Και οι δύο πλευρές** αντί για **Και οι δύο**.',
      },
    ],
    fixed: [
      {
        en: 'On **Auto Team Builder**, the Captain\'s **character card** in the **results list** and the **team slots** no longer show the English word "Both" in Greek; they say **Uses both sides** and **Both sides** in your language.',
        el: 'Στο **Auto Team Builder**, η **κάρτα χαρακτήρα** του Captain στη **λίστα αποτελεσμάτων** και οι **θέσεις της ομάδας** δεν δείχνουν πια την αγγλική λέξη «Both» στα ελληνικά· γράφουν **Με τις δύο πλευρές** και **Και οι δύο πλευρές**.',
      },
    ],
  },
  {
    version: '0.10.7',
    date: '2026-12-05',
    userVisible: true,
    headline: {
      en: 'Seven dual Captains get their combined ability on Captain Coverage',
      el: 'Επτά dual Captains παίρνουν την κοινή τους ικανότητα στο Captain Coverage',
    },
    summaryEn:
      'Seven dual characters mention the VS Gauge in their Captain ability: Nami & Vivi, Crocodile & Mihawk, Burgess & Shiryu, St. Mars & St. Saturn, St. Peter & St. Warcury, Van Ogre & Catarina Devon, and Luffy & Zoro (Captain and His Right-Hand Man). They were treated as VS units, so as Captain they lost their combined ability. On **Captain Coverage**, the **character cards** in the **results list** now count it: with Van Ogre & Catarina Devon as Captain, an [INT] or [QCK] character shows ATK ×5.75 instead of ×5.25. On **Manual Team Builder** and **Auto Team Builder**, the Captain\'s branch choice now also offers **Both** for these seven; they still start on one single side, as before, so the numbers you saw before stay the same.',
    summaryEl:
      'Επτά dual χαρακτήρες αναφέρουν το VS Gauge στο Captain ability τους: Nami & Vivi, Crocodile & Mihawk, Burgess & Shiryu, St. Mars & St. Saturn, St. Peter & St. Warcury, Van Ogre & Catarina Devon και Luffy & Zoro (Captain and His Right-Hand Man). Θεωρούνταν VS, οπότε ως Captain έχαναν την κοινή τους ικανότητα. Στο **Captain Coverage**, οι **κάρτες χαρακτήρων** της **λίστας αποτελεσμάτων** τη μετράνε πλέον: με τους Van Ogre & Catarina Devon ως Captain, ένας [INT] ή [QCK] χαρακτήρας δείχνει ATK ×5.75 αντί για ×5.25. Στο **Manual Team Builder** και στο **Auto Team Builder**, η επιλογή branch του Captain δίνει πλέον και το **Both** για αυτούς τους επτά· ξεκινούν ακόμα από μία μονή μορφή, όπως πριν, οπότε τα νούμερα που έβλεπες μένουν ίδια.',
    added: [],
    improved: [
      {
        en: 'On **Manual Team Builder** and **Auto Team Builder**, the Captain\'s branch choice offers **Both** for these seven dual Captains, like every other dual Captain.',
        el: 'Στο **Manual Team Builder** και στο **Auto Team Builder**, η επιλογή branch του Captain δίνει **Both** για αυτούς τους επτά dual Captains, όπως για κάθε άλλο dual Captain.',
      },
    ],
    fixed: [
      {
        en: 'On **Captain Coverage**, the **character cards** count the combined Captain ability of these seven dual Captains instead of only their single sides.',
        el: 'Στο **Captain Coverage**, οι **κάρτες χαρακτήρων** μετράνε την κοινή Captain ικανότητα αυτών των επτά dual Captains αντί μόνο για τις μονές τους μορφές.',
      },
    ],
  },
  {
    version: '0.10.6',
    date: '2026-12-05',
    userVisible: true,
    headline: {
      en: 'Captain Coverage shows the bonus of the tier you pick for Robin, Usopp, Franky and Bon Clay',
      el: 'Το Captain Coverage δείχνει το μπόνους του tier που διαλέγεις για Robin, Usopp, Franky και Bon Clay',
    },
    summaryEn:
      'On **Captain Coverage**, the HP and ATK on the **character cards** in the **results list** now follow the tier you select for Nico Robin, Usopp, Franky and Bon Clay. Tier 1 shows their normal bonus (HP ×1.2, ATK ×3) and Tier 2 their Boosted Ability (HP ×1.3, ATK ×5); before, the cards always showed the Boosted Ability. With a Friend Captain, each leader adds only what the same form of the character can earn, and a dual or VS card names the form that earns the numbers shown.',
    summaryEl:
      'Στο **Captain Coverage**, το HP και το ATK στις **κάρτες χαρακτήρων** της **λίστας αποτελεσμάτων** ακολουθούν πλέον το tier που διαλέγεις για τους Nico Robin, Usopp, Franky και Bon Clay. Το Tier 1 δείχνει το κανονικό τους μπόνους (HP ×1.2, ATK ×3) και το Tier 2 το Boosted Ability (HP ×1.3, ATK ×5)· πριν, οι κάρτες έδειχναν πάντα το Boosted Ability. Με Friend Captain, κάθε leader προσθέτει μόνο ό,τι μπορεί να πάρει η ίδια μορφή του χαρακτήρα, και μια dual ή VS κάρτα γράφει ποια μορφή παίρνει τα νούμερα που φαίνονται.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'On **Captain Coverage**, the **character cards** show HP ×1.2 and ATK ×3 when Tier 1 is selected for Nico Robin, Usopp, Franky or Bon Clay, instead of the Boosted Ability\'s HP ×1.3 and ATK ×5.',
        el: 'Στο **Captain Coverage**, οι **κάρτες χαρακτήρων** δείχνουν HP ×1.2 και ATK ×3 όταν είναι επιλεγμένο το Tier 1 για Nico Robin, Usopp, Franky ή Bon Clay, αντί για το HP ×1.3 και ATK ×5 του Boosted Ability.',
      },
      {
        en: 'On **Captain Coverage**, with one of these four as Captain and a **Friend Captain**, a dual or VS card no longer multiplies bonuses that two different forms earn, and names the form that earns the HP and ATK shown.',
        el: 'Στο **Captain Coverage**, με έναν από αυτούς τους τέσσερις ως Captain και έναν **Friend Captain**, μια dual ή VS κάρτα δεν πολλαπλασιάζει πια μπόνους που παίρνουν δύο διαφορετικές μορφές, και γράφει ποια μορφή παίρνει το HP και το ATK που φαίνονται.',
      },
    ],
  },
  {
    version: '0.10.5',
    date: '2026-12-04',
    userVisible: true,
    headline: {
      en: '4 new characters join the roster',
      el: '4 νέοι χαρακτήρες μπαίνουν στη λίστα',
    },
    summaryEn: 'The nightly check of the game\'s data brought in 4 new characters: Saintess Gunko - Mission-Fulfilling Arrow, Hajrudin & Stansen - Heading to the Underworld to Prevent Tragedy, Goldberg - With His Living Shield and Gerd - Praising Thumbs-Up. They are already everywhere the app lists characters - search, Characters, Captain Coverage, both team builders and the ability filters - with their Captain Ability, special and potentials read and sorted like every other card. Nothing else in the app changed in this release.',
    summaryEl: 'Ο νυχτερινός έλεγχος των δεδομένων του παιχνιδιού έφερε 4 νέους χαρακτήρες: Saintess Gunko - Mission-Fulfilling Arrow, Hajrudin & Stansen - Heading to the Underworld to Prevent Tragedy, Goldberg - With His Living Shield και Gerd - Praising Thumbs-Up. Βρίσκονται ήδη παντού όπου η εφαρμογή δείχνει χαρακτήρες - στην αναζήτηση, στα Characters, στο Captain Coverage, και στους δύο team builders και στα φίλτρα ικανοτήτων - με το Captain Ability, το special και τα potentials τους διαβασμένα και ταξινομημένα όπως κάθε άλλης κάρτας. Τίποτε άλλο δεν άλλαξε σε αυτή την έκδοση.',
    added: [
      {
        en: 'Saintess Gunko - Mission-Fulfilling Arrow (5-star DEX Striker/Free Spirit), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the **ability filters** and on **Captain Coverage** the same way every other character does.',
        el: 'Saintess Gunko - Mission-Fulfilling Arrow (5 αστέρων DEX Striker/Free Spirit), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα **φίλτρα ικανοτήτων** και στο **Captain Coverage** όπως κάθε άλλος χαρακτήρας.',
      },
      {
        en: 'Hajrudin & Stansen - Heading to the Underworld to Prevent Tragedy (6-star PSY,STR Striker/Powerhouse), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the **ability filters** and on **Captain Coverage** the same way every other character does.',
        el: 'Hajrudin & Stansen - Heading to the Underworld to Prevent Tragedy (6 αστέρων PSY,STR Striker/Powerhouse), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα **φίλτρα ικανοτήτων** και στο **Captain Coverage** όπως κάθε άλλος χαρακτήρας.',
      },
      {
        en: 'Goldberg - With His Living Shield (5-star STR Striker/Powerhouse), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the **ability filters** and on **Captain Coverage** the same way every other character does.',
        el: 'Goldberg - With His Living Shield (5 αστέρων STR Striker/Powerhouse), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα **φίλτρα ικανοτήτων** και στο **Captain Coverage** όπως κάθε άλλος χαρακτήρας.',
      },
      {
        en: 'Gerd - Praising Thumbs-Up (5-star STR Striker/Powerhouse), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the **ability filters** and on **Captain Coverage** the same way every other character does.',
        el: 'Gerd - Praising Thumbs-Up (5 αστέρων STR Striker/Powerhouse), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα **φίλτρα ικανοτήτων** και στο **Captain Coverage** όπως κάθε άλλος χαρακτήρας.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.10.4',
    date: '2026-12-03',
    userVisible: true,
    headline: {
      en: 'Firetank Pirates - Familial Bonds shows its HP boost, and own-ATK boosts stay out of the crew boost',
      el: 'Ο Firetank Pirates - Familial Bonds δείχνει το HP boost του, και τα boosts στο δικό του ATK μένουν εκτός του crew boost',
    },
    summaryEn:
      'In **Captain Coverage** and **Auto Team Builder**, Firetank Pirates - Familial Bonds now shows the HP ×1.3 it gives Shooter and Driven characters; the words "but boosts ATK of this character" in its ability had hidden it. A captain\'s boost to its own ATK, written as "this character\'s ATK" or "own ATK", no longer counts as a boost for the whole crew.',
    summaryEl:
      'Στο **Captain Coverage** και στο **Auto Team Builder**, ο Firetank Pirates - Familial Bonds δείχνει πλέον το HP ×1.3 που δίνει στους Shooter και Driven χαρακτήρες· το «but boosts ATK of this character» στο ability του το έκρυβε. Ένα boost του captain στο δικό του ATK, γραμμένο ως «this character\'s ATK» ή «own ATK», δεν μετράει πια ως boost για όλη την ομάδα.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'In **Captain Coverage** and **Auto Team Builder**, both versions of Firetank Pirates - Familial Bonds now give Shooter and Driven characters their HP ×1.3 boost.',
        el: 'Στο **Captain Coverage** και στο **Auto Team Builder**, και οι δύο εκδοχές του Firetank Pirates - Familial Bonds δίνουν πλέον στους Shooter και Driven χαρακτήρες το HP ×1.3 boost τους.',
      },
      {
        en: 'In **Captain Coverage**, a captain that boosts a class and its own ATK more, such as "Slasher characters by 2x and own ATK by 4x", now shows the class boost (×2), not its own (×4).',
        el: 'Στο **Captain Coverage**, ένας captain που δίνει boost σε μια κλάση και μεγαλύτερο στο δικό του ATK, όπως «Slasher characters by 2x and own ATK by 4x», δείχνει πλέον το boost της κλάσης (×2), όχι το δικό του (×4).',
      },
    ],
  },
  {
    version: '0.10.3',
    date: '2026-12-02',
    userVisible: true,
    headline: {
      en: '13 captains no longer hide a boost behind "when rewinded"',
      el: '13 captains δεν κρύβουν πια ένα boost πίσω από το «when rewinded»',
    },
    summaryEn:
      'Captains whose ability ends with "and restores Special Cooldown … when they are rewinded" had the boost before it read as if it only worked after a rewind. In **Captain Coverage** and **Auto Team Builder**, 13 captains, such as Dr. Vegapunk - Head of the Punk Hazard Research Facility and S-Bear, now show that HP or ATK boost as always on.',
    summaryEl:
      'Captains με ability που τελειώνει σε «and restores Special Cooldown … when they are rewinded» είχαν το boost πριν από αυτό σαν να ισχύει μόνο μετά από rewind. Στο **Captain Coverage** και στο **Auto Team Builder**, 13 captains, όπως οι Dr. Vegapunk - Head of the Punk Hazard Research Facility και S-Bear, δείχνουν πλέον αυτό το HP ή ATK boost ως μόνιμο.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'In **Captain Coverage** and **Auto Team Builder**, 13 captains whose ability ends with "restores … when they are rewinded" now carry their HP or ATK boost without that condition, and S-Bear gets its HP boost back.',
        el: 'Στο **Captain Coverage** και στο **Auto Team Builder**, 13 captains με ability που τελειώνει σε «restores … when they are rewinded» έχουν πλέον το HP ή ATK boost τους χωρίς αυτόν τον όρο, και ο S-Bear ξαναπαίρνει το HP boost του.',
      },
    ],
  },
  {
    version: '0.10.2',
    date: '2026-12-02',
    userVisible: true,
    headline: {
      en: '25 captains now show their HP boost in Captain Coverage',
      el: '25 captains δείχνουν πλέον το HP boost τους στο Captain Coverage',
    },
    summaryEn:
      'Captains whose ability says "boosts ATK of X characters by …, boosts their HP by …" lost the HP part, so **Captain Coverage** and **Auto Team Builder** showed only their ATK boost. 25 captains, such as Law: Midnight Doctor and Bartholomew Kuma - All Repelling Paws, now show their HP boost too.',
    summaryEl:
      'Captains με ability που γράφει «boosts ATK of X characters by …, boosts their HP by …» έχαναν το κομμάτι του HP, οπότε το **Captain Coverage** και το **Auto Team Builder** έδειχναν μόνο το ATK boost τους. 25 captains, όπως οι Law: Midnight Doctor και Bartholomew Kuma - All Repelling Paws, δείχνουν πλέον και το HP boost τους.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'In **Captain Coverage** and **Auto Team Builder**, 25 captains whose ability adds ", boosts their HP by …" after their ATK boost now carry that HP boost, including the Limit Break ability of two of them.',
        el: 'Στο **Captain Coverage** και στο **Auto Team Builder**, 25 captains που γράφουν «, boosts their HP by …» μετά το ATK boost τους έχουν πλέον αυτό το HP boost, μαζί με το Limit Break ability δύο από αυτούς.',
      },
    ],
  },
  {
    version: '0.10.1',
    date: '2026-11-29',
    userVisible: true,
    headline: {
      en: 'More captains get their captain tier in Captain Coverage',
      el: 'Περισσότεροι captains παίρνουν captain tier στο Captain Coverage',
    },
    summaryEn:
      'Some captains had no captain tier because their ATK boost is worded in an unusual way, so **Captain Coverage** and **Auto Team Builder** never offered them. They now get their tier, and a few other captains gain a tier they were missing.',
    summaryEl:
      'Κάποιοι captains δεν είχαν captain tier, επειδή το ATK boost τους είναι γραμμένο με ασυνήθιστη διατύπωση, και έτσι το **Captain Coverage** και το **Auto Team Builder** δεν τους πρότειναν ποτέ. Τώρα παίρνουν το tier τους, και μερικοί ακόμη captains αποκτούν ένα tier που τους έλειπε.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'In **Captain Coverage** and **Auto Team Builder**, captains whose boost reads, for example, "Slasher and Driven character’s ATK" or "all character" now get their captain tier.',
        el: 'Στο **Captain Coverage** και στο **Auto Team Builder**, captains με boost γραμμένο, για παράδειγμα, «Slasher and Driven character’s ATK» ή «all character» παίρνουν πλέον το captain tier τους.',
      },
      {
        en: 'In **Captain Coverage** and on the **Character** screen, a captain that boosts one exact cost besides a range, such as "Cost 54 or 20 or less", gets its tier, and the tier reads "Cost ≤ 20 · or Cost 54".',
        el: 'Στο **Captain Coverage** και στην **οθόνη χαρακτήρα**, ένας captain που ενισχύει ένα συγκεκριμένο κόστος εκτός από ένα εύρος, όπως «Cost 54 or 20 or less», παίρνει το tier του, που γράφει «Κόστος ≤ 20 · ή Κόστος 54».',
      },
      {
        en: 'Four captains (Kozuki Sukiyaki, Zoro, Tashigi and Emet) now carry their real ATK and HP boost, so sorting by boost in **Captain Coverage** and the leader boost controls in **Auto Team Builder** place them correctly.',
        el: 'Τέσσερις captains (Kozuki Sukiyaki, Zoro, Tashigi και Emet) έχουν πλέον το πραγματικό ATK και HP boost τους, οπότε η ταξινόμηση κατά boost στο **Captain Coverage** και οι ρυθμίσεις leader boost στο **Auto Team Builder** τους βάζουν στη σωστή θέση.',
      },
    ],
  },
  {
    version: '0.10.0',
    date: '2026-11-27',
    userVisible: true,
    headline: {
      en: 'Build teams only from units you can still farm, buy or pull with Friend Points',
      el: 'Φτιάξε ομάδες μόνο με χαρακτήρες που βγαίνουν από πίστες, shops ή Friend Points',
    },
    summaryEn:
      'In **Auto Team Builder**, a new toggle in the filters, **Only farmable, shop and Friend Point units**, limits auto-fill to units that drop from a stage, are sold in a shop or come from the Friend Point banner, plus every form they evolve into. It is off by default, and it narrows your box or favourites when you build from those.',
    summaryEl:
      'Στο **Auto Team Builder**, ένας νέος διακόπτης στα φίλτρα, **Only farmable, shop and Friend Point units**, κρατά στο auto-fill μόνο χαρακτήρες που πέφτουν από πίστα, πωλούνται σε shop ή βγαίνουν από το Friend Point banner, μαζί με κάθε μορφή στην οποία εξελίσσονται. Είναι κλειστός από προεπιλογή και, όταν χτίζεις από το box ή τα αγαπημένα σου, τα περιορίζει ακόμη περισσότερο.',
    added: [
      {
        en: 'The **Characters** screen now includes a new entry for **Rodo - Livedolls in His Palm** (6-star DEX Slasher/Powerhouse).',
        el: 'Στην **οθόνη χαρακτήρων** προστέθηκε νέα καταχώριση για τον **Rodo - Livedolls in His Palm** (6 αστέρων DEX Slasher/Powerhouse).',
      },
      {
        en: 'In **Auto Team Builder**, the **Only farmable, shop and Friend Point units** toggle in the filters. Your locked picks and a Friend Captain from any player stay as they are.',
        el: 'Στο **Auto Team Builder**, ο διακόπτης **Only farmable, shop and Friend Point units** στα φίλτρα. Οι χαρακτήρες που κλείδωσες και ένας Friend Captain από οποιονδήποτε παίκτη μένουν όπως είναι.',
      },
      {
        en: 'In **Auto Team Builder**, the Candidate pool card in the results says when the toggle was on, and the button that saves the pool as a box keeps only those units.',
        el: 'Στο **Auto Team Builder**, η κάρτα Candidate pool στα αποτελέσματα λέει όταν ο διακόπτης ήταν ανοιχτός, και το κουμπί που αποθηκεύει το pool ως box κρατά μόνο αυτούς τους χαρακτήρες.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.9.0',
    date: '2026-11-26',
    userVisible: true,
    headline: {
      en: 'Plan evolutions for a whole team or box and find supports for a character',
      el: 'Δες τα υλικά εξέλιξης για ολόκληρη ομάδα ή box και βρες supports για έναν χαρακτήρα',
    },
    summaryEn:
      'In **Saved Teams** and **Character Boxes**, open Evolution materials to see the totals and the known places to find each material. On the **Character** screen, open Support finder to see who can support that character and who can use their support.',
    summaryEl:
      'Στις **Αποθηκευμένες ομάδες** και στα **Boxes χαρακτήρων**, άνοιξε τα Υλικά εξέλιξης για να δεις πόσα υλικά χρειάζονται οι χαρακτήρες σου και πού θα τα βρεις όταν υπάρχει γνωστή πίστα. Στην **οθόνη χαρακτήρα**, πάτησε «Βρες supports» για να δεις ποιοι μπορούν να τον υποστηρίξουν και σε ποιους μπορεί ο ίδιος να δώσει support.',
    added: [
      {
        en: 'The **Characters** screen now includes new entries for Nico Robin, Nami, Usopp, Ronja, Saul and Saintess Gunko.',
        el: 'Στην **οθόνη χαρακτήρων** προστέθηκαν νέες καταχωρίσεις για τους Nico Robin, Nami, Usopp, Ronja, Saul και Saintess Gunko.',
      },
      {
        en: 'In **Saved Teams**, select teams and a box to add up the materials from the forms you own to the forms your teams need. A character shared by two teams counts once.',
        el: 'Στις **Αποθηκευμένες ομάδες**, διάλεξε ομάδες και box για να δεις το σύνολο των υλικών από τις μορφές που έχεις μέχρι εκείνες που χρειάζονται οι ομάδες σου. Ένας χαρακτήρας που παίζει σε δύο ομάδες μετρά μία φορά.',
      },
      {
        en: 'In **Character Boxes**, the Evolution materials card totals the steps to each final form. Characters with a choice of final form appear in a separate list.',
        el: 'Στα **Boxes χαρακτήρων**, η κάρτα Υλικά εξέλιξης αθροίζει τα υλικά όλων των βημάτων μέχρι την τελική μορφή. Οι χαρακτήρες με περισσότερες από μία τελικές μορφές εμφανίζονται χωριστά.',
      },
      {
        en: 'On the **Character** screen, search for compatible supports across the catalogue or limit the search to one of your boxes.',
        el: 'Στην **οθόνη χαρακτήρα**, αναζήτησε συμβατά supports σε όλο τον κατάλογο ή μόνο σε ένα δικό σου box.',
      },
    ],
    improved: [
      {
        en: 'In **Manual Team Builder**, the ability panel for each crew member includes the extra turns their special grants when your crew meets its captain condition.',
        el: 'Στο **Manual Team Builder**, οι ικανότητες κάθε μέλους της ομάδας περιλαμβάνουν τους επιπλέον γύρους που δίνει το special του όταν η ομάδα πληροί την προϋπόθεση για τον Captain.',
      },
    ],
    fixed: [
      {
        en: 'In **Auto Team Builder**, team search and the final team report now count a special’s extra effect when your Captain or Friend Captain meets its condition.',
        el: 'Στο **Auto Team Builder**, η αναζήτηση ομάδας και η τελική αναφορά υπολογίζουν πλέον και το πρόσθετο αποτέλεσμα ενός special όταν ο Captain ή ο Friend Captain πληροί την προϋπόθεση.',
      },
      {
        en: 'The **Home** screen and **Terms of Service** now describe the backup options available after the removal of Google sign-in and Drive sync.',
        el: 'Η **Αρχική** και οι **Όροι χρήσης** εξηγούν ποιες επιλογές αντιγράφων ασφαλείας υπάρχουν μετά την κατάργηση της σύνδεσης Google και του συγχρονισμού με το Drive.',
      },
    ],
  },
  {
    version: '0.8.1',
    date: '2026-11-19',
    userVisible: false,
    headline: {
      en: 'Housekeeping only - nothing changed on any screen',
      el: 'Μόνο συντήρηση - τίποτα δεν άλλαξε σε καμία οθόνη',
    },
    summaryEn:
      'Nothing in this release changes anything you can see or do in the app. The project\u2019s own notes were updated after the Google sign-in was removed in 0.8.0.',
    summaryEl:
      'Τίποτα σε αυτή την έκδοση δεν αλλάζει κάτι που βλέπεις ή κάνεις στην εφαρμογή. Ενημερώθηκαν οι εσωτερικές σημειώσεις του project μετά την αφαίρεση της σύνδεσης με Google στην 0.8.0.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.8.0',
    date: '2026-11-18',
    userVisible: true,
    headline: {
      en: '28 new characters, and no more Google sign-in: your old Drive backup imports in Settings',
      el: '28 νέοι χαρακτήρες, και χωρίς σύνδεση με Google: το παλιό backup του Drive εισάγεται στις Ρυθμίσεις',
    },
    summaryEn:
      '28 new characters join the roster, most of them from Halloween. The app also no longer signs in to Google and no longer syncs with Google Drive. Your teams, boxes and everything else stay on this device, and Export all data and Import all data in Settings move them to another one. If you used Drive sync, your last backup is still in your Google Drive, in the OPTC Team Builder folder: download it and import it with Import all data on the All Data card in Settings. Teams, boxes and your other lists are added to what the device already has; only the boost list is replaced by the one in the backup. The app also deletes the Google sign-in it kept on your device.',
    summaryEl:
      '28 νέοι χαρακτήρες μπαίνουν στη λίστα, οι περισσότεροι του Halloween. Επίσης η εφαρμογή δεν συνδέεται πια με Google και δεν συγχρονίζεται πια με το Google Drive. Οι ομάδες, τα boxes και όλα τα υπόλοιπα μένουν σε αυτή τη συσκευή, και η Εξαγωγή όλων και η Εισαγωγή όλων στις Ρυθμίσεις τα μεταφέρουν σε άλλη. Αν είχες συγχρονισμό Drive, το τελευταίο σου backup είναι ακόμα στο Google Drive σου, στον φάκελο OPTC Team Builder: κατέβασέ το και κάνε το εισαγωγή με την Εισαγωγή όλων στην κάρτα All Data των Ρυθμίσεων. Ομάδες, boxes και οι άλλες λίστες σου προστίθενται σε ό,τι έχει ήδη η συσκευή· μόνο η λίστα boost αντικαθίσταται από αυτή του backup. Η εφαρμογή σβήνει επίσης τη σύνδεση Google που κρατούσε στη συσκευή σου.',
    added: [
      {
        en: '28 new characters join the roster, among them the **Jolly Halloween Party** batch (Luffy & Chopper, Sanji, Brook), **Koala**, **Mihawk** and **Pudding** for Halloween, **Saintess Gunko (Imu Possessed)**, **Dorry** and **Broggy**, **Yamato** and **Ace & Sabo**. They are already everywhere the app lists characters: search, the **Characters** screen, **Captain Coverage**, both team builders and the ability filters.',
        el: '28 νέοι χαρακτήρες μπαίνουν στη λίστα, ανάμεσά τους η ομάδα **Jolly Halloween Party** (Luffy & Chopper, Sanji, Brook), οι **Koala**, **Mihawk** και **Pudding** του Halloween, η **Saintess Gunko (Imu Possessed)**, οι **Dorry** και **Broggy**, η **Yamato** και οι **Ace & Sabo**. Βρίσκονται ήδη παντού όπου η εφαρμογή δείχνει χαρακτήρες: στην αναζήτηση, στην οθόνη **Χαρακτήρες**, στο **Captain Coverage**, και στους δύο team builders και στα φίλτρα ικανοτήτων.',
      },
      {
        en: 'The **All Data** card in **Settings** tells you where your old **Google Drive** backup is and how to import it, and the data panel on **Home** says the same.',
        el: 'Η κάρτα **All Data** στις **Ρυθμίσεις** σου λέει πού είναι το παλιό σου backup στο **Google Drive** και πώς το εισάγεις, και το ίδιο λέει και η κάρτα δεδομένων στην **Αρχική**.',
      },
    ],
    improved: [
      {
        en: 'The **Log in** row is gone from the **side menu**, and the **Account** screen is gone with it. An old link to it opens **Settings** instead.',
        el: 'Η γραμμή **Σύνδεση** έφυγε από το **πλαϊνό μενού**, και μαζί της η οθόνη **Λογαριασμός**. Ένας παλιός σύνδεσμος προς αυτή ανοίγει πλέον τις **Ρυθμίσεις**.',
      },
      {
        en: 'The card **This install is empty** on **Home** now offers only **Import a file**, and says where a former Drive user finds their backup.',
        el: 'Η κάρτα **Αυτή η εγκατάσταση είναι άδεια** στην **Αρχική** προσφέρει πλέον μόνο **Εισαγωγή αρχείου**, και λέει πού βρίσκει το backup του όποιος είχε συγχρονισμό Drive.',
      },
      {
        en: 'The **Privacy Policy** no longer describes Google sign-in or Google Drive backups.',
        el: 'Η **Πολιτική απορρήτου** δεν περιγράφει πια σύνδεση με Google ούτε backups στο Google Drive.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.7.0',
    date: '2026-09-25',
    userVisible: true,
    headline: {
      en: 'Plan a Treasure Map, keep a class out of your team, and see how to get any character',
      el: 'Σχεδίασε ένα Treasure Map, κράτα μια class έξω από την ομάδα σου, και δες πώς αποκτάς κάθε χαρακτήρα',
    },
    summaryEn:
      'A big one, with four Halloween characters on top. Saved Teams can now check a whole Treasure Map plan for units you used twice, a saved enemy can keep a type or class out of the team Auto Team Builder builds, and Auto Team Rumble Builder can avoid a style for an Assault Rumble boss. The Character screen now tells you how to get a character, reads a support\'s Auto+ and a unit\'s Grand Party in words, and no longer lists score thresholds and skulls as if they were characters. Search finds characters by the names the community uses and ignores punctuation. A class filter also finds dual and VS characters by the class they take after a swap. In the Android app, an export now reaches you through the share sheet, a share link opens the team, the back key on Home leaves the app and an update downloads only once. And many fixes besides: Captains that boost by cost or rarity count again, saving a team a second time on Captain Coverage keeps its notes and ship, an imported enemy keeps what its mechanics require, and dropdowns no longer run past the edge of a phone screen.',
    summaryEl:
      'Μεγάλη ενημέρωση, και τέσσερις χαρακτήρες του Halloween από πάνω. Οι Αποθηκευμένες ομάδες ελέγχουν πλέον ολόκληρο ένα πλάνο Treasure Map για χαρακτήρες που χρησιμοποίησες δύο φορές, ένας αποθηκευμένος εχθρός μπορεί να κρατά ένα type ή μια class έξω από την ομάδα που φτιάχνει το Auto Team Builder, και το Auto Team Rumble Builder μπορεί να αποφεύγει ένα style για ένα boss του Assault Rumble. Η οθόνη Χαρακτήρα σου λέει τώρα πώς αποκτάς τον χαρακτήρα, διαβάζει σε λέξεις το Auto+ ενός support και το Grand Party ενός χαρακτήρα, και δεν δείχνει πια όρια σκορ και κρανία σαν να ήταν χαρακτήρες. Η αναζήτηση βρίσκει χαρακτήρες με τα ονόματα που χρησιμοποιεί η κοινότητα και αγνοεί τα σημεία στίξης. Ένα φίλτρο class βρίσκει πλέον και dual και VS χαρακτήρες με την class που παίρνουν μετά από swap. Στο Android app, μια εξαγωγή φτάνει πλέον σε σένα μέσα από το μενού κοινοποίησης, ένα share link ανοίγει την ομάδα, το κουμπί πίσω στην Αρχική βγαίνει από την εφαρμογή και μια ενημέρωση κατεβαίνει μόνο μία φορά. Και πολλές ακόμη διορθώσεις: οι Captains που ενισχύουν με βάση το cost ή το rarity μετράνε ξανά, η δεύτερη αποθήκευση μιας ομάδας στο Captain Coverage κρατά τις σημειώσεις και το πλοίο της, ένας εισαγόμενος εχθρός κρατά ό,τι απαιτούν οι μηχανισμοί του, και τα αναδυόμενα μενού επιλογής δεν ξεφεύγουν πια από την άκρη της οθόνης του κινητού.',
    added: [
      {
        en: 'Four new characters join the roster: **Zoro & Robin - Jolly Halloween Party** (6-star PSY Cerebral/Powerhouse), **Usopp & Franky - Jolly Halloween Party** (6-star PSY Powerhouse/Shooter), **Nami - Jolly Halloween Party** (5-star PSY Cerebral/Striker) and **Sir Crocodile: Ruler\'s Delectation - Happy Spooky Halloween!** (5+ star INT Cerebral/Driven). They are already everywhere the app lists characters: search, the **Characters** screen, **Captain Coverage**, both team builders and the ability filters.',
        el: 'Τέσσερις νέοι χαρακτήρες μπαίνουν στη λίστα: **Zoro & Robin - Jolly Halloween Party** (6 αστέρων PSY Cerebral/Powerhouse), **Usopp & Franky - Jolly Halloween Party** (6 αστέρων PSY Powerhouse/Shooter), **Nami - Jolly Halloween Party** (5 αστέρων PSY Cerebral/Striker) και **Sir Crocodile: Ruler\'s Delectation - Happy Spooky Halloween!** (5+ αστέρων INT Cerebral/Driven). Βρίσκονται ήδη παντού όπου η εφαρμογή δείχνει χαρακτήρες: στην αναζήτηση, στην οθόνη **Χαρακτήρες**, στο **Captain Coverage**, και στους δύο team builders και στα φίλτρα ικανοτήτων.',
      },
      {
        en: 'On **Saved Teams**, tick the teams of a Treasure Map plan and press **Check as a Treasure Map plan**. It marks every unit you used more than once - leaving out the **Friend Captain** seats and the team you mark as the **Ambush team** - and it never blocks or saves anything.',
        el: 'Στις **Αποθηκευμένες ομάδες**, τσέκαρε τις ομάδες ενός πλάνου Treasure Map και πάτησε **Έλεγχος ως πλάνο Treasure Map**. Σημειώνει κάθε χαρακτήρα που χρησιμοποίησες πάνω από μία φορά - εκτός από τις θέσεις **Friend Captain** και την ομάδα που σημειώνεις ως **Ομάδα Ambush** - και δεν μπλοκάρει ούτε αποθηκεύει ποτέ τίποτα.',
      },
      {
        en: 'The enemy pop-up on **Saved Enemies** has a new **Avoid or prefer** section, to keep types or classes out of the team or rank them higher. **Auto Team Builder** keeps avoided units out unless no team can be built without them, and then the **Final team report** says so. Choose **Rank them lower** to only push them down instead.',
        el: 'Το αναδυόμενο παράθυρο του εχθρού στους **Αποθηκευμένους εχθρούς** έχει νέα ενότητα **Αποφυγή ή προτίμηση**, για να κρατάς types ή classes έξω από την ομάδα ή να τα ανεβάζεις στην κατάταξη. Το **Auto Team Builder** κρατά έξω όσους αποφεύγονται, εκτός αν δεν βγαίνει ομάδα χωρίς αυτούς - και τότε το **Τελικό report ομάδας** το λέει. Διάλεξε **Να κατατάσσονται χαμηλότερα** για να πέφτουν απλώς πιο χαμηλά.',
      },
      {
        en: 'On **Auto Team Rumble Builder**, the new **Avoid style / type / class** filter keeps those units out of the team - for an Assault Rumble boss that punishes a style. When it leaves too few units for a team, the page says so.',
        el: 'Στο **Auto Team Rumble Builder**, το νέο φίλτρο **Αποφυγή style / type / class** κρατά αυτούς τους χαρακτήρες έξω από την ομάδα - για ένα boss του Assault Rumble που τιμωρεί ένα style. Όταν αφήνει πολύ λίγους χαρακτήρες για ομάδα, η σελίδα το λέει.',
      },
      {
        en: 'The **Character** screen has a new **How to get it** card: the recruits, shops, stages and login bonuses that give the character, or **By evolving** when that is the only way. 4,561 characters have one.',
        el: 'Η οθόνη **Χαρακτήρα** έχει νέα κάρτα **Πώς τον αποκτάς**: τα recruits, τα καταστήματα, τα stages και τα login bonuses που δίνουν τον χαρακτήρα, ή **Με εξέλιξη από** όταν αυτός είναι ο μόνος τρόπος. Την έχουν 4.561 χαρακτήρες.',
      },
      {
        en: 'On the **Character** screen, a support\'s **Auto+** reads as its own line in words - for example "at stage 3, fires the supported character\'s Special by itself" - and support text no longer shows stray formatting codes.',
        el: 'Στην οθόνη **Χαρακτήρα**, το **Auto+** ενός support διαβάζεται σε δική του γραμμή, σε λέξεις - για παράδειγμα «στο stage 3, ενεργοποιεί αυτόματα το Special του υποστηριζόμενου χαρακτήρα» - και το κείμενο του support δεν δείχνει πια σκόρπιους κωδικούς μορφοποίησης.',
      },
      {
        en: 'The **Character** screen has a **Grand Party** card, right after the Rumble card: the **Leader Skill**, the **Burst** and the **Burst Condition** in words, such as "After 2 crew members are defeated".',
        el: 'Η οθόνη **Χαρακτήρα** έχει κάρτα **Grand Party**, αμέσως μετά την κάρτα του Rumble: το **Leader Skill**, το **Burst** και τη **Συνθήκη Burst** σε λέξεις, όπως «Αφού ηττηθούν 2 μέλη του crew».',
      },
      {
        en: 'The **Special charge timeline** on **Auto Team Builder** now counts cuts at the start of the quest: an **event cut** you enter, for your Boosted units or the **Whole team**, and the Captain\'s, Friend Captain\'s and ship\'s own cuts. With **If Limit Broken** on, it adds Cooldown Reduction potentials and crewmate cuts. Each row says where its cut came from.',
        el: 'Ο **Χρόνος φόρτισης των specials** στο **Auto Team Builder** μετρά πλέον τις μειώσεις στην αρχή του quest: μια **μείωση από το event** που δίνεις, για τους Boosted χαρακτήρες σου ή για **Όλη η ομάδα**, και τις μειώσεις του ίδιου του Captain, του Friend Captain και του πλοίου. Με το **Αν έχει γίνει Limit Break** ανοιχτό, προσθέτει τα Cooldown Reduction potentials και τις μειώσεις των crewmates. Κάθε γραμμή λέει από πού ήρθε η μείωσή της.',
      },
      {
        en: 'Search on **Characters**, **Character Boxes**, **Manual Team Builder**, **Captain Coverage**, **Rumble Characters** and **Auto Team Rumble Builder** finds characters by the names the community uses, such as "V2 Legend Rayleigh" or "Story Katakuri", and ignores punctuation - "Monkey D Luffy" now finds every Luffy card, dot or no dot.',
        el: 'Η αναζήτηση στους **Χαρακτήρες**, στα **Boxes χαρακτήρων**, στο **Manual Team Builder**, στο **Captain Coverage**, στους **Rumble χαρακτήρες** και στο **Auto Team Rumble Builder** βρίσκει χαρακτήρες με τα ονόματα που χρησιμοποιεί η κοινότητα, όπως «V2 Legend Rayleigh» ή «Story Katakuri», και αγνοεί τα σημεία στίξης - το «Monkey D Luffy» βρίσκει πλέον κάθε κάρτα του Luffy, με τελεία ή χωρίς.',
      },
      {
        en: 'On the **Character** screen, an earlier form under **Evolves from** is marked **Same Captain Ability · cost N** when its Captain Ability is exactly the same and it costs less.',
        el: 'Στην οθόνη **Χαρακτήρα**, μια προηγούμενη μορφή κάτω από το **Προέρχεται από** σημειώνεται **Ίδιο Captain Ability · cost N** όταν έχει ακριβώς το ίδιο Captain Ability και μικρότερο cost.',
      },
    ],
    improved: [
      {
        en: 'In the **side menu**, the language switcher names both languages, **English** and **Ελληνικά**, and marks the one you are using, for screen readers too.',
        el: 'Στο **πλαϊνό μενού**, η εναλλαγή γλώσσας γράφει και τις δύο γλώσσες, **English** και **Ελληνικά**, και σημειώνει αυτή που χρησιμοποιείς, και για αναγνώστες οθόνης.',
      },
      {
        en: 'More of the app speaks Greek when you choose it: a failed OPTCbx import on **Characters** or **Settings** says what to do instead of showing an English error, and the **Compare teams** summary on **Auto Team Builder** and the **Drive sync review** on the **Account** screen are translated.',
        el: 'Περισσότερα σημεία της εφαρμογής μιλούν Ελληνικά όταν το διαλέγεις: ένα αποτυχημένο import από το OPTCbx στους **Χαρακτήρες** ή στις **Ρυθμίσεις** λέει τι να κάνεις αντί να δείχνει ένα αγγλικό μήνυμα λάθους, και η περίληψη της **Σύγκρισης ομάδων** στο **Auto Team Builder** και το **Drive sync review** στην οθόνη **Λογαριασμός** είναι μεταφρασμένα.',
      },
      {
        en: 'Whether two cards are the same character is now decided by the game data\'s own list of families instead of a guess from the name - on **Manual Team Builder**, **Captain Coverage**, **Auto Team Builder** and **Auto Team Rumble Builder**.',
        el: 'Το αν δύο κάρτες είναι ο ίδιος χαρακτήρας το αποφασίζει πλέον η λίστα οικογενειών των ίδιων των δεδομένων του παιχνιδιού, όχι μια εικασία από το όνομα - στο **Manual Team Builder**, στο **Captain Coverage**, στο **Auto Team Builder** και στο **Auto Team Rumble Builder**.',
      },
      {
        en: 'The **Class** filter on **Characters**, **Character Boxes**, **Manual Team Builder**, **Captain Coverage** and **Auto Team Builder** now also finds dual and VS characters whose class comes after a swap, and marks them - for example "Driven after swap (as Smoker)". The **Character** screen lists each form with its type and classes under **After swap**.',
        el: 'Το φίλτρο **Class** στους **Χαρακτήρες**, στα **Boxes χαρακτήρων**, στο **Manual Team Builder**, στο **Captain Coverage** και στο **Auto Team Builder** βρίσκει πλέον και dual και VS χαρακτήρες που παίρνουν την class μετά από swap, και τους σημειώνει - για παράδειγμα «Driven μετά από swap (ως Smoker)». Η οθόνη **Χαρακτήρα** δείχνει κάθε μορφή με το type και τις classes της κάτω από το **Μετά από swap**.',
      },
      {
        en: '**Name A→Z** sorts the same way on every screen, and **Character Boxes** keeps its order after you save a local edit.',
        el: 'Το **Name A→Z** ταξινομεί με τον ίδιο τρόπο σε κάθε οθόνη, και τα **Boxes χαρακτήρων** κρατούν τη σειρά τους αφού αποθηκεύσεις μια τοπική επεξεργασία.',
      },
      {
        en: 'Text no longer touches the edge of 25 cards across the app, and the **Privacy**, **Cookies** and **Terms** links at the bottom of the screen are readable and stay on screen at any text size.',
        el: 'Το κείμενο δεν ακουμπά πια την άκρη σε 25 κάρτες σε όλη την εφαρμογή, και οι σύνδεσμοι **Απόρρητο**, **Cookies** και **Όροι** στο κάτω μέρος της οθόνης διαβάζονται και μένουν μέσα στην οθόνη σε κάθε μέγεθος κειμένου.',
      },
      {
        en: 'In the **Android app**, Google sign-in and Drive sync are no longer offered, because that build cannot sign in yet. The **side menu** drops its **Log in** row, and **Home** and the **Account** screen explain how to move your data with **Export all data** and **Import all data** in **Settings** instead.',
        el: 'Στο **Android app**, η σύνδεση με Google και το Drive sync δεν προσφέρονται πια, γιατί αυτή η έκδοση δεν μπορεί ακόμη να συνδεθεί. Το **πλαϊνό μενού** δεν έχει πια τη γραμμή **Σύνδεση**, και η **Αρχική** και η οθόνη **Λογαριασμός** εξηγούν πώς μεταφέρεις τα δεδομένα σου με την **Εξαγωγή όλων** και την **Εισαγωγή όλων** στις **Ρυθμίσεις**.',
      },
    ],
    fixed: [
      {
        en: 'In the **Android app**, the back key on **Home** leaves the app, the top and bottom bars stay dark to match the app, and an update downloads once instead of twice when Android first asks for permission to install it.',
        el: 'Στο **Android app**, το κουμπί πίσω στην **Αρχική** βγαίνει από την εφαρμογή, οι μπάρες πάνω και κάτω μένουν σκούρες όπως η εφαρμογή, και μια ενημέρωση κατεβαίνει μία φορά αντί για δύο όταν το Android ζητά πρώτη φορά άδεια να την εγκαταστήσει.',
      },
      {
        en: 'In the **Android app**, every export - from **Settings**, **Saved Teams**, **Saved Enemies**, the **Character** screen, **Auto Team Builder** and **Auto Team Rumble Builder** - now opens the share sheet so you can save or send the file, and a copied share link opens the team on optcteambuilder.com.',
        el: 'Στο **Android app**, κάθε εξαγωγή - από τις **Ρυθμίσεις**, τις **Αποθηκευμένες ομάδες**, τους **Αποθηκευμένους εχθρούς**, την οθόνη **Χαρακτήρα**, το **Auto Team Builder** και το **Auto Team Rumble Builder** - ανοίγει πλέον το μενού κοινοποίησης για να αποθηκεύσεις ή να στείλεις το αρχείο, και ένα share link που αντέγραψες ανοίγει την ομάδα στο optcteambuilder.com.',
      },
      {
        en: '**Export all data** in **Settings** and **Google Drive sync** on the **Account** screen no longer save your Rumble opponents and your **Boosted** list as empty when you had not opened those screens yet. A **Merge** keeps the Rumble opponents and Crew Forge profiles that only Drive has, and synced lists keep their order.',
        el: 'Η **Εξαγωγή όλων** στις **Ρυθμίσεις** και το **Sync με Google Drive** στην οθόνη **Λογαριασμός** δεν αποθηκεύουν πια άδειους τους αντιπάλους σου στο Rumble και τη λίστα **Boosted**, όταν δεν είχες ανοίξει ακόμη εκείνες τις οθόνες. Ένα **Merge** κρατά τους αντιπάλους του Rumble και τα προφίλ του Crew Forge που έχει μόνο το Drive, και οι λίστες κρατούν τη σειρά τους μετά το sync.',
      },
      {
        en: 'On **Captain Coverage**, Captains that boost by cost or rarity no longer read **0 boosted**, and saving a team a second time keeps its notes and ship.',
        el: 'Στο **Captain Coverage**, οι Captains που ενισχύουν με βάση το cost ή το rarity δεν δείχνουν πια **0 boosted**, και η δεύτερη αποθήκευση μιας ομάδας κρατά τις σημειώσεις και το πλοίο της.',
      },
      {
        en: 'Saving a local edit of a character on the **Character** screen without changing anything no longer drops parts of the character.',
        el: 'Η αποθήκευση μιας τοπικής επεξεργασίας χαρακτήρα στην οθόνη **Χαρακτήρα** χωρίς καμία αλλαγή δεν χάνει πια κομμάτια του χαρακτήρα.',
      },
      {
        en: 'On **Saved Enemies**, an imported enemy keeps the requirements its mechanics imply, and two enemies with Greek or Japanese names no longer overwrite each other when imported.',
        el: 'Στους **Αποθηκευμένους εχθρούς**, ένας εχθρός που εισάγεις κρατά τις απαιτήσεις που προκύπτουν από τους μηχανισμούς του, και δύο εχθροί με ελληνικά ή ιαπωνικά ονόματα δεν αντικαθιστούν πια ο ένας τον άλλον στο import.',
      },
      {
        en: 'The **Team Coverage** panel on **Manual Team Builder**, **Captain Coverage**, **Auto Team Builder** and **Saved Teams** now shows for a team with no Friend Captain, and the **White Tiger** and **Polar Tang** ship chips count all six units they boost.',
        el: 'Το πάνελ **Κάλυψη ομάδας** στο **Manual Team Builder**, στο **Captain Coverage**, στο **Auto Team Builder** και στις **Αποθηκευμένες ομάδες** εμφανίζεται πλέον και για ομάδα χωρίς Friend Captain, και τα chips των πλοίων **White Tiger** και **Polar Tang** μετρούν και τους έξι χαρακτήρες που ενισχύουν.',
      },
      {
        en: 'Support-only characters can no longer take a crew seat on **Manual Team Builder**, **Captain Coverage** and **Auto Team Builder** - they belong in a Support slot, and the builder says why.',
        el: 'Οι χαρακτήρες μόνο για Support δεν μπορούν πια να πάρουν θέση στο πλήρωμα στο **Manual Team Builder**, στο **Captain Coverage** και στο **Auto Team Builder** - ανήκουν σε Support slot, και ο builder εξηγεί γιατί.',
      },
      {
        en: 'On **Crew Forge**, replacing the screenshot while a build is running no longer leaves teams from the old screenshot on screen.',
        el: 'Στο **Crew Forge**, η αντικατάσταση του screenshot ενώ τρέχει ένα build δεν αφήνει πια στην οθόνη ομάδες από το παλιό screenshot.',
      },
      {
        en: 'On **Auto Team Rumble Builder**, every unit is scored as it is before Level Limit Break, as the top of the page now says; a unit\'s LLB line was being counted on top of the line it replaces. An opponent team also keeps its board positions through **Download team JSON** and **Import team**.',
        el: 'Στο **Auto Team Rumble Builder**, κάθε χαρακτήρας βαθμολογείται όπως είναι πριν από το Level Limit Break, όπως λέει πλέον το πάνω μέρος της σελίδας - η γραμμή LLB ενός χαρακτήρα μετρούσε επιπλέον της γραμμής που αντικαθιστά. Επίσης, μια ομάδα αντιπάλου κρατά τις θέσεις της στο ταμπλό μέσα από τη **Λήψη ομάδας JSON** και το **Import team**.',
      },
      {
        en: 'The **Character** screen no longer lists score thresholds and skulls as drops or as characters to evolve with; a skull now reads **Skull of** the character, with how many you need.',
        el: 'Η οθόνη **Χαρακτήρα** δεν δείχνει πια όρια σκορ και κρανία σαν drops ή σαν χαρακτήρες για εξέλιξη - ένα κρανίο γράφεται πλέον **Κρανίο:** και ο χαρακτήρας, μαζί με πόσα χρειάζεσαι.',
      },
      {
        en: 'A Greek or accented Google name no longer turns into garbled letters after a restart, in the **side menu** and on the **Account** screen. **Import all data** in **Settings** no longer shows raw text codes after importing saved teams, and its messages follow a language switch.',
        el: 'Ένα ελληνικό ή τονισμένο όνομα Google δεν γίνεται πια ακατανόητοι χαρακτήρες μετά από επανεκκίνηση, στο **πλαϊνό μενού** και στην οθόνη **Λογαριασμός**. Η **Εισαγωγή όλων** στις **Ρυθμίσεις** δεν δείχνει πια ωμούς κωδικούς κειμένου μετά το import αποθηκευμένων ομάδων, και τα μηνύματά της ακολουθούν την αλλαγή γλώσσας.',
      },
      {
        en: 'Dropdowns no longer run past the edge of a phone screen when you choose many values - in the enemy pop-up on **Saved Enemies**, the avoid filter on **Auto Team Rumble Builder**, the **Class** filter on **Characters** and the other screens that share it, and **Roles** on **Rumble Characters**.',
        el: 'Τα μενού επιλογής δεν ξεφεύγουν πια από την άκρη της οθόνης του κινητού όταν διαλέγεις πολλές τιμές - στο αναδυόμενο παράθυρο του εχθρού στους **Αποθηκευμένους εχθρούς**, στο φίλτρο αποφυγής στο **Auto Team Rumble Builder**, στο φίλτρο **Class** στους **Χαρακτήρες** και στις άλλες οθόνες που το μοιράζονται, και στα **Roles** στους **Rumble χαρακτήρες**.',
      },
    ],
  },
  {
    version: '0.6.5',
    date: '2026-09-24',
    userVisible: true,
    headline: {
      en: 'Google Drive sync no longer empties your device, and Crew Forge tells you when its cut-off is too strict',
      el: 'Το Sync με Google Drive δεν αδειάζει πια τη συσκευή σου, και το Crew Forge σου λέει πότε το όριό του είναι πολύ αυστηρό',
    },
    summaryEn:
      "If you had no favourite characters, choosing Merge or Replace this device in Google Drive sync on the Account screen could empty this device. Everything it keeps was cleared - saved teams, enemies, character boxes and Rumble opponents among them - nothing came back from Drive, and nothing was uploaded either. The app now checks the whole backup before it changes anything on the device: a backup with no favourites is treated as exactly that, and a backup it cannot read leaves your data as it was. Separately, a screenshot import on Crew Forge now tells you how many slots had a best match that your profile's cut-off turned down, so a cut-off set too high no longer just looks like a worse import. And if you use a screen reader, the Character Tags and Ability filters buttons now read out what they show - how many tags and groups you picked - not only their name.",
    summaryEl:
      'Αν δεν είχες αγαπημένους χαρακτήρες, η επιλογή Merge ή Αντικατάσταση συσκευής στο Sync με Google Drive, στην οθόνη Λογαριασμός, μπορούσε να αδειάσει αυτή τη συσκευή. Όλα όσα κρατά σβήνονταν - ανάμεσά τους αποθηκευμένες ομάδες, εχθροί, boxes χαρακτήρων και αντίπαλοι του Rumble - τίποτα δεν επέστρεφε από το Drive, και τίποτα δεν ανέβαινε. Η εφαρμογή ελέγχει πλέον ολόκληρο το backup πριν αλλάξει οτιδήποτε στη συσκευή: ένα backup χωρίς αγαπημένους αντιμετωπίζεται ακριβώς έτσι, και ένα backup που δεν διαβάζεται αφήνει τα δεδομένα σου όπως ήταν. Χωριστά, ένα import από screenshot στο Crew Forge σου λέει τώρα πόσα slots είχαν καλύτερη αντιστοίχιση που απέρριψε το όριο του προφίλ σου, οπότε ένα όριο ρυθμισμένο πολύ ψηλά δεν μοιάζει πια απλώς με χειρότερο import. Και αν χρησιμοποιείς αναγνώστη οθόνης, τα κουμπιά Character Tags και Ability filters διαβάζουν πλέον αυτό που δείχνουν - πόσα tags και groups διάλεξες - και όχι μόνο το όνομά τους.',
    added: [],
    improved: [
      {
        en: "After a screenshot import on **Crew Forge**, the **Recognized slots** section now says how many slots had a best match that your profile's cut-off turned down. Those slots sit at the top of the list below it, so you can pick the right character - and if it keeps happening, you know to lower the cut-off in the profile.",
        el: 'Μετά από ένα import από screenshot στο **Crew Forge**, η ενότητα **Αναγνωρισμένα slots** λέει πλέον πόσα slots είχαν καλύτερη αντιστοίχιση που απέρριψε το όριο του προφίλ σου. Αυτά τα slots βρίσκονται στην κορυφή της λίστας από κάτω, οπότε μπορείς να διαλέξεις τον σωστό χαρακτήρα - κι αν συμβαίνει συνέχεια, ξέρεις ότι πρέπει να χαμηλώσεις το όριο στο προφίλ.',
      },
      {
        en: 'With a **screen reader**, the **Character Tags** filter button on **Characters**, **Character Boxes**, **Auto Team Builder**, **Auto Team Rumble Builder** and **Rumble Characters**, and the **Ability filters** and **Character Tags** buttons on **Captain Coverage**, now read out what they show - for example how many tags and groups you picked - instead of only their name.',
        el: 'Με **αναγνώστη οθόνης**, το κουμπί φίλτρου **Character Tags** στους **Χαρακτήρες**, στα **Boxes χαρακτήρων**, στο **Auto Team Builder**, στο **Auto Team Rumble Builder** και στους **Rumble χαρακτήρες**, καθώς και τα κουμπιά **Ability filters** και **Character Tags** στο **Captain Coverage**, διαβάζουν πλέον αυτό που δείχνουν - για παράδειγμα πόσα tags και groups διάλεξες - και όχι μόνο το όνομά τους.',
      },
    ],
    fixed: [
      {
        en: 'On the **Account** screen, **Google Drive sync** no longer empties this device when you have no favourite characters. Choosing **Merge** or **Replace this device** could clear everything it keeps - saved teams, enemies, character boxes, Rumble teams and opponents among them - with nothing restored and nothing uploaded. The whole backup is now checked before anything on the device changes, and a backup that cannot be read leaves your data exactly as it was.',
        el: 'Στην οθόνη **Λογαριασμός**, το **Sync με Google Drive** δεν αδειάζει πια αυτή τη συσκευή όταν δεν έχεις αγαπημένους χαρακτήρες. Η επιλογή **Merge** ή **Αντικατάσταση συσκευής** μπορούσε να σβήσει όλα όσα κρατά - ανάμεσά τους αποθηκευμένες ομάδες, εχθρούς, boxes χαρακτήρων, ομάδες και αντιπάλους του Rumble - χωρίς να επανέλθει ή να ανέβει τίποτα. Πλέον ολόκληρο το backup ελέγχεται πριν αλλάξει οτιδήποτε στη συσκευή, και ένα backup που δεν διαβάζεται αφήνει τα δεδομένα σου ακριβώς όπως ήταν.',
      },
    ],
  },
  {
    version: '0.6.4',
    date: '2026-09-22',
    userVisible: true,
    headline: {
      en: 'What\'s new stops showing you asterisks',
      el: 'Το What\'s new σταματά να σου δείχνει αστερίσκους',
    },
    summaryEn:
      'Every note in this list is written to point at the screen it happened on, and those screen names are meant to stand out. Until now they arrived with the asterisks still around them - you were reading `**Settings**` instead of Settings - which made every note harder to scan than it should have been. The names now stand out the way they were meant to, in both languages, on all 202 versions in the list at once. Nothing was rewritten to do it: the same words you would have read before are simply shown properly.',
    summaryEl:
      'Κάθε σημείωση σε αυτή τη λίστα γράφεται ώστε να δείχνει την οθόνη στην οποία έγινε η αλλαγή, και αυτά τα ονόματα οθονών υποτίθεται ότι ξεχωρίζουν. Μέχρι τώρα έφταναν με τους αστερίσκους ακόμα γύρω τους - διάβαζες `**Ρυθμίσεις**` αντί για Ρυθμίσεις - κάτι που έκανε κάθε σημείωση πιο δύσκολη στο διάβασμα από όσο έπρεπε. Τα ονόματα πλέον ξεχωρίζουν όπως έπρεπε εξαρχής, και στις δύο γλώσσες, σε όλες τις 202 εκδόσεις της λίστας ταυτόχρονα. Δεν ξαναγράφτηκε τίποτα για να γίνει αυτό: οι ίδιες λέξεις που θα διάβαζες και πριν απλώς εμφανίζονται σωστά.',
    added: [],
    improved: [
      {
        en: 'The **What\'s new** pop-up in the **side menu** now shows screen names in bold instead of wrapping them in asterisks. Every version in the list gets it, not just the newest.',
        el: 'Το αναδυόμενο παράθυρο **What\'s new** στο **πλαϊνό μενού** δείχνει πλέον τα ονόματα των οθονών με έντονα γράμματα, αντί να τα τυλίγει σε αστερίσκους. Ισχύει για κάθε έκδοση της λίστας, όχι μόνο για την πιο πρόσφατη.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.6.3',
    date: '2026-09-22',
    userVisible: true,
    headline: {
      en: 'Tell us when a character looks wrong, and What\'s new stops making you scroll',
      el: 'Πες μας όταν ένας χαρακτήρας φαίνεται λάθος, και το What\'s new σταματά να σε βάζει να κάνεις scroll',
    },
    summaryEn:
      'If you know a character has an ability the app did not find, there was nothing you could do about it except fix it on your own device. The Character screen now has a button that writes the whole thing up for you - the character, everything the app worked out about it, and which version of the app and of the data you are on - and copies it, so all you add is what you expected. The What\'s new pop-up in the side menu had grown to 201 versions in one long list; it now starts at the ones that arrived since you last opened it, keeps the five most recent open below that, and puts everything else behind one tap. Nothing was removed - every version is still there. And the Character Boxes list was showing a raw machine date; it now shows a real one, in your language and your own time.',
    summaryEl:
      'Αν ξέρεις ότι ένας χαρακτήρας έχει μια ικανότητα που η εφαρμογή δεν βρήκε, δεν υπήρχε τίποτα να κάνεις γι αυτό εκτός από το να το διορθώσεις στη δική σου συσκευή. Η οθόνη Χαρακτήρα έχει πλέον ένα κουμπί που τα γράφει όλα για λογαριασμό σου - τον χαρακτήρα, όσα έβγαλε η εφαρμογή γι αυτόν, και σε ποια έκδοση της εφαρμογής και των δεδομένων είσαι - και τα αντιγράφει, οπότε εσύ προσθέτεις μόνο τι περίμενες. Το αναδυόμενο παράθυρο What\'s new στο πλαϊνό μενού είχε φτάσει τις 201 εκδόσεις σε μία μεγάλη λίστα - τώρα ξεκινά από όσες ήρθαν μετά την τελευταία φορά που το άνοιξες, κρατά ανοιχτές τις πέντε πιο πρόσφατες από κάτω, και βάζει όλες τις υπόλοιπες πίσω από ένα πάτημα. Δεν αφαιρέθηκε τίποτα - κάθε έκδοση είναι ακόμα εκεί. Και η λίστα στα Character Boxes έδειχνε μια ωμή ημερομηνία μηχανής - τώρα δείχνει κανονική, στη γλώσσα σου και στη δική σου ώρα.',
    added: [
      {
        en: 'The **Character** screen has a new **Something here looks wrong** button, with the local tools. It copies a ready-made report - the character, everything the app worked out about it, the app version and the data version - and leaves you one line to fill in.',
        el: 'Η οθόνη **Χαρακτήρα** έχει ένα νέο κουμπί **Κάτι εδώ φαίνεται λάθος**, μαζί με τα τοπικά εργαλεία. Αντιγράφει μια έτοιμη αναφορά - τον χαρακτήρα, όσα έβγαλε η εφαρμογή γι αυτόν, την έκδοση της εφαρμογής και την έκδοση των δεδομένων - και σου αφήνει μία γραμμή να συμπληρώσεις.',
      },
    ],
    improved: [
      {
        en: 'The **What\'s new** pop-up in the **side menu** now opens at the versions that arrived since you last looked, keeps the five most recent open below them, and puts the rest behind a **Show older versions** step. Every version is still reachable.',
        el: 'Το αναδυόμενο παράθυρο **What\'s new** στο **πλαϊνό μενού** ανοίγει πλέον στις εκδόσεις που ήρθαν μετά την τελευταία φορά που κοίταξες, κρατά ανοιχτές τις πέντε πιο πρόσφατες από κάτω, και βάζει τις υπόλοιπες πίσω από ένα βήμα **Δείξε παλαιότερες εκδόσεις**. Κάθε έκδοση παραμένει προσβάσιμη.',
      },
    ],
    fixed: [
      {
        en: 'The **Character Boxes** list showed the update date as a raw machine string like `2026-09-22T07:30:00.000Z`. It now reads as a normal date, in your language and your own timezone.',
        el: 'Η **λίστα** στα **Character Boxes** έδειχνε την ημερομηνία ενημέρωσης ως ωμό κείμενο μηχανής, όπως `2026-09-22T07:30:00.000Z`. Τώρα διαβάζεται σαν κανονική ημερομηνία, στη γλώσσα σου και στη δική σου ζώνη ώρας.',
      },
    ],
  },
  {
    version: '0.6.2',
    date: '2026-09-22',
    userVisible: true,
    headline: {
      en: 'Everything is easier to tap, and Greek numbers finally read as Greek',
      el: 'Όλα πατιούνται πιο εύκολα, και οι ελληνικοί αριθμοί διαβάζονται επιτέλους ως ελληνικοί',
    },
    summaryEn:
      "Buttons and controls across the whole app were smaller than a finger comfortably hits, so they are all bigger now. Where a control had to stay small - the little heart on a character card, the cost badge on a Captain Coverage result - it looks exactly the same but the area that responds to your tap is larger, so nothing on those screens moved or got more cramped. Separately, two things that read wrong in Greek are fixed: the ATK and HP multipliers on Captain Coverage showed 2.5 where Greek writes 2,5, and the guides and character pages ran their text to about twice a comfortable line length on a laptop. And if you have asked your phone or computer for higher contrast, the app now follows that setting instead of ignoring it.",
    summaryEl:
      "Τα κουμπιά και τα controls σε όλη την εφαρμογή ήταν μικρότερα απ' όσο πατάει άνετα ένα δάχτυλο, οπότε είναι όλα μεγαλύτερα τώρα. Εκεί που ένα control έπρεπε να μείνει μικρό - η καρδούλα στην κάρτα χαρακτήρα, το σήμα κόστους σε ένα αποτέλεσμα του Captain Coverage - φαίνεται ακριβώς ίδιο, αλλά η περιοχή που απαντά στο πάτημά σου είναι μεγαλύτερη, οπότε τίποτα σε εκείνες τις οθόνες δεν μετακινήθηκε ούτε στρίμωξε. Χωριστά, δύο πράγματα που διαβάζονταν λάθος στα ελληνικά διορθώθηκαν: οι πολλαπλασιαστές ATK και HP στο Captain Coverage έδειχναν 2.5 εκεί που τα ελληνικά γράφουν 2,5, και οι οδηγοί και οι σελίδες χαρακτήρων άπλωναν το κείμενό τους σε περίπου διπλάσιο μήκος γραμμής σε laptop. Και αν έχεις ζητήσει από το τηλέφωνο ή τον υπολογιστή σου περισσότερη αντίθεση, η εφαρμογή ακολουθεί πλέον αυτή τη ρύθμιση αντί να την αγνοεί.",
    added: [],
    improved: [
      {
        en: 'Every button and control in the app is now at least as large as a finger needs. On the **character cards** and the **results list** in **Captain Coverage**, the small heart and cost badges look the same as before - only the area that answers your tap is bigger, so the screens are no more crowded than they were.',
        el: 'Κάθε κουμπί και control στην εφαρμογή είναι πλέον τουλάχιστον όσο χρειάζεται ένα δάχτυλο. Στις **κάρτες χαρακτήρα** και στη **λίστα αποτελεσμάτων** στο **Captain Coverage**, η μικρή καρδιά και τα σήματα κόστους φαίνονται ίδια με πριν - μόνο η περιοχή που απαντά στο πάτημά σου είναι μεγαλύτερη, οπότε οι οθόνες δεν στρίμωξαν καθόλου.',
      },
      {
        en: 'If your phone or computer is set to show **higher contrast**, the app now follows that setting. Text that was dimmest is lifted, so nothing on a screen falls below a readable level.',
        el: 'Αν το τηλέφωνο ή ο υπολογιστής σου είναι ρυθμισμένος για **περισσότερη αντίθεση**, η εφαρμογή ακολουθεί πλέον αυτή τη ρύθμιση. Το πιο θαμπό κείμενο ανεβαίνει, ώστε τίποτα σε μια οθόνη να μην πέφτει κάτω από αναγνώσιμο επίπεδο.',
      },
    ],
    fixed: [
      {
        en: 'The **ATK** and **HP** multipliers on a **Captain Coverage** result card showed an English decimal point in the Greek interface - **2.5** where Greek writes **2,5**. They now follow the language you chose.',
        el: 'Οι πολλαπλασιαστές **ATK** και **HP** στην **κάρτα αποτελέσματος** του **Captain Coverage** έδειχναν αγγλική υποδιαστολή στο ελληνικό περιβάλλον - **2.5** εκεί που τα ελληνικά γράφουν **2,5**. Πλέον ακολουθούν τη γλώσσα που διάλεξες.',
      },
      {
        en: 'The **guides** and the **character pages** stretched their paragraphs across the whole window on a laptop - about **twice** a comfortable line length - which made them tiring to read. The text now keeps a readable width at any window size, and nothing changed on a phone.',
        el: 'Οι **οδηγοί** και οι **σελίδες χαρακτήρων** άπλωναν τις παραγράφους τους σε όλο το παράθυρο σε laptop - περίπου **διπλάσιο** μήκος γραμμής από το άνετο - κάτι που τις έκανε κουραστικές. Το κείμενο κρατά πλέον αναγνώσιμο πλάτος σε κάθε μέγεθος παραθύρου, και στο κινητό δεν άλλαξε τίποτα.',
      },
    ],
  },
  {
    version: '0.6.1',
    date: '2026-09-21',
    userVisible: true,
    headline: {
      en: 'A fresh install tells you your teams are not lost, and dates read in your language',
      el: 'Μια νέα εγκατάσταση σού λέει ότι οι ομάδες σου δεν χάθηκαν, και οι ημερομηνίες διαβάζονται στη γλώσσα σου',
    },
    summaryEn:
      "Opening the app somewhere new used to look like everything was gone. It was not: your teams and boxes are kept by the browser or install you built them in, and nothing can reach them from a different one. The home screen now says so on an install that holds nothing yet, and points at the two ways to bring them across - Google Drive sync, or a file you exported from Settings. There is also a Start fresh button for when the install really is meant to be new. Separately, the synced-at time on the Account screen now follows the language you picked in the app instead of your phone's, so a Greek interface no longer shows an English date.",
    summaryEl:
      "Το να ανοίξεις την εφαρμογή κάπου καινούργιο έμοιαζε σαν να χάθηκαν όλα. Δεν είχαν χαθεί: οι ομάδες και τα boxes σου κρατιούνται από τον browser ή την εγκατάσταση όπου τα έφτιαξες, και τίποτα δεν μπορεί να τα φτάσει από κάπου αλλού. Η αρχική οθόνη το λέει πλέον σε μια εγκατάσταση που δεν κρατά ακόμα τίποτα, και δείχνει τους δύο τρόπους να τα φέρεις - συγχρονισμό Google Drive, ή αρχείο που εξήγαγες από τις Ρυθμίσεις. Υπάρχει και ένα κουμπί Ξεκίνα από την αρχή, για όταν η εγκατάσταση όντως πρέπει να είναι καινούργια. Χωριστά, η ώρα τελευταίου συγχρονισμού στην οθόνη Λογαριασμός ακολουθεί πλέον τη γλώσσα που διάλεξες στην εφαρμογή και όχι του τηλεφώνου σου, οπότε ένα ελληνικό περιβάλλον δεν δείχνει πια αγγλική ημερομηνία.",
    added: [
      {
        en: 'The **home screen** shows a **This install is empty** card when nothing of yours is saved here yet. It names where your teams actually are, and offers **Set up Drive sync**, **Import a file**, or **Start fresh**.',
        el: 'Η **αρχική οθόνη** δείχνει μια κάρτα **Αυτή η εγκατάσταση είναι άδεια** όταν δεν έχει αποθηκευτεί ακόμα τίποτα δικό σου εδώ. Λέει πού βρίσκονται πραγματικά οι ομάδες σου, και προσφέρει **Ρύθμισε τον συγχρονισμό Drive**, **Εισαγωγή αρχείου**, ή **Ξεκίνα από την αρχή**.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: "The **last synced** time on the **Account** screen was formatted in your phone's language instead of the one you picked in the app, so a Greek interface could show an English date. It now follows the app.",
        el: 'Η ώρα **τελευταίου συγχρονισμού** στην οθόνη **Λογαριασμός** μορφοποιούνταν στη γλώσσα του τηλεφώνου σου αντί για αυτή που διάλεξες στην εφαρμογή, οπότε ένα ελληνικό περιβάλλον μπορούσε να δείξει αγγλική ημερομηνία. Πλέον ακολουθεί την εφαρμογή.',
      },
      {
        en: 'An unused animation was still being shipped inside every download. It is gone, so the app you install is a little smaller.',
        el: 'Ένα animation που δεν χρησιμοποιούνταν ταξίδευε ακόμα μέσα σε κάθε λήψη. Έφυγε, οπότε η εφαρμογή που εγκαθιστάς είναι λίγο μικρότερη.',
      },
    ],
  },
  {
    version: '0.6.0',
    date: '2026-09-21',
    userVisible: true,
    headline: {
      en: 'The app remembers what went wrong, and an Android update says how big it is',
      el: 'Η εφαρμογή θυμάται τι πήγε στραβά, και μια ενημέρωση στο Android λέει πόσο μεγάλη είναι',
    },
    summaryEn:
      'Until now, when something went wrong on your device the app carried on and the problem left no trace - so if you wrote in about it, there was nothing to look at. Settings now keeps a short list of the last problems that happened on this device. It stays on your phone: you can read it, clear it, and choose to include it in the diagnostics file you already export by hand, which carries those entries without their text. Separately, when the Android app offers you a new version, it now tells you how large the download is before you accept it.',
    summaryEl:
      'Μέχρι τώρα, όταν κάτι πήγαινε στραβά στη συσκευή σου η εφαρμογή συνέχιζε και το πρόβλημα δεν άφηνε κανένα ίχνος - οπότε αν μας έγραφες γι αυτό, δεν υπήρχε τίποτα να δούμε. Οι Ρυθμίσεις κρατούν πλέον μια σύντομη λίστα με τα τελευταία προβλήματα που συνέβησαν σε αυτή τη συσκευή. Μένει στο τηλέφωνό σου: μπορείς να τη διαβάσεις, να τη σβήσεις, και να διαλέξεις να μπει στο αρχείο διαγνωστικών που ήδη εξάγεις με το χέρι, το οποίο κρατά αυτές τις καταγραφές χωρίς το κείμενό τους. Χωριστά, όταν το Android app σού προτείνει νέα έκδοση, λέει πλέον πόσο μεγάλη είναι η λήψη πριν την αποδεχτείς.',
    added: [
      {
        en: 'The **Settings** screen has a new **Recent problems on this device** section. It lists the last few things that went wrong, you can show, hide or clear it, and nothing in it leaves your device on its own.',
        el: 'Η οθόνη **Ρυθμίσεις** έχει μια νέα ενότητα **Πρόσφατα προβλήματα σε αυτή τη συσκευή**. Δείχνει τα τελευταία πράγματα που πήγαν στραβά, μπορείς να την εμφανίσεις, να την κρύψεις ή να τη σβήσεις, και τίποτα από αυτήν δεν φεύγει μόνο του από τη συσκευή σου.',
      },
    ],
    improved: [
      {
        en: 'The **update** pop-up in the **Android app** now says how large the download is before you accept it. The release file is around 200 MB, which is worth knowing before you are on mobile data.',
        el: 'Το αναδυόμενο παράθυρο **ενημέρωσης** στο **Android app** λέει πλέον πόσο μεγάλη είναι η λήψη πριν την αποδεχτείς. Το αρχείο της έκδοσης είναι γύρω στα 200 MB, κάτι που αξίζει να ξέρεις πριν βρεθείς σε mobile data.',
      },
      {
        en: 'The **diagnostics file** you can export from the **Settings** screen now carries those recent problems too, so a report you send says what actually failed rather than only what is stored.',
        el: 'Το **αρχείο διαγνωστικών** που μπορείς να εξάγεις από την οθόνη **Ρυθμίσεις** περιλαμβάνει πλέον και αυτά τα πρόσφατα προβλήματα, ώστε μια αναφορά που στέλνεις να λέει τι πραγματικά απέτυχε και όχι μόνο τι είναι αποθηκευμένο.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.5.6',
    date: '2026-09-21',
    userVisible: false,
    headline: {
      en: 'Housekeeping only - nothing changed on any screen',
      el: 'Μόνο συντήρηση - τίποτα δεν άλλαξε σε καμία οθόνη',
    },
    summaryEn:
      'Nothing in this release changes anything you can see or do in the app. It was an update of the tools the project uses to build and test itself: fifteen build-time packages moved to newer versions, along with one of the steps that assembles the Android app. The project\u2019s own notes were also corrected, because they did not describe how the Android app finds its character database.',
    summaryEl:
      'Τίποτα σε αυτή την έκδοση δεν αλλάζει κάτι που βλέπεις ή κάνεις στην εφαρμογή. Ήταν μια ενημέρωση των εργαλείων που χρησιμοποιεί το project για να χτίζει και να ελέγχει τον εαυτό του: δεκαπέντε πακέτα του build πήγαν σε νεότερες εκδόσεις, μαζί με ένα από τα βήματα που συναρμολογούν το Android app. Διορθώθηκαν επίσης οι εσωτερικές σημειώσεις του project, γιατί δεν περιέγραφαν πώς το Android app βρίσκει τη βάση χαρακτήρων του.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.5.5',
    date: '2026-09-21',
    userVisible: true,
    headline: {
      en: 'Recently viewed is one row again, and the Android app opens much faster',
      el: 'Το Recently viewed είναι ξανά μία σειρά, και το Android app ανοίγει πολύ πιο γρήγορα',
    },
    summaryEn:
      'Two things that were quietly wrong. On the Characters screen, the Recently viewed row had lost its layout and was showing one character per line down the left edge instead of a single row you scroll sideways. And the Android app had been rebuilding its whole character database from a 27.8 MB text file every single time you opened it, which is why it felt slow to start; it now opens the ready-made database directly. The Android app can also check for updates again, which it had silently stopped being able to do.',
    summaryEl:
      'Δύο πράγματα που ήταν σιωπηλά χαλασμένα. Στην οθόνη Χαρακτήρες, η σειρά Recently viewed είχε χάσει τη διάταξή της και έδειχνε έναν χαρακτήρα ανά γραμμή στην αριστερή άκρη, αντί για μία σειρά που κυλάς στο πλάι. Και το Android app ξανάχτιζε ολόκληρη τη βάση χαρακτήρων από ένα αρχείο κειμένου 27,8 MB κάθε φορά που το άνοιγες - γι αυτό άργαγε να ξεκινήσει· τώρα ανοίγει κατευθείαν την έτοιμη βάση. Το Android app μπορεί επίσης να ελέγχει ξανά για ενημερώσεις, κάτι που είχε πάψει σιωπηλά να μπορεί να κάνει.',
    added: [],
    improved: [
      {
        en: 'The **Android app** opens much faster. It was rebuilding the whole character database from a 27.8 MB text file on **every** launch; it now opens the ready-made database straight away.',
        el: 'Το **Android app** ανοίγει πολύ πιο γρήγορα. Ξανάχτιζε ολόκληρη τη βάση χαρακτήρων από αρχείο κειμένου 27,8 MB σε **κάθε** άνοιγμα· τώρα ανοίγει κατευθείαν την έτοιμη βάση.',
      },
    ],
    fixed: [
      {
        en: 'On the **Characters** screen, the **Recently viewed** row shows the characters side by side on one line again, scrolling sideways when there are more than fit. It had been listing them one per line down the left edge.',
        el: 'Στην οθόνη **Χαρακτήρες**, η σειρά **Recently viewed** δείχνει ξανά τους χαρακτήρες δίπλα-δίπλα σε μία γραμμή, κυλώντας στο πλάι όταν δεν χωρούν. Τους έδειχνε έναν ανά γραμμή στην αριστερή άκρη.',
      },
      {
        en: 'The **Android app** can check for a new version again. That check had been blocked since mid-September and was failing without saying anything.',
        el: 'Το **Android app** μπορεί ξανά να ελέγξει για νέα έκδοση. Ο έλεγχος αυτός ήταν μπλοκαρισμένος από τα μέσα Σεπτεμβρίου και αποτύγχανε χωρίς να το λέει πουθενά.',
      },
    ],
  },
  {
    version: '0.5.4',
    date: '2026-09-20',
    userVisible: true,
    headline: {
      en: 'Character pages now answer Yes and No in Greek',
      el: 'Οι σελίδες χαρακτήρων απαντούν πλέον Ναι και Όχι στα ελληνικά',
    },
    summaryEn:
      'On a Greek interface, the rows on a character page answered "Yes" and "No" in English, right next to numbers that were already written the Greek way - so one line was in two languages at once. Those answers now read Ναι and Όχι, and they follow whatever language you have chosen. Nothing else on the page changed, and the English interface reads exactly as it did.',
    summaryEl:
      'Στα ελληνικά, οι γραμμές στη σελίδα ενός χαρακτήρα απαντούσαν «Yes» και «No» στα αγγλικά, δίπλα ακριβώς σε αριθμούς που ήταν ήδη γραμμένοι με τον ελληνικό τρόπο - οπότε η ίδια γραμμή ήταν σε δύο γλώσσες μαζί. Αυτές οι απαντήσεις διαβάζονται πλέον Ναι και Όχι, και ακολουθούν όποια γλώσσα έχεις επιλέξει. Τίποτε άλλο στη σελίδα δεν άλλαξε, και στα αγγλικά διαβάζεται ακριβώς όπως πριν.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'On a **character page**, the rows that answer with a yes or a no now read **Ναι** and **Όχι** in the Greek interface. They were in English even there, beside numbers already written in Greek.',
        el: 'Στη **σελίδα χαρακτήρα**, οι γραμμές που απαντούν με ναι ή όχι διαβάζονται πλέον **Ναι** και **Όχι** στα ελληνικά. Ήταν στα αγγλικά ακόμα κι εκεί, δίπλα σε αριθμούς ήδη γραμμένους στα ελληνικά.',
      },
    ],
  },
  {
    version: '0.5.3',
    date: '2026-09-19',
    userVisible: true,
    headline: {
      en: 'Character pages say how many of your saved teams use that character',
      el: 'Οι σελίδες χαρακτήρων λένε σε πόσες από τις αποθηκευμένες ομάδες σου είναι ο χαρακτήρας',
    },
    summaryEn:
      'Every character page now tells you how many of your own saved teams use that character, just under its summary: "In 2 of your saved teams". It counts teams, so a character you picked as both Captain and Friend Captain counts once, and it says nothing when the character is in none of them. It reads only the teams saved on your device, and it changes no list or result anywhere in the app.',
    summaryEl:
      'Κάθε σελίδα χαρακτήρα σού λέει πλέον σε πόσες από τις δικές σου αποθηκευμένες ομάδες είναι ο χαρακτήρας, ακριβώς κάτω από τη σύνοψή του: «Σε 2 από τις αποθηκευμένες ομάδες σου». Μετρά ομάδες, οπότε ένας χαρακτήρας που έβαλες και Captain και Friend Captain μετρά μία φορά, και δεν λέει τίποτα όταν ο χαρακτήρας δεν είναι σε καμία. Διαβάζει μόνο τις ομάδες που είναι αποθηκευμένες στη συσκευή σου, και δεν αλλάζει καμία λίστα ή κανένα αποτέλεσμα στην εφαρμογή.',
    added: [
      {
        en: 'On every **character page**, a line under the summary says how many of your **Saved Teams** use that character, for example **In 2 of your saved teams**. It is hidden when the answer is none.',
        el: 'Σε κάθε **σελίδα χαρακτήρα**, μια γραμμή κάτω από τη σύνοψη λέει σε πόσες από τις **Αποθηκευμένες ομάδες** σου είναι ο χαρακτήρας, για παράδειγμα **Σε 2 από τις αποθηκευμένες ομάδες σου**. Δεν εμφανίζεται όταν δεν είναι σε καμία.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.5.2',
    date: '2026-09-19',
    userVisible: true,
    headline: {
      en: 'Every character page now opens the right tool, and analytics waits for your yes',
      el: 'Κάθε σελίδα χαρακτήρα ανοίγει πλέον το σωστό εργαλείο, και τα analytics περιμένουν το ναι σου',
    },
    summaryEn:
      'Every character page now has one main button that takes you somewhere useful. For a character with a Captain Ability it is See who this Captain boosts, which opens Captain Coverage with that character already set as your Captain; any other character opens Auto Team Builder. The editing tools moved behind a Local edits button. Analytics now waits for you: nothing that measures visitors loads until you choose Allow analytics, the question appears only after your first move in the app, and both answers look the same. Where analytics cannot run at all, such as the Android app, you are no longer asked, and Settings and the Cookie Policy say so. Each tool and guide page now has one main button for what you came to do. The guide How to Build an OPTC Team has a new section for when your team keeps losing, and Auto Team Builder and the Auto Team Rumble Builder now link to their guides. If your browser or phone is set to Greek, the app opens in Greek on your first visit.',
    summaryEl:
      'Κάθε σελίδα χαρακτήρα έχει πλέον ένα κύριο κουμπί που σε πάει κάπου χρήσιμο. Για χαρακτήρα με Captain Ability είναι το Δες ποιους ενισχύει αυτός ο Captain, που ανοίγει το Captain Coverage με αυτόν τον χαρακτήρα ήδη ως Captain σου· κάθε άλλος χαρακτήρας ανοίγει το Auto Team Builder. Τα εργαλεία επεξεργασίας μπήκαν πίσω από το κουμπί Τοπικές αλλαγές. Τα analytics περιμένουν πλέον εσένα: τίποτα που μετρά τους επισκέπτες δεν φορτώνει μέχρι να επιλέξεις Αποδοχή analytics, η ερώτηση εμφανίζεται μόνο μετά την πρώτη σου κίνηση μέσα στην εφαρμογή, και οι δύο απαντήσεις φαίνονται ίδιες. Όπου τα analytics δεν μπορούν να τρέξουν καθόλου, όπως στην εφαρμογή Android, δεν σε ρωτάμε πια, και το λένε οι Ρυθμίσεις και η Πολιτική Cookies. Κάθε σελίδα εργαλείου και οδηγού έχει πλέον ένα κύριο κουμπί γι\' αυτό που ήρθες να κάνεις. Ο οδηγός How to Build an OPTC Team έχει νέα ενότητα για όταν η ομάδα σου χάνει συνέχεια, και το Auto Team Builder και το Auto Team Rumble Builder οδηγούν πλέον στους οδηγούς τους. Αν ο browser ή το κινητό σου είναι ρυθμισμένα στα ελληνικά, η εφαρμογή ανοίγει στα ελληνικά από την πρώτη σου επίσκεψη.',
    added: [
      {
        en: 'On every **character page**, the main button now opens a tool: **See who this Captain boosts** opens **Captain Coverage** with that character already set as your Captain, and a character without a Captain Ability gets **Open Auto Team Builder**.',
        el: 'Σε κάθε **σελίδα χαρακτήρα**, το κύριο κουμπί ανοίγει πλέον ένα εργαλείο: το **Δες ποιους ενισχύει αυτός ο Captain** ανοίγει το **Captain Coverage** με αυτόν τον χαρακτήρα ήδη ως Captain σου, και ένας χαρακτήρας χωρίς Captain Ability έχει το **Άνοιγμα Auto Team Builder**.',
      },
      {
        en: 'The guide **How to Build an OPTC Team** has a new section, **When your team keeps losing**: four things to check in the app before you rebuild from scratch.',
        el: 'Ο οδηγός **How to Build an OPTC Team** έχει νέα ενότητα, **When your team keeps losing**: τέσσερα πράγματα να ελέγξεις μέσα στην εφαρμογή πριν ξαναχτίσεις από την αρχή.',
      },
      {
        en: 'The **How this page works** card on **Auto Team Builder** now links to the team-building guide, and the top of the **Auto Team Rumble Builder** links to the Pirate Rumble guide.',
        el: 'Η κάρτα **Πώς δουλεύει αυτή η σελίδα** στο **Auto Team Builder** οδηγεί πλέον στον οδηγό για το team building, και το πάνω μέρος του **Auto Team Rumble Builder** στον οδηγό για το Pirate Rumble.',
      },
      {
        en: 'If your browser or phone is set to Greek, the app now opens in Greek on your first visit. You can still change the language from the flags in the **side menu**.',
        el: 'Αν ο browser ή το κινητό σου είναι ρυθμισμένα στα ελληνικά, η εφαρμογή ανοίγει πλέον στα ελληνικά από την πρώτη σου επίσκεψη. Μπορείς πάντα να αλλάξεις γλώσσα από τις σημαίες στο **πλαϊνό μενού**.',
      },
    ],
    improved: [
      {
        en: 'Each **tool and guide page** now has one main button, in yellow, for the thing you came to do, and three of them show a button to their guide again.',
        el: 'Κάθε **σελίδα εργαλείου και οδηγού** έχει πλέον ένα κύριο κουμπί, κίτρινο, γι\' αυτό που ήρθες να κάνεις, και τρεις από αυτές δείχνουν ξανά κουμπί προς τον οδηγό τους.',
      },
      {
        en: 'In the **FAQ**, the answer to **Where do I start, and what do I set first?** now leads with **Auto Team Builder** as its one main button.',
        el: 'Στις **Συχνές ερωτήσεις**, η απάντηση στο **Από πού ξεκινάω, και τι ορίζω πρώτο;** έχει πλέον το **Auto Team Builder** ως το ένα κύριο κουμπί της.',
      },
      {
        en: 'On a **character page**, **Edit locally**, **Export JSON**, **Import JSON** and **Reset local changes** moved behind a **Local edits** button, which stays open while the character has local changes.',
        el: 'Σε μια **σελίδα χαρακτήρα**, τα **Τοπική επεξεργασία**, **Εξαγωγή JSON**, **Εισαγωγή JSON** και **Επαναφορά τοπικών αλλαγών** μπήκαν πίσω από το κουμπί **Τοπικές αλλαγές**, που μένει ανοιχτό όσο ο χαρακτήρας έχει τοπικές αλλαγές.',
      },
      {
        en: 'The **analytics question** at the bottom of the screen now appears only after your first move in the app, and **Allow analytics** and **Reject analytics** look the same.',
        el: 'Η **ερώτηση για τα analytics** στο κάτω μέρος της οθόνης εμφανίζεται πλέον μόνο μετά την πρώτη σου κίνηση μέσα στην εφαρμογή, και τα **Αποδοχή analytics** και **Απόρριψη analytics** φαίνονται ίδια.',
      },
      {
        en: 'With the app set to Greek, a screen reader now reads the English game text on a **character page** - Captain Abilities, specials and notes - as English.',
        el: 'Όταν η εφαρμογή είναι στα ελληνικά, ο αναγνώστης οθόνης διαβάζει πλέον ως αγγλικό το αγγλικό κείμενο του παιχνιδιού σε μια **σελίδα χαρακτήρα** - Captain Abilities, specials και σημειώσεις.',
      },
    ],
    fixed: [
      {
        en: 'Nothing that measures visitors - Google Analytics, Google Tag Manager or Microsoft Clarity - loads on any page of the site any more before you choose **Allow analytics**. Before, they loaded on every page, although the **Cookie Policy** said they would wait.',
        el: 'Τίποτα που μετρά τους επισκέπτες - Google Analytics, Google Tag Manager ή Microsoft Clarity - δεν φορτώνει πια σε καμία σελίδα του site πριν επιλέξεις **Αποδοχή analytics**. Πριν, φόρτωναν σε κάθε σελίδα, παρόλο που η **Πολιτική Cookies** έλεγε ότι θα περίμεναν.',
      },
      {
        en: 'Where analytics cannot run, such as the **Android app**, you are no longer asked about it: **Settings → Analytics & cookies** and the **Cookie Policy** say it is unavailable.',
        el: 'Όπου τα analytics δεν μπορούν να τρέξουν, όπως στην **εφαρμογή Android**, δεν σε ρωτάμε πια: οι **Ρυθμίσεις → Analytics και cookies** και η **Πολιτική Cookies** λένε ότι δεν είναι διαθέσιμα.',
      },
    ],
  },
  {
    version: '0.5.1',
    date: '2026-09-19',
    userVisible: true,
    headline: {
      en: 'The ability filters find twelve Captains they used to miss',
      el: 'Τα φίλτρα ικανοτήτων βρίσκουν δώδεκα Captain που έχαναν',
    },
    summaryEn:
      'The ability filters on Captain Coverage and Auto Team Builder now find twelve Captains they used to miss, because the game words the same effect in more than one way. Boost Orb Chance adds six Captains whose ability says "increases the rate of … orbs" or "boosts chances of <class> characters getting … orbs": Fukaboshi, S-Shark, three Vinsmoke Judge cards and Monkey D. Luffy - Dawn of Adventure. Reduce Ship Special Cooldown adds five Captains that charge the ship\'s special all the way to MAX, among them both new-era Shanks cards and Whitebeard & Ace. Queen the Plague - Impeding Lead Performer now appears under Reduce Switch Effect and Reduce VS Gauge, and Nullify Damage no longer lists Nico Robin - Wearing the New Outfit, whose special cuts damage by 70%, not 100%. When the app is set to Greek, a screen reader now reads the English text of the tool and guide pages as English.',
    summaryEl:
      'Τα φίλτρα ικανοτήτων στο Captain Coverage και στο Auto Team Builder βρίσκουν πλέον δώδεκα Captain που έχαναν, επειδή το παιχνίδι γράφει το ίδιο εφέ με περισσότερους από έναν τρόπους. Το Boost Orb Chance προσθέτει έξι Captain που το ability τους λέει «increases the rate of … orbs» ή «boosts chances of <class> characters getting … orbs»: τον Fukaboshi, τον S-Shark, τρεις κάρτες του Vinsmoke Judge και τον Monkey D. Luffy - Dawn of Adventure. Το Reduce Ship Special Cooldown προσθέτει πέντε Captain που γεμίζουν το special του πλοίου μέχρι το MAX, ανάμεσά τους και οι δύο κάρτες Shanks της νέας εποχής και οι Whitebeard & Ace. Η Queen the Plague - Impeding Lead Performer εμφανίζεται πλέον στα Reduce Switch Effect και Reduce VS Gauge, και το Nullify Damage δεν δείχνει πια τη Nico Robin - Wearing the New Outfit, που το special της μειώνει τη ζημιά κατά 70%, όχι κατά 100%. Όταν η εφαρμογή είναι στα ελληνικά, ο αναγνώστης οθόνης διαβάζει πλέον ως αγγλικό το αγγλικό κείμενο των σελίδων εργαλείων και οδηγών.',
    added: [],
    improved: [
      {
        en: 'The **ability filters** on **Captain Coverage** and **Auto Team Builder** now name two effects the way the game describes them: **Reduce Switch Effect (Super Switch Effect Requirement)** and **Reduce VS Gauge (VS Effect Gauge)**.',
        el: 'Τα **φίλτρα ικανοτήτων** στο **Captain Coverage** και στο **Auto Team Builder** ονομάζουν πλέον δύο εφέ όπως τα περιγράφει το παιχνίδι: **Reduce Switch Effect (Super Switch Effect Requirement)** και **Reduce VS Gauge (VS Effect Gauge)**.',
      },
      {
        en: 'On the **tool and guide pages**, a screen reader now reads the English text as English when the app is set to Greek.',
        el: 'Στις **σελίδες εργαλείων και οδηγών**, ο αναγνώστης οθόνης διαβάζει πλέον το αγγλικό κείμενο ως αγγλικό όταν η εφαρμογή είναι στα ελληνικά.',
      },
    ],
    fixed: [
      {
        en: 'The **Boost Orb Chance** filter on **Captain Coverage** and **Auto Team Builder** now finds six Captains whose ability says "increases the rate of … orbs" or "boosts chances of <class> characters getting … orbs": **Fukaboshi - Three Strongest Royal Soldiers**, **S-Shark**, three **Vinsmoke Judge** cards and **Monkey D. Luffy - Dawn of Adventure**.',
        el: 'Το φίλτρο **Boost Orb Chance** στο **Captain Coverage** και στο **Auto Team Builder** βρίσκει πλέον έξι Captain που το ability τους λέει «increases the rate of … orbs» ή «boosts chances of <class> characters getting … orbs»: τον **Fukaboshi - Three Strongest Royal Soldiers**, τον **S-Shark**, τρεις κάρτες του **Vinsmoke Judge** και τον **Monkey D. Luffy - Dawn of Adventure**.',
      },
      {
        en: 'The **Reduce Ship Special Cooldown** filter now finds five Captains that charge the ship\'s special to MAX: both new-era **Shanks** cards, **Whitebeard & Ace - Bond of Father and Son**, **Kalifa - CP0 Abducting the Princess** and **Bonney Pirates**.',
        el: 'Το φίλτρο **Reduce Ship Special Cooldown** βρίσκει πλέον πέντε Captain που γεμίζουν το special του πλοίου μέχρι το MAX: τις δύο κάρτες **Shanks** της νέας εποχής, τους **Whitebeard & Ace - Bond of Father and Son**, την **Kalifa - CP0 Abducting the Princess** και τους **Bonney Pirates**.',
      },
      {
        en: '**Queen the Plague - Impeding Lead Performer** now appears under the **Reduce Switch Effect** and **Reduce VS Gauge** filters on **Captain Coverage** and **Auto Team Builder**.',
        el: 'Η **Queen the Plague - Impeding Lead Performer** εμφανίζεται πλέον στα φίλτρα **Reduce Switch Effect** και **Reduce VS Gauge** στο **Captain Coverage** και στο **Auto Team Builder**.',
      },
      {
        en: 'The **Nullify Damage** filter on **Captain Coverage** and **Auto Team Builder** no longer lists **Nico Robin - Wearing the New Outfit**: her special cuts damage by 70%, and the 100% belonged to its DEF Down.',
        el: 'Το φίλτρο **Nullify Damage** στο **Captain Coverage** και στο **Auto Team Builder** δεν δείχνει πια τη **Nico Robin - Wearing the New Outfit**: το special της μειώνει τη ζημιά κατά 70%, και το 100% ανήκε στο DEF Down του.',
      },
    ],
  },
  {
    version: '0.5.0',
    date: '2026-09-18',
    userVisible: true,
    headline: {
      en: 'When the Captain you pinned cannot boost your crew, Auto Team Builder finds one that can',
      el: 'Όταν ο Captain που κλείδωσες δεν μπορεί να δώσει boost στο crew σου, το Auto Team Builder βρίσκει έναν που μπορεί',
    },
    summaryEn:
      'If you pinned a Captain whose ability boosts none of the characters you asked for — say a Captain that boosts only QCK characters, while your team had to be DEX, STR and PSY with both leaders boosting every member — no team could ever keep that Captain. Auto Team Builder could only hand you a team that dropped the boost you asked for, and with Guided auto build on, no team at all. It now notices this before it searches, tries up to eight other Captains from the same characters that can boost your crew, and builds the team you asked for under one of them. It tells you it did: the Final team report gets a Captain row that says who replaced whom, and each character card in the results list explains the change. With Guided auto build on, the message offers a button to use that Captain instead. When no Captain can lead the crew, the message says why and whether others were tried. Builds without a pinned Captain are also much faster: one search we measured went from about three minutes to a few seconds. This version also brings in four new characters from the game\'s data: Chopper & Bonney, Biblo, Ange and Queen the Plague - Impeding Lead Performer.',
    summaryEl:
      'Αν κλείδωνες Captain που το ability του δεν δίνει boost σε κανέναν από τους χαρακτήρες που ζήτησες — ας πούμε Captain που δίνει boost μόνο σε QCK χαρακτήρες, ενώ η ομάδα σου έπρεπε να είναι DEX, STR και PSY και να δίνουν boost και οι δύο leaders σε κάθε μέλος — καμία ομάδα δεν μπορούσε να κρατήσει εκείνον τον Captain. Το Auto Team Builder μπορούσε να σου δώσει μόνο μια ομάδα χωρίς το boost που ζήτησες, και με το Καθοδηγούμενο auto build ενεργό, καμία ομάδα. Τώρα το καταλαβαίνει πριν ψάξει, δοκιμάζει έως οκτώ άλλους Captain από τους ίδιους χαρακτήρες που μπορούν να δώσουν boost στο crew σου, και χτίζει την ομάδα που ζήτησες με έναν από αυτούς. Και σου το λέει: το Τελικό report ομάδας αποκτά γραμμή Captain που λέει ποιος αντικατέστησε ποιον, και κάθε κάρτα χαρακτήρα στη λίστα αποτελεσμάτων εξηγεί την αλλαγή. Με το Καθοδηγούμενο auto build ενεργό, το μήνυμα σου δίνει κουμπί για να βάλεις εκείνον τον Captain. Όταν κανένας Captain δεν μπορεί να οδηγήσει το crew, το μήνυμα λέει γιατί και αν δοκιμάστηκαν άλλοι. Τα builds χωρίς κλειδωμένο Captain είναι επίσης πολύ πιο γρήγορα: μια αναζήτηση που μετρήσαμε έπεσε από περίπου τρία λεπτά σε λίγα δευτερόλεπτα. Η έκδοση φέρνει επίσης τέσσερις νέους χαρακτήρες από τα δεδομένα του παιχνιδιού: Chopper & Bonney, Biblo, Ange και Queen the Plague - Impeding Lead Performer.',
    added: [
      {
        en: 'Four new characters join the roster: **Chopper & Bonney** (6-star DEX Cerebral/Striker), **Biblo** and **Ange** (5-star DEX), and **Queen the Plague - Impeding Lead Performer** (6+ star DEX Driven/Powerhouse). They are already everywhere the app lists characters: search, the **Characters** screen, **Captain Coverage**, both team builders and the ability filters.',
        el: 'Τέσσερις νέοι χαρακτήρες μπαίνουν στη λίστα: **Chopper & Bonney** (6 αστέρων DEX Cerebral/Striker), **Biblo** και **Ange** (5 αστέρων DEX), και **Queen the Plague - Impeding Lead Performer** (6+ αστέρων DEX Driven/Powerhouse). Βρίσκονται ήδη παντού όπου η εφαρμογή δείχνει χαρακτήρες: στην αναζήτηση, στην οθόνη **Characters**, στο **Captain Coverage**, και στους δύο team builders και στα φίλτρα ικανοτήτων.',
      },
      {
        en: 'The **Final team report** on **Auto Team Builder** has a new **Captain** row. When your pinned Captain was replaced it says who replaced whom, and each character card in the **results list** explains the change.',
        el: 'Το **Τελικό report ομάδας** στο **Auto Team Builder** έχει νέα γραμμή **Captain**. Όταν ο Captain που κλείδωσες αντικαταστάθηκε, λέει ποιος αντικατέστησε ποιον, και κάθε κάρτα χαρακτήρα στη **λίστα αποτελεσμάτων** εξηγεί την αλλαγή.',
      },
      {
        en: 'With **Guided auto build** on, the message **Auto Team Builder** shows when no team is built now names a Captain that would work and offers a **Use … as Captain** button.',
        el: 'Με το **Καθοδηγούμενο auto build** ενεργό, το μήνυμα που δείχνει το **Auto Team Builder** όταν δεν χτίζεται ομάδα ονομάζει πλέον έναν Captain που θα ταίριαζε και έχει κουμπί **Βάλε τον … ως Captain**.',
      },
    ],
    improved: [
      {
        en: 'When no Captain from your characters can lead the crew, the message on **Auto Team Builder** now says why your Captain could not, and whether other Captains were tried.',
        el: 'Όταν κανένας Captain από τους χαρακτήρες σου δεν μπορεί να οδηγήσει το crew, το μήνυμα στο **Auto Team Builder** λέει πλέον γιατί δεν μπορούσε ο δικός σου, και αν δοκιμάστηκαν άλλοι Captain.',
      },
      {
        en: '**Auto Team Builder** builds much faster when you have not pinned a Captain: one search we measured went from about three minutes to a few seconds, with the same team.',
        el: 'Το **Auto Team Builder** χτίζει πολύ πιο γρήγορα όταν δεν έχεις κλειδώσει Captain: μια αναζήτηση που μετρήσαμε έπεσε από περίπου τρία λεπτά σε λίγα δευτερόλεπτα, με την ίδια ομάδα.',
      },
    ],
    fixed: [
      {
        en: '**Auto Team Builder** no longer leaves you without the team you asked for when the Captain you pinned cannot boost your crew: it tries up to eight other Captains from the same characters and builds it under one that can.',
        el: 'Το **Auto Team Builder** δεν σε αφήνει πια χωρίς την ομάδα που ζήτησες όταν ο Captain που κλείδωσες δεν μπορεί να δώσει boost στο crew σου: δοκιμάζει έως οκτώ άλλους Captain από τους ίδιους χαρακτήρες και τη χτίζει με έναν που μπορεί.',
      },
    ],
  },
  {
    version: '0.4.57',
    date: '2026-09-17',
    userVisible: true,
    headline: {
      en: 'Pictures you have opened now stay offline, and a team says when a character\'s data is patchy',
      el: 'Οι εικόνες που άνοιξες μένουν πλέον offline, και η ομάδα σου λέει όταν τα δεδομένα ενός χαρακτήρα είναι ελλιπή',
    },
    summaryEn:
      'Two changes you can see. Until now your device kept only 750 character pictures for offline use and threw away the oldest to make room, so a picture you had already looked at could disappear — and anything it did keep expired after a month. It now keeps every picture you open, for a year, which is more than the app has. Only pictures you actually open are ever stored. Separately, if you have added or edited a character yourself and marked its data as incomplete, Auto Team Builder now says so when that character ends up in a team it builds for you, instead of leaving you to wonder why a number looks odd. The team is still built with it — the app does not refuse to use something you added on purpose.',
    summaryEl:
      'Δύο αλλαγές που φαίνονται. Μέχρι τώρα η συσκευή σου κρατούσε μόνο 750 εικόνες χαρακτήρων για offline χρήση και πετούσε τις παλαιότερες για να χωρέσει, οπότε μια εικόνα που είχες ήδη δει μπορούσε να εξαφανιστεί — και ό,τι κρατούσε έληγε μετά από έναν μήνα. Τώρα κρατά κάθε εικόνα που ανοίγεις, για έναν χρόνο, που είναι περισσότερες από όσες έχει η εφαρμογή. Αποθηκεύονται μόνο όσες όντως ανοίγεις. Χωριστά, αν έχεις προσθέσει ή επεξεργαστεί ο ίδιος έναν χαρακτήρα και έχεις σημειώσει τα δεδομένα του ως ελλιπή, το Auto Team Builder σου το λέει πλέον όταν αυτός ο χαρακτήρας καταλήξει σε ομάδα που σου χτίζει, αντί να σε αφήνει να απορείς γιατί ένας αριθμός φαίνεται περίεργος. Η ομάδα χτίζεται κανονικά μαζί του — η εφαρμογή δεν αρνείται να χρησιμοποιήσει κάτι που πρόσθεσες επίτηδες.',
    added: [],
    improved: [
      {
        en: 'Character and ship pictures you have opened now stay available offline instead of being dropped to make room, and they no longer expire after a month. **Settings → Offline images** shows how many your device is keeping.',
        el: 'Οι εικόνες χαρακτήρων και πλοίων που έχεις ανοίξει μένουν πλέον διαθέσιμες offline αντί να πετιούνται για να χωρέσουν άλλες, και δεν λήγουν πια μετά από έναν μήνα. Στις **Ρυθμίσεις → Εικόνες offline** βλέπεις πόσες κρατά η συσκευή σου.',
      },
      {
        en: 'The **Auto Team Builder** results now name any character whose data you have marked incomplete, just above the **Final team report**, and say the team was built with it anyway.',
        el: 'Τα αποτελέσματα στο **Auto Team Builder** ονομάζουν πλέον όποιον χαρακτήρα έχεις σημειώσει με ελλιπή δεδομένα, ακριβώς πάνω από το **Τελικό report ομάδας**, και λένε ότι η ομάδα χτίστηκε παρ\' όλα αυτά μαζί του.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.4.56',
    date: '2026-09-17',
    userVisible: true,
    headline: {
      en: 'The app tells you what it is downloading, and where your pictures come from',
      el: 'Η εφαρμογή σου λέει τι κατεβάζει, και από πού έρχονται οι εικόνες σου',
    },
    summaryEn:
      'Three things the app used to do silently now say what they are doing. The first time you open it, the Characters screen shows how much of the character data has arrived instead of a spinner that could mean anything. When an update is waiting, the bar tells you how large it is before it starts, so you can decide on mobile data. And Settings has a new Offline images section that finally explains where character and ship pictures come from, how big each set is, and how many your device is keeping for offline use — none of which was written anywhere before. If you use a screen reader, every pop-up in the app now announces its own name instead of leaving you to guess which one opened.',
    summaryEl:
      'Τρία πράγματα που η εφαρμογή έκανε σιωπηλά, τώρα λένε τι κάνουν. Την πρώτη φορά που την ανοίγεις, η οθόνη Χαρακτήρων δείχνει πόσα από τα δεδομένα χαρακτήρων έχουν φτάσει, αντί για ένα spinner που μπορεί να σημαίνει οτιδήποτε. Όταν περιμένει ενημέρωση, η μπάρα σου λέει πόσο μεγάλη είναι πριν ξεκινήσει, ώστε να αποφασίσεις αν είσαι σε δεδομένα κινητού. Και οι Ρυθμίσεις έχουν νέα ενότητα Εικόνες offline που επιτέλους εξηγεί από πού έρχονται οι εικόνες χαρακτήρων και πλοίων, πόσο μεγάλο είναι το κάθε σετ, και πόσες κρατά η συσκευή σου για offline χρήση — τίποτα από αυτά δεν ήταν γραμμένο πουθενά πριν. Αν χρησιμοποιείς screen reader, κάθε αναδυόμενο παράθυρο ανακοινώνει πλέον το δικό του όνομα αντί να σε αφήνει να μαντέψεις ποιο άνοιξε.',
    added: [
      {
        en: 'A new **Offline images** section in **Settings** says what the character and ship picture sets are, how big each one is, and how many pictures your device is currently keeping for offline use.',
        el: 'Νέα ενότητα **Εικόνες offline** στις **Ρυθμίσεις** λέει ποια είναι τα σετ εικόνων χαρακτήρων και πλοίων, πόσο μεγάλο είναι το καθένα, και πόσες εικόνες κρατά αυτή τη στιγμή η συσκευή σου για offline χρήση.',
      },
    ],
    improved: [
      {
        en: 'The **Characters** screen now shows how much of the character data has downloaded on a first visit, instead of a spinner that gives no sign of progress.',
        el: 'Η οθόνη **Χαρακτήρων** δείχνει πλέον πόσα από τα δεδομένα χαρακτήρων έχουν κατέβει στην πρώτη επίσκεψη, αντί για ένα spinner που δεν δείχνει καμία πρόοδο.',
      },
      {
        en: 'The **update bar** at the top of the app says how large a waiting update is before it downloads, so a big one is not a surprise on mobile data.',
        el: 'Η **μπάρα ενημέρωσης** στην κορυφή της εφαρμογής λέει πόσο μεγάλη είναι μια ενημέρωση που περιμένει, πριν κατέβει, ώστε μια μεγάλη να μη σε αιφνιδιάσει σε δεδομένα κινητού.',
      },
      {
        en: 'Every pop-up in the app now announces its own name to a screen reader. Ten of them — including all four on **Auto Team Builder**, the ship picker and **What\'s new** — previously announced nothing but a generic word, so you could not tell which one had opened.',
        el: 'Κάθε αναδυόμενο παράθυρο ανακοινώνει πλέον το δικό του όνομα σε screen reader. Δέκα από αυτά — μεταξύ τους και τα τέσσερα στο **Auto Team Builder**, ο επιλογέας πλοίου και το **What\'s new** — ανακοίνωναν πριν μόνο μια γενική λέξη, οπότε δεν καταλάβαινες ποιο είχε ανοίξει.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.4.55',
    date: '2026-09-17',
    userVisible: true,
    headline: {
      en: 'When Auto Team Builder finds no team, it now says which requirement was impossible',
      el: 'Όταν το Auto Team Builder δεν βρίσκει ομάδα, λέει πλέον ποια απαίτηση ήταν αδύνατη',
    },
    summaryEn:
      'Until now, a search that found no team repeated your own settings back at you and left you to guess which one was the problem — so the only way forward was to turn things off one at a time and wait out another search. It now names the requirement that had nobody behind it: how many characters in the search could do it, and, when you asked for both leaders to cover the whole team, whether your Captain simply does not boost any of them. It also says what to change. The search itself is unchanged, and a search that finds a team looks exactly as it did.',
    summaryEl:
      'Μέχρι τώρα, μια αναζήτηση που δεν έβρισκε ομάδα σου επαναλάμβανε τις ίδιες σου τις ρυθμίσεις και σε άφηνε να μαντέψεις ποια έφταιγε — οπότε ο μόνος δρόμος ήταν να κλείνεις πράγματα ένα ένα και να περιμένεις άλλη μια αναζήτηση. Τώρα ονομάζει την απαίτηση που δεν είχε κανέναν από πίσω: πόσοι χαρακτήρες στην αναζήτηση μπορούσαν να την καλύψουν και, όταν ζήτησες να καλύπτουν και οι δύο leaders όλη την ομάδα, αν ο Captain σου απλώς δεν δίνει boost σε κανέναν τους. Λέει επίσης τι να αλλάξεις. Η ίδια η αναζήτηση δεν άλλαξε, και μια αναζήτηση που βρίσκει ομάδα δείχνει ακριβώς ό,τι έδειχνε.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The message under **Auto Team Build** on the **Auto Team Builder** screen now names the requirement no character in your search could meet, instead of listing the settings you already chose.',
        el: 'Το μήνυμα κάτω από το **Auto Team Build** στην οθόνη **Auto Team Builder** ονομάζει πλέον την απαίτηση που κανένας χαρακτήρας στην αναζήτησή σου δεν μπορούσε να καλύψει, αντί να απαριθμεί τις ρυθμίσεις που ήδη διάλεξες.',
      },
      {
        en: 'When you pin a Captain and ask for both leaders to cover the whole team, that message now tells you when the characters who could meet a requirement are simply not boosted by the Captain you pinned.',
        el: 'Όταν καρφιτσώνεις Captain και ζητάς να καλύπτουν και οι δύο leaders όλη την ομάδα, το μήνυμα σου λέει πλέον πότε οι χαρακτήρες που θα κάλυπταν μια απαίτηση απλώς δεν παίρνουν boost από τον Captain που καρφίτσωσες.',
      },
      {
        en: 'The report that **Copy debug report** puts on your clipboard now carries the same answer, so a report you send already says which requirement was impossible.',
        el: 'Το report που βάζει στο πρόχειρο το **Copy debug report** μεταφέρει πλέον την ίδια απάντηση, οπότε ένα report που στέλνεις λέει ήδη ποια απαίτηση ήταν αδύνατη.',
      },
    ],
  },
  {
    version: '0.4.54',
    date: '2026-09-17',
    userVisible: true,
    headline: {
      en: 'The first time you open the app, it is ready in a fraction of the time',
      el: 'Την πρώτη φορά που ανοίγεις την εφαρμογή, είναι έτοιμη σε κλάσμα του χρόνου',
    },
    summaryEn:
      'Opening the app for the first time used to mean waiting for a very large character file to download and then be read line by line — on a slow phone that was minutes, and the Characters screen sat there while it happened. That file now arrives compressed and ready to use, so a first visit on a slow connection goes from about 2 minutes 45 to about 35 seconds, and every start after that from about 2.3 seconds to about 0.8. The app also downloads far less: 8.7 MB instead of 35.2 MB the first time. And an update that brings no new characters no longer makes you download the character data again — until now almost every update did, even when nothing about the characters had changed.',
    summaryEl:
      'Το να ανοίξεις την εφαρμογή για πρώτη φορά σήμαινε να περιμένεις να κατέβει ένα πολύ μεγάλο αρχείο με τους χαρακτήρες και μετά να διαβαστεί γραμμή γραμμή — σε αργό κινητό αυτό ήταν λεπτά, και η οθόνη Χαρακτήρων καθόταν έτσι όσο γινόταν. Τώρα αυτό το αρχείο έρχεται συμπιεσμένο και έτοιμο για χρήση, οπότε η πρώτη επίσκεψη με αργή σύνδεση πέφτει από περίπου 2 λεπτά και 45 σε περίπου 35 δευτερόλεπτα, και κάθε επόμενο άνοιγμα από περίπου 2,3 σε περίπου 0,8 δευτερόλεπτα. Η εφαρμογή κατεβάζει και πολύ λιγότερα: 8,7 MB αντί για 35,2 MB την πρώτη φορά. Και μια ενημέρωση που δεν φέρνει νέους χαρακτήρες δεν σε βάζει πια να ξανακατεβάσεις τα δεδομένα των χαρακτήρων — μέχρι τώρα το έκαναν σχεδόν όλες, ακόμα κι όταν τίποτα στους χαρακτήρες δεν είχε αλλάξει.',
    added: [],
    improved: [
      {
        en: 'The **Characters** screen is usable far sooner on a first visit: about **35 seconds** on a slow connection instead of about **2 minutes 45**, because the character data now arrives as a ready-to-open file instead of being rebuilt on your phone.',
        el: 'Η οθόνη **Χαρακτήρων** γίνεται χρησιμοποιήσιμη πολύ νωρίτερα στην πρώτη επίσκεψη: περίπου **35 δευτερόλεπτα** με αργή σύνδεση αντί για περίπου **2 λεπτά και 45**, γιατί τα δεδομένα των χαρακτήρων έρχονται πλέον έτοιμα για άνοιγμα αντί να ξαναχτίζονται στο κινητό σου.',
      },
      {
        en: 'Every start after the first is about **0.8 seconds** instead of about **2.3**, so the screen you opened stops waiting on the character data.',
        el: 'Κάθε άνοιγμα μετά το πρώτο είναι περίπου **0,8 δευτερόλεπτα** αντί για περίπου **2,3**, οπότε η οθόνη που άνοιξες σταματά να περιμένει τα δεδομένα των χαρακτήρων.',
      },
      {
        en: 'A first visit downloads **8.7 MB** instead of **35.2 MB**, which also means far less of your storage is used to keep the app working offline.',
        el: 'Η πρώτη επίσκεψη κατεβάζει **8,7 MB** αντί για **35,2 MB**, που σημαίνει επίσης ότι πολύ λιγότερος αποθηκευτικός χώρος πιάνεται για να δουλεύει η εφαρμογή offline.',
      },
    ],
    fixed: [
      {
        en: 'An update that brings no new characters no longer re-downloads the character data. Almost every update used to, because the data was stamped with the time it was packaged even when nothing in it had changed.',
        el: 'Μια ενημέρωση που δεν φέρνει νέους χαρακτήρες δεν ξανακατεβάζει πια τα δεδομένα των χαρακτήρων. Σχεδόν κάθε ενημέρωση το έκανε, γιατί τα δεδομένα σφραγίζονταν με την ώρα που πακεταρίστηκαν ακόμα κι όταν τίποτα μέσα τους δεν είχε αλλάξει.',
      },
    ],
  },
  {
    version: '0.4.53',
    date: '2026-09-16',
    userVisible: true,
    headline: {
      en: 'The privacy and cookie pages now name everything that measures you',
      el: 'Οι σελίδες απορρήτου και cookies αναφέρουν πλέον όλα όσα σε μετρούν',
    },
    summaryEn:
      'The site loads four things that measure how it is used, and the Privacy and Cookie pages named only one of them. They now name all four, in English and Greek, and say which of them your cookie choice actually controls — because one of them is added by the network in front of the site and is there whatever you choose. Nothing about what the site collects changed; what changed is that the pages now describe it accurately.',
    summaryEl:
      'Το site φορτώνει τέσσερα πράγματα που μετρούν πώς χρησιμοποιείται, και οι σελίδες Απορρήτου και Cookies ανέφεραν μόνο ένα από αυτά. Τώρα τα αναφέρουν και τα τέσσερα, στα αγγλικά και στα ελληνικά, και λένε ποιο από αυτά ελέγχει πραγματικά η επιλογή σου για τα cookies — γιατί ένα προστίθεται από το δίκτυο μπροστά από το site και υπάρχει ό,τι κι αν επιλέξεις. Τίποτα από όσα συλλέγει το site δεν άλλαξε· αυτό που άλλαξε είναι ότι οι σελίδες το περιγράφουν σωστά.',
    added: [],
    improved: [
      {
        en: 'The **Privacy** page now lists Google Tag Manager, Microsoft Clarity and Cloudflare alongside Google Analytics, in the **Recipients** section and in what data may be processed.',
        el: 'Η σελίδα **Απορρήτου** αναφέρει πλέον Google Tag Manager, Microsoft Clarity και Cloudflare μαζί με το Google Analytics, στην ενότητα **Αποδέκτες** και σε ό,τι δεδομένα μπορεί να υποβληθούν σε επεξεργασία.',
      },
      {
        en: 'The **Cookie** page explains which measurement your choice controls, and which is added by the network in front of the site and is present either way.',
        el: 'Η σελίδα **Cookies** εξηγεί ποια μέτρηση ελέγχει η επιλογή σου, και ποια προστίθεται από το δίκτυο μπροστά από το site και υπάρχει έτσι κι αλλιώς.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.4.52',
    date: '2026-09-16',
    userVisible: true,
    headline: {
      en: 'Your Google picture shows up again',
      el: 'Η εικόνα σου από το Google εμφανίζεται ξανά',
    },
    summaryEn:
      'If you are signed in with Google, your profile picture was not loading — not on the Account screen and not on the small account card on the Home screen. It was being blocked before it could download, so you saw a broken image or nothing at all where your picture should be. It loads again now. Nothing else changed on any screen.',
    summaryEl:
      'Αν είσαι συνδεδεμένος με Google, η εικόνα του προφίλ σου δεν φόρτωνε — ούτε στην οθόνη Λογαριασμού ούτε στη μικρή κάρτα λογαριασμού στην Αρχική. Βλόκαρε πριν προλάβει να κατεβεί, οπότε έβλεπες σπασμένη εικόνα ή τίποτα εκεί που έπρεπε να είναι η εικόνα σου. Τώρα φορτώνει ξανά. Τίποτα άλλο δεν άλλαξε σε καμία οθόνη.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Your Google profile picture loads again on the **Account** screen and on the **account card** on the **Home** screen. It had been blocked from downloading at all.',
        el: 'Η εικόνα προφίλ σου από το Google φορτώνει ξανά στην οθόνη **Λογαριασμού** και στην **κάρτα λογαριασμού** στην **Αρχική**. Πριν εμποδιζόταν να κατεβεί καθόλου.',
      },
    ],
  },
  {
    version: '0.4.51',
    date: '2026-09-16',
    userVisible: false,
    headline: {
      en: 'Housekeeping only - nothing changed on any screen',
      el: 'Μόνο συντήρηση - τίποτα δεν άλλαξε σε καμία οθόνη',
    },
    summaryEn:
      'Nothing in this release changes anything you can see or do in the app. It was a clean-up of the project\u2019s own records: the numbers the team builder search uses now say where they came from, the checks that guard the code had two that could never fail and now can, the notes describing which character pictures are corrected by hand were wrong about thirty of them, and several internal documents were describing things that had stopped being true.',
    summaryEl:
      'Τίποτα σε αυτή την έκδοση δεν αλλάζει κάτι που βλέπεις ή κάνεις στην εφαρμογή. Ήταν μια τακτοποίηση των εσωτερικών αρχείων του project: οι αριθμοί που χρησιμοποιεί η αναζήτηση του team builder λένε πλέον από πού προέκυψαν, δύο από τους ελέγχους που φυλάνε τον κώδικα δεν μπορούσαν ποτέ να αποτύχουν και τώρα μπορούν, οι σημειώσεις για το ποιες εικόνες χαρακτήρων διορθώνονται στο χέρι ήταν λάθος για τριάντα από αυτές, και αρκετά εσωτερικά έγγραφα περιέγραφαν πράγματα που είχαν πάψει να ισχύουν.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.50',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'The app now tells you what is happening when something goes wrong',
      el: 'Η εφαρμογή σου λέει πλέον τι συμβαίνει όταν κάτι πάει στραβά',
    },
    summaryEn:
      "This release is about the moments the app used to go quiet on you. Every error message now says the same three things: what happened, whether your data is safe, and the one thing to try - and \"your data is safe\" is the part that was never there before, so a full browser storage no longer leaves you wondering whether the teams you already saved survived. The app also knows when you are offline and says which parts keep working, the loading screen tells you what it is loading instead of showing a bare spinner, a Drive sync now says how much will be gone before you confirm it, and on Android a failed download says so instead of quietly offering the update again.",
    summaryEl:
      'Αυτή η έκδοση αφορά τις στιγμές που η εφαρμογή σιωπούσε. Κάθε μήνυμα σφάλματος λέει πλέον τα ίδια τρία πράγματα: τι έγινε, αν τα δεδομένα σου είναι ασφαλή, και το ένα πράγμα που μπορείς να δοκιμάσεις - και το «τα δεδομένα σου είναι ασφαλή» είναι το κομμάτι που δεν υπήρχε ποτέ, οπότε ένας γεμάτος αποθηκευτικός χώρος δεν σε αφήνει πια να αναρωτιέσαι αν οι ομάδες που είχες ήδη αποθηκεύσει σώθηκαν. Η εφαρμογή ξέρει επίσης πότε είσαι εκτός σύνδεσης και λέει τι συνεχίζει να δουλεύει, η οθόνη φόρτωσης λέει τι φορτώνει αντί για ένα σκέτο spinner, το Drive sync λέει πόσα θα χαθούν πριν το επιβεβαιώσεις, και στο Android ένα κατέβασμα που απέτυχε το λέει αντί να σου ξαναπροσφέρει σιωπηλά την ενημέρωση.',
    added: [
      {
        en: "A notice that you are **offline**, at the top of any screen, listing what keeps working: your characters, teams, boxes and both builders. Google sign-in, Drive sync and images you have not opened before need a connection.",
        el: 'Μια ειδοποίηση ότι είσαι **εκτός σύνδεσης**, στην κορυφή κάθε οθόνης, που λέει τι συνεχίζει να δουλεύει: οι χαρακτήρες, οι ομάδες, τα boxes και οι δύο builders. Η σύνδεση με Google, το Drive sync και οι εικόνες που δεν έχεις ξανανοίξει χρειάζονται δίκτυο.',
      },
      {
        en: "**Show full effect** on each ship in the **ship picker**. Two thirds of ships had their effect cut off mid-sentence, and that text is the only thing telling two ships apart.",
        el: 'Το **Δες όλο το effect** σε κάθε πλοίο στο **ship picker**. Στα δύο τρίτα των πλοίων το effect κοβόταν στη μέση της πρότασης, και αυτό το κείμενο είναι το μόνο που ξεχωρίζει δύο πλοία.',
      },
    ],
    improved: [
      {
        en: "The **loading screen** now shows the app's name and what it is loading, instead of a spinner on a black screen. On a phone on mobile data the first thing you see arrives in well under a second, where before the screen stayed blank until the whole app was ready.",
        el: 'Η **οθόνη φόρτωσης** δείχνει πλέον το όνομα της εφαρμογής και τι φορτώνει, αντί για ένα spinner σε μαύρη οθόνη. Σε κινητό με δεδομένα, το πρώτο πράγμα που βλέπεις εμφανίζεται πολύ κάτω από ένα δευτερόλεπτο, ενώ πριν η οθόνη έμενε κενή μέχρι να ετοιμαστεί όλη η εφαρμογή.',
      },
      {
        en: "Every error message across the app now says what happened, **whether your data is safe**, and the one thing to try - in the same words on every screen.",
        el: 'Κάθε μήνυμα σφάλματος σε όλη την εφαρμογή λέει πλέον τι έγινε, **αν τα δεδομένα σου είναι ασφαλή**, και το ένα πράγμα που μπορείς να δοκιμάσεις - με τα ίδια λόγια σε κάθε οθόνη.',
      },
      {
        en: "The **Drive sync review** pop-up on the **Account** screen now says how many things will be gone from this device, right above the confirm button, and warns you when an action replaces everything on the device.",
        el: 'Το αναδυόμενο παράθυρο **Drive sync review** στην οθόνη **Account** λέει πλέον πόσα θα χαθούν από αυτή τη συσκευή, ακριβώς πάνω από το κουμπί επιβεβαίωσης, και σε προειδοποιεί όταν μια ενέργεια αντικαθιστά τα πάντα στη συσκευή.',
      },
    ],
    fixed: [
      {
        en: "On **Android**, an app update whose download failed used to go back to offering the update as if nothing had happened, while a browser opened on its own. The **update banner** now says the download stopped, that nothing on your device changed, and lets you choose the release page yourself.",
        el: 'Στο **Android**, μια ενημέρωση που απέτυχε να κατέβει ξαναπρόσφερε την ενημέρωση σαν να μην είχε συμβεί τίποτα, ενώ άνοιγε μόνος του ένας browser. Η **μπάρα ενημέρωσης** λέει πλέον ότι το κατέβασμα σταμάτησε, ότι τίποτα στη συσκευή σου δεν άλλαξε, και σε αφήνει να διαλέξεις εσύ τη σελίδα της έκδοσης.',
      },
    ],
  },
  {
    version: '0.4.49',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'Drive sync no longer leaves three kinds of your data out of the backup',
      el: 'Το Drive sync δεν αφήνει πια τρία είδη δεδομένων σου έξω από το backup',
    },
    summaryEn:
      "When you reviewed a Drive sync and confirmed it, the backup that went up was missing three things: your Crew Forge screenshot settings, your saved Rumble opponents, and the characters you had marked as boosted. Everything else went up correctly and the file looked perfectly normal, so there was nothing on screen to tell you - you would only have found out by reinstalling and discovering they were gone. All three are now carried through every sync, whichever of the three actions you pick. If you sync after updating, your backup is complete again.",
    summaryEl:
      'Όταν έκανες review ένα Drive sync και το επιβεβαίωνες, στο backup που ανέβαινε έλειπαν τρία πράγματα: οι ρυθμίσεις σου για τα screenshots στο Crew Forge, οι αποθηκευμένοι Rumble αντίπαλοί σου, και οι χαρακτήρες που είχες σημειώσει ως boosted. Όλα τα υπόλοιπα ανέβαιναν κανονικά και το αρχείο έμοιαζε απολύτως φυσιολογικό, οπότε τίποτα στην οθόνη δεν σου το έλεγε - θα το ανακάλυπτες μόνο κάνοντας επανεγκατάσταση. Και τα τρία μεταφέρονται πλέον σε κάθε sync, όποια από τις τρεις ενέργειες κι αν διαλέξεις. Αν κάνεις sync μετά την ενημέρωση, το backup σου είναι ξανά πλήρες.',
    added: [],
    improved: [],
    fixed: [
      {
        en: "The **Drive sync review** pop-up on the **Account** screen now sends your **Crew Forge** screenshot settings, your **saved Rumble opponents** and your **boosted characters** to the backup. Confirming a review used to drop all three, silently, and the uploaded file still looked complete.",
        el: 'Το αναδυόμενο παράθυρο **Drive sync review** στην οθόνη **Account** στέλνει πλέον στο backup τις ρυθμίσεις σου για το **Crew Forge**, τους **αποθηκευμένους Rumble αντιπάλους** σου και τους **boosted χαρακτήρες** σου. Η επιβεβαίωση ενός review τα άφηνε και τα τρία έξω, σιωπηλά, και το αρχείο που ανέβαινε έμοιαζε και πάλι πλήρες.',
      },
    ],
  },
  {
    version: '0.4.48',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'The ability filters now explain what each term means',
      el: 'Τα φίλτρα ability εξηγούν πλέον τι σημαίνει κάθε όρος',
    },
    summaryEn:
      "Picking an ability filter meant knowing what Boost Slot Effects, Slot Bind Resistance or Pinch Healing actually do, and if you were not sure you probably just skipped the filter. The twenty terms you meet most often now carry a short explanation right under their name in the ability picker, above the number of characters that have them - so you can tell whether a term is the one you meant without leaving the screen. Rarely used terms do not have one yet.",
    summaryEl:
      'Το να διαλέξεις ένα φίλτρο ability σήμαινε να ξέρεις τι κάνουν πραγματικά το Boost Slot Effects, το Slot Bind Resistance ή το Pinch Healing, και αν δεν ήσουν σίγουρος μάλλον απλώς προσπερνούσες το φίλτρο. Οι είκοσι όροι που συναντάς πιο συχνά έχουν πλέον μια σύντομη εξήγηση ακριβώς κάτω από το όνομά τους στο ability picker, πάνω από τον αριθμό των χαρακτήρων που τους έχουν - ώστε να καταλαβαίνεις αν ο όρος είναι αυτός που εννοούσες χωρίς να φύγεις από την οθόνη. Οι όροι που χρησιμοποιούνται σπάνια δεν έχουν ακόμη εξήγηση.',
    added: [
      {
        en: "A one-line explanation under each of the twenty most common terms in the **ability picker** - the pop-up you open from the **filter bar** on **Auto Team Builder** and **Saved Enemies**. In English and Greek.",
        el: 'Μια εξήγηση μιας γραμμής κάτω από καθέναν από τους είκοσι πιο συχνούς όρους στο **ability picker** - το αναδυόμενο παράθυρο που ανοίγεις από **τη μπάρα φίλτρων** στο **Auto Team Builder** και στα **Saved Enemies**. Στα αγγλικά και στα ελληνικά.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.47',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'The builder now names the other Friend Captains it looked at',
      el: 'Ο builder ονομάζει πλέον τους άλλους Friend Captains που κοίταξε',
    },
    summaryEn:
      "When the auto builder fills the Friend Captain seat it looks at several characters and picks one, and until now you only ever saw the winner. The Final team report now lists the others it looked at, in the order it ranked them, so you know who else to ask your friends for. They all met the same leader rules your search applied - but the builder stopped at the first team that worked, so it never tried them, and the report says so rather than promising they would work. The list is never limited to characters you own, because a Friend Captain is borrowed from someone else's crew.",
    summaryEl:
      'Όταν ο auto builder γεμίζει τη θέση του Friend Captain κοιτάζει αρκετούς χαρακτήρες και διαλέγει έναν, και μέχρι τώρα έβλεπες μόνο τον νικητή. Το Τελικό report ομάδας δείχνει πλέον και τους υπόλοιπους που κοίταξε, με τη σειρά που τους κατέταξε, ώστε να ξέρεις ποιον άλλον να ζητήσεις από τους φίλους σου. Όλοι τους πληρούσαν τους ίδιους κανόνες leader που εφάρμοσε η αναζήτησή σου - αλλά ο builder σταμάτησε στην πρώτη ομάδα που δούλεψε, οπότε δεν τους δοκίμασε ποτέ, και το report το λέει αντί να υπόσχεται ότι θα δουλέψουν. Η λίστα δεν περιορίζεται ποτέ σε χαρακτήρες που έχεις, γιατί ο Friend Captain δανείζεται από το πλήρωμα κάποιου άλλου.',
    added: [
      {
        en: "**Other Friend Captains this search considered** - a new list at the bottom of the **Final team report** on **Auto Team Builder**. Tap a name to open that character.",
        el: 'Το **Άλλοι Friend Captains που εξέτασε αυτή η αναζήτηση** - μια νέα λίστα στο κάτω μέρος του **Τελικού report ομάδας** στο **Auto Team Builder**. Πάτα ένα όνομα για να ανοίξεις τον χαρακτήρα.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.46',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'Importing your box can now tell you what you no longer have',
      el: 'Το import του box σου μπορεί πλέον να σου πει τι δεν έχεις πια',
    },
    summaryEn:
      "Until now importing your box could only ever add. It told you what was new and what you already had, but never what was missing - so your favourites only ever grew, and units you sold or fed away stayed in there forever, getting recommended long after you lost them. The import now also lists the characters in your favourites that it did not find in the file, by name, and lets you remove the ones you no longer own. Nothing is removed unless you tick it. Characters the app cannot recognise are never offered, because that says something about our data rather than about what you own.",
    summaryEl:
      'Μέχρι τώρα το import του box σου μπορούσε μόνο να προσθέτει. Σου έλεγε τι ήταν καινούργιο και τι είχες ήδη, αλλά ποτέ τι έλειπε - οπότε τα αγαπημένα σου μόνο μεγάλωναν, και μονάδες που πούλησες ή τάισες έμεναν εκεί για πάντα, να σου προτείνονται πολύ αφότου τις έχασες. Το import δείχνει πλέον και τους χαρακτήρες των αγαπημένων σου που δεν βρήκε στο αρχείο, με το όνομά τους, και σου επιτρέπει να αφαιρέσεις όσους δεν έχεις πια. Δεν αφαιρείται τίποτα αν δεν το τσεκάρεις εσύ. Χαρακτήρες που η εφαρμογή δεν αναγνωρίζει δεν προσφέρονται ποτέ, γιατί αυτό αφορά τα δικά μας δεδομένα και όχι το τι έχεις εσύ.',
    added: [
      {
        en: "**In your favourites but not in this import** - a new section in the **import pop-up** on the **Characters** screen, listing by name the characters the file did not mention, with a tick box each and a Remove button.",
        el: 'Το **Στα αγαπημένα σου αλλά όχι σε αυτό το import** - μια νέα ενότητα στο **αναδυόμενο παράθυρο import** στην οθόνη **Χαρακτήρες**, που δείχνει με το όνομά τους τους χαρακτήρες που δεν ανέφερε το αρχείο, με ένα κουτάκι επιλογής στον καθένα και ένα κουμπί Αφαίρεση.',
      },
    ],
    improved: [
      {
        en: "Nothing in that section is ticked when it appears, and the app never removes anything on its own. Characters it could not match are counted separately and left alone.",
        el: 'Τίποτα σε αυτή την ενότητα δεν είναι τσεκαρισμένο όταν εμφανίζεται, και η εφαρμογή δεν αφαιρεί ποτέ τίποτα μόνη της. Οι χαρακτήρες που δεν μπόρεσε να αντιστοιχήσει μετριούνται ξεχωριστά και δεν πειράζονται.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.4.45',
    date: '2026-09-15',
    userVisible: false,
    headline: {
      en: 'Nothing changed on any screen',
      el: 'Δεν άλλαξε τίποτα σε καμία οθόνη',
    },
    summaryEn:
      "This one is entirely behind the scenes and there is nothing for you to look at. We wrote down what every stage requirement in Saved Enemies actually means, what every ability filter is really looking for, and which of them the team builder can and cannot do anything about - and added checks so those descriptions cannot quietly go out of date. Two things were already wrong and are now fixed, neither of which you would ever have seen.",
    summaryEl:
      'Αυτή η έκδοση είναι εξ ολοκλήρου στα παρασκήνια και δεν υπάρχει κάτι να δεις. Καταγράψαμε τι σημαίνει πραγματικά κάθε απαίτηση σταδίου στα Saved Enemies, τι ψάχνει στην ουσία κάθε φίλτρο ability, και σε ποια από αυτά ο team builder μπορεί και σε ποια δεν μπορεί να κάνει κάτι - και προσθέσαμε ελέγχους ώστε αυτές οι περιγραφές να μη μένουν σιωπηλά πίσω. Δύο πράγματα ήταν ήδη λάθος και διορθώθηκαν, κανένα από τα οποία δεν θα είχες δει ποτέ.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.44',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'The characters you just looked at, and the ships you actually use',
      el: 'Οι χαρακτήρες που μόλις είδες, και τα ships που πραγματικά χρησιμοποιείς',
    },
    summaryEn:
      "The app has quietly been remembering the last characters you opened, and showing them to nobody. There is now a Recently viewed strip at the top of the Characters screen, so getting back to the unit you were just reading about is one tap. The ship picker finally lets you narrow to your favourites, the way every other picker already could. Saved Teams now tells you which saved enemy each team was built for, so a team you kept three weeks ago still says what it was for. And if you told the app which version of the game you play, units you cannot obtain are now marked on the character card and on the character screen.",
    summaryEl:
      'Η εφαρμογή θυμόταν σιωπηλά τους τελευταίους χαρακτήρες που άνοιξες, και δεν τους έδειχνε σε κανέναν. Πλέον υπάρχει μια λωρίδα Πρόσφατα στην κορυφή της οθόνης Χαρακτήρες, ώστε να επιστρέφεις με ένα tap στη μονάδα που μόλις διάβαζες. Το ship picker επιτρέπει επιτέλους να δεις μόνο τα αγαπημένα σου, όπως ήδη μπορούσε κάθε άλλο picker. Οι Saved Teams σου λένε πλέον για ποιον αποθηκευμένο εχθρό φτιάχτηκε η κάθε ομάδα, οπότε μια ομάδα που κράτησες πριν από τρεις εβδομάδες εξακολουθεί να λέει σε τι χρησίμευε. Και αν έχεις πει στην εφαρμογή ποια έκδοση του παιχνιδιού παίζεις, οι μονάδες που δεν μπορείς να αποκτήσεις σημειώνονται τώρα στην κάρτα χαρακτήρα και στην οθόνη του χαρακτήρα.',
    added: [
      {
        en: "A **Recently viewed** strip at the top of the **Characters** screen, newest first, with its own Clear button. It stays on this device and is never exported.",
        el: 'Μια λωρίδα **Πρόσφατα** στην κορυφή της οθόνης **Χαρακτήρες**, με τον πιο πρόσφατο πρώτο, με δικό της κουμπί Καθαρισμός. Μένει σε αυτή τη συσκευή και δεν γίνεται ποτέ export.',
      },
      {
        en: "**Favorites only** in the **ship picker** - the pop-up you open to choose a ship. When you have no favourite ships yet it says so instead of looking broken.",
        el: 'Το **Μόνο αγαπημένα** στο **ship picker** - το αναδυόμενο παράθυρο που ανοίγεις για να διαλέξεις ship. Όταν δεν έχεις ακόμη αγαπημένα ships, το λέει αντί να μοιάζει χαλασμένο.',
      },
      {
        en: "A **Built for:** line on each team in **Saved Teams**, naming the saved enemies that team answers. Tap one to open it.",
        el: 'Μια γραμμή **Φτιάχτηκε για:** σε κάθε ομάδα στα **Saved Teams**, που ονομάζει τους αποθηκευμένους εχθρούς στους οποίους απαντά η ομάδα. Πάτα έναν για να τον ανοίξεις.',
      },
      {
        en: "A region marker on the **character card** in the **Characters** screen and on the **character screen** itself, for units that have not reached the version you play. It appears only when the data can actually say so.",
        el: 'Μια σήμανση περιοχής στην **κάρτα χαρακτήρα** στην οθόνη **Χαρακτήρες** και στην ίδια την **οθόνη του χαρακτήρα**, για μονάδες που δεν έχουν φτάσει στην έκδοση που παίζεις. Εμφανίζεται μόνο όταν τα δεδομένα μπορούν όντως να το πουν.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'Analytics stopped loading on the **guide pages** and on **shared team links** after the last update. Nothing you use was affected, and it is working again.',
        el: 'Τα analytics σταμάτησαν να φορτώνουν στις **σελίδες οδηγών** και στα **κοινόχρηστα links ομάδων** μετά την προηγούμενη ενημέρωση. Τίποτα από όσα χρησιμοποιείς δεν επηρεάστηκε, και λειτουργούν ξανά.',
      },
    ],
  },
  {
    version: '0.4.43',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'The app knows which units have actually reached Global',
      el: 'Η εφαρμογή ξέρει πλέον ποιες μονάδες έχουν όντως φτάσει στο Global',
    },
    summaryEn:
      "The Japanese version of the game runs about a year ahead of Global, and 933 of the units in this app have never reached Global at all. Until now the app could not tell you which - it was guessing from whether a picture existed, and that guess was wrong for 927 units, always in the direction of promising you a unit you cannot get. It now reads the real release data. Tell the app which version you play on the Settings screen and units you cannot obtain are marked; nothing is hidden unless you ask for it, because the catalogue is still useful when you are looking something up for a friend. Leave the setting alone and nothing changes at all.",
    summaryEl:
      'Η ιαπωνική έκδοση του παιχνιδιού τρέχει περίπου έναν χρόνο μπροστά από το Global, και 933 από τις μονάδες αυτής της εφαρμογής δεν έχουν φτάσει ποτέ στο Global. Μέχρι τώρα η εφαρμογή δεν μπορούσε να σου πει ποιες - το μάντευε από το αν υπήρχε εικόνα, και αυτή η εικασία ήταν λάθος για 927 μονάδες, πάντα προς την πλευρά που σου υπόσχεται μια μονάδα που δεν μπορείς να αποκτήσεις. Πλέον διαβάζει τα πραγματικά δεδομένα κυκλοφορίας. Πες στην εφαρμογή ποια έκδοση παίζεις στην οθόνη Ρυθμίσεις και οι μονάδες που δεν μπορείς να αποκτήσεις σημειώνονται - δεν κρύβεται τίποτα αν δεν το ζητήσεις εσύ, γιατί ο κατάλογος παραμένει χρήσιμος όταν ψάχνεις κάτι για φίλο σου. Άσε τη ρύθμιση όπως είναι και δεν αλλάζει απολύτως τίποτα.',
    added: [
      {
        en: "**Game version** on the **Settings** screen: tell the app whether you play Global or Japan. It starts on **Both / not sure**, so nothing changes until you choose.",
        el: 'Η **Έκδοση παιχνιδιού** στην οθόνη **Ρυθμίσεις**: πες στην εφαρμογή αν παίζεις Global ή Japan. Ξεκινά στο **Και τα δύο / δεν είμαι σίγουρος**, οπότε δεν αλλάζει τίποτα μέχρι να διαλέξεις.',
      },
      {
        en: "**Hide units I can't get**, just under it on the same screen: off by default, and only offered once you have picked a version. Turn it on and the character list, the pickers and both team builders stop offering units that have not reached your version.",
        el: 'Η **Απόκρυψη μονάδων που δεν μπορώ να αποκτήσω**, ακριβώς από κάτω στην ίδια οθόνη: ανενεργή από προεπιλογή και εμφανίζεται μόνο αφού διαλέξεις έκδοση. Ενεργοποίησέ την και η λίστα χαρακτήρων, οι pickers και οι δύο team builders σταματούν να προτείνουν μονάδες που δεν έχουν φτάσει στην έκδοσή σου.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'The release data behind all of this is now read from the source that actually records it, instead of being guessed from whether a unit had a picture - a guess that was wrong for 927 units.',
        el: 'Τα δεδομένα κυκλοφορίας πίσω από όλα αυτά διαβάζονται πλέον από την πηγή που τα καταγράφει όντως, αντί να μαντεύονται από το αν μια μονάδα είχε εικόνα - μια εικασία που ήταν λάθος για 927 μονάδες.',
      },
    ],
  },
  {
    version: '0.4.42',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'The app now asks your browser to keep your saved teams',
      el: 'Η εφαρμογή ζητάει πλέον από τον browser να κρατήσει τις αποθηκευμένες ομάδες σου',
    },
    summaryEn:
      "Your saved teams, boxes and presets live on your device, and browsers are allowed to clear that storage on their own - on iPhone especially, if you have not opened the app for a long while. The app now asks the browser not to. It cannot force the answer, so the What this app supports screen says so plainly instead of implying your data is safe: clearing site data deletes it, the browser may clear it by itself, and exporting anything you would hate to lose is still the only guarantee.",
    summaryEl:
      'Οι αποθηκευμένες ομάδες, τα boxes και τα presets σου βρίσκονται στη συσκευή σου, και οι browsers επιτρέπεται να καθαρίσουν αυτόν τον χώρο μόνοι τους - ειδικά στο iPhone, αν έχεις καιρό να ανοίξεις την εφαρμογή. Η εφαρμογή ζητάει πλέον από τον browser να μην το κάνει. Δεν μπορεί να επιβάλει την απάντηση, οπότε η οθόνη Τι υποστηρίζει αυτή η εφαρμογή το λέει καθαρά αντί να υπονοεί ότι τα δεδομένα σου είναι ασφαλή: ο καθαρισμός δεδομένων ιστότοπου τα διαγράφει, ο browser μπορεί να τα διαγράψει και μόνος του, και το export ό,τι δεν θέλεις να χάσεις παραμένει η μόνη εγγύηση.',
    added: [],
    improved: [
      {
        en: "The app asks your browser to keep your saved data instead of treating it as disposable cache. Nothing to turn on, and no prompt - the browser decides.",
        el: 'Η εφαρμογή ζητάει από τον browser να κρατήσει τα αποθηκευμένα σου δεδομένα αντί να τα θεωρεί αναλώσιμη cache. Δεν χρειάζεται να ενεργοποιήσεις κάτι και δεν εμφανίζεται ερώτηση - αποφασίζει ο browser.',
      },
    ],
    fixed: [
      {
        en: "The **Without a connection** section on the **What this app supports** screen now warns that the browser can clear your saved teams on its own, not only when you clear site data yourself.",
        el: 'Η ενότητα **Χωρίς σύνδεση** στην οθόνη **Τι υποστηρίζει αυτή η εφαρμογή** προειδοποιεί πλέον ότι ο browser μπορεί να διαγράψει μόνος του τις αποθηκευμένες ομάδες σου, όχι μόνο όταν καθαρίζεις εσύ τα δεδομένα ιστότοπου.',
      },
    ],
  },
  {
    version: '0.4.41',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'A correction on the What this app supports screen',
      el: 'Μια διόρθωση στην οθόνη Τι υποστηρίζει αυτή η εφαρμογή',
    },
    summaryEn:
      "One sentence on the What this app supports screen was not true and has been corrected. It said every release is tested automatically on all three browser engines. The app IS tested on all three - Chromium, Firefox and WebKit - but only Chromium is checked automatically on every release; the other two are checked when the full test suite is run. The screen now says what is actually the case. Nothing else on any screen changed.",
    summaryEl:
      'Μια πρόταση στην οθόνη Τι υποστηρίζει αυτή η εφαρμογή δεν ήταν αληθής και διορθώθηκε. Έλεγε ότι κάθε έκδοση δοκιμάζεται αυτόματα και στις τρεις μηχανές browser. Η εφαρμογή ΟΝΤΩΣ δοκιμάζεται και στις τρεις - Chromium, Firefox και WebKit - αλλά μόνο το Chromium ελέγχεται αυτόματα σε κάθε έκδοση· τα άλλα δύο ελέγχονται όταν τρέχει η πλήρης σουίτα δοκιμών. Η οθόνη λέει πλέον αυτό που ισχύει. Τίποτα άλλο σε καμία οθόνη δεν άλλαξε.',
    added: [],
    improved: [],
    fixed: [
      {
        en: "The **browsers** section on the **What this app supports** screen no longer claims every release is tested automatically on all three engines. It is tested on all three; only one of them is checked automatically every release.",
        el: 'Η ενότητα **Browsers** στην οθόνη **Τι υποστηρίζει αυτή η εφαρμογή** δεν ισχυρίζεται πια ότι κάθε έκδοση δοκιμάζεται αυτόματα και στις τρεις μηχανές. Δοκιμάζεται και στις τρεις· μόνο η μία ελέγχεται αυτόματα σε κάθε έκδοση.',
      },
    ],
  },
  {
    version: '0.4.40',
    date: '2026-09-15',
    userVisible: true,
    headline: {
      en: 'Greek numbers read as Greek, and a screen that says what this app supports',
      el: 'Οι αριθμοί στα ελληνικά διαβάζονται ελληνικά, και μια οθόνη που λέει τι υποστηρίζει η εφαρμογή',
    },
    summaryEn:
      "Two things you can see. If you use the app in Greek, numbers now follow Greek convention everywhere they appear - 1.234.567,89 instead of 1,234,567.89 - so a thousands separator is no longer sitting where you expect a decimal point. And there is a new screen, What this app supports, in the side menu just above Help: it answers in one place which browsers are tested, how to use this on an iPhone, what keeps working without a connection, exactly what the Android app asks permission for and why, and where the character data comes from.",
    summaryEl:
      'Δύο πράγματα που βλέπεις. Αν χρησιμοποιείς την εφαρμογή στα ελληνικά, οι αριθμοί ακολουθούν πλέον την ελληνική σύμβαση παντού όπου εμφανίζονται - 1.234.567,89 αντί για 1,234,567.89 - οπότε ο διαχωριστής χιλιάδων δεν κάθεται πια εκεί που περιμένεις υποδιαστολή. Και υπάρχει μια νέα οθόνη, Τι υποστηρίζει αυτή η εφαρμογή, στο πλαϊνό μενού ακριβώς πάνω από τη Βοήθεια: απαντάει σε ένα σημείο ποιοι browsers είναι δοκιμασμένοι, πώς το χρησιμοποιείς σε iPhone, τι συνεχίζει να δουλεύει χωρίς σύνδεση, τι ακριβώς ζητάει η εφαρμογή Android και γιατί, και από πού έρχονται τα δεδομένα των χαρακτήρων.',
    added: [
      {
        en: "A new **What this app supports** screen in the **side menu**, above Help, with five short sections: phones and computers, browsers, what works without a connection, what the Android app asks for, and where the data comes from.",
        el: 'Μια νέα οθόνη **Τι υποστηρίζει αυτή η εφαρμογή** στο **πλαϊνό μενού**, πάνω από τη Βοήθεια, με πέντε σύντομες ενότητες: κινητά και υπολογιστές, browsers, τι δουλεύει χωρίς σύνδεση, τι ζητάει η εφαρμογή Android, και από πού έρχονται τα δεδομένα.',
      },
    ],
    improved: [
      {
        en: "In Greek, every number on every screen now uses Greek grouping and decimals - the **results list** and **Final team report** on **Auto Team Builder**, the scores and stats on **Pirate Rumble characters**, the counts on **Settings**, and the dates on **Saved Rumble teams**.",
        el: 'Στα ελληνικά, κάθε αριθμός σε κάθε οθόνη χρησιμοποιεί πλέον ελληνική ομαδοποίηση και υποδιαστολή - **η λίστα αποτελεσμάτων** και το **Τελικό report ομάδας** στο **Auto Team Builder**, τα σκορ και τα στατιστικά στους **χαρακτήρες Pirate Rumble**, οι μετρήσεις στις **Ρυθμίσεις**, και οι ημερομηνίες στις **Αποθηκευμένες ομάδες Rumble**.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.4.39',
    date: '2026-09-15',
    userVisible: false,
    headline: {
      en: 'Nothing changed on any screen',
      el: 'Δεν άλλαξε τίποτα σε καμία οθόνη',
    },
    summaryEn:
      'Work on the checks and the type safety behind the app, not on the app itself. A keyboard test that only failed because Safari moves focus differently now asks what the browser can do instead of assuming; the code that reads the character database is now checked for the case where a row or a field is simply missing, and sixty-two of those places were tightened without changing what any of them does; and the site now tells search engines straight away when it has been updated, instead of waiting to be found. No screen, setting or saved team changed.',
    summaryEl:
      'Δουλειά στους ελέγχους και στην ασφάλεια τύπων πίσω από την εφαρμογή, όχι στην ίδια την εφαρμογή. Ένας έλεγχος πληκτρολογίου που αποτύγχανε μόνο επειδή ο Safari μετακινεί αλλιώς την εστίαση ρωτάει πλέον τι μπορεί να κάνει ο browser αντί να το θεωρεί δεδομένο· ο κώδικας που διαβάζει τη βάση χαρακτήρων ελέγχεται τώρα και για την περίπτωση που μια γραμμή ή ένα πεδίο απλώς λείπει, και εξήντα δύο τέτοια σημεία σφίχτηκαν χωρίς να αλλάξει αυτό που κάνει κανένα τους· και η σελίδα ενημερώνει πλέον αμέσως τις μηχανές αναζήτησης ότι άλλαξε, αντί να περιμένει να τη βρουν. Καμία οθόνη, ρύθμιση ή αποθηκευμένη ομάδα δεν άλλαξε.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.38',
    date: '2026-09-14',
    userVisible: false,
    headline: {
      en: 'Nothing changed on any screen',
      el: 'Δεν άλλαξε τίποτα σε καμία οθόνη',
    },
    summaryEn:
      'Housekeeping on the speed and size checks that run against the app after every build. The limits they measured against had drifted so far from reality that they were failing every night without anyone being told, so they have been reset to honest numbers and the ones that can be measured exactly now stop a build when they are exceeded. No screen, setting or saved data changed.',
    summaryEl:
      'Συγύρισμα στους ελέγχους ταχύτητας και μεγέθους που τρέχουν πάνω στην εφαρμογή μετά από κάθε build. Τα όρια με τα οποία συγκρίνονταν είχαν απομακρυνθεί τόσο από την πραγματικότητα που αποτύγχαναν κάθε βράδυ χωρίς να το μαθαίνει κανείς, οπότε ξαναμπήκαν σε τίμια νούμερα και όσα μετριούνται με ακρίβεια σταματούν πλέον ένα build όταν ξεπεραστούν. Καμία οθόνη, ρύθμιση ή αποθηκευμένο δεδομένο δεν άλλαξε.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.37',
    date: '2026-09-14',
    userVisible: false,
    headline: {
      en: 'Nothing changed on any screen',
      el: 'Δεν άλλαξε τίποτα σε καμία οθόνη',
    },
    summaryEn:
      'Routine updates to the building blocks the app is made from, and to the tools that build it. Every one of them is a small maintenance release from the people who make those pieces, and none of them changes anything you can see or do. Nothing on any screen is different.',
    summaryEl:
      'Ρουτίνας ενημερώσεις στα δομικά κομμάτια από τα οποία φτιάχνεται η εφαρμογή, και στα εργαλεία που τη χτίζουν. Όλες τους είναι μικρές εκδόσεις συντήρησης από αυτούς που φτιάχνουν εκείνα τα κομμάτια, και καμία δεν αλλάζει κάτι που βλέπεις ή κάνεις. Τίποτα σε καμία οθόνη δεν είναι διαφορετικό.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.36',
    date: '2026-09-14',
    userVisible: false,
    headline: {
      en: 'Nothing changed on any screen',
      el: 'Δεν άλλαξε τίποτα σε καμία οθόνη',
    },
    summaryEn:
      'This one is housekeeping on the machinery that builds and publishes the app, and nothing in it reaches any screen. The release build was downloading a large Android emulator it never runs, which had already made one release fail partway through; it no longer does. Nothing you can see or do in the app has changed.',
    summaryEl:
      'Αυτή η έκδοση είναι συγύρισμα στον μηχανισμό που χτίζει και δημοσιεύει την εφαρμογή, και τίποτα από αυτά δεν φτάνει σε καμία οθόνη. Το build της έκδοσης κατέβαζε έναν μεγάλο Android emulator που δεν τρέχει ποτέ, κάτι που είχε ήδη κάνει μία έκδοση να αποτύχει στη μέση· δεν το κάνει πια. Τίποτα από όσα βλέπεις ή κάνεις στην εφαρμογή δεν άλλαξε.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.35',
    date: '2026-09-14',
    userVisible: true,
    headline: {
      en: 'Four goals on Character Boxes are no longer marked unconfirmed',
      el: 'Τέσσερις στόχοι στο Character Boxes δεν είναι πια σημειωμένοι ως ανεπιβεβαίωτοι',
    },
    summaryEn:
      'In the What this box can field list on Character Boxes, four of the seven goals carried a line saying their numbers were only a starting point: Arlong Park, Clash!! Buster Call, Shanks and Garp. Those numbers have now been set deliberately, so the line is gone and all seven goals read the same way. The note at the foot of the list also says where the requirements come from - they are set by hand, by the person who maintains the app, and dated - instead of only saying they were written by hand. Nothing about which goals you can reach has changed.',
    summaryEl:
      'Στη λίστα Τι μπορεί να στήσει αυτό το box, στην οθόνη Character Boxes, τέσσερις από τους επτά στόχους είχαν από κάτω μια γραμμή που έλεγε ότι οι αριθμοί τους είναι απλώς αφετηρία: Arlong Park, Clash!! Buster Call, Shanks και Garp. Οι αριθμοί αυτοί ορίστηκαν πλέον συνειδητά, οπότε η γραμμή έφυγε και οι επτά στόχοι διαβάζονται το ίδιο. Και η σημείωση στο τέλος της λίστας λέει τώρα από πού έρχονται οι απαιτήσεις - ορίζονται στο χέρι, από αυτόν που συντηρεί την εφαρμογή, και έχουν ημερομηνία - αντί να λέει μόνο ότι γράφτηκαν στο χέρι. Τίποτα δεν άλλαξε στο ποιους στόχους μπορείς να φτάσεις.',
    added: [],
    improved: [
      {
        en: 'The **What this box can field** list on **Character Boxes** no longer marks Arlong Park, Clash!! Buster Call, Shanks and Garp as unconfirmed. Their requirements have been set, so all seven goals now read the same way.',
        el: 'Η λίστα **Τι μπορεί να στήσει αυτό το box** στην οθόνη **Character Boxes** δεν σημειώνει πια ως ανεπιβεβαίωτα τα Arlong Park, Clash!! Buster Call, Shanks και Garp. Οι απαιτήσεις τους ορίστηκαν, οπότε και οι επτά στόχοι διαβάζονται πλέον το ίδιο.',
      },
      {
        en: 'The note under the **What this box can field** list on **Character Boxes** now says who sets the requirements beside each goal, and that they carry a date, rather than only that they are written by hand.',
        el: 'Η σημείωση κάτω από τη λίστα **Τι μπορεί να στήσει αυτό το box** στην οθόνη **Character Boxes** λέει πλέον ποιος ορίζει τις απαιτήσεις δίπλα σε κάθε στόχο και ότι έχουν ημερομηνία, αντί να λέει μόνο ότι είναι γραμμένες στο χέρι.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.4.34',
    date: '2026-09-14',
    userVisible: true,
    headline: {
      en: 'Boosted units now count for the Captain seats too',
      el: 'Οι boosted μονάδες μετράνε πλέον και στις θέσεις Captain',
    },
    summaryEn:
      'The boosted list you keep on Auto Team Builder now counts when the builder picks your Captain and Friend Captain, not only the four subs. It still never bends a rule to fit someone in, never beats a Captain you locked yourself, and never beats one that covers more of what you asked for - it only decides between Captains the builder had no reason to separate. One more thing worth knowing: if you had already marked some units before today, the builder was quietly ignoring that list on every fresh visit. It reads it properly now.',
    summaryEl:
      'Η λίστα boosted που κρατάς στο Auto Team Builder μετράει πλέον και όταν ο builder διαλέγει Captain και Friend Captain, όχι μόνο τα τέσσερα subs. Εξακολουθεί να μην λυγίζει ποτέ κανόνα για να χωρέσει κάποιον, να μην κερδίζει ποτέ έναν Captain που κλείδωσες εσύ, και να μην κερδίζει έναν που καλύπτει περισσότερα από όσα ζήτησες - αποφασίζει μόνο ανάμεσα σε Captains που ο builder δεν είχε λόγο να ξεχωρίσει. Και κάτι ακόμη: αν είχες ήδη σημειώσει μονάδες πριν από σήμερα, ο builder αγνοούσε αθόρυβα εκείνη τη λίστα σε κάθε νέα επίσκεψη. Τώρα τη διαβάζει σωστά.',
    added: [
      {
        en: 'The **Boosted this event** list on **Auto Team Builder** now also decides between Captains. Where two Captains were equally good for what you asked, the boosted one gets the seat.',
        el: 'Η λίστα **Boosted σε αυτό το event** στο **Auto Team Builder** αποφασίζει πλέον και ανάμεσα σε Captains. Εκεί που δύο Captains ήταν εξίσου καλοί για ό,τι ζήτησες, τη θέση παίρνει ο boosted.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'Units you had marked as boosted are read again when you open **Auto Team Builder** fresh. Until now the list was only picked up after you tapped something in it during that visit, so a list saved earlier was ignored on every build and nothing on screen said so.',
        el: 'Οι μονάδες που είχες σημειώσει ως boosted διαβάζονται ξανά όταν ανοίγεις το **Auto Team Builder** από την αρχή. Μέχρι τώρα η λίστα λαμβανόταν υπόψη μόνο αφού πατούσες κάτι μέσα της σε εκείνη την επίσκεψη, οπότε μια λίστα αποθηκευμένη νωρίτερα αγνοούνταν σε κάθε build χωρίς τίποτα στην οθόνη να το λέει.',
      },
    ],
  },
  {
    version: '0.4.33',
    date: '2026-09-14',
    userVisible: true,
    headline: {
      en: 'Tell the builder who is boosted this event',
      el: 'Πες στον builder ποιος είναι boosted σε αυτό το event',
    },
    summaryEn:
      'Auto Team Builder can now take the boosted units of the event you are playing into account. Under the Final team report, tap anyone your event screen says is boosted and the builder will prefer them next time it picks - among the characters it would have chosen anyway. It never bends a rule to fit one in, and it never beats a character your own filters match better. The list is yours, it stays until you change it, and it travels in your backup.',
    summaryEl:
      'Το Auto Team Builder μπορεί πλέον να λάβει υπόψη τις boosted μονάδες του event που παίζεις. Κάτω από το Τελικό report ομάδας, πάτα όποιον λέει η οθόνη του event ότι είναι boosted και ο builder θα τον προτιμήσει την επόμενη φορά που θα διαλέξει - ανάμεσα στους χαρακτήρες που θα διάλεγε έτσι κι αλλιώς. Ποτέ δεν λυγίζει κανόνα για να χωρέσει κάποιον, και ποτέ δεν κερδίζει έναν χαρακτήρα που τα δικά σου φίλτρα ταιριάζουν καλύτερα. Η λίστα είναι δική σου, μένει μέχρι να την αλλάξεις, και ταξιδεύει στο backup σου.',
    added: [
      {
        en: 'A **Boosted this event** list under the Final team report on **Auto Team Builder**. Tap the units your event screen names and the next build prefers them; the line above the list shows how many you have marked and how many are on the team in front of you. Clearing it is one tap, and your backup carries the list so a new phone keeps it.',
        el: 'Μια λίστα **Boosted σε αυτό το event** κάτω από το Τελικό report ομάδας στο **Auto Team Builder**. Πάτα τις μονάδες που ονομάζει η οθόνη του event και το επόμενο build τις προτιμά· η γραμμή πάνω από τη λίστα δείχνει πόσες έχεις σημειώσει και πόσες είναι στην ομάδα μπροστά σου. Ο καθαρισμός είναι ένα πάτημα, και το backup σου κρατά τη λίστα ώστε ένα καινούργιο κινητό να τη βρει.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.32',
    date: '2026-09-14',
    userVisible: true,
    headline: {
      en: 'Example teams you can copy and make your own',
      el: 'Ενδεικτικές ομάδες που αντιγράφεις και κάνεις δικές σου',
    },
    summaryEn:
      'Saved Teams now has a short shelf of example teams that ship with the app, each built around something you can check - one is six characters whose specials all do something extra on a Treasure Map, another is a full Free Spirit crew. Copy one and it lands in your own saved teams, where you can change it freely. Nobody sent these in and none of them claims to have beaten anything: there is nowhere to send a team, so they are worked examples and each one says so.',
    summaryEl:
      'Οι Αποθηκευμένες ομάδες έχουν πλέον ένα μικρό ράφι με ενδεικτικές ομάδες που έρχονται με την εφαρμογή, καθεμία χτισμένη γύρω από κάτι που μπορείς να ελέγξεις - η μία είναι έξι χαρακτήρες που τα specials τους κάνουν κάτι επιπλέον σε Treasure Map, η άλλη ένα ολόκληρο crew Free Spirit. Αν αντιγράψεις μία, μπαίνει στις δικές σου αποθηκευμένες ομάδες και την αλλάζεις ελεύθερα. Κανείς δεν τις έστειλε και καμία δεν ισχυρίζεται ότι πέρασε κάτι: δεν υπάρχει πουθενά να στείλεις ομάδα, οπότε είναι ενδεικτικά παραδείγματα και καθεμία το λέει.',
    added: [
      {
        en: 'A new **Example teams** shelf on **Saved Teams**, above your own list. Each team names the place it was built for, lists its six characters, and says in one line what it was built around. **Copy to my saved teams** puts it in your list as a normal team you can edit, rename or delete - with a note kept on it saying where it came from.',
        el: 'Ένα νέο ράφι **Ενδεικτικές ομάδες** στις **Αποθηκευμένες ομάδες**, πάνω από τη δική σου λίστα. Κάθε ομάδα ονομάζει το σημείο για το οποίο χτίστηκε, δείχνει τους έξι χαρακτήρες της, και λέει σε μία γραμμή γύρω από τι χτίστηκε. Η **Αντιγραφή στις ομάδες μου** τη βάζει στη λίστα σου ως κανονική ομάδα που μπορείς να αλλάξεις, να μετονομάσεις ή να σβήσεις - με μια σημείωση πάνω της που λέει από πού ήρθε.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.31',
    date: '2026-09-14',
    userVisible: true,
    headline: {
      en: 'A short answer to what this box is ready for',
      el: 'Μια σύντομη απάντηση στο τι είναι έτοιμο αυτό το box',
    },
    summaryEn:
      'Character Boxes now ends with a list of well-known content and whether the box you are looking at holds enough characters to field a team for it - what you are ready for, what you are one character away from, and what is further off. It is about the box and not about winning: how hard something is to beat is not in the app data, and the card says so. The content names come from the app data and are checked against it on every build, so a stage that gets renamed shows up as a problem instead of sitting in the list as a goal that no longer exists.',
    summaryEl:
      'Τα Character Boxes τελειώνουν πλέον με μια λίστα από γνωστό περιεχόμενο και το αν το box που κοιτάς έχει αρκετούς χαρακτήρες για να στήσει ομάδα γι’ αυτό - τι είναι έτοιμο, τι σου λείπει έναν χαρακτήρα, και τι είναι πιο μακριά. Αφορά το box και όχι το να περάσεις: το πόσο δύσκολο είναι κάτι δεν υπάρχει στα δεδομένα της εφαρμογής, και η κάρτα το λέει. Τα ονόματα του περιεχομένου έρχονται από τα δεδομένα της εφαρμογής και ελέγχονται σε κάθε build, οπότε ένα στάδιο που μετονομάζεται βγαίνει ως πρόβλημα αντί να μένει στη λίστα ως στόχος που δεν υπάρχει πια.',
    added: [
      {
        en: 'A new **What this box can field** card at the bottom of the **Character Boxes** editor. It lists a handful of well-known places - the early Story Islands, a Raid, a Kizuna Clash and a Treasure Map - and for each one says whether the selected box can field a team, is one character away, or is further off, naming what is missing. A **Next up** line points at the first one you cannot field yet. Where the numbers behind a row are a starting point rather than a confirmed requirement, the row says so.',
        el: 'Μια νέα κάρτα **Τι μπορεί να στήσει αυτό το box** στο κάτω μέρος του editor στα **Character Boxes**. Απαριθμεί μια χούφτα γνωστά σημεία - τα πρώτα Story Islands, ένα Raid, ένα Kizuna Clash και ένα Treasure Map - και για καθένα λέει αν το επιλεγμένο box μπορεί να στήσει ομάδα, αν του λείπει ένας χαρακτήρας, ή αν είναι πιο μακριά, ονομάζοντας τι λείπει. Μια γραμμή **Επόμενος στόχος** δείχνει το πρώτο που δεν μπορείς ακόμη να στήσεις. Όπου οι αριθμοί πίσω από μια γραμμή είναι αφετηρία και όχι επιβεβαιωμένη απαίτηση, η γραμμή το λέει.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.30',
    date: '2026-09-14',
    userVisible: true,
    headline: {
      en: 'Your team, read against the mode you are about to play',
      el: 'Η ομάδα σου, διαβασμένη για το mode που πας να παίξεις',
    },
    summaryEn:
      'Some specials do something extra on a Treasure Map or in Kizuna Clash, or hit harder the higher your level in that mode - and until now nothing in the app told you which of your units were like that. A new card under the Final team report on Auto Team Builder lets you pick the mode you are heading into and says, for each member of the team you just built, whether they do anything different there, quoting the game\'s own words for it. It does not change which characters the builder picks, and it says so: which units are boosted this week is not something the app knows.',
    summaryEl:
      'Κάποια specials κάνουν κάτι επιπλέον σε Treasure Map ή σε Kizuna Clash, ή χτυπούν πιο δυνατά όσο πιο ψηλό είναι το level σου σε εκείνο το mode - και μέχρι τώρα τίποτα στην εφαρμογή δεν σου έλεγε ποιες από τις μονάδες σου είναι έτσι. Μια νέα κάρτα κάτω από το Τελικό report ομάδας στο Auto Team Builder σε αφήνει να διαλέξεις το mode που πας να παίξεις και σου λέει, για κάθε μέλος της ομάδας που μόλις έχτισες, αν κάνει κάτι διαφορετικό εκεί, με τα ίδια τα λόγια του παιχνιδιού. Δεν αλλάζει ποιους χαρακτήρες διαλέγει ο builder, και το λέει καθαρά: ποιες μονάδες είναι boosted αυτή την εβδομάδα δεν είναι κάτι που ξέρει η εφαρμογή.',
    added: [
      {
        en: 'A new **This mode** card under the Final team report on **Auto Team Builder**. Pick Treasure Map or Kizuna Clash and it goes through the team you built, saying for each member whether their special does something extra in that mode, scales with your level in it, or behaves the same as anywhere else - with the game’s own wording quoted for the ones that differ.',
        el: 'Μια νέα κάρτα **Αυτό το mode** κάτω από το Τελικό report ομάδας στο **Auto Team Builder**. Διάλεξε Treasure Map ή Kizuna Clash και περνάει την ομάδα που έχτισες, λέγοντας για κάθε μέλος αν το special του κάνει κάτι επιπλέον σε εκείνο το mode, αν κλιμακώνεται με το level σου εκεί, ή αν είναι ίδιο όπως παντού - με τα ίδια τα λόγια του παιχνιδιού για όσα διαφέρουν.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.29',
    date: '2026-09-14',
    userVisible: true,
    headline: {
      en: 'Your build stays put, and says when it can act',
      el: 'Το build σου μένει στη θέση του, και λέει πότε μπορεί να δράσει',
    },
    summaryEn:
      'Two things on Auto Team Builder. Your built team now survives leaving the app and coming back - until today, switching to the game and returning wiped the team and the report, and you had to build it again. And a new card under the Final team report tells you how long each special on that team takes to charge, against a run length you type in, so you can see at a glance which specials arrive in time and which do not.',
    summaryEl:
      'Δύο πράγματα στο Auto Team Builder. Η ομάδα που έχτισες επιβιώνει πλέον αν βγεις από την εφαρμογή και ξαναμπείς - μέχρι σήμερα, αν άλλαζες στο παιχνίδι και γύριζες πίσω, η ομάδα και το report είχαν σβηστεί και έπρεπε να ξαναχτίσεις. Και μια νέα κάρτα κάτω από το Τελικό report ομάδας σου λέει πόσους γύρους θέλει να φορτίσει το special του κάθε μέλους, για run του μήκους που γράφεις εσύ, ώστε να βλέπεις με μια ματιά ποια specials προλαβαίνουν και ποια όχι.',
    added: [
      {
        en: 'A new **Special charge timeline** card sits under the Final team report on **Auto Team Builder**. Type how many stages the run has and it lists every member fastest first, how many turns their special needs, and whether it arrives with turns to spare or falls short. It says charge time from the start of the battle, and it tells you where Limit Break would change the answer.',
        el: 'Μια νέα κάρτα **Χρόνος φόρτισης των specials** μπαίνει κάτω από το Τελικό report ομάδας στο **Auto Team Builder**. Γράφεις πόσα στάδια έχει το run και σου βγάζει κάθε μέλος με το γρηγορότερο πρώτο, πόσους γύρους θέλει το special του, και αν προλαβαίνει με περίσσευμα ή του λείπουν γύροι. Δείχνει χρόνο φόρτισης από την αρχή της μάχης, και σου λέει πού το Limit Break θα άλλαζε την απάντηση.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'The team you built on **Auto Team Builder** is still there when you come back to the app. Switching out to the game and returning used to leave you on an empty "ready to build" screen with the team and the Final team report gone - now the results list and the report come back as you left them.',
        el: 'Η ομάδα που έχτισες στο **Auto Team Builder** είναι ακόμη εκεί όταν ξαναμπείς στην εφαρμογή. Μέχρι τώρα, αν έβγαινες στο παιχνίδι και γύριζες, έβρισκες άδεια οθόνη «έτοιμο για build» με την ομάδα και το Τελικό report ομάδας χαμένα - τώρα η λίστα αποτελεσμάτων και το report επιστρέφουν όπως τα άφησες.',
      },
    ],
  },
  {
    version: '0.4.28',
    date: '2026-09-14',
    userVisible: true,
    headline: {
      en: 'Five screens that had been left half-finished',
      el: 'Πέντε οθόνες που είχαν μείνει στη μέση',
    },
    summaryEn:
      'Five things you could already half-do now finish. Crew Forge puts the matches it is least sure about at the top of the results list and lets you tick them off one by one. Pirate Rumble can save an opponent crew on its own and drop it into any later build. Character Boxes tells you, from the box card, whether that box alone can build a team - and takes you there. Settings shows what this device is actually holding, how close to full it is, and can hand you a counts-only file to attach to a problem report. And the Character Overrides card in Settings finally lists which characters you have edited and what each edit changed, with a Revert beside each one.',
    summaryEl:
      'Πέντε πράγματα που μπορούσες ήδη να κάνεις μισά, τώρα ολοκληρώνονται. Το Crew Forge βάζει στην κορυφή της λίστας αποτελεσμάτων τις αντιστοιχίσεις για τις οποίες είναι λιγότερο σίγουρο, και σου επιτρέπει να τις κλείνεις μία μία. Το Pirate Rumble μπορεί να αποθηκεύσει μόνη της μια ομάδα αντιπάλου και να τη φορτώσει σε οποιοδήποτε επόμενο στήσιμο. Τα Character Boxes σου λένε, από την κάρτα του box, αν αυτό το box μόνο του φτάνει για ομάδα - και σε πηγαίνουν εκεί. Οι Ρυθμίσεις δείχνουν τι κρατάει στ’ αλήθεια αυτή η συσκευή, πόσο κοντά στο όριο είσαι, και μπορούν να σου δώσουν ένα αρχείο μόνο με αριθμούς για να το συννάψεις σε μια αναφορά προβλήματος. Και η κάρτα Character Overrides στις Ρυθμίσεις δείχνει επιτέλους ποιους χαρακτήρες έχεις αλλάξει και τι άλλαξε η κάθε αλλαγή, με μια Αναίρεση δίπλα σε καθέναν.',
    added: [
      {
        en: 'The results list on Crew Forge now puts the matches it is least sure about first, and each one has a Confirm button so you can work through them. Confirmed matches move out of the way, and there is a Confirm all when you have seen enough.',
        el: 'Η λίστα αποτελεσμάτων στο Crew Forge βάζει πλέον πρώτες τις αντιστοιχίσεις για τις οποίες είναι λιγότερο σίγουρο, και καθεμία έχει κουμπί Επιβεβαίωσης ώστε να τις περάσεις μία μία. Όσες επιβεβαιώνεις φεύγουν από τη μέση, και υπάρχει και Επιβεβαίωση όλων όταν έχεις δει αρκετά.',
      },
      {
        en: 'An opponent crew on Pirate Rumble can now be saved on its own, under a name you pick, and loaded into any later build from the opponent area of the screen. Until now an opponent only lived inside a saved Rumble team.',
        el: 'Μια ομάδα αντιπάλου στο Pirate Rumble μπορεί πλέον να αποθηκευτεί μόνη της, με όνομα που διαλέγεις, και να φορτωθεί σε οποιοδήποτε επόμενο στήσιμο από την περιοχή του αντιπάλου. Μέχρι τώρα ο αντίπαλος ζούσε μόνο μέσα σε μια αποθηκευμένη ομάδα Rumble.',
      },
      {
        en: 'The box card on Character Boxes now says whether that box on its own has enough characters to build a team, and takes you to Auto Team Builder with the box already selected.',
        el: 'Η κάρτα του box στα Character Boxes λέει πλέον αν αυτό το box μόνο του έχει αρκετούς χαρακτήρες για ομάδα, και σε πάει στο Auto Team Builder με το box ήδη επιλεγμένο.',
      },
      {
        en: 'Settings now shows what this device is holding - how many favorites, boxes, teams and the rest - how close the browser is to its storage limit, and a Download diagnostics button that gives you a counts-only file you can attach to a problem report. It carries no character names and no team contents.',
        el: 'Οι Ρυθμίσεις δείχνουν πλέον τι κρατάει αυτή η συσκευή - πόσα favorites, boxes, ομάδες και τα υπόλοιπα - πόσο κοντά στο όριο αποθήκευσης είναι ο browser, και ένα κουμπί λήψης διαγνωστικών που σου δίνει ένα αρχείο μόνο με αριθμούς, για να το συννάψεις σε μια αναφορά προβλήματος. Δεν περιέχει ονόματα χαρακτήρων ούτε περιεχόμενο ομάδων.',
      },
      {
        en: 'The Character Overrides card in Settings now lists every character you have edited locally and what each edit changed, newest first, with a Revert button beside each one. Until now the only thing that told you an edit existed was a small "Edited locally" chip on that one character’s own screen.',
        el: 'Η κάρτα Character Overrides στις Ρυθμίσεις δείχνει πλέον κάθε χαρακτήρα που έχεις αλλάξει local και τι άλλαξε η κάθε αλλαγή, με τις πιο πρόσφατες πρώτα, και κουμπί Αναίρεσης δίπλα σε καθέναν. Μέχρι τώρα το μόνο που σου έλεγε ότι υπήρχε αλλαγή ήταν ένα μικρό σημάδι «Αλλαγμένο local» στην οθόνη του συγκεκριμένου χαρακτήρα.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.4.27',
    date: '2026-09-14',
    userVisible: true,
    added: [],
    improved: [],
    headline: {
      en: 'The FAQ really is findable now',
      el: 'Το FAQ βρίσκεται πλέον στ\u2019 αλήθεια',
    },
    summaryEn:
      "The last release said the FAQ screen could now be found from a search engine. It could not, quite: the address had been added to the list search engines read, but the app itself was still telling them to skip that page and treat it as a copy of the home page. That is fixed, and checked against the live site. Everything else in this release is groundwork on our side and changes nothing you can see.",
    summaryEl:
      'Η προηγούμενη έκδοση έλεγε ότι η οθόνη FAQ μπορεί πλέον να βρεθεί από μηχανή αναζήτησης. Δεν μπορούσε, όχι εντελώς: η διεύθυνση είχε μπει στη λίστα που διαβάζουν οι μηχανές αναζήτησης, αλλά η ίδια η εφαρμογή τους έλεγε ακόμη να προσπεράσουν εκείνη τη σελίδα και να τη θεωρήσουν αντίγραφο της αρχικής. Αυτό διορθώθηκε, και ελέγχθηκε στο ζωντανό site. Όλα τα υπόλοιπα σε αυτή την έκδοση είναι υποδομή από τη δική μας πλευρά και δεν αλλάζουν κάτι που βλέπεις.',
    fixed: [
      {
        en: 'The FAQ screen is now offered to search engines instead of being hidden from them. Version 0.4.26 put its address on the list they read, but the app kept marking the page itself as one to skip - so the fix only half worked, and this is the other half.',
        el: 'Η οθόνη FAQ προσφέρεται πλέον στις μηχανές αναζήτησης αντί να τους κρύβεται. Η έκδοση 0.4.26 έβαλε τη διεύθυνσή της στη λίστα που διαβάζουν, αλλά η εφαρμογή συνέχιζε να σημειώνει την ίδια τη σελίδα ως προσπεραστέα - οπότε η διόρθωση δούλεψε μόνο κατά το ήμισυ, και αυτό είναι το άλλο μισό.',
      },
    ],
  },
  {
    version: '0.4.26',
    date: '2026-09-14',
    userVisible: true,
    added: [],
    improved: [],
    headline: {
      en: 'Your Crew Forge setup now travels with your backup',
      el: 'Το setup σου στο Crew Forge ταξιδεύει πλέον μαζί με το backup σου',
    },
    summaryEn:
      "If you tuned Crew Forge so it reads your own screenshots - the slot positions, the matching settings, and the corrections it learned from you - none of that was in \"Export all data\" in Settings. Move to a new phone, import your backup, and the tuning was simply gone, with nothing on screen to tell you. It is now part of the export and part of Google Drive sync, so it comes back with everything else. Built-in profiles are left out on purpose: the app already ships those.",
    summaryEl:
      'Αν είχες ρυθμίσει το Crew Forge ώστε να διαβάζει τα δικά σου screenshots - τις θέσεις των slots, τις ρυθμίσεις αντιστοίχισης, και τις διορθώσεις που έμαθε από σένα - τίποτα από αυτά δεν έμπαινε στην «Εξαγωγή όλων» στις Ρυθμίσεις. Άλλαζες κινητό, έκανες import το backup σου, και οι ρυθμίσεις σου απλώς είχαν χαθεί, χωρίς τίποτα στην οθόνη να σου το πει. Τώρα μπαίνουν στο export και στο συγχρονισμό με το Google Drive, οπότε επιστρέφουν μαζί με όλα τα υπόλοιπα. Τα έτοιμα profiles μένουν απ’ έξω επίτηδες: τα φέρνει ήδη η εφαρμογή.',
    fixed: [
      {
        en: '"Export all data" in Settings now carries your Crew Forge image profiles, and importing that file brings them back. Until now they were the one kind of thing you had set up that a full backup quietly left behind.',
        el: 'Η «Εξαγωγή όλων» στις Ρυθμίσεις περιλαμβάνει πλέον τα image profiles σου στο Crew Forge, και το import εκείνου του αρχείου τα επαναφέρει. Μέχρι τώρα ήταν το μόνο πράγμα που είχες ρυθμίσει και το πλήρες backup το άφηνε αθόρυβα πίσω.',
      },
      {
        en: 'The Google Drive panel on the Account screen counts those profiles too, so what it says it is about to move now matches what it actually moves.',
        el: 'Το πάνελ του Google Drive στην οθόνη Λογαριασμός μετράει πλέον και αυτά τα profiles, οπότε αυτό που λέει ότι θα μεταφέρει ταιριάζει με αυτό που όντως μεταφέρει.',
      },
      {
        en: 'The FAQ screen can now be found from a search engine. It had been live for three releases without ever appearing in the site map search engines read, so the page written for players in trouble was the one page they could not find.',
        el: 'Η οθόνη FAQ μπορεί πλέον να βρεθεί από μηχανή αναζήτησης. Ήταν ζωντανή για τρεις εκδόσεις χωρίς να εμφανίζεται ποτέ στον χάρτη σελίδων που διαβάζουν οι μηχανές αναζήτησης, οπότε η σελίδα που γράφτηκε για όποιον έχει πρόβλημα ήταν η μόνη που δεν μπορούσε να βρει.',
      },
    ],
  },
  {
    version: '0.4.25',
    date: '2026-09-14',
    userVisible: false,
    added: [],
    improved: [],
    headline: {
      en: 'Nothing changed for you in this one',
      el: 'Σε αυτή την έκδοση δεν άλλαξε τίποτα για σένα',
    },
    summaryEn:
      "Nothing in this release changes anything you can see or do. Both changes are safety nets for us: the full-data export can no longer be built with one of its seven sections missing, and a text label that points at nothing is now caught before a build ships instead of showing up on your screen. Your exports, your teams and every screen behave exactly as they did in 0.4.24.",
    summaryEl:
      'Τίποτα σε αυτή την έκδοση δεν αλλάζει κάτι που βλέπεις ή κάνεις. Και οι δύο αλλαγές είναι δίχτυα ασφαλείας για εμάς: το πλήρες export δεδομένων δεν μπορεί πια να χτιστεί με μία από τις επτά ενότητές του να λείπει, και ένα κείμενο που δείχνει στο πουθενά πιάνεται πλέον πριν βγει η έκδοση, αντί να εμφανιστεί στην οθόνη σου. Τα exports σου, οι ομάδες σου και κάθε οθόνη συμπεριφέρονται ακριβώς όπως στην 0.4.24.',
    fixed: [],
  },
  {
    version: '0.4.24',
    date: '2026-09-13',
    userVisible: true,
    added: [],
    improved: [],
    headline: {
      en: 'A saved enemy no longer ignores its own mechanics when it also has an ability',
      el: 'Ένας αποθηκευμένος εχθρός δεν αγνοεί πια τους μηχανισμούς του όταν έχει και ικανότητα',
    },
    summaryEn:
      'If a saved enemy had mechanics ticked AND at least one ability requirement set by hand, the builder quietly searched for the ability only. Every mechanic on that enemy was dropped, even though it stayed ticked on the enemy and visible in the mechanics panel, so the teams you got were easier to satisfy than the enemy you described. An enemy with mechanics and nothing else was never affected. Both kinds are now searched for together, and the Enemy mechanics checklist reports on all of them.',
    summaryEl:
      'Αν ένας αποθηκευμένος εχθρός είχε τσεκαρισμένους μηχανισμούς ΚΑΙ τουλάχιστον μία ability requirement βαλμένη στο χέρι, ο builder έψαχνε αθόρυβα μόνο την ικανότητα. Κάθε μηχανισμός εκείνου του εχθρού πεταγόταν, παρότι έμενε τσεκαρισμένος πάνω του και ορατός στο πάνελ μηχανισμών, οπότε οι ομάδες που έπαιρνες ήταν πιο εύκολο να ικανοποιηθούν από τον εχθρό που είχες περιγράψει. Εχθρός με μόνο μηχανισμούς δεν επηρεαζόταν ποτέ. Τώρα ψάχνονται και τα δύο μαζί, και το Checklist μηχανισμών εχθρού τα αναφέρει όλα.',
    fixed: [
      {
        en: 'A saved enemy that mixes ticked mechanics with a hand-picked ability requirement now searches for both. Until now only the ability was searched for, and the mechanics were dropped without a word - the teams you got looked fine, they were just answering less than you had asked for.',
        el: 'Ένας αποθηκευμένος εχθρός που συνδυάζει τσεκαρισμένους μηχανισμούς με ability requirement βαλμένη στο χέρι ψάχνει πλέον και τα δύο. Μέχρι τώρα ψαχνόταν μόνο η ικανότητα, και οι μηχανισμοί πετάγονταν χωρίς λέξη - οι ομάδες που έπαιρνες φαίνονταν μια χαρά, απλώς απαντούσαν σε λιγότερα απ’ όσα είχες ζητήσει.',
      },
    ],
  },
  {
    version: '0.4.23',
    date: '2026-09-13',
    userVisible: true,
    added: [],
    improved: [
      {
        en: 'The Enemy mechanics checklist on Auto Team Builder now also works when you described the enemy with ability requirements instead of ticking mechanics. If an ability you asked for names a mechanic exactly - Remove Paralysis is Paralysis, Remove Burn is Burn - that mechanic appears on the checklist, marked "from an ability you asked for" so you can tell it apart from the ones you ticked yourself.',
        el: 'Το Checklist μηχανισμών εχθρού στο Auto Team Builder δουλεύει πλέον και όταν περιέγραψες τον εχθρό με ability requirements αντί να τσεκάρεις μηχανισμούς. Αν μια ικανότητα που ζήτησες ονομάζει ακριβώς έναν μηχανισμό - το Remove Paralysis είναι Paralysis, το Remove Burn είναι Burn - ο μηχανισμός εμφανίζεται στο checklist, με την ένδειξη «από ικανότητα που ζήτησες» ώστε να τον ξεχωρίζεις από όσους τσέκαρες ο ίδιος.',
      },
      {
        en: 'An ability that could mean two different mechanics is left off the checklist rather than guessed. Remove Damage Reduction answers both Enemy Damage Reduction and Percent Damage Reduction, so the checklist says nothing about it instead of picking one for you - it stays in the Final team report where you put it.',
        el: 'Μια ικανότητα που μπορεί να σημαίνει δύο διαφορετικούς μηχανισμούς μένει εκτός checklist αντί να μαντευτεί. Το Remove Damage Reduction απαντά και στο Enemy Damage Reduction και στο Percent Damage Reduction, οπότε το checklist δεν λέει τίποτα γι’ αυτό αντί να διαλέξει για σένα - μένει στο Τελικό report ομάδας όπου το έβαλες.',
      },
    ],
    headline: {
      en: 'The mechanics checklist reads your ability requirements too',
      el: 'Το checklist μηχανισμών διαβάζει και τα ability requirements σου',
    },
    summaryEn:
      'There are two ways to tell the builder what an enemy does: tick the mechanics, or pick the abilities that answer them. The Enemy mechanics checklist only understood the first, so if you built your saved enemies out of ability requirements it had nothing to say. It now recognises a mechanic from an ability you asked for whenever the two name each other exactly, and marks those rows so you can still tell which mechanics you ticked yourself. Where an ability could mean more than one mechanic it stays silent rather than guessing, because a checklist that reports something you never asked about is worse than one that says less.',
    summaryEl:
      'Υπάρχουν δύο τρόποι να πεις στον builder τι κάνει ένας εχθρός: να τσεκάρεις τους μηχανισμούς, ή να διαλέξεις τις ικανότητες που τους απαντούν. Το Checklist μηχανισμών εχθρού καταλάβαινε μόνο τον πρώτο, οπότε αν είχες φτιάξει τους αποθηκευμένους εχθρούς σου με ability requirements δεν είχε τίποτα να πει. Τώρα αναγνωρίζει έναν μηχανισμό από μια ικανότητα που ζήτησες όποτε οι δύο ονομάζουν ακριβώς ο ένας τον άλλον, και σημειώνει αυτές τις γραμμές ώστε να ξεχωρίζεις ποιους μηχανισμούς τσέκαρες ο ίδιος. Όπου μια ικανότητα θα μπορούσε να σημαίνει περισσότερους από έναν μηχανισμούς μένει σιωπηλό αντί να μαντέψει, γιατί ένα checklist που αναφέρει κάτι που δεν ζήτησες ποτέ είναι χειρότερο από ένα που λέει λιγότερα.',
    fixed: [],
  },
  {
    version: '0.4.22',
    date: '2026-09-13',
    userVisible: true,
    added: [],
    improved: [],
    headline: {
      en: 'Opening a saved enemy keeps the mechanics you ticked on it',
      el: 'Το άνοιγμα αποθηκευμένου εχθρού κρατά τους μηχανισμούς που του έβαλες',
    },
    summaryEn:
      "The Enemy mechanics checklist arrived in the last version, and it was empty for the one thing you would most want to use it on. Opening a saved enemy in Auto Team Builder dropped every enemy mechanic you had ticked on that enemy. The ones the builder can search for still shaped the team, so your results were never wrong - but the checklist had nothing to report, and a mechanic the builder cannot search for, like Block Orbs, disappeared without a word. Open a saved enemy now and every mechanic on it comes with you, and the checklist says covered, not covered, or cannot be answered for each one.",
    summaryEl:
      'Το Checklist μηχανισμών εχθρού ήρθε στην προηγούμενη έκδοση, και ήταν κενό ακριβώς εκεί που θα το ήθελες περισσότερο. Το άνοιγμα αποθηκευμένου εχθρού στο Auto Team Builder πετούσε κάθε μηχανισμό που είχες τσεκάρει πάνω του. Όσοι μπορεί να τους ψάξει ο builder συνέχιζαν να διαμορφώνουν την ομάδα, οπότε τα αποτελέσματά σου δεν ήταν ποτέ λάθος - αλλά το checklist δεν είχε τίποτα να πει, και ένας μηχανισμός που ο builder δεν μπορεί να ψάξει, όπως το Block Orbs, εξαφανιζόταν χωρίς λέξη. Άνοιξε τώρα έναν αποθηκευμένο εχθρό και κάθε μηχανισμός του έρχεται μαζί, και το checklist λέει για τον καθένα καλυμμένο, ακάλυπτο, ή δεν απαντιέται.',
    fixed: [
      {
        en: 'Sending a saved enemy to Auto Team Builder no longer loses the enemy mechanics saved on it. The Enemy mechanics checklist under the Final team report now lists every one of them, instead of coming up empty.',
        el: 'Η αποστολή αποθηκευμένου εχθρού στο Auto Team Builder δεν χάνει πια τους μηχανισμούς εχθρού που είναι αποθηκευμένοι πάνω του. Το Checklist μηχανισμών εχθρού κάτω από το Τελικό report ομάδας τους δείχνει πλέον όλους, αντί να βγαίνει κενό.',
      },
      {
        en: 'A mechanic the builder has no ability to search for - Block Orbs, Orb Shuffle, the interrupts - used to vanish completely when you opened the enemy. It is now carried through and shown as one it cannot answer, so you can see it was asked for.',
        el: 'Ένας μηχανισμός που ο builder δεν έχει ικανότητα να ψάξει - Block Orbs, Orb Shuffle, τα interrupts - εξαφανιζόταν τελείως όταν άνοιγες τον εχθρό. Τώρα μεταφέρεται και εμφανίζεται ως μηχανισμός που δεν απαντιέται, ώστε να βλέπεις ότι ζητήθηκε.',
      },
    ],
  },
  {
    version: '0.4.21',
    date: '2026-09-13',
    userVisible: true,
    added: [
      {
        en: 'The character screen now has a "Getting and improving this unit" section. It says how many socket slots the unit has and how fast its special charges, what it evolves from and into with the materials each step costs, and which stages it drops from. If a unit has no recorded drop stage the section simply says nothing about drops - that means we have no source recorded, not that the unit cannot be obtained.',
        el: 'Η οθόνη χαρακτήρα έχει πλέον ενότητα «Πώς τον αποκτάς και πώς τον ανεβάζεις». Λέει πόσες θέσεις για sockets έχει ο χαρακτήρας και πόσο γρήγορα γεμίζει το special του, από τι προέρχεται και σε τι εξελίσσεται με τα υλικά που κοστίζει κάθε βήμα, και από ποια στάδια πέφτει. Αν ένας χαρακτήρας δεν έχει καταγεγραμμένο στάδιο, η ενότητα απλώς δεν λέει τίποτα για drops - αυτό σημαίνει ότι δεν έχουμε καταγεγραμμένη πηγή, όχι ότι δεν αποκτάται.',
      },
      {
        en: 'A "Enemy mechanics checklist" card on Auto Team Builder, right under the Final team report. For every enemy mechanic you ticked, it says covered - naming the team slots that answer it - or not covered. A few mechanics say "cannot be answered" instead: no character ability in the game data answers them, so the builder has no way to check, and saying that plainly is better than sending you looking for a character that does not exist.',
        el: 'Κάρτα «Checklist μηχανισμών εχθρού» στο Auto Team Builder, ακριβώς κάτω από το Τελικό report ομάδας. Για κάθε μηχανισμό εχθρού που τσέκαρες, λέει καλυμμένο - ονομάζοντας τις θέσεις της ομάδας που τον απαντούν - ή ακάλυπτο. Λίγοι μηχανισμοί λένε «δεν απαντιέται»: καμία ικανότητα χαρακτήρα στα δεδομένα του παιχνιδιού δεν τους απαντά, οπότε ο builder δεν μπορεί να ελέγξει, και το να το λέμε καθαρά είναι καλύτερο από το να ψάχνεις χαρακτήρα που δεν υπάρχει.',
      },
    ],
    improved: [
      {
        en: 'The filter bar on Auto Team Builder now remembers your types, classes, character tags and character names. Leave the screen to look up a character and come back and they are as you left them. Opening a saved team or a saved enemy still replaces them, as it always did.',
        el: 'Η μπάρα φίλτρων στο Auto Team Builder θυμάται πλέον τα types, τα classes, τα character tags και τα ονόματα χαρακτήρων που έβαλες. Φύγε από την οθόνη για να δεις έναν χαρακτήρα και γύρνα πίσω και είναι όπως τα άφησες. Το άνοιγμα αποθηκευμένης ομάδας ή αποθηκευμένου εχθρού εξακολουθεί να τα αντικαθιστά, όπως πάντα.',
      },
      {
        en: 'The ability filters on the saved teams list are remembered the same way. Until now the search box and the sort order survived a trip to a character screen and the ability filters did not.',
        el: 'Τα φίλτρα ικανοτήτων στη λίστα αποθηκευμένων ομάδων θυμούνται με τον ίδιο τρόπο. Μέχρι τώρα το πεδίο αναζήτησης και η ταξινόμηση επιβίωναν μιας επίσκεψης σε οθόνη χαρακτήρα και τα φίλτρα ικανοτήτων όχι.',
      },
      {
        en: 'Crew Forge now points at the other way in: if you already have an OPTCbx export, the screen links straight to the import on the Characters screen. That path reads your units as data instead of guessing them from a screenshot.',
        el: 'Το Crew Forge δείχνει πλέον και τον άλλο δρόμο: αν έχεις ήδη OPTCbx export, η οθόνη συνδέει κατευθείαν με το import στην οθόνη Χαρακτήρες. Αυτός ο δρόμος διαβάζει τα units σου ως δεδομένα, αντί να τα μαντεύει από screenshot.',
      },
    ],
    headline: {
      en: 'Where a character comes from, and whether your team answers the stage',
      el: 'Από πού βγαίνει ένας χαρακτήρας, και αν η ομάδα σου απαντά στο στάδιο',
    },
    summaryEn:
      'Until now the builders would recommend a character you do not own and stop there. The character screen now carries a "Getting and improving this unit" section that answers the next question: what it evolves from - you often already own the base form - what it evolves into and what each step costs, which stages it drops from, how many socket slots it has, and how fast its special charges. Where we have no drop stage recorded the section says nothing about drops rather than claiming the unit cannot be farmed. On Auto Team Builder there is a new Enemy mechanics checklist under the Final team report: for each enemy mechanic you ticked it says covered and names the team slots that answer it, or not covered - and for a handful it says plainly that no character ability in the game data answers them at all, so the builder cannot check. The filter bar on Auto Team Builder and the ability filters on the saved teams list are now remembered while the app stays open, and Crew Forge links to the OPTCbx import for anyone who has an export and would rather not import from a screenshot.',
    summaryEl:
      'Μέχρι τώρα οι builders σου πρότειναν έναν χαρακτήρα που δεν έχεις και σταματούσαν εκεί. Η οθόνη χαρακτήρα έχει πλέον ενότητα «Πώς τον αποκτάς και πώς τον ανεβάζεις» που απαντά στο επόμενο ερώτημα: από τι προέρχεται - συχνά έχεις ήδη τη βασική μορφή - σε τι εξελίσσεται και τι κοστίζει κάθε βήμα, από ποια στάδια πέφτει, πόσες θέσεις για sockets έχει, και πόσο γρήγορα γεμίζει το special του. Όπου δεν έχουμε καταγεγραμμένο στάδιο, η ενότητα δεν λέει τίποτα για drops αντί να ισχυρίζεται ότι ο χαρακτήρας δεν farmάρεται. Στο Auto Team Builder υπάρχει νέο Checklist μηχανισμών εχθρού κάτω από το Τελικό report ομάδας: για κάθε μηχανισμό που τσέκαρες λέει καλυμμένο και ονομάζει τις θέσεις της ομάδας που τον απαντούν, ή ακάλυπτο - και για λίγους λέει καθαρά ότι καμία ικανότητα χαρακτήρα στα δεδομένα του παιχνιδιού δεν τους απαντά, οπότε ο builder δεν μπορεί να ελέγξει. Η μπάρα φίλτρων στο Auto Team Builder και τα φίλτρα ικανοτήτων στη λίστα αποθηκευμένων ομάδων θυμούνται πλέον όσο η εφαρμογή είναι ανοιχτή, και το Crew Forge συνδέει με το import OPTCbx για όποιον έχει export και προτιμά να μην περάσει από screenshot.',
    fixed: [
      {
        en: 'Ticking "Healing Reduction" as an enemy mechanic on Auto Team Builder used to do nothing at all, silently - the builder had no ability to match it against, so it imposed no requirement and never said so. It is now listed honestly in the new checklist as a mechanic that cannot be answered.',
        el: 'Το να τσεκάρεις «Healing Reduction» ως μηχανισμό εχθρού στο Auto Team Builder δεν έκανε απολύτως τίποτα, σιωπηλά - ο builder δεν είχε ικανότητα να το αντιστοιχίσει, οπότε δεν έβαζε καμία απαίτηση και δεν το έλεγε ποτέ. Τώρα εμφανίζεται τίμια στο νέο checklist ως μηχανισμός που δεν απαντιέται.',
      },
    ],
  },
  {
    version: '0.4.20',
    date: '2026-09-13',
    userVisible: true,
    added: [
      {
        en: 'The results list on Auto Team Builder now groups the characters it did not pick by the reason that decided against each one, with a count per reason - so a thin result says why it was thin without you reading candidate by candidate. Tap a reason to see only those characters, and tap it again to see them all.',
        el: 'Η λίστα αποτελεσμάτων στο Auto Team Builder ομαδοποιεί πλέον τους χαρακτήρες που δεν επέλεξε ανά τον λόγο που έκρινε τον καθένα, με μέτρημα ανά λόγο - έτσι ένα φτωχό αποτέλεσμα λέει γιατί βγήκε φτωχό χωρίς να διαβάζεις υποψήφιο-υποψήφιο. Πάτα έναν λόγο για να δεις μόνο αυτούς τους χαρακτήρες, και πάτα τον ξανά για να τους δεις όλους.',
      },
    ],
    improved: [
      {
        en: 'Every rule marked Relaxed in the Final team report on Auto Team Builder now carries a line saying what would restore it - which selection to shorten, which Captain gap to cover, or the Friend Captain setting to turn on. A rule with nothing concrete to suggest says nothing rather than guessing.',
        el: 'Κάθε κανόνας που είναι σημειωμένος ως Relaxed στο Τελικό report ομάδας στο Auto Team Builder έχει πλέον μια γραμμή που λέει τι θα τον επανέφερε - ποια επιλογή να μικρύνεις, ποιο κενό του Captain να καλύψεις, ή ποια ρύθμιση Friend Captain να ανοίξεις. Ένας κανόνας που δεν έχει κάτι συγκεκριμένο να προτείνει δεν λέει τίποτα, αντί να μαντεύει.',
      },
      {
        en: 'The saved teams list now has a search box and a sort control. Type a team name, a Captain or a Friend Captain to find one, and order the list by team name, Captain, or when you saved it. Your search and order are remembered while the app stays open, and the list keeps its usual order until you pick one.',
        el: 'Η λίστα των αποθηκευμένων ομάδων έχει πλέον πεδίο αναζήτησης και έλεγχο ταξινόμησης. Γράψε όνομα ομάδας, Captain ή Friend Captain για να τη βρεις, και ταξινόμησε τη λίστα κατά όνομα ομάδας, Captain, ή πότε την αποθήκευσες. Η αναζήτηση και η σειρά σου θυμούνται όσο η εφαρμογή είναι ανοιχτή, και η λίστα κρατά τη συνηθισμένη της σειρά μέχρι να διαλέξεις.',
      },
      {
        en: 'Captain Coverage and the character picker in the Manual Team Builder now remember your filters, not just your team. Leave the screen to look at a character and come back, or reload, and the filter bar is as you left it. Clear all filters still clears them.',
        el: 'Το Captain Coverage και ο επιλογέας χαρακτήρων στο Manual Team Builder θυμούνται πλέον τα φίλτρα σου, όχι μόνο την ομάδα. Φύγε από την οθόνη για να δεις έναν χαρακτήρα και γύρνα πίσω, ή κάνε reload, και η μπάρα φίλτρων είναι όπως την άφησες. Το Clear all filters εξακολουθεί να τα καθαρίζει.',
      },
      {
        en: 'A long search on Auto Team Builder now shows you a provisional team as soon as it finds one, above the results list, instead of only a percentage climbing. It is replaced as better ones are found and disappears when the real result arrives - which is still the same team you would have got before.',
        el: 'Μια μεγάλη αναζήτηση στο Auto Team Builder σου δείχνει πλέον μια προσωρινή ομάδα μόλις βρει μία, πάνω από τη λίστα αποτελεσμάτων, αντί μόνο ένα ποσοστό που ανεβαίνει. Αντικαθίσταται καθώς βρίσκονται καλύτερες και εξαφανίζεται όταν έρθει το πραγματικό αποτέλεσμα - που είναι ακριβώς η ίδια ομάδα που θα έπαιρνες και πριν.',
      },
    ],
    headline: {
      en: 'Auto Team Builder says why a result came out thin, and what to change',
      el: 'Το Auto Team Builder λέει γιατί βγήκε φτωχό ένα αποτέλεσμα, και τι να αλλάξεις',
    },
    summaryEn:
      'The results list on Auto Team Builder already told you, for every character it did not pick, the one reason that decided against it. What it never told you was the shape of the whole search. Open the explanation under a team slot and the characters it passed over are now grouped by that reason, each with a count - so you can see at a glance that the cost budget turned away far more of them than the crew rules did. Tap a reason to narrow the list to those characters only, and tap it again to get everyone back. And in the Final team report on the same screen, every rule marked Relaxed now says what would restore it instead of only that it bent. Separately, the saved teams list gained a search box and a sort control, Captain Coverage and the Manual Team Builder character picker now keep your filters across a reload, and a long search shows you a provisional team while it is still running.',
    summaryEl:
      'Η λίστα αποτελεσμάτων στο Auto Team Builder σου έλεγε ήδη, για κάθε χαρακτήρα που δεν επέλεξε, τον έναν λόγο που έκρινε εναντίον του. Αυτό που δεν σου έλεγε ποτέ ήταν η συνολική εικόνα της αναζήτησης. Άνοιξε την εξήγηση κάτω από μια θέση της ομάδας και οι χαρακτήρες που προσπέρασε είναι πλέον ομαδοποιημένοι ανά αυτόν τον λόγο, ο καθένας με μέτρημα - ώστε να βλέπεις με μια ματιά ότι το όριο κόστους απέρριψε πολύ περισσότερους απ\' όσους οι κανόνες του crew. Πάτα έναν λόγο για να περιορίσεις τη λίστα μόνο σε αυτούς τους χαρακτήρες, και πάτα τον ξανά για να επιστρέψουν όλοι. Και στο Τελικό report ομάδας στην ίδια οθόνη, κάθε κανόνας σημειωμένος ως Relaxed λέει πλέον τι θα τον επανέφερε, αντί μόνο ότι λύγισε. Ξεχωριστά, η λίστα των αποθηκευμένων ομάδων απέκτησε πεδίο αναζήτησης και έλεγχο ταξινόμησης, το Captain Coverage και ο επιλογέας χαρακτήρων στο Manual Team Builder κρατούν πλέον τα φίλτρα σου μετά από reload, και μια μεγάλη αναζήτηση σου δείχνει προσωρινή ομάδα όσο ακόμα τρέχει.',
    fixed: [],
  },
  {
    version: '0.4.19',
    date: '2026-09-12',
    userVisible: true,
    added: [
      {
        en: 'The FAQ in the side menu now answers why you cannot use the same character twice - including the part players get wrong: the Captain and the Friend Captain may be the same character, because the Friend Captain is borrowed from another player.',
        el: 'Οι Συχνές ερωτήσεις στο πλαϊνό μενού απαντούν πλέον γιατί δεν μπορείς να βάλεις τον ίδιο χαρακτήρα δύο φορές - μαζί με το κομμάτι που μπερδεύει: ο Captain και ο Friend Captain ΜΠΟΡΟΥΝ να είναι ο ίδιος χαρακτήρας, επειδή ο Friend Captain είναι δανεικός από άλλον παίκτη.',
      },
      {
        en: 'Two more answers: where to start and what to set first, and what the usual causes are when a first build goes wrong - a slow search, a plain card symbol instead of character art, or a Crew Forge import that recognises nothing.',
        el: 'Δύο ακόμη απαντήσεις: από πού ξεκινάς και τι ορίζεις πρώτο, και ποιες είναι οι συνηθισμένες αιτίες όταν το πρώτο build πάει στραβά - αργή αναζήτηση, απλό σύμβολο κάρτας αντί για εικόνα χαρακτήρα, ή εισαγωγή στο Crew Forge που δεν αναγνωρίζει τίποτα.',
      },
    ],
    improved: [],
    headline: {
      en: 'The FAQ explains crew conflicts, and the Friend Captain exception',
      el: 'Οι Συχνές ερωτήσεις εξηγούν τις συγκρούσεις του crew, και την εξαίρεση του Friend Captain',
    },
    summaryEn:
      'The FAQ in the side menu gained three answers and is now complete. The first explains crew conflicts: the Captain and the four subs must all be different characters, two cards of the same character count as one, and the app knows the names the game gives a character in different arcs, so Zorojuro counts as Zoro and Onami as Nami. It also states plainly the part players get wrong - the Captain and the Friend Captain may be the same character, because the Friend Captain is borrowed from another player and is never bound by your own crew. The second answers where to start and what to set first, depending on whether you know the stage, the team or the Captain. The third lists the usual causes when a first build goes wrong.',
    summaryEl:
      'Οι Συχνές ερωτήσεις στο πλαϊνό μενού απέκτησαν τρεις απαντήσεις και είναι πλέον πλήρεις. Η πρώτη εξηγεί τις συγκρούσεις του crew: ο Captain και τα τέσσερα subs πρέπει να είναι όλοι διαφορετικοί χαρακτήρες, δύο κάρτες του ίδιου χαρακτήρα μετράνε ως μία, και η εφαρμογή ξέρει τα ονόματα που δίνει το παιχνίδι σε έναν χαρακτήρα σε διαφορετικά arcs, οπότε ο Zorojuro μετράει ως Zoro και η Onami ως Nami. Λέει επίσης καθαρά το κομμάτι που μπερδεύει - ο Captain και ο Friend Captain ΜΠΟΡΟΥΝ να είναι ο ίδιος χαρακτήρας, επειδή ο Friend Captain είναι δανεικός από άλλον παίκτη και δεν δεσμεύεται ποτέ από το δικό σου crew. Η δεύτερη απαντά από πού ξεκινάς και τι ορίζεις πρώτο, ανάλογα με το αν ξέρεις το stage, την ομάδα ή τον Captain. Η τρίτη απαριθμεί τις συνηθισμένες αιτίες όταν το πρώτο build πάει στραβά.',
    fixed: [],
  },
  {
    version: '0.4.18',
    date: '2026-09-12',
    userVisible: true,
    added: [
      {
        en: 'Three more answers in the FAQ in the side menu: what the filters mean and how types, ability tags and crew tags combine; what the Auto Team Builder does when nothing fits everything you asked for, and which rules it will never bend; and what to read on a result before you save it.',
        el: 'Τρεις ακόμη απαντήσεις στις Συχνές ερωτήσεις στο πλαϊνό μενού: τι σημαίνουν τα φίλτρα και πώς συνδυάζονται types, ετικέτες ability και ετικέτες crew· τι κάνει το Auto Team Builder όταν τίποτα δεν χωράει σε όλα όσα ζήτησες, και ποιους κανόνες δεν λυγίζει ποτέ· και τι διαβάζεις σε ένα αποτέλεσμα πριν το αποθηκεύσεις.',
      },
    ],
    improved: [],
    headline: {
      en: 'The FAQ now explains the filters, the fallback, and the pre-save check',
      el: 'Οι Συχνές ερωτήσεις εξηγούν πλέον τα φίλτρα, το fallback και τον έλεγχο πριν την αποθήκευση',
    },
    summaryEn:
      'The FAQ in the side menu gained three answers. One explains the filter bar: types and classes switch between "Any of these" and "All of these", ability tags and crew tags are built as groups, and a character has to satisfy every group. One explains what happens when nothing fits - the builder keeps every rule if it can, concedes as little as it must, names what it gave up as Relaxed, and never drops every type; it also lists the rules that never bend, which is why a build can come back with no team at all. The third is a checklist for before you save: the Captain condition line, Team Coverage, and the Final team report. The Greek FAQ also had six buttons quoted by their English names; they now read as the Greek app shows them.',
    summaryEl:
      'Οι Συχνές ερωτήσεις στο πλαϊνό μενού απέκτησαν τρεις απαντήσεις. Η μία εξηγεί τη μπάρα φίλτρων: τα types και τα classes εναλλάσσονται ανάμεσα σε «Οποιοδήποτε από αυτά» και «Όλα από αυτά», οι ετικέτες ability και crew χτίζονται σε ομάδες, και ο χαρακτήρας πρέπει να ικανοποιεί κάθε ομάδα. Η δεύτερη εξηγεί τι γίνεται όταν τίποτα δεν χωράει - ο builder κρατά κάθε κανόνα αν μπορεί, υποχωρεί όσο λιγότερο γίνεται, ονομάζει ό,τι παράτησε ως Relaxed, και ποτέ δεν ρίχνει όλα τα types· απαριθμεί επίσης τους κανόνες που δεν λυγίζουν ποτέ, γι\' αυτό ένα build μπορεί να γυρίσει χωρίς καμία ομάδα. Η τρίτη είναι checklist πριν την αποθήκευση: η γραμμή Captain condition, η Κάλυψη ομάδας, και το Τελικό report ομάδας. Στις ελληνικές Συχνές ερωτήσεις έξι κουμπιά αναφέρονταν με τα αγγλικά τους ονόματα· τώρα διαβάζονται όπως τα δείχνει η ελληνική εφαρμογή.',
    fixed: [
      {
        en: 'In the Greek FAQ, six controls were named by their English labels - "Passed", "Not applicable", "Download preset JSON", "Import preset JSON", "Copy debug report" and "Allow any Friend Captain" - so looking for them on screen found nothing. They now read as the Greek app shows them.',
        el: 'Στις ελληνικές Συχνές ερωτήσεις, έξι στοιχεία αναφέρονταν με τις αγγλικές τους ετικέτες - «Passed», «Not applicable», «Download preset JSON», «Import preset JSON», «Copy debug report» και «Allow any Friend Captain» - οπότε αν τα έψαχνες στην οθόνη δεν έβρισκες τίποτα. Τώρα διαβάζονται όπως τα δείχνει η ελληνική εφαρμογή.',
      },
    ],
  },
  {
    version: '0.4.17',
    date: '2026-09-12',
    userVisible: true,
    added: [
      {
        en: 'The side menu has a new FAQ, directly above What\'s new, answering what makes an Auto Team Builder result change, how saved enemies, saved teams and preset JSON differ, what to read first when a suggested team looks wrong, and when the character data updates.',
        el: 'Το πλαϊνό μενού έχει νέες Συχνές ερωτήσεις, ακριβώς πάνω από το What\'s new, που απαντούν τι κάνει ένα αποτέλεσμα του Auto Team Builder να αλλάξει, σε τι διαφέρουν οι αποθηκευμένοι εχθροί, οι αποθηκευμένες ομάδες και το preset JSON, τι διαβάζεις πρώτα όταν μια προτεινόμενη ομάδα δείχνει λάθος, και πότε ενημερώνονται τα δεδομένα των χαρακτήρων.',
      },
      {
        en: 'The Settings screen ends with an "App and data" card showing the app version, the data version, the date that data was generated, and how many characters it holds - the numbers to quote when you report a character that looks wrong.',
        el: 'Η οθόνη Settings τελειώνει με μια κάρτα «Εφαρμογή και δεδομένα» που δείχνει την έκδοση της εφαρμογής, την έκδοση των δεδομένων, την ημερομηνία που φτιάχτηκαν και πόσους χαρακτήρες περιέχουν - τους αριθμούς που αναφέρεις όταν δηλώνεις χαρακτήρα που δείχνει λάθος.',
      },
    ],
    improved: [],
    headline: {
      en: 'A FAQ in the side menu, and the numbers behind your data',
      el: 'Συχνές ερωτήσεις στο πλαϊνό μενού, και οι αριθμοί πίσω από τα δεδομένα σου',
    },
    summaryEn:
      'The side menu now has an FAQ, directly above What\'s new and in your language. It answers why the Auto Team Builder result only changes when you press the button and is cleared the moment you touch a filter, how saved enemies, saved teams and preset JSON each reuse a different part of a setup, what to read first when a suggested team looks wrong, and when the character data updates. The Settings screen ends with a new "App and data" card showing the app version, the data version, the date that data was generated and how many characters it holds, so you can say exactly what you were looking at. Your saved teams, boxes and favourites are untouched.',
    summaryEl:
      'Το πλαϊνό μενού έχει πλέον Συχνές ερωτήσεις, ακριβώς πάνω από το What\'s new και στη γλώσσα σου. Απαντούν γιατί το αποτέλεσμα του Auto Team Builder αλλάζει μόνο όταν πατήσεις το κουμπί και σβήνεται μόλις αγγίξεις ένα φίλτρο, πώς οι αποθηκευμένοι εχθροί, οι αποθηκευμένες ομάδες και το preset JSON ξαναχρησιμοποιούν το καθένα διαφορετικό κομμάτι μιας ρύθμισης, τι διαβάζεις πρώτα όταν μια προτεινόμενη ομάδα δείχνει λάθος, και πότε ενημερώνονται τα δεδομένα των χαρακτήρων. Η οθόνη Settings τελειώνει με νέα κάρτα «Εφαρμογή και δεδομένα» που δείχνει την έκδοση της εφαρμογής, την έκδοση των δεδομένων, την ημερομηνία που φτιάχτηκαν και πόσους χαρακτήρες περιέχουν, ώστε να μπορείς να πεις ακριβώς τι κοιτούσες. Οι αποθηκευμένες ομάδες, τα boxes και τα favorites σου μένουν ανέπαφα.',
    fixed: [],
  },
  {
    version: '0.4.16',
    date: '2026-09-12',
    userVisible: true,
    added: [],
    improved: [
      {
        en: 'In the Auto Team Builder results, "Close alternatives not picked" now gives only the reason that actually decided, instead of every way an alternative scored lower - including things the builder never compared for your search.',
        el: 'Στα αποτελέσματα του Auto Team Builder, οι «Κοντινές εναλλακτικές που δεν μπήκαν» δίνουν πλέον μόνο τον λόγο που πραγματικά αποφάσισε, αντί για κάθε τρόπο που μια εναλλακτική βαθμολογήθηκε χαμηλότερα - ακόμη και όσα ο builder δεν σύγκρινε καθόλου για την αναζήτησή σου.',
      },
      {
        en: 'The "Why picked?" summary of a sub in the Auto Team Builder results no longer shows its own Captain Ability, which plays no part in choosing subs; a requirement the character covers now comes first.',
        el: 'Η σύνοψη «Why picked?» ενός sub στα αποτελέσματα του Auto Team Builder δεν δείχνει πια το δικό του Captain Ability, που δεν παίζει ρόλο στην επιλογή των subs· μια απαίτηση που καλύπτει ο χαρακτήρας έρχεται πλέον πρώτη.',
      },
      {
        en: 'Importing a preset JSON on Auto Team Builder now says how many Captain boost limits it ignored because they were negative or not a number, instead of dropping them without a word.',
        el: 'Η «Εισαγωγή preset JSON» στο Auto Team Builder λέει πλέον πόσα όρια Captain boost αγνόησε επειδή ήταν αρνητικά ή δεν ήταν αριθμοί, αντί να τα πετάει χωρίς εξήγηση.',
      },
    ],
    headline: {
      en: 'Truer reasons in the Auto Team Builder results',
      el: 'Πιο ακριβείς λόγοι στα αποτελέσματα του Auto Team Builder',
    },
    summaryEn:
      'In the Auto Team Builder results, "Close alternatives not picked" now gives only the reason that actually decided, instead of every way an alternative scored lower, including things the builder never compared for your search. The "Why picked?" summary of a sub no longer shows its own Captain Ability, which plays no part in choosing subs; a requirement the character covers now comes first. Importing a preset JSON also says how many Captain boost limits it ignored because they were negative or not a number. Your saved teams, boxes and favourites are untouched.',
    summaryEl:
      'Στα αποτελέσματα του Auto Team Builder, οι «Κοντινές εναλλακτικές που δεν μπήκαν» δίνουν πλέον μόνο τον λόγο που πραγματικά αποφάσισε, αντί για κάθε τρόπο που μια εναλλακτική βαθμολογήθηκε χαμηλότερα, ακόμη και όσα ο builder δεν σύγκρινε καθόλου για την αναζήτησή σου. Η σύνοψη «Why picked?» ενός sub δεν δείχνει πια το δικό του Captain Ability, που δεν παίζει ρόλο στην επιλογή των subs· μια απαίτηση που καλύπτει ο χαρακτήρας έρχεται πλέον πρώτη. Η «Εισαγωγή preset JSON» λέει επίσης πόσα όρια Captain boost αγνόησε επειδή ήταν αρνητικά ή δεν ήταν αριθμοί. Οι αποθηκευμένες ομάδες, τα boxes και τα favorites σου μένουν ανέπαφα.',
    fixed: [
      {
        en: 'In the Auto Team Builder results, the "Why picked?" summary of a character no longer credits it with a requirement its seat cannot cover - a Captain-only requirement on a sub, or a sub-only one on a leader.',
        el: 'Στα αποτελέσματα του Auto Team Builder, η σύνοψη «Why picked?» ενός χαρακτήρα δεν του πιστώνει πια μια απαίτηση που η θέση του δεν μπορεί να καλύψει - μια απαίτηση μόνο για Captain σε sub, ή μόνο για sub σε leader.',
      },
    ],
  },
  {
    version: '0.4.15',
    date: '2026-09-11',
    userVisible: true,
    added: [
      {
        en: 'Auto Team Builder has a "Copy debug report" button under the results, and in the card of a build that found no team. It copies your filters, the team and why each character was picked, ready to paste into a bug report, with a link to report a problem on GitHub. It never includes team names, notes or box names.',
        el: 'Το Auto Team Builder έχει κουμπί «Αντιγραφή debug report» κάτω από τα αποτελέσματα, και στην κάρτα ενός build που δεν βρήκε ομάδα. Αντιγράφει τα φίλτρα σου, την ομάδα και γιατί επιλέχθηκε κάθε χαρακτήρας, έτοιμα για επικόλληση σε αναφορά προβλήματος, μαζί με link για αναφορά στο GitHub. Δεν περιέχει ποτέ ονόματα ομάδων, σημειώσεις ή ονόματα box.',
      },
      {
        en: 'Characters you edited on this device now show an "Edited locally" chip in the team slots of the Auto Team Builder results, and the Final team report says how many are in the team.',
        el: 'Οι χαρακτήρες που άλλαξες σε αυτή τη συσκευή δείχνουν πλέον chip «Τοπική αλλαγή» στις θέσεις της ομάδας στα αποτελέσματα του Auto Team Builder, και το Τελικό report ομάδας λέει πόσοι είναι στην ομάδα.',
      },
    ],
    improved: [
      {
        en: 'When the ability list cannot be loaded, Auto Team Builder now says so above the filters, instead of leaving the ability requirements empty without a word.',
        el: 'Όταν δεν φορτώνεται η λίστα ικανοτήτων, το Auto Team Builder το λέει πλέον πάνω από τα φίλτρα, αντί να αφήνει άδειες τις απαιτήσεις ικανοτήτων χωρίς εξήγηση.',
      },
    ],
    headline: {
      en: 'A debug report to copy, and a word when your own edits changed a result',
      el: 'Debug report για αντιγραφή, και ειδοποίηση όταν οι δικές σου αλλαγές άλλαξαν ένα αποτέλεσμα',
    },
    summaryEn:
      'Auto Team Builder can now copy a debug report of your last build: under the results, or in the card of a build that found no team, "Copy debug report" puts your filters, the team and why each character was picked on the clipboard, ready to paste into a bug report, with a link to report a problem on GitHub. It stays on your device until you paste it, and never includes team names, notes or box names. Characters you edited on this device now show an "Edited locally" chip in the team slots of the results, and the Final team report says how many are in the team. When the ability list cannot be loaded, a notice above the filters now says so. Your saved teams, boxes and favourites are untouched.',
    summaryEl:
      'Το Auto Team Builder μπορεί πλέον να αντιγράψει ένα debug report του τελευταίου σου build: κάτω από τα αποτελέσματα, ή στην κάρτα ενός build που δεν βρήκε ομάδα, το «Αντιγραφή debug report» βάζει στο πρόχειρο τα φίλτρα σου, την ομάδα και γιατί επιλέχθηκε κάθε χαρακτήρας, έτοιμα για επικόλληση σε αναφορά προβλήματος, μαζί με link για αναφορά στο GitHub. Μένει στη συσκευή σου μέχρι να το επικολλήσεις, και δεν περιέχει ποτέ ονόματα ομάδων, σημειώσεις ή ονόματα box. Οι χαρακτήρες που άλλαξες σε αυτή τη συσκευή δείχνουν πλέον chip «Τοπική αλλαγή» στις θέσεις της ομάδας στα αποτελέσματα, και το Τελικό report ομάδας λέει πόσοι είναι στην ομάδα. Όταν δεν φορτώνεται η λίστα ικανοτήτων, μια ειδοποίηση πάνω από τα φίλτρα το λέει πλέον. Οι αποθηκευμένες ομάδες, τα boxes και τα favorites σου μένουν ανέπαφα.',
    fixed: [],
  },
  {
    version: '0.4.14',
    date: '2026-09-11',
    userVisible: true,
    added: [
      {
        en: 'Auto Team Builder and Manual Team Builder offer a Quick start while the page is still empty: start from your Captain, go to a saved enemy or a saved team, turn on Guided auto build, or check a Captain in Captain Coverage first.',
        el: 'Το Auto Team Builder και το Manual Team Builder προσφέρουν Γρήγορο ξεκίνημα όσο η σελίδα είναι ακόμα άδεια: ξεκίνα από τον Captain σου, πήγαινε σε αποθηκευμένο εχθρό ή αποθηκευμένη ομάδα, ενεργοποίησε το Καθοδηγούμενο auto build ή δες πρώτα έναν Captain στο Captain Coverage.',
      },
      {
        en: 'After you assign a character to an empty slot on Manual Team Builder, the "Assign" pop-up stays open and moves on to the next empty slot - Captain, Sub 1 to 4, then the optional Friend Captain - keeping your search and filters.',
        el: 'Αφού βάλεις χαρακτήρα σε κενό slot στο Manual Team Builder, το αναδυόμενο παράθυρο «Ανάθεση» μένει ανοιχτό και πάει στο επόμενο κενό slot - Captain, Sub 1 έως 4, και μετά ο προαιρετικός Friend Captain - κρατώντας την αναζήτηση και τα φίλτρα σου.',
      },
      {
        en: 'Every slot on Manual Team Builder now says its role, such as "Slot 1 · Captain" or "Slot 2 · Friend Captain (optional)".',
        el: 'Κάθε slot στο Manual Team Builder λέει πλέον τον ρόλο του, όπως «Slot 1 · Captain» ή «Slot 2 · Friend Captain (προαιρετικός)».',
      },
    ],
    improved: [
      {
        en: 'When the Build button on Auto Team Builder is greyed out because no type or no class is selected, a "Select all" button now sits right under the reason.',
        el: 'Όταν το κουμπί Build στο Auto Team Builder είναι γκριζαρισμένο επειδή δεν έχει επιλεγεί κανένα type ή class, ένα κουμπί «Επίλεξε όλα» βρίσκεται πλέον ακριβώς κάτω από τον λόγο.',
      },
      {
        en: 'The line under the Types and Classes filters on Auto Team Builder now says when everything is selected, which means no filter at all.',
        el: 'Η γραμμή κάτω από τα φίλτρα Types και Classes στο Auto Team Builder λέει πλέον πότε είναι όλα επιλεγμένα, που σημαίνει κανένα φίλτρο.',
      },
    ],
    headline: {
      en: 'A quicker start on both builders',
      el: 'Πιο γρήγορο ξεκίνημα και στους δύο builders',
    },
    summaryEn:
      'Auto Team Builder and Manual Team Builder now offer a Quick start while the page is empty: start from your Captain, go to a saved enemy or a saved team, turn on Guided auto build, or check a Captain in Captain Coverage first. On Manual Team Builder the "Assign" pop-up stays open after each pick and moves on to the next empty slot - Captain, Sub 1 to 4, then the optional Friend Captain - and every slot says its role. A team opened from Saved Teams on Auto Team Builder now arrives ready to build, with every type and class selected, instead of a greyed-out Build button; and when Build is greyed out for no type or class, a "Select all" button sits right under the reason. On the Rumble builder, switching on "Use opponent team for build" in the Opponent team section with no opponent set now asks you to add one. Your saved teams, boxes and favourites are untouched.',
    summaryEl:
      'Το Auto Team Builder και το Manual Team Builder προσφέρουν πλέον Γρήγορο ξεκίνημα όσο η σελίδα είναι άδεια: ξεκίνα από τον Captain σου, πήγαινε σε αποθηκευμένο εχθρό ή αποθηκευμένη ομάδα, ενεργοποίησε το Καθοδηγούμενο auto build ή δες πρώτα έναν Captain στο Captain Coverage. Στο Manual Team Builder το αναδυόμενο παράθυρο «Ανάθεση» μένει ανοιχτό μετά από κάθε επιλογή και πάει στο επόμενο κενό slot - Captain, Sub 1 έως 4, και μετά ο προαιρετικός Friend Captain - και κάθε slot λέει τον ρόλο του. Μια ομάδα που ανοίγεις από τα Saved Teams στο Auto Team Builder φτάνει πλέον έτοιμη για build, με όλα τα types και classes επιλεγμένα, αντί για γκριζαρισμένο κουμπί Build· και όταν το Build είναι γκριζαρισμένο επειδή δεν έχει επιλεγεί type ή class, ένα κουμπί «Επίλεξε όλα» βρίσκεται ακριβώς κάτω από τον λόγο. Στον Rumble builder, όταν ενεργοποιείς το «Χρήση αντίπαλης ομάδας στο build» στην ενότητα Αντίπαλη ομάδα χωρίς αντίπαλο, σου ζητά πλέον να προσθέσεις έναν. Οι αποθηκευμένες ομάδες, τα boxes και τα favorites σου μένουν ανέπαφα.',
    fixed: [
      {
        en: 'A team opened from Saved Teams on Auto Team Builder arrived with no type and no class selected, so Build stayed greyed out with your team already locked. It now arrives with every type and class selected, ready to build.',
        el: 'Μια ομάδα που άνοιγες από τα Saved Teams στο Auto Team Builder έφτανε χωρίς κανένα type και κανένα class, οπότε το Build έμενε γκριζαρισμένο με την ομάδα σου ήδη κλειδωμένη. Τώρα φτάνει με όλα τα types και classes επιλεγμένα, έτοιμη για build.',
      },
      {
        en: 'The Opponent team section of the Rumble builder no longer promises to "counter 0 filled opponent slot(s)" when "Use opponent team for build" is on and no opponent is set; it asks you to add one.',
        el: 'Η ενότητα Αντίπαλη ομάδα στον Rumble builder δεν υπόσχεται πια counter σε «0 συμπληρωμένα opponent slots» όταν το «Χρήση αντίπαλης ομάδας στο build» είναι ενεργό χωρίς αντίπαλο· σου ζητά να προσθέσεις έναν.',
      },
    ],
  },
  {
    version: '0.4.13',
    date: '2026-09-11',
    userVisible: true,
    added: [
      {
        en: 'Auto Team Builder and Manual Team Builder greet a first visit with a "How this page works" card under the top section: three short steps. Hide it once and this device remembers; Show brings it back. It stays out of the way when you open a shared or saved team.',
        el: "Το Auto Team Builder και το Manual Team Builder καλωσορίζουν την πρώτη επίσκεψη με μια κάρτα «Πώς δουλεύει αυτή η σελίδα» κάτω από το πάνω μέρος: τρία σύντομα βήματα. Κρύψ'την μία φορά και η συσκευή το θυμάται· το «Εμφάνιση» τη φέρνει πίσω. Δεν εμφανίζεται όταν ανοίγεις κοινοποιημένη ή αποθηκευμένη ομάδα.",
      },
      {
        en: 'A line under the header of Manual Team Builder now says where your team stands: seats filled, whether you have a Captain, subs still to add, the Friend Captain (optional) and the cost.',
        el: 'Μια γραμμή κάτω από την κεφαλίδα του Manual Team Builder λέει πλέον πού βρίσκεται η ομάδα σου: γεμάτα slots, αν υπάρχει Captain, subs που λείπουν, ο Friend Captain (προαιρετικός) και το κόστος.',
      },
      {
        en: 'The top section of Auto Team Builder now says whether Build is ready - or the one thing it still needs - and how many slots you have locked.',
        el: 'Το πάνω μέρος του Auto Team Builder λέει πλέον αν το Build είναι έτοιμο - ή το ένα πράγμα που ακόμα χρειάζεται - και πόσα slots έχεις κλειδώσει.',
      },
    ],
    improved: [
      {
        en: 'On Auto Team Builder, Captain ability requirements, Required characters and Exclude picks stay compact while nothing is set in them; "Show details" opens them. A section with rules in it is always open.',
        el: 'Στο Auto Team Builder, τα Captain ability requirements, Required characters και Exclude picks μένουν συμπτυγμένα όσο δεν έχουν τίποτα· το «Εμφάνιση λεπτομερειών» τα ανοίγει. Μια ενότητα με κανόνες είναι πάντα ανοιχτή.',
      },
    ],
    headline: {
      en: 'A friendlier start on both builders',
      el: 'Πιο φιλικό ξεκίνημα και στους δύο builders',
    },
    summaryEn:
      'Auto Team Builder and Manual Team Builder now greet a first visit with a short "How this page works" card: three steps, hidden with one press and remembered on this device, and never shown when you open a shared or saved team. A line at the top of each builder says where you stand - on Manual Team Builder the seats filled, your Captain, the subs still to add and the cost; on Auto Team Builder whether Build is ready and how many slots are locked. On Auto Team Builder, Captain ability requirements, Required characters and Exclude picks stay compact until you put something in them. A team with no Friend Captain now counts as complete on Manual Team Builder, Captain Coverage and Saved Teams, and no longer warns that the Friend Captain is missing. Your saved teams, boxes and favourites are untouched.',
    summaryEl:
      'Το Auto Team Builder και το Manual Team Builder καλωσορίζουν πλέον την πρώτη επίσκεψη με μια σύντομη κάρτα «Πώς δουλεύει αυτή η σελίδα»: τρία βήματα, που κρύβονται με ένα πάτημα και η συσκευή το θυμάται, και δεν εμφανίζονται όταν ανοίγεις κοινοποιημένη ή αποθηκευμένη ομάδα. Μια γραμμή στο πάνω μέρος κάθε builder λέει πού βρίσκεσαι - στο Manual Team Builder τα γεμάτα slots, τον Captain σου, τα subs που λείπουν και το κόστος· στο Auto Team Builder αν το Build είναι έτοιμο και πόσα slots είναι κλειδωμένα. Στο Auto Team Builder, τα Captain ability requirements, Required characters και Exclude picks μένουν συμπτυγμένα μέχρι να βάλεις κάτι μέσα. Μια ομάδα χωρίς Friend Captain μετράει πλέον ως πλήρης στο Manual Team Builder, στο Captain Coverage και στα Saved Teams, και δεν προειδοποιεί πια ότι λείπει ο Friend Captain. Οι αποθηκευμένες ομάδες, τα boxes και τα favorites σου μένουν ανέπαφα.',
    fixed: [
      {
        en: 'A team with a Captain and four subs but no Friend Captain now counts as complete on Manual Team Builder, Captain Coverage and Saved Teams. It used to read "5 / 6 slots filled. Complete the team to verify captain conditions." forever, and Manual Team Builder warned that the Friend Captain was missing, although a team needs none. When your Captain leaves a sub uncovered, Manual Team Builder now names and outlines that sub\'s slot instead of an earlier one.',
        el: 'Μια ομάδα με Captain και τέσσερα subs αλλά χωρίς Friend Captain μετράει πλέον ως πλήρης στο Manual Team Builder, στο Captain Coverage και στα Saved Teams. Έγραφε για πάντα «5 / 6 slots γεμάτα. Ολοκλήρωσε την ομάδα για να ελεγχθούν τα captain conditions.», και το Manual Team Builder προειδοποιούσε ότι λείπει ο Friend Captain, ενώ μια ομάδα δεν χρειάζεται κανέναν. Όταν ο Captain σου δεν καλύπτει κάποιο sub, το Manual Team Builder δείχνει και σημειώνει πλέον το slot αυτού του sub αντί για κάποιο προηγούμενο.',
      },
    ],
  },
  {
    version: '0.4.12',
    date: '2026-09-11',
    userVisible: true,
    added: [],
    improved: [
      {
        en: 'When Auto Team Builder finds no team, the message at the bottom of the screen now names the rule that stopped it - the classes you picked, or a Captain boost range - instead of always blaming unique in-game characters.',
        el: 'Όταν το Auto Team Builder δεν βρίσκει ομάδα, το μήνυμα στο κάτω μέρος της οθόνης ονομάζει πλέον τον κανόνα που τη σταμάτησε - τα classes που διάλεξες ή ένα όριο Captain boost - αντί να κατηγορεί πάντα τους μοναδικούς in-game χαρακτήρες.',
      },
      {
        en: 'Guided auto build on Auto Team Builder now says which filters it would have to relax when the only team it finds is a relaxed one.',
        el: 'Το Καθοδηγούμενο auto build στο Auto Team Builder λέει πλέον ποια φίλτρα θα έπρεπε να χαλαρώσει όταν η μόνη ομάδα που βρίσκει είναι χαλαρωμένη.',
      },
      {
        en: 'When the Build button on Auto Team Builder is greyed out, a line under it now says why: no type, no class, or a Captain boost range whose minimum is above its maximum.',
        el: 'Όταν το κουμπί Build στο Auto Team Builder είναι γκριζαρισμένο, μια γραμμή από κάτω λέει πλέον γιατί: κανένα type, κανένα class, ή όριο Captain boost με ελάχιστο πάνω από το μέγιστο.',
      },
      {
        en: 'An empty results list on Captain Coverage now names the filters that emptied it and offers "Clear all filters" right there.',
        el: 'Όταν η λίστα αποτελεσμάτων στο Captain Coverage είναι άδεια, ονομάζει πλέον τα φίλτρα που την άδειασαν και δίνει «Καθαρισμός όλων των φίλτρων» ακριβώς εκεί.',
      },
      {
        en: 'An empty character list on Character Boxes now says when "Already in box" or "Favorites only" is the reason, with a Clear filters button in the list itself.',
        el: 'Η άδεια λίστα χαρακτήρων στα Character Boxes λέει πλέον πότε φταίει το «Ήδη μέσα στο box» ή το «Μόνο favorites», με κουμπί «Καθαρισμός φίλτρων» μέσα στη λίστα.',
      },
      {
        en: '"Clear filters" in the "Assign slot" pop-up on Manual Team Builder now clears the search too, and a search alone no longer leaves it greyed out.',
        el: 'Το «Καθαρισμός filters» στο αναδυόμενο παράθυρο «Ανάθεση slot» του Manual Team Builder καθαρίζει πλέον και την αναζήτηση, και μια αναζήτηση μόνη της δεν το αφήνει πια γκριζαρισμένο.',
      },
    ],
    headline: {
      en: 'The same filters build the same team',
      el: 'Ίδια φίλτρα, ίδια ομάδα',
    },
    summaryEn:
      'On Auto Team Builder, the same filters now always build the same team: a phone and a computer, two presses of Build, or two Web workers settings no longer end up with different teams. Picking classes now always means "characters of these classes", two included - Fighter and Slasher builds from units of either class, the way a Fighter-and-Slasher Captain boosts them - and the Final team report says whether every unit is one of them. Most of these builds are quick; a few narrow ones, such as Fighter and Slasher with a single type, can run for a long time - if one does, cancel it and try adding a second type. When no team is found, the message now names the rule that stopped it, Guided auto build says what it would have to relax, and a greyed-out Build button says why. Empty lists on Captain Coverage, Character Boxes and the Manual Team Builder "Assign slot" pop-up now say what emptied them and offer a way back. Your saved teams, boxes and favourites are untouched.',
    summaryEl:
      'Στο Auto Team Builder, τα ίδια φίλτρα χτίζουν πλέον πάντα την ίδια ομάδα: ένα κινητό και ένας υπολογιστής, δύο πατήματα του Build ή δύο ρυθμίσεις Web workers δεν καταλήγουν πια σε διαφορετικές ομάδες. Η επιλογή classes σημαίνει πλέον πάντα «χαρακτήρες από αυτά τα classes», και με δύο - το Fighter και Slasher χτίζει από χαρακτήρες είτε του ενός είτε του άλλου class, όπως τους ενισχύει ένας Fighter-and-Slasher Captain - και το Τελικό report ομάδας λέει αν κάθε χαρακτήρας είναι ένας από αυτούς. Τα περισσότερα τέτοια builds είναι γρήγορα· μερικές στενές αναζητήσεις, όπως Fighter και Slasher με ένα μόνο type, μπορεί να κρατήσουν πολύ - αν συμβεί, ακύρωσέ το και δοκίμασε να προσθέσεις δεύτερο type. Όταν δεν βρίσκεται ομάδα, το μήνυμα ονομάζει πλέον τον κανόνα που τη σταμάτησε, το Καθοδηγούμενο auto build λέει τι θα έπρεπε να χαλαρώσει, και ένα γκριζαρισμένο κουμπί Build λέει γιατί. Οι άδειες λίστες στο Captain Coverage, στα Character Boxes και στο αναδυόμενο παράθυρο «Ανάθεση slot» του Manual Team Builder λένε πλέον τι τις άδειασε και δίνουν τρόπο επιστροφής. Οι αποθηκευμένες ομάδες, τα boxes και τα favorites σου μένουν ανέπαφα.',
    fixed: [
      {
        en: 'The same filters on Auto Team Builder always build the same team, on every device and with any Web workers setting in Settings. A faster device could finish a looser search first, and two or more workers left out Captains with super effects that a single worker included - either way, a different team.',
        el: 'Τα ίδια φίλτρα στο Auto Team Builder χτίζουν πάντα την ίδια ομάδα, σε κάθε συσκευή και με οποιαδήποτε ρύθμιση Web workers στις Ρυθμίσεις. Μια πιο γρήγορη συσκευή μπορούσε να τελειώσει πρώτη μια πιο χαλαρή αναζήτηση, και με δύο ή περισσότερους workers έμεναν έξω Captains με super effects που ένας worker περιλάμβανε - και στις δύο περιπτώσεις, άλλη ομάδα.',
      },
      {
        en: 'Picking two classes on Auto Team Builder builds from characters of either class. It used to demand that every character have both, which left out most units - Fighter and Slasher over every type could search for minutes without a result.',
        el: 'Η επιλογή δύο classes στο Auto Team Builder χτίζει από χαρακτήρες είτε του ενός είτε του άλλου. Ζητούσε από κάθε χαρακτήρα να έχει και τα δύο, κάτι που άφηνε έξω τους περισσότερους χαρακτήρες - το Fighter και Slasher με όλα τα types μπορούσε να ψάχνει για λεπτά χωρίς αποτέλεσμα.',
      },
      {
        en: 'The Final team report on Auto Team Builder no longer says "No selected class coverage was requested" when you picked classes; it says whether every unit is one of them.',
        el: 'Το Τελικό report ομάδας στο Auto Team Builder δεν γράφει πια «Δεν ζητήθηκε selected class coverage» όταν έχεις διαλέξει classes· λέει αν κάθε χαρακτήρας είναι ένας από αυτούς.',
      },
    ],
  },
  {
    version: '0.4.11',
    date: '2026-09-11',
    userVisible: true,
    added: [],
    improved: [
      {
        en: 'The "Choose a requirement source" pop-up on Auto Team Builder searches much faster. It used to re-read every character\'s Captain Ability on each letter you typed; it now reads them once when it opens, and shows its list 100 at a time with "Load more".',
        el: 'Το αναδυόμενο παράθυρο «Επίλεξε requirement source» στο Auto Team Builder ψάχνει πολύ πιο γρήγορα. Ξαναδιάβαζε το Captain Ability κάθε χαρακτήρα σε κάθε γράμμα που πληκτρολογούσες· τώρα τα διαβάζει μία φορά όταν ανοίγει, και δείχνει τη λίστα του ανά 100 με «Load more».',
      },
      {
        en: 'Under the Types and Classes filters on Auto Team Builder, a line now says what your choice asks of the team.',
        el: 'Κάτω από τα φίλτρα Types και Classes στο Auto Team Builder, μια γραμμή λέει πλέον τι ζητά η επιλογή σου από την ομάδα.',
      },
    ],
    headline: {
      en: 'Class filters that mean what you picked',
      el: 'Φίλτρα classes που σημαίνουν αυτό που διάλεξες',
    },
    summaryEn:
      'On Auto Team Builder, picking three or more classes now means "only characters of these classes". Before, the builder asked every character to have all of them - and no character has more than two - so it quietly dropped the classes it could not fit, and with nine of the ten classes picked it found no team at all. One or two classes still ask every character to have all of them. A line under the Types and Classes filters now says what your choice asks of the team, and those two filters can no longer be changed while a team is being built, which used to leave a team built for your previous choice on screen. The "Choose a requirement source" pop-up searches much faster, and its list no longer jumps back to an older search while you type. Your saved teams, boxes and favourites are untouched.',
    summaryEl:
      'Στο Auto Team Builder, η επιλογή τριών ή περισσότερων classes σημαίνει πλέον «μόνο χαρακτήρες από αυτά τα classes». Πριν, ο builder ζητούσε από κάθε χαρακτήρα να τα έχει όλα - και κανένας χαρακτήρας δεν έχει πάνω από δύο - οπότε έριχνε σιωπηλά όσα classes δεν χωρούσαν, και με εννέα από τα δέκα classes δεν έβρισκε καμία ομάδα. Με ένα ή δύο classes κάθε χαρακτήρας πρέπει ακόμη να τα έχει όλα. Μια γραμμή κάτω από τα φίλτρα Types και Classes λέει πλέον τι ζητά η επιλογή σου από την ομάδα, και αυτά τα δύο φίλτρα δεν αλλάζουν πια όσο χτίζεται ομάδα, κάτι που άφηνε στην οθόνη ομάδα χτισμένη για την προηγούμενη επιλογή σου. Το αναδυόμενο παράθυρο «Επίλεξε requirement source» ψάχνει πολύ πιο γρήγορα, και η λίστα του δεν γυρίζει πια σε παλαιότερη αναζήτηση όσο πληκτρολογείς. Οι αποθηκευμένες ομάδες, τα boxes και τα favorites σου μένουν ανέπαφα.',
    fixed: [
      {
        en: 'Picking three or more classes on Auto Team Builder builds a team from characters of those classes. It used to demand that every character have all of them, drop the ones it could not fit without saying so until the report, and find no team at all with nine of the ten classes picked.',
        el: 'Η επιλογή τριών ή περισσότερων classes στο Auto Team Builder χτίζει ομάδα από χαρακτήρες αυτών των classes. Ζητούσε από κάθε χαρακτήρα να τα έχει όλα, έριχνε όσα δεν χωρούσαν χωρίς να το πει μέχρι το report, και δεν έβρισκε καμία ομάδα με εννέα από τα δέκα classes.',
      },
      {
        en: 'The Types and Classes filters on Auto Team Builder can no longer be changed while a team is being built. Changing them mid-build used to show a team built for your previous choice, and Cancel brought back the team from before the build.',
        el: 'Τα φίλτρα Types και Classes στο Auto Team Builder δεν αλλάζουν πια όσο χτίζεται ομάδα. Η αλλαγή τους στη μέση έδειχνε ομάδα χτισμένη για την προηγούμενη επιλογή σου, και το Cancel επανέφερε την ομάδα από πριν το build.',
      },
      {
        en: 'The list in the "Choose a requirement source" pop-up on Auto Team Builder no longer jumps back to the results of an older search while you type.',
        el: 'Η λίστα στο αναδυόμενο παράθυρο «Επίλεξε requirement source» στο Auto Team Builder δεν γυρίζει πια στα αποτελέσματα παλαιότερης αναζήτησης όσο πληκτρολογείς.',
      },
    ],
  },
  {
    version: '0.4.10',
    date: '2026-09-11',
    userVisible: true,
    added: [
      {
        en: 'Monkey D. Luffy - Countering the Ambush (5-star INT Powerhouse/Striker), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the ability filters and in Captain Coverage the same way every other character does.',
        el: 'Monkey D. Luffy - Countering the Ambush (5 αστέρων INT Powerhouse/Striker), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα φίλτρα ικανοτήτων και στο Captain Coverage όπως κάθε άλλος χαρακτήρας.',
      },
      {
        en: "Saul - Student-Protecting Giant's Fist (6-star DEX Cerebral/Striker), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the ability filters and in Captain Coverage the same way every other character does.",
        el: "Saul - Student-Protecting Giant's Fist (6 αστέρων DEX Cerebral/Striker), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα φίλτρα ικανοτήτων και στο Captain Coverage όπως κάθε άλλος χαρακτήρας.",
      },
      {
        en: 'Tusk (5-star PSY Cerebral/Striker), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the ability filters and in Captain Coverage the same way every other character does.',
        el: 'Tusk (5 αστέρων PSY Cerebral/Striker), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα φίλτρα ικανοτήτων και στο Captain Coverage όπως κάθε άλλος χαρακτήρας.',
      },
      {
        en: 'Blade (5-star DEX Cerebral/Powerhouse), with its Captain Ability, special, sailor ability and potentials read in - so it turns up in the ability filters and in Captain Coverage the same way every other character does.',
        el: 'Blade (5 αστέρων DEX Cerebral/Powerhouse), με το Captain Ability, το special, το sailor ability και τα potentials του διαβασμένα - οπότε εμφανίζεται στα φίλτρα ικανοτήτων και στο Captain Coverage όπως κάθε άλλος χαρακτήρας.',
      },
    ],
    improved: [
      {
        en: 'On narrow phones the Characters screen fits again. At the smallest widths in Greek, the right edge of every character card was cut off, along with the Reset button and each favourite star.',
        el: 'Στα στενά κινητά η οθόνη Characters χωράει ξανά. Στα μικρότερα πλάτη στα ελληνικά κοβόταν η δεξιά άκρη κάθε κάρτας χαρακτήρα, μαζί με το κουμπί Reset και το αστεράκι των favorites.',
      },
      {
        en: 'The ability filter buttons on the Characters screen - Captain Ability, Crewmate, Potential and the rest - show their full names on phones instead of "CAPTAIN A...". So do the same buttons in every pick pop-up that has them.',
        el: 'Τα κουμπιά φίλτρων ability στην οθόνη Characters - Captain Ability, Crewmate, Potential και τα υπόλοιπα - δείχνουν ολόκληρο το όνομά τους στα κινητά αντί για «CAPTAIN A...». Το ίδιο και τα ίδια κουμπιά σε κάθε αναδυόμενο παράθυρο επιλογής που τα έχει.',
      },
    ],
    headline: {
      en: 'Tier filters that list the right characters, and a crew that cannot repeat itself',
      el: 'Φίλτρα Tier που δείχνουν τους σωστούς χαρακτήρες, και πλήρωμα που δεν επαναλαμβάνεται',
    },
    summaryEn:
      "The Tier Coverage filter on Captain Coverage now lists the characters each tier really boosts. Tiers that name a character group - St. Jaygarcia Saturn's Five Elders tier, for one - listed nobody, and Buggy & Crocodile & Mihawk's Tier 2 listed thousands of characters it does not boost. The Team Coverage panel on the same screen now counts those group tiers as covered when your team belongs to the group. On Manual Team Builder, a sub can no longer repeat your Captain or another sub, the same rule the other builders already follow; the character card in the pick pop-up says why, and your Friend Captain can still be anyone. Saving a character on the local-edit screen no longer erases a negative RCV, which 59 characters have. Reset on Auto Team Builder now also switches off the ship lock, and on narrow phones the Characters screen fits again. The release also brought in four new characters from the game's latest data: Monkey D. Luffy - Countering the Ambush, Saul - Student-Protecting Giant's Fist, Tusk and Blade. Your saved teams, boxes and favourites are untouched.",
    summaryEl:
      "Το φίλτρο Tier Coverage στο Captain Coverage δείχνει πλέον τους χαρακτήρες που ενισχύει πραγματικά κάθε tier. Τα tiers που ονομάζουν ομάδα χαρακτήρων - όπως το tier των Five Elders του St. Jaygarcia Saturn - δεν έδειχναν κανέναν, και το Tier 2 των Buggy & Crocodile & Mihawk έδειχνε χιλιάδες χαρακτήρες που δεν ενισχύει. Το πάνελ Κάλυψη ομάδας στην ίδια οθόνη μετράει πλέον αυτά τα tiers ως καλυμμένα όταν η ομάδα σου ανήκει στην ομάδα που ονομάζουν. Στο Manual Team Builder ένα sub δεν μπορεί πια να επαναλαμβάνει τον Captain ή άλλο sub, όπως ήδη ισχύει στους άλλους builders· η κάρτα χαρακτήρα στο αναδυόμενο παράθυρο επιλογής λέει γιατί, και ο Friend Captain μπορεί ακόμη να είναι οποιοσδήποτε. Η αποθήκευση χαρακτήρα στην οθόνη τοπικής επεξεργασίας δεν σβήνει πια αρνητικό RCV, που έχουν 59 χαρακτήρες. Το Reset στο Auto Team Builder κλείνει πλέον και το κλείδωμα του ship, και στα στενά κινητά η οθόνη Characters χωράει ξανά. Η έκδοση έφερε επίσης τέσσερις νέους χαρακτήρες από τα τελευταία δεδομένα του παιχνιδιού: Monkey D. Luffy - Countering the Ambush, Saul - Student-Protecting Giant's Fist, Tusk και Blade. Οι αποθηκευμένες ομάδες, τα boxes και τα favorites σου μένουν ανέπαφα.",
    fixed: [
      {
        en: "Pressing a Tier chip in the Tier Coverage filter on Captain Coverage lists the characters that tier boosts. Tiers that name a character group, such as St. Jaygarcia Saturn's Five Elders tier, listed nobody at all.",
        el: 'Πατώντας ένα Tier στο φίλτρο Tier Coverage του Captain Coverage εμφανίζονται οι χαρακτήρες που ενισχύει αυτό το tier. Τα tiers που ονομάζουν ομάδα χαρακτήρων, όπως το tier των Five Elders του St. Jaygarcia Saturn, δεν έδειχναν κανέναν.',
      },
      {
        en: "Buggy & Crocodile & Mihawk's Tier 2 on Captain Coverage lists only Driven and Slasher characters of Cost 40 or less. It also listed every other character of Cost 40 or less, and every Driven or Slasher character above that cost - thousands it does not boost.",
        el: 'Το Tier 2 των Buggy & Crocodile & Mihawk στο Captain Coverage δείχνει μόνο Driven και Slasher χαρακτήρες με Cost 40 ή λιγότερο. Έδειχνε επιπλέον κάθε άλλο χαρακτήρα με Cost 40 ή λιγότερο, και κάθε Driven ή Slasher χαρακτήρα πάνω από αυτό το cost - χιλιάδες που δεν ενισχύει.',
      },
      {
        en: 'The Team Coverage panel on Captain Coverage counts a tier that names a character group as covered when your team belongs to that group.',
        el: 'Το πάνελ Κάλυψη ομάδας στο Captain Coverage μετράει ως καλυμμένο ένα tier που ονομάζει ομάδα χαρακτήρων, όταν η ομάδα σου ανήκει σε αυτή.',
      },
      {
        en: 'In the team slots on Manual Team Builder, a sub can no longer repeat your Captain or another sub, and the character card in the pick pop-up says why. Your Friend Captain can still be anyone. A team that already has a repeat still opens, and the Team summary names the repeated slot.',
        el: 'Στις θέσεις της ομάδας στο Manual Team Builder ένα sub δεν μπορεί πια να επαναλαμβάνει τον Captain ή άλλο sub, και η κάρτα χαρακτήρα στο αναδυόμενο παράθυρο επιλογής λέει γιατί. Ο Friend Captain μπορεί ακόμη να είναι οποιοσδήποτε. Μια ομάδα που έχει ήδη επανάληψη ανοίγει κανονικά, και η Σύνοψη team ονομάζει τη θέση που επαναλαμβάνεται.',
      },
      {
        en: 'Saving a character on the local-edit screen no longer erases a negative RCV. Even a save without changes turned it into "unknown", which also raised that team\'s RCV total on Manual Team Builder.',
        el: 'Η αποθήκευση χαρακτήρα στην οθόνη τοπικής επεξεργασίας δεν σβήνει πια αρνητικό RCV. Ακόμη και μια αποθήκευση χωρίς αλλαγές το έκανε «άγνωστο», κάτι που ανέβαζε και το σύνολο RCV της ομάδας στο Manual Team Builder.',
      },
      {
        en: 'The Team summary on Manual Team Builder shows "?" for a stat the data does not have, instead of 0, and marks a total that had to leave one out.',
        el: 'Η Σύνοψη team στο Manual Team Builder δείχνει «?» για stat που δεν υπάρχει στα δεδομένα, αντί για 0, και σημειώνει ένα σύνολο που αναγκάστηκε να το αφήσει έξω.',
      },
      {
        en: 'Reset on Auto Team Builder also switches off "Lock this ship as required", so the next ship you pick is not locked by a choice made for the last one. The lock\'s description now says what it does: without the locked ship, the team is built with no ship. Reset on Manual Team Builder clears the budget warning too.',
        el: 'Το Reset στο Auto Team Builder κλείνει πλέον και το «Κλείδωμα αυτού του ship ως υποχρεωτικού», οπότε το επόμενο ship που διαλέγεις δεν κλειδώνεται από επιλογή που έγινε για το προηγούμενο. Η περιγραφή του κλειδώματος λέει πλέον τι κάνει: χωρίς το κλειδωμένο ship, η ομάδα χτίζεται χωρίς ship. Το Reset στο Manual Team Builder καθαρίζει και την προειδοποίηση του budget.',
      },
      {
        en: "Monkey D. Luffy - Crew's Promise: 3D2Y shows its full name on its character screen instead of a code tag, and eight other names lost a stray double space.",
        el: "Ο Monkey D. Luffy - Crew's Promise: 3D2Y δείχνει ολόκληρο το όνομά του στην οθόνη του χαρακτήρα αντί για κωδικό, και άλλα οκτώ ονόματα έχασαν ένα περιττό διπλό κενό.",
      },
    ],
  },
  {
    version: '0.4.9',
    date: '2026-09-10',
    userVisible: false,
    added: [],
    improved: [],
    fixed: [],
    headline: {
      en: 'Nothing changed on any screen',
      el: 'Δεν άλλαξε τίποτα σε καμία οθόνη',
    },
    summaryEn:
      'Nothing in this release changes anything you can see or do. It is work on the tests behind the app: the full automated test run is completely green for the first time since August, after fixing four tests that were running out of time on the test machines and refreshing two reference screenshots that had gone stale. Around eighty pieces of unused text were removed from the app, none of which was ever shown on a screen - and two that looked unused turned out to be wording a screen reader speaks aloud, so they stayed. Your saved teams, boxes, favourites and settings are untouched.',
    summaryEl:
      'Τίποτα σε αυτή την έκδοση δεν αλλάζει κάτι που βλέπεις ή κάνεις. Είναι δουλειά στα tests πίσω από την εφαρμογή: το πλήρες αυτοματοποιημένο test run είναι εντελώς πράσινο για πρώτη φορά από τον Αύγουστο, αφού διορθώθηκαν τέσσερα tests που ξέμεναν από χρόνο στα μηχανήματα των tests και ανανεώθηκαν δύο screenshots αναφοράς που είχαν παλιώσει. Αφαιρέθηκαν περίπου ογδόντα κομμάτια αχρησιμοποίητου κειμένου από την εφαρμογή, κανένα από τα οποία δεν εμφανιζόταν ποτέ σε οθόνη - και δύο που έμοιαζαν αχρησιμοποίητα αποδείχθηκε ότι είναι διατύπωση που εκφωνεί ο screen reader, οπότε έμειναν. Οι αποθηκευμένες ομάδες, τα boxes, τα favorites και οι ρυθμίσεις σου μένουν ανέπαφα.',
  },
  {
    version: '0.4.8',
    date: '2026-09-10',
    userVisible: false,
    added: [],
    improved: [],
    fixed: [],
    headline: {
      en: 'Nothing changed on any screen',
      el: 'Δεν άλλαξε τίποτα σε καμία οθόνη',
    },
    summaryEn:
      'Nothing in this release changes anything you can see or do. It is entirely work on the checks that catch mistakes before they reach you: several of them were quietly not checking what they claimed to, and one of the automated test runs had been failing to start since August. Some unused text was also removed from the app, none of which was ever shown on a screen. Your saved teams, boxes, favourites and settings are untouched.',
    summaryEl:
      'Τίποτα σε αυτή την έκδοση δεν αλλάζει κάτι που βλέπεις ή κάνεις. Είναι εξ ολοκλήρου δουλειά στους ελέγχους που πιάνουν τα λάθη πριν φτάσουν σε σένα: αρκετοί από αυτούς σιωπηλά δεν έλεγχαν αυτό που δήλωναν, και ένα από τα αυτοματοποιημένα test runs δεν ξεκινούσε καν από τον Αύγουστο. Αφαιρέθηκε επίσης αχρησιμοποίητο κείμενο από την εφαρμογή, τίποτα από το οποίο δεν εμφανιζόταν ποτέ σε οθόνη. Οι αποθηκευμένες ομάδες, τα boxes, τα favorites και οι ρυθμίσεις σου μένουν ανέπαφα.',
  },
  {
    version: '0.4.7',
    date: '2026-09-10',
    userVisible: true,
    added: [],
    improved: [
      {
        en: 'The filter bar on Character Boxes stays usable while the list is loading. Three of its filters used to grey out and the rest stayed live, so half the bar worked and half did not.',
        el: 'Η μπάρα φίλτρων στα Character Boxes μένει χρησιμοποιήσιμη όσο φορτώνει η λίστα. Τρία φίλτρα γκρίζαραν και τα υπόλοιπα έμεναν ζωντανά, οπότε το μισό της μπάρας δούλευε και το άλλο μισό όχι.',
      },
    ],
    headline: {
      en: 'Filters that answer the question you actually asked',
      el: 'Φίλτρα που απαντούν στην ερώτηση που όντως έκανες',
    },
    summaryEn:
      'On Character Boxes, pressing two filters quickly could leave you looking at the results of the first one while the filter bar showed the second - whichever search finished last won, and the only way out was to press again. The newest filter now always wins. On the same screen, if a search failed, "Load more" stopped working for the rest of your visit and would not even try again; now it will. On a character\'s own screen and the local-edit screen, fourteen more labels are in Greek, and the messages you get after importing or resetting a local override are in Greek too - including the confirmation question, which was in English. The Build button on Auto Team Builder gets its glow back; it had been drawn and then cut off every time. Nothing was lost or changed in your saved teams, boxes or favourites.',
    summaryEl:
      'Στα Character Boxes, πατώντας δύο φίλτρα γρήγορα μπορούσες να βλέπεις τα αποτελέσματα του πρώτου ενώ η μπάρα φίλτρων έδειχνε το δεύτερο - κέρδιζε όποια αναζήτηση τελείωνε τελευταία, και ο μόνος τρόπος να ξεμπλοκάρεις ήταν να ξαναπατήσεις. Τώρα κερδίζει πάντα το πιο πρόσφατο φίλτρο. Στην ίδια οθόνη, αν αποτύγχανε μια αναζήτηση, το «Load more» σταματούσε να δουλεύει για την υπόλοιπη επίσκεψη και ούτε καν ξαναπροσπαθούσε· τώρα ξαναπροσπαθεί. Στην οθόνη του χαρακτήρα και στην οθόνη τοπικής επεξεργασίας, άλλα δεκατέσσερα labels είναι στα ελληνικά, και τα μηνύματα μετά από import ή επαναφορά τοπικού override είναι κι αυτά ελληνικά - μαζί με την ερώτηση επιβεβαίωσης, που ήταν αγγλική. Το κουμπί Build στο Auto Team Builder ξαναπαίρνει τη λάμψη του· ζωγραφιζόταν και μετά κοβόταν κάθε φορά. Τίποτα δεν χάθηκε και δεν άλλαξε στις αποθηκευμένες ομάδες, τα boxes ή τα favorites σου.',
    fixed: [
      {
        en: 'The results list on Character Boxes now always matches the filters shown in the filter bar. Pressing two filters quickly used to leave whichever search finished last on screen, even if it was not the one you last pressed.',
        el: 'Η λίστα αποτελεσμάτων στα Character Boxes ταιριάζει πάντα πια με τα φίλτρα που δείχνει η μπάρα φίλτρων. Πατώντας δύο φίλτρα γρήγορα, έμενε στην οθόνη όποια αναζήτηση τελείωνε τελευταία, ακόμη κι αν δεν ήταν αυτή που πάτησες τελευταία.',
      },
      {
        en: '"Load more" on Character Boxes and Characters works again after a failed search. It used to stop responding for the rest of your visit, with no way back except reloading.',
        el: 'Το «Load more» στα Character Boxes και στην οθόνη Characters ξαναδουλεύει μετά από αποτυχημένη αναζήτηση. Σταματούσε να ανταποκρίνεται για την υπόλοιπη επίσκεψη, χωρίς άλλη λύση από επαναφόρτωση.',
      },
      {
        en: 'Fourteen labels on the character screen, and the messages and confirmation question on the local-edit screen, are now in Greek instead of English.',
        el: 'Δεκατέσσερα labels στην οθόνη χαρακτήρα, και τα μηνύματα και η ερώτηση επιβεβαίωσης στην οθόνη τοπικής επεξεργασίας, είναι πλέον στα ελληνικά αντί για αγγλικά.',
      },
      {
        en: 'When something goes wrong importing or editing a local override, the message explains it in your language instead of showing the raw technical error.',
        el: 'Όταν κάτι πάει στραβά στο import ή στην επεξεργασία τοπικού override, το μήνυμα το εξηγεί στη γλώσσα σου αντί να δείχνει το ωμό τεχνικό σφάλμα.',
      },
      {
        en: 'The Build button on Auto Team Builder shows its glow again - it was being drawn and then cut off.',
        el: 'Το κουμπί Build στο Auto Team Builder δείχνει ξανά τη λάμψη του - ζωγραφιζόταν και μετά κοβόταν.',
      },
    ],
  },
  {
    version: '0.4.6',
    date: '2026-09-10',
    userVisible: true,
    added: [],
    improved: [],
    headline: {
      en: 'Cancelling a share now really does cancel it',
      el: 'Το cancel σε ένα share ακυρώνει πια όντως',
    },
    summaryEn:
      'On Saved Teams, tapping Cancel on the share sheet now does nothing at all. Until this release it put the link on your clipboard anyway and told you "Copied" - the one thing you had just declined to do. This is what happened on every iPhone and in Safari, where the share sheet is the normal way sharing works, so it was not a rare case. Nothing else changes: sharing still works the same way when you go through with it, and if sharing genuinely fails rather than being cancelled, the link still goes to your clipboard as before.',
    summaryEl:
      'Στα Saved Teams, το Cancel στο share sheet δεν κάνει πια απολύτως τίποτα. Μέχρι αυτή την έκδοση έβαζε το link στο clipboard σου έτσι κι αλλιώς και σου έλεγε «Copied» - το ένα πράγμα που μόλις είχες αρνηθεί. Αυτό συνέβαινε σε κάθε iPhone και στον Safari, όπου το share sheet είναι ο κανονικός τρόπος που δουλεύει το share, οπότε δεν ήταν σπάνια περίπτωση. Τίποτε άλλο δεν αλλάζει: το share δουλεύει το ίδιο όταν το ολοκληρώνεις, και αν το share αποτύχει πραγματικά αντί να ακυρωθεί, το link πάει στο clipboard όπως πριν.',
    fixed: [
      {
        en: 'Cancelling the share sheet from a team on the Saved Teams screen no longer copies the link and shows a "Copied" message. On an iPhone or in Safari, tapping Cancel used to do exactly the thing you had just declined; now it does nothing.',
        el: 'Το cancel του share sheet από μια ομάδα στην οθόνη Saved Teams δεν αντιγράφει πια το link και δεν δείχνει μήνυμα «Copied». Σε iPhone ή στον Safari, το Cancel έκανε ακριβώς αυτό που μόλις είχες αρνηθεί· τώρα δεν κάνει τίποτα.',
      },
    ],
  },
  {
    version: '0.4.5',
    date: '2026-09-09',
    userVisible: true,
    headline: {
      en: 'Controls that told you the truth, and a crown that finally says why it is missing',
      el: 'Χειριστήρια που λένε την αλήθεια, και ένα στέμμα που επιτέλους λέει γιατί λείπει',
    },
    summaryEn:
      'On Captain Coverage, a character with no Captain Ability now says so. Roughly one character in every thirteen has none, and on those the crown in the corner of the character card simply was not there - nothing told you whether the character could not lead or the app had gone wrong. The crown is now drawn greyed out, and resting on it says "This character has no Captain Ability, so it cannot lead." On Auto Team Builder, the filter bar no longer accepts a press it is about to throw away: the last release fixed that for the Guided auto build switch, but Favorites only, Favorite ships only and Allow any Friend Captain auto-fill sat right beside it with the same problem, and so did every other control on the screen. All of them now wait for the screen to finish loading, the same way that one switch already did. On a character\'s own screen, fourteen labels are in Greek at last - among them "Cooldown", "Targeting", "Pattern", "Stars", "Notes" and "Supported characters" - and the Reset button there and on the local-edit screen finally reads in Greek too. Finally, exporting a team from Auto Team Builder with the Friend Captain seat left empty no longer writes your Captain into that seat in the saved file.',
    summaryEl:
      'Στο Captain Coverage, ένας χαρακτήρας χωρίς Captain Ability το λέει πλέον. Περίπου ένας στους δεκατρείς χαρακτήρες δεν έχει, και σε αυτούς το στέμμα στη γωνία της κάρτας χαρακτήρα απλώς δεν υπήρχε - τίποτα δεν σου έλεγε αν ο χαρακτήρας δεν μπορεί να γίνει leader ή αν κάτι χάλασε στην εφαρμογή. Το στέμμα ζωγραφίζεται τώρα γκριζαρισμένο, και πάνω του γράφει «Αυτός ο χαρακτήρας δεν έχει Captain Ability, οπότε δεν μπορεί να γίνει leader.» Στο Auto Team Builder, η μπάρα φίλτρων δεν δέχεται πια πάτημα που πρόκειται να πετάξει: η προηγούμενη έκδοση το διόρθωσε για τον διακόπτη Guided auto build, αλλά οι Favorites only, Favorite ships only και Allow any Friend Captain auto-fill ήταν ακριβώς δίπλα του με το ίδιο πρόβλημα, όπως και κάθε άλλο χειριστήριο της οθόνης. Όλα τους περιμένουν πλέον να φορτώσει η οθόνη, όπως έκανε ήδη εκείνος ο ένας διακόπτης. Στην οθόνη του κάθε χαρακτήρα, δεκατέσσερις ετικέτες είναι επιτέλους στα ελληνικά - ανάμεσά τους «Cooldown», «Targeting», «Pattern», «Stars», «Notes» και «Supported characters» - και το κουμπί Reset εκεί και στην οθόνη τοπικής επεξεργασίας διαβάζεται πια κι αυτό στα ελληνικά. Τέλος, η εξαγωγή ομάδας από το Auto Team Builder με τη θέση Friend Captain άδεια δεν γράφει πια τον Captain σου σε εκείνη τη θέση μέσα στο αρχείο.',
    added: [
      {
        en: 'The character card on Captain Coverage now shows a greyed-out crown for a character that has no Captain Ability, and resting on it says "This character has no Captain Ability, so it cannot lead." About one character in thirteen is in that state, and until now the corner was simply empty.',
        el: 'Η κάρτα χαρακτήρα στο Captain Coverage δείχνει πλέον γκριζαρισμένο στέμμα για χαρακτήρα που δεν έχει Captain Ability, και πάνω του γράφει «Αυτός ο χαρακτήρας δεν έχει Captain Ability, οπότε δεν μπορεί να γίνει leader.» Περίπου ένας στους δεκατρείς χαρακτήρες είναι σε αυτή την κατάσταση, και μέχρι τώρα η γωνία ήταν απλώς άδεια.',
      },
    ],
    improved: [
      {
        en: 'Fourteen labels on a character\'s own screen are in Greek at last, across the character card and its Support and Super Special sections: "Cooldown", "Targeting", "Pattern", "Stars", "Requirement", "Enhancements", "Notes", "Supported characters", the three Notes labels for Captain, Sailor and Special, and the Reset button at the top.',
        el: 'Δεκατέσσερις ετικέτες στην οθόνη του κάθε χαρακτήρα είναι επιτέλους στα ελληνικά, στην κάρτα χαρακτήρα και στις ενότητες Support και Super Special: «Cooldown», «Targeting», «Pattern», «Stars», «Requirement», «Enhancements», «Notes», «Supported characters», οι τρεις ετικέτες Notes για Captain, Sailor και Special, και το κουμπί Reset στην κορυφή.',
      },
      {
        en: 'The Reset button on the local-edit screen for a character now reads in Greek too, so it matches the other four buttons in the same row instead of being the only English one.',
        el: 'Το κουμπί Reset στην οθόνη τοπικής επεξεργασίας ενός χαρακτήρα διαβάζεται πλέον κι αυτό στα ελληνικά, ώστε να ταιριάζει με τα άλλα τέσσερα κουμπιά της ίδιας σειράς αντί να είναι το μόνο αγγλικό.',
      },
    ],
    fixed: [
      {
        en: 'Every control in the filter bar on Auto Team Builder now waits for the screen to finish loading before it can be pressed. Favorites only, Favorite ships only and Allow any Friend Captain auto-fill sat next to the Guided auto build switch with exactly the problem that switch had fixed - a press during loading was accepted and then quietly thrown away - and so did every other control on the screen.',
        el: 'Κάθε χειριστήριο στη μπάρα φίλτρων του Auto Team Builder περιμένει πλέον να φορτώσει η οθόνη πριν μπορέσει να πατηθεί. Τα Favorites only, Favorite ships only και Allow any Friend Captain auto-fill ήταν δίπλα στον διακόπτη Guided auto build με ακριβώς το πρόβλημα που εκείνος είχε ήδη διορθώσει - ένα πάτημα κατά τη φόρτωση γινόταν δεκτό και μετά πεταγόταν σιωπηλά - όπως και κάθε άλλο χειριστήριο της οθόνης.',
      },
      {
        en: 'Exporting a team from Auto Team Builder with the Friend Captain seat left empty no longer records your Captain in that seat. The downloaded file said the same character held both leader seats while the team slots in it correctly showed the seat empty.',
        el: 'Η εξαγωγή ομάδας από το Auto Team Builder με τη θέση Friend Captain άδεια δεν καταγράφει πια τον Captain σου σε εκείνη τη θέση. Το αρχείο που κατέβαινε έλεγε ότι ο ίδιος χαρακτήρας κρατούσε και τις δύο θέσεις leader, ενώ οι θέσεις της ομάδας μέσα του έδειχναν σωστά τη θέση άδεια.',
      },
    ],
  },
  {
    version: '0.4.4',
    date: '2026-09-08',
    userVisible: true,
    headline: {
      en: 'Four things that quietly went wrong, and now do not',
      el: 'Τέσσερα πράγματα που πήγαιναν στραβά στα κρυφά, και πλέον όχι',
    },
    summaryEn:
      'Four fixes, and none of them announced itself while it was happening. On Captain Coverage the spinner could take over the results list and never leave: press a filter, then walk to another screen and come back, and the list was gone for the rest of the visit. On Auto Team Builder the Guided auto build switch turned itself back off if you flipped it while the screen was still loading - your press was accepted and then thrown away. On Saved Teams, sharing a team on an iPhone or in Safari opened the share sheet and then told you "Copied", which was not true; it now says "Shared". And on Captain Coverage, saving a team with the Friend Captain seat left empty came back with every HP and ATK number doubled, because the empty seat was being stored as a second copy of your Captain - the game does not need a Friend Captain, so an empty seat now counts for nothing. The rest is wording: the favourites switch reads the same on every screen that has one, the results header on Captain Coverage says the count is by your Captain, and six labels that had been left in English are now Greek.',
    summaryEl:
      'Τέσσερις διορθώσεις, και καμία τους δεν φαινόταν την ώρα που συνέβαινε. Στο Captain Coverage το spinner μπορούσε να πάρει τη θέση της λίστας αποτελεσμάτων και να μη φύγει ποτέ: πατούσες ένα φίλτρο, πήγαινες σε άλλη οθόνη και γύριζες, και η λίστα είχε χαθεί για όλη την υπόλοιπη επίσκεψη. Στο Auto Team Builder ο διακόπτης Guided auto build ξανάκλεινε μόνος του αν τον άνοιγες όσο η οθόνη φόρτωνε ακόμη - το πάτημά σου γινόταν δεκτό και μετά πεταγόταν. Στα Saved Teams, το share μιας ομάδας σε iPhone ή Safari άνοιγε το share sheet και μετά σου έλεγε "Copied", που δεν ίσχυε· τώρα λέει "Shared". Και στο Captain Coverage, αν αποθήκευες ομάδα με τη θέση Friend Captain άδεια, γύριζε με όλα τα νούμερα HP και ATK διπλασιασμένα, γιατί η άδεια θέση αποθηκευόταν σαν δεύτερο αντίγραφο του Captain σου - το παιχνίδι δεν χρειάζεται Friend Captain, οπότε μια άδεια θέση δεν μετράει πια καθόλου. Τα υπόλοιπα είναι διατύπωση: ο διακόπτης favorites γράφει το ίδιο σε κάθε οθόνη που τον έχει, η κεφαλίδα αποτελεσμάτων στο Captain Coverage λέει ότι ο αριθμός είναι από τον Captain σου, και έξι ετικέτες που είχαν μείνει στα αγγλικά είναι πλέον ελληνικά.',
    added: [],
    improved: [
      {
        en: 'The favourites switch in the filter bar now reads "Show favorites" on Characters, Rumble Characters and the character picker pop-up too, matching Captain Coverage. It is the same switch everywhere, so it now says the same thing everywhere.',
        el: 'Ο διακόπτης favorites στη μπάρα φίλτρων γράφει πλέον «Δείξε favorites» και στα Characters, στα Rumble Characters και στο αναδυόμενο παράθυρο επιλογής χαρακτήρα, όπως στο Captain Coverage. Είναι ο ίδιος διακόπτης παντού, οπότε λέει πια το ίδιο παντού.',
      },
      {
        en: 'The results header on Captain Coverage now says the boosted count is by your Captain. Each card in the results list shows your Captain and Friend Captain multiplied together, so a single number labelled only "boosted" left it unclear which of the two it meant.',
        el: 'Η κεφαλίδα αποτελεσμάτων στο Captain Coverage λέει πλέον ότι ο αριθμός των ενισχυμένων είναι από τον Captain σου. Κάθε κάρτα στη λίστα αποτελεσμάτων δείχνει τον Captain και τον Friend Captain πολλαπλασιασμένους, οπότε ένας σκέτος αριθμός δεν έλεγε ποιο από τα δύο εννοούσε.',
      },
      {
        en: 'Six labels are in Greek at last: the two headings above the results list and the team panel on Captain Coverage, and the four tier names ("Baseline", "Top tier", "Conditional", "Baseline + Conditional") in the tier filter there and on the character card of a character\'s own screen.',
        el: 'Έξι ετικέτες είναι επιτέλους στα ελληνικά: οι δύο επικεφαλίδες πάνω από τη λίστα αποτελεσμάτων και το πάνελ ομάδας στο Captain Coverage, και τα τέσσερα ονόματα tier («Βασικό», «Κορυφαίο tier», «Υπό συνθήκη», «Βασικό + Υπό συνθήκη») στο φίλτρο tier εκεί και στην κάρτα χαρακτήρα της οθόνης του κάθε χαρακτήρα.',
      },
      {
        en: 'The line under the character box picker on Auto Team Rumble Builder no longer repeats the option you already picked. Choosing "All Rumble characters" used to add "Use every Rumble-capable local character." underneath it, which said nothing the option did not.',
        el: 'Η γραμμή κάτω από τον επιλογέα character box στο Auto Team Rumble Builder δεν επαναλαμβάνει πια την επιλογή που μόλις έκανες. Διαλέγοντας «Όλοι οι Rumble χαρακτήρες» πρόσθετε από κάτω «Χρησιμοποίησε κάθε τοπικό character με Rumble data.», που δεν έλεγε τίποτα που δεν έλεγε ήδη η επιλογή.',
      },
    ],
    fixed: [
      {
        en: 'The results list on Captain Coverage no longer disappears behind a spinner that never goes away. Pressing a filter and then leaving the screen and coming back could leave the loading spinner in place of your results for the rest of the visit.',
        el: 'Η λίστα αποτελεσμάτων στο Captain Coverage δεν εξαφανίζεται πια πίσω από ένα spinner που δεν φεύγει ποτέ. Αν πατούσες ένα φίλτρο και μετά έφευγες από την οθόνη και ξαναγύριζες, το spinner μπορούσε να μείνει στη θέση των αποτελεσμάτων για όλη την υπόλοιπη επίσκεψη.',
      },
      {
        en: 'The Guided auto build switch in the filter bar on Auto Team Builder no longer turns itself back off. Flipping it while the screen was still loading looked like it worked and then quietly undid itself; it now waits until the screen is ready before it can be pressed.',
        el: 'Ο διακόπτης Guided auto build στη μπάρα φίλτρων του Auto Team Builder δεν ξανακλείνει πια μόνος του. Αν τον άνοιγες όσο η οθόνη φόρτωνε ακόμη, φαινόταν να δουλεύει και μετά αναιρούνταν σιωπηλά· τώρα περιμένει να ετοιμαστεί η οθόνη πριν μπορέσει να πατηθεί.',
      },
      {
        en: 'Sharing a team from Saved Teams on an iPhone or in Safari no longer says "Copied" when nothing was copied. The banner said that every time, right above a line telling you the share sheet had opened instead; it now says "Shared".',
        el: 'Το share μιας ομάδας από τα Saved Teams σε iPhone ή Safari δεν λέει πια «Copied» ενώ δεν αντιγράφηκε τίποτα. Το μήνυμα το έλεγε κάθε φορά, ακριβώς πάνω από μια γραμμή που σου έλεγε ότι άνοιξε το share sheet· τώρα λέει «Shared».',
      },
      {
        en: 'Saving a team on Captain Coverage with the Friend Captain seat left empty no longer doubles every HP and ATK number when you load it back. The empty seat was stored as a second copy of your Captain, and the team slots came back with both leader seats filled by the same character.',
        el: 'Η αποθήκευση ομάδας στο Captain Coverage με τη θέση Friend Captain άδεια δεν διπλασιάζει πια κάθε νούμερο HP και ATK όταν την ξαναφορτώνεις. Η άδεια θέση αποθηκευόταν σαν δεύτερο αντίγραφο του Captain σου, και οι θέσεις της ομάδας γύριζαν με τις δύο θέσεις leader γεμάτες από τον ίδιο χαρακτήρα.',
      },
    ],
  },
  {
    version: '0.4.3',
    date: '2026-09-08',
    userVisible: true,
    headline: {
      en: 'Enemy mechanics no longer leave you with no team',
      el: 'Τα Enemy mechanics δεν σε αφήνουν πια χωρίς ομάδα',
    },
    summaryEn:
      'On Auto Team Builder you can describe what the enemy does under "Enemy mechanics". Fourteen of the things you can tick there - Immunity, Orb Boost Down, Block Orbs, Bomb Orbs, Negative Orbs, Orb Shuffle, the five Interrupt entries and the three Trigger ones - do not ask for any ability in return; they are there to describe the fight, not to demand a counter. Ticking any one of them used to return no team at all. Not a smaller team, not a warning - nothing, as though nothing in your box could be built with. Now they leave the team alone: tick one and you get exactly the team you would have got without it. The mechanics that DO ask for a counter, like Bind or Despair, keep working as before and still pull a character who removes them into the team.',
    summaryEl:
      'Στο Auto Team Builder μπορείς να περιγράψεις τι κάνει ο εχθρός στα "Enemy mechanics". Δεκατέσσερα από αυτά που μπορείς να τσεκάρεις εκεί - Immunity, Orb Boost Down, Block Orbs, Bomb Orbs, Negative Orbs, Orb Shuffle, τα πέντε Interrupt και τα τρία Trigger - δεν ζητούν κανένα ability· υπάρχουν για να περιγράψουν τη μάχη, όχι για να απαιτήσουν αντίμετρο. Αν τσέκαρες έστω ένα από αυτά, δεν έπαιρνες καμία ομάδα. Ούτε μικρότερη ομάδα, ούτε προειδοποίηση - τίποτα, σαν να μην μπορούσε να χτιστεί τίποτα από το box σου. Πλέον αφήνουν την ομάδα ήσυχη: τσεκάρεις ένα και παίρνεις ακριβώς την ομάδα που θα έπαιρνες και χωρίς αυτό. Όσα ζητούν όντως αντίμετρο, όπως το Bind ή το Despair, δουλεύουν όπως πριν και φέρνουν στην ομάδα χαρακτήρα που τα αφαιρεί.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Ticking a mechanic under "Enemy mechanics" on Auto Team Builder that asks for no ability - Immunity, Block Orbs and Orb Shuffle among fourteen of them - no longer returns an empty result. The team you get is the one you would have got without ticking it.',
        el: 'Αν τσεκάρεις στα "Enemy mechanics" του Auto Team Builder ένα mechanic που δεν ζητά κανένα ability - Immunity, Block Orbs και Orb Shuffle ανάμεσα σε δεκατέσσερα - δεν παίρνεις πια άδειο αποτέλεσμα. Η ομάδα που βγαίνει είναι αυτή που θα έβγαινε και χωρίς αυτό.',
      },
    ],
  },
  {
    version: '0.4.2',
    date: '2026-09-08',
    userVisible: true,
    headline: {
      en: 'Ability requirements stop vanishing when you set Enemy mechanics',
      el: 'Τα Ability requirements δεν χάνονται πια όταν βάζεις Enemy mechanics',
    },
    summaryEn:
      'On Auto Team Builder you can ask for specific abilities under "Ability requirements", and separately describe what the enemy does under "Enemy mechanics". Used together, the first was thrown away. The moment anything sat under Enemy mechanics, the abilities you had asked for stopped counting as requirements at all: the team came back without them, and the "Final team report" listed nothing as given up - so there was no sign on the screen that anything had been dropped. Both are honoured now. Ask for an ability and describe the enemy in the same build and the team has to satisfy both, exactly as it does when you use either one on its own. Nothing else about how teams are chosen has changed.',
    summaryEl:
      'Στο Auto Team Builder μπορείς να ζητήσεις συγκεκριμένα abilities στα "Ability requirements", και ξεχωριστά να περιγράψεις τι κάνει ο εχθρός στα "Enemy mechanics". Μαζί, το πρώτο πεταγόταν. Από τη στιγμή που υπήρχε οτιδήποτε στα Enemy mechanics, τα abilities που είχες ζητήσει έπαυαν να μετράνε ως απαιτήσεις: η ομάδα γύριζε χωρίς αυτά, και το "Τελικό report ομάδας" δεν ανέφερε τίποτα ως υποχώρηση - οπότε δεν φαινόταν πουθενά στην οθόνη ότι κάτι είχε πεταχτεί. Πλέον τηρούνται και τα δύο. Ζήτα ένα ability και περίγραψε τον εχθρό στο ίδιο build, και η ομάδα πρέπει να καλύψει και τα δύο, ακριβώς όπως όταν χρησιμοποιείς μόνο το ένα. Τίποτα άλλο στον τρόπο που επιλέγονται οι ομάδες δεν άλλαξε.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The "Ability requirements" you set on Auto Team Builder are no longer dropped when "Enemy mechanics" are set as well. Before, adding a single enemy mechanic silently cancelled every ability you had asked for.',
        el: 'Τα "Ability requirements" που βάζεις στο Auto Team Builder δεν πετιούνται πια όταν έχεις βάλει και "Enemy mechanics". Πριν, ένα και μόνο enemy mechanic ακύρωνε σιωπηλά κάθε ability που είχες ζητήσει.',
      },
      {
        en: 'The "Final team report" on Auto Team Builder was silent about it, because as far as the builder was concerned the requirement had never been asked for. A requirement that is given up is reported there; one that is honoured is not dropped in the first place.',
        el: 'Το "Τελικό report ομάδας" στο Auto Team Builder δεν έλεγε τίποτα γι\' αυτό, γιατί για τον builder η απαίτηση δεν είχε ζητηθεί ποτέ. Μια απαίτηση που εγκαταλείπεται αναφέρεται εκεί· μια που τηρείται δεν πετιέται εξαρχής.',
      },
    ],
  },
  {
    version: '0.4.1',
    date: '2026-09-07',
    userVisible: true,
    headline: {
      en: 'Auto Team Builder stops saying it gave up a rule it kept',
      el: 'Το Auto Team Builder δεν λέει πια ότι άφησε έναν κανόνα που τελικά τήρησε',
    },
    summaryEn:
      'You build a team in Auto Team Builder, scroll to the "Final team report", and a row is marked Relaxed: "Team does not fully pass Captain Ability tier coverage" - on a team that covers every tier you asked for. It was reporting compromises Auto Team Builder never actually made. While it searches it can set a rule aside to see more teams; if the team it found kept that rule anyway, the row still marked it Relaxed. Four rows did this: Captain Ability tier coverage, Leader Super Type/Class scope, and the Super Special criteria and Super Tandem criteria rows, which also named characters whose criteria the team had met. All four now come from the team that came out: a row is marked Relaxed only when your team really does set that rule aside. The teams are unchanged - the same Captain, Friend Captain and subs. Only what the report said about them was wrong.',
    summaryEl:
      'Φτιάχνεις ομάδα στο Auto Team Builder, κατεβαίνεις στο "Τελικό report ομάδας", και μια γραμμή είναι σημειωμένη ως Relaxed: "Η ομάδα δεν περνάει πλήρως το Captain Ability tier coverage" - σε ομάδα που καλύπτει κάθε tier που ζήτησες. Το report χρέωνε στο Auto Team Builder υποχωρήσεις που ποτέ δεν έγιναν. Όσο ψάχνει, μπορεί να βάλει έναν κανόνα στην άκρη για να δει περισσότερες ομάδες. Αν η ομάδα που έβγαινε τον τηρούσε έτσι κι αλλιώς, η γραμμή τον έδειχνε ως Relaxed. Τέσσερις γραμμές το έκαναν: το Captain Ability tier coverage, το Leader Super Type/Class scope, και οι γραμμές για τα Super Special criteria και τα Super Tandem criteria, που ανέφεραν και χαρακτήρες των οποίων τα criteria τελικά καλύπτονταν. Και οι τέσσερις προκύπτουν πλέον από την ομάδα που βγήκε: μια γραμμή βγαίνει Relaxed μόνο όταν η ομάδα σου αφήνει πραγματικά τον κανόνα στην άκρη. Οι ομάδες δεν άλλαξαν - ίδιος Captain, ίδιος Friend Captain, ίδια subs. Λάθος ήταν μόνο αυτό που έλεγε το report για αυτές.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The "Final team report" in Auto Team Builder no longer marks Captain Ability tier coverage as Relaxed on a team that covers it. Where you used to read "Team does not fully pass Captain Ability tier coverage" with nothing missing, the row now reads "Team fully passes Captain Ability tier coverage".',
        el: 'Το "Τελικό report ομάδας" στο Auto Team Builder δεν δείχνει πια ως Relaxed το Captain Ability tier coverage σε ομάδα που το καλύπτει. Εκεί που διάβαζες "Η ομάδα δεν περνάει πλήρως το Captain Ability tier coverage" χωρίς να λείπει τίποτα, η γραμμή γράφει πλέον "Η ομάδα περνάει πλήρως το Captain Ability tier coverage".',
      },
      {
        en: 'The Super Special criteria and Super Tandem criteria rows no longer name characters whose criteria your team actually met, and Leader Super Type/Class scope is no longer marked Relaxed on a team that follows it. A character or a rule shows up there only when the finished team really does set it aside.',
        el: 'Οι γραμμές για τα Super Special criteria και τα Super Tandem criteria δεν αναφέρουν πια χαρακτήρες των οποίων τα criteria κάλυπτε τελικά η ομάδα σου, και το Leader Super Type/Class scope δεν βγαίνει πια Relaxed σε ομάδα που το ακολουθεί. Ένας χαρακτήρας ή ένας κανόνας μπαίνει εκεί μόνο όταν η τελική ομάδα όντως τον αφήνει στην άκρη.',
      },
    ],
  },
  {
    version: '0.4.0',
    date: '2026-09-06',
    userVisible: true,
    headline: {
      en: 'Captain Coverage keeps moving while it filters',
      el: 'Το Captain Coverage δεν σταματάει πια όσο φιλτράρει',
    },
    summaryEn:
      "The last release stopped Captain Coverage from looking frozen: press a filter and the results clear, a spinner and a progress bar appear, and the new list arrives. What it could not do was keep the page alive while that was happening - the work still ran on the same thread that draws the screen, so for that moment the spinner did not actually spin and anything you tapped waited its turn. That work has now moved off the screen's thread entirely. The page stays responsive from the moment you press a filter until the results come back: the spinner turns, the progress bar moves, and you can scroll or open the menu while it finishes. Building the cards themselves also got cheaper, because only the ones you can actually see are built now instead of all 4,614 - so adding a character to your crew no longer rebuilds the whole list, and paging through results stays where you left it. If your browser is an old one that cannot do this, nothing breaks: the same work simply runs the way it did before. Nothing you see on the page has changed - the same characters, the same order, the same numbers on every card.",
    summaryEl:
      'Η προηγούμενη έκδοση σταμάτησε το Captain Coverage να δείχνει παγωμένο: πατάς φίλτρο, τα αποτελέσματα αδειάζουν, εμφανίζεται spinner και μπάρα προόδου, και έρχεται η νέα λίστα. Αυτό που δεν μπορούσε να κάνει ήταν να κρατήσει τη σελίδα ζωντανή όσο γινόταν αυτό - η δουλειά έτρεχε στο ίδιο νήμα που ζωγραφίζει την οθόνη, οπότε εκείνη τη στιγμή το spinner δεν γύριζε στην πραγματικότητα και ό,τι πατούσες περίμενε τη σειρά του. Αυτή η δουλειά έφυγε πλέον εντελώς από το νήμα της οθόνης. Η σελίδα παραμένει ζωντανή από τη στιγμή που πατάς το φίλτρο μέχρι να γυρίσουν τα αποτελέσματα: το spinner γυρίζει, η μπάρα κινείται, και μπορείς να κάνεις scroll ή να ανοίξεις το μενού όσο τελειώνει. Έγινε φθηνότερο και το χτίσιμο των ίδιων των καρτών, γιατί πλέον φτιάχνονται μόνο όσες βλέπεις αντί και για τους 4.614 - οπότε το να βάλεις έναν χαρακτήρα στο crew δεν ξαναχτίζει όλη τη λίστα, και η θέση σου στα αποτελέσματα μένει εκεί που την άφησες. Αν ο browser σου είναι παλιός και δεν το υποστηρίζει, δεν χαλάει τίποτα: η ίδια δουλειά απλώς τρέχει όπως πριν. Τίποτα από όσα βλέπεις δεν άλλαξε - ίδιοι χαρακτήρες, ίδια σειρά, ίδια νούμερα σε κάθε κάρτα.',
    added: [],
    improved: [
      {
        en: 'Captain Coverage now filters without holding up the screen. The spinner turns, the progress bar moves, and scrolling or opening the menu still works while the new list is being worked out.',
        el: 'Το Captain Coverage φιλτράρει πλέον χωρίς να κρατά την οθόνη. Το spinner γυρίζει, η μπάρα προόδου κινείται, και το scroll ή το άνοιγμα του μενού δουλεύουν όσο ετοιμάζεται η νέα λίστα.',
      },
      {
        en: 'Only the character cards you can actually see are built, instead of all of them. Adding a character to your crew no longer rebuilds the entire list, and your place in a long list of results is kept.',
        el: 'Φτιάχνονται μόνο οι κάρτες χαρακτήρων που βλέπεις, αντί για όλες. Το να βάλεις έναν χαρακτήρα στο crew δεν ξαναχτίζει πια ολόκληρη τη λίστα, και η θέση σου σε μια μεγάλη λίστα αποτελεσμάτων διατηρείται.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.3.0',
    date: '2026-09-06',
    userVisible: true,
    headline: {
      en: 'Captain Coverage stops freezing, and the character card gets its corners back',
      el: 'Το Captain Coverage δεν παγώνει πια, και η κάρτα χαρακτήρα παίρνει πίσω τις γωνίες της',
    },
    summaryEn:
      "Captain Coverage used to lock up for several seconds the moment you touched the favorites switch with a big favorites list - no spinner, nothing moving, just a page that looked broken. It does not do that any more. The results now clear straight away and you get a spinner, a progress bar and a line telling you what is being applied, and underneath it the page does far less work than it used to: the Captain's ability was being re-read from scratch once for every character in the list, thousands of times over, and it is now read once. The same loading line appears when you press Filter in the ability and character tag pop-ups, which now close the moment you press it. Those pop-ups also lost their Cancel button - the X at the top already did the same thing - and the button that used to say Save now says Filter and sits in the middle. On the cards themselves, the HP and ATK numbers finally count your Friend Captain: if both leaders boost HP by 1.5x you now read 2.25x, which is what the game actually gives you, instead of only your own Captain's 1.5x. Add to team is now a round button in the bottom-right corner of the portrait, matching the crown in the top-right, and the cost sits in the bottom-left - press it and it still tells you it is the cost. The long intro block at the top of the page is gone; the number of Captains among your results moved down next to the result count, where it now follows your filters instead of always saying the same thing. Clear no longer shoves the filter button down the page when it appears. And if you close the install banner with its X, it stays closed - on every page, on every visit, whether or not you ever install the app.",
    summaryEl:
      'Το Captain Coverage κόλλαγε για αρκετά δευτερόλεπτα μόλις άγγιζες τον διακόπτη των favorites με μεγάλη λίστα favorites - χωρίς spinner, χωρίς τίποτα να κινείται, μια σελίδα που έμοιαζε χαλασμένη. Δεν το κάνει πια. Τα αποτελέσματα αδειάζουν αμέσως και βλέπεις spinner, μπάρα προόδου και μια γραμμή που λέει τι εφαρμόζεται· από κάτω η σελίδα κάνει πολύ λιγότερη δουλειά από πριν, αφού το Captain Ability ξαναδιαβαζόταν από την αρχή για κάθε χαρακτήρα της λίστας, χιλιάδες φορές, ενώ τώρα διαβάζεται μία. Η ίδια γραμμή φόρτωσης εμφανίζεται όταν πατάς Filter στα pop-up για ability και character tags, τα οποία πλέον κλείνουν αμέσως μόλις το πατήσεις. Αυτά τα pop-up έχασαν και το κουμπί Cancel - το X πάνω δεξιά έκανε ήδη το ίδιο - ενώ το κουμπί που έγραφε Save τώρα γράφει Filter και κάθεται στο κέντρο. Στις ίδιες τις κάρτες, τα νούμερα HP και ATK μετράνε επιτέλους και τον Friend Captain: αν και οι δύο leaders ανεβάζουν το HP κατά 1.5x, τώρα διαβάζεις 2.25x, δηλαδή αυτό που σου δίνει πραγματικά το παιχνίδι, αντί μόνο για το 1.5x του δικού σου Captain. Το Add to team έγινε στρογγυλό κουμπί κάτω δεξιά στην εικόνα του χαρακτήρα, ίδιο με το crown πάνω δεξιά, και το cost κάθεται κάτω αριστερά - πάτα το και σου λέει ακόμη ότι είναι το cost. Το μεγάλο εισαγωγικό μπλοκ στην κορυφή της σελίδας έφυγε· ο αριθμός των Captains μέσα στα αποτελέσματά σου μετακόμισε δίπλα στον αριθμό των αποτελεσμάτων, όπου πλέον ακολουθεί τα φίλτρα σου αντί να λέει πάντα το ίδιο. Το Clear δεν σπρώχνει πια το κουμπί του φίλτρου προς τα κάτω όταν εμφανίζεται. Και αν κλείσεις το banner εγκατάστασης με το X του, μένει κλειστό - σε κάθε σελίδα, σε κάθε επίσκεψη, είτε εγκαταστήσεις την εφαρμογή είτε όχι.',
    added: [
      {
        en: 'Captain Coverage now shows a spinner, a progress bar and a line saying what is being applied while it rebuilds the character results, instead of leaving you with a page that will not respond.',
        el: 'Το Captain Coverage δείχνει πλέον spinner, μπάρα προόδου και μια γραμμή που λέει τι εφαρμόζεται όσο ξαναχτίζει τα αποτελέσματα, αντί να σε αφήνει με μια σελίδα που δεν αποκρίνεται.',
      },
      {
        en: 'The results header now tells you how many of the matching characters can be a Captain, and that count follows your filters.',
        el: 'Η επικεφαλίδα των αποτελεσμάτων λέει πλέον πόσοι από τους χαρακτήρες που ταιριάζουν μπορούν να μπουν Captain, και ο αριθμός ακολουθεί τα φίλτρα σου.',
      },
      {
        en: 'Add to team is now a round button in the bottom-right corner of the portrait, matching the crown, and it still drops the character straight into the first free sub slot.',
        el: 'Το Add to team είναι πλέον στρογγυλό κουμπί κάτω δεξιά στην εικόνα του χαρακτήρα, ίδιο με το crown, και εξακολουθεί να βάζει τον χαρακτήρα κατευθείαν στην πρώτη ελεύθερη θέση sub.',
      },
    ],
    improved: [
      {
        en: 'The ability and character tag pop-ups now close the moment you press Filter. That button was called Save, it sits in the middle now, and Cancel is gone because the X at the top always did the same thing.',
        el: 'Τα pop-up για ability και character tags κλείνουν πλέον μόλις πατήσεις Filter. Το κουμπί λεγόταν Save, τώρα κάθεται στο κέντρο, και το Cancel έφυγε γιατί το X στην κορυφή έκανε ανέκαθεν το ίδιο.',
      },
      {
        en: "The intro block at the top of Captain Coverage is gone, along with a line under the character box filter that only repeated the option's own name. Both took up space without answering anything.",
        el: 'Το εισαγωγικό μπλοκ στην κορυφή του Captain Coverage έφυγε, μαζί με μια γραμμή κάτω από το φίλτρο character box που απλώς επαναλάμβανε το όνομα της επιλογής. Και τα δύο έπιαναν χώρο χωρίς να απαντούν σε τίποτα.',
      },
      {
        en: 'The cost moved onto the character portrait, bottom-left. Pressing the number still tells you it is the cost.',
        el: 'Το cost μετακόμισε πάνω στην εικόνα του χαρακτήρα, κάτω αριστερά. Πατώντας τον αριθμό σου λέει ακόμη ότι είναι το cost.',
      },
    ],
    fixed: [
      {
        en: 'Turning the favorites filter on or off no longer freezes Captain Coverage for seconds with a large favorites list.',
        el: 'Το άνοιγμα ή κλείσιμο του φίλτρου favorites δεν παγώνει πια το Captain Coverage για δευτερόλεπτα με μεγάλη λίστα favorites.',
      },
      {
        en: 'The HP and ATK numbers on each card now count your Friend Captain as well as your Captain. Two leaders that each boost HP by 1.5x read 2.25x, the way the game combines them, instead of showing only one leader.',
        el: 'Τα νούμερα HP και ATK σε κάθε κάρτα μετράνε πλέον και τον Friend Captain μαζί με τον Captain. Δύο leaders που ανεβάζουν ο καθένας το HP κατά 1.5x δίνουν 2.25x, όπως τα συνδυάζει το παιχνίδι, αντί να φαίνεται μόνο ο ένας.',
      },
      {
        en: 'The Clear link no longer pushes the filter button down the page when it appears, on Captain Coverage and on every other screen that shows one.',
        el: 'Ο σύνδεσμος Clear δεν σπρώχνει πια το κουμπί του φίλτρου προς τα κάτω όταν εμφανίζεται, στο Captain Coverage και σε κάθε άλλη οθόνη που το δείχνει.',
      },
      {
        en: 'Closing the install banner with its X now keeps it closed for good, on every page and every visit, even if you never install the app.',
        el: 'Κλείνοντας το banner εγκατάστασης με το X του, μένει πλέον κλειστό οριστικά, σε κάθε σελίδα και κάθε επίσκεψη, ακόμη κι αν δεν εγκαταστήσεις ποτέ την εφαρμογή.',
      },
    ],
  },
  {
    version: '0.2.10',
    date: '2026-09-05',
    userVisible: true,
    headline: {
      en: 'Tier conditions mostly in Greek, and shorter crew lines',
      el: 'Οι προϋποθέσεις tier κυρίως στα ελληνικά, και πιο σύντομες γραμμές crew',
    },
    summaryEn:
      'Open a Captain Ability tier and the small lines under it - the ones telling you what your crew, the battlefield or the turn has to look like before that tier fires - are shorter and worded the same way every time. A crew requirement used to repeat the game\'s own sentence, so you read "Team: you have 5 or more Slashers characters in your crew"; it now reads "Team: crew has 5+ Slasher". Where the game wants one character of each of the things it lists, that line says "crew has one of each" and names them, instead of a number, because a number there would ask for something else entirely. And three lines in the whole app spelled a low-HP trigger as "HP is 50% or below" where every other character already said "HP is below 50%"; they all read the same way now. If you play in Greek, those lines are no longer stranded in English under a Greek heading: every one of them now opens in Greek, and 960 of the 1172 lines in the app read as Greek from start to finish. The remaining 212 - nearly all of them short orb conditions like "if they have a [WANO] orb" - keep the game\'s own English after the Greek opening. [DEX], Fighter, [Straw Hat Pirates], Captain and Action Special stay in English wherever they appear, on purpose, because that is what players call them. All of this shows up in the tier help pop-up on Captain Coverage, on a character\'s own page, and in the team coverage box on Manual Team Builder, Auto Team Builder and Saved Teams. The character list is unchanged.',
    summaryEl:
      'Άνοιξε ένα tier του Captain Ability και θα δεις τις μικρές γραμμές από κάτω - αυτές που λένε πώς πρέπει να είναι η ομάδα σου, το πεδίο μάχης ή ο γύρος για να ενεργοποιηθεί το tier - πιο σύντομες και με την ίδια διατύπωση κάθε φορά. Η προϋπόθεση για το crew επαναλάμβανε την ίδια την πρόταση του παιχνιδιού: εκεί που έγραφε «Team: you have 5 or more Slashers characters in your crew», τώρα διαβάζεις «Ομάδα: περιλαμβάνει 5+ Slasher». Όταν το παιχνίδι θέλει έναν χαρακτήρα από κάθε κατηγορία που απαριθμεί, η γραμμή γράφει «περιλαμβάνει έναν χαρακτήρα από κάθε» και τις ονομάζει, αντί για αριθμό - ένας αριθμός εκεί θα ζητούσε κάτι εντελώς άλλο. Και τρεις γραμμές σε όλη την εφαρμογή έγραφαν το χαμηλό HP ως «HP is 50% or below» ενώ όλοι οι υπόλοιποι χαρακτήρες έλεγαν ήδη «HP is below 50%»· τώρα γράφονται όλες ίδια. Αν παίζεις στα ελληνικά, αυτές οι γραμμές δεν μένουν πια στα αγγλικά κάτω από ελληνική επικεφαλίδα: όλες ξεκινούν πλέον στα ελληνικά - Ομάδα, Ενεργοποίηση, Πεδίο μάχης, Μορφή - και οι 960 από τις 1172 γραμμές της εφαρμογής διαβάζονται ελληνικά από την αρχή ως το τέλος. Οι υπόλοιπες 212, σχεδόν όλες σύντομες συνθήκες για orbs όπως «if they have a [WANO] orb», κρατούν το αγγλικό κείμενο του παιχνιδιού μετά την ελληνική αρχή. Τα [DEX], Fighter, [Straw Hat Pirates], Captain και Action Special μένουν αγγλικά όπου κι αν εμφανίζονται, σκόπιμα, γιατί έτσι τα λένε οι παίκτες. Όλα αυτά φαίνονται στο αναδυόμενο παράθυρο βοήθειας του tier στο Captain Coverage, στη σελίδα του ίδιου του χαρακτήρα και στο πλαίσιο κάλυψης team σε Manual Team Builder, Auto Team Builder και Saved Teams. Η λίστα των χαρακτήρων δεν άλλαξε.',
    added: [],
    improved: [
      {
        en: "In Greek, the condition lines under a Captain Ability tier now read in Greek. Every one of the 1172 lines opens in Greek and 960 read in Greek all the way through; the remaining 212 keep the game's own English after the Greek opening. Type, class and tag names, along with Captain and Action Special, stay in English on purpose.",
        el: 'Στα ελληνικά, οι γραμμές με τις προϋποθέσεις κάτω από ένα tier του Captain Ability διαβάζονται πλέον στα ελληνικά. Και οι 1172 γραμμές ξεκινούν ελληνικά και οι 960 διαβάζονται ελληνικά ως το τέλος· οι υπόλοιπες 212 κρατούν το αγγλικό κείμενο του παιχνιδιού μετά την ελληνική αρχή. Τα ονόματα type, class και tags, όπως και τα Captain και Action Special, μένουν σκόπιμα στα αγγλικά.',
      },
      {
        en: 'A tier\'s crew requirement is now written the same short way everywhere, in both languages: "you have 5 or more Slashers characters in your crew" now reads "crew has 5+ Slasher".',
        el: 'Η προϋπόθεση για το crew ενός tier γράφεται πλέον με τον ίδιο σύντομο τρόπο παντού, και στις δύο γλώσσες: εκεί που έγραφε «you have 5 or more Slashers characters in your crew», τώρα διαβάζεις «Ομάδα: περιλαμβάνει 5+ Slasher».',
      },
      {
        en: 'When a tier asks for one character of each of the types or classes it lists, it now says so and names them, instead of giving a number - because a number there would describe a different requirement.',
        el: 'Όταν ένα tier ζητά έναν χαρακτήρα από κάθε type ή class που απαριθμεί, το γράφει πλέον ρητά και τα ονομάζει, αντί να δίνει αριθμό - γιατί ένας αριθμός εκεί θα περιέγραφε άλλη απαίτηση.',
      },
    ],
    fixed: [
      {
        en: 'Three lines in the whole app spelled a low-HP trigger as "HP is 50% or below" where every other character already said "HP is below 50%". They all read the same way now, in both languages.',
        el: 'Τρεις γραμμές σε όλη την εφαρμογή έγραφαν το χαμηλό HP ως «HP is 50% or below», ενώ όλοι οι υπόλοιποι χαρακτήρες έλεγαν ήδη «HP is below 50%». Τώρα γράφονται όλες ίδια, και στις δύο γλώσσες.',
      },
    ],
  },
  {
    version: '0.2.9',
    date: '2026-09-05',
    userVisible: false,
    headline: {
      en: 'Nothing new on any screen',
      el: 'Τίποτα καινούριο σε καμία οθόνη',
    },
    summaryEn:
      'Nothing changed for you in this release. The one fix in it went into a report only we look at when we tidy up our own work - it was listing something that was not there - and that report never runs on your phone or in your browser. Every screen, every filter, your teams and your saved data behave exactly as they did before, and the character list is unchanged. We are writing it down anyway: a version number missing from this list would look like a release we decided not to explain.',
    summaryEl:
      "Τίποτα δεν άλλαξε για σένα σε αυτή την έκδοση. Η μοναδική διόρθωση αφορά μια αναφορά που κοιτάμε μόνο εμείς όταν συμμαζεύουμε τη δουλειά μας - εμφάνιζε κάτι που δεν υπήρχε - και αυτή η αναφορά δεν τρέχει ποτέ στο κινητό σου ούτε στον browser σου. Κάθε οθόνη, κάθε φίλτρο, τα teams σου και τα αποθηκευμένα σου δουλεύουν ακριβώς όπως πριν, και η λίστα των χαρακτήρων είναι ίδια. Το γράφουμε παρ' όλα αυτά: ένας αριθμός έκδοσης που θα έλειπε από τη λίστα θα έμοιαζε με έκδοση που επιλέξαμε να μην εξηγήσουμε.",
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.2.8',
    date: '2026-09-05',
    userVisible: true,
    headline: {
      en: 'Filter pop-ups you can actually read',
      el: 'Παράθυρα φίλτρων που διαβάζονται',
    },
    summaryEn:
      "Most of this release is about the two pop-ups you open to build a filter, and the screens that were still showing them badly. In the ability filter pop-up on Characters, Character Boxes, Manual Team Builder, Crew Forge and Saved Enemies, long ability names now wrap onto as many lines as they need instead of being cut off mid-word, and the same is now true of long tag names in the character tag pop-up everywhere. Hold a phone sideways, or use a short browser window, and both now fill the screen and drop the text at the top, so the list you came to scroll finally has room. Two of the small controls that were under the minimum tap size are not any more. On Characters, a character's Cost is now printed on the card itself in List view. And if you play in Greek, the short line saying who a Captain Ability tier applies to reads in Greek at last. One thing to know before you open the ability filter on those five screens: the count under each ability now starts hidden behind a button at the top of the pop-up, every time you open it, and in the Captain section it now counts only the characters who have that ability on their Captain - so it will read lower than it used to. The old number was the wrong one. Which characters a filter returns has not changed anywhere.",
    summaryEl:
      'Το μεγαλύτερο μέρος αυτής της έκδοσης αφορά τα δύο παράθυρα που ανοίγεις για να φτιάξεις φίλτρο, και τις οθόνες που τα έδειχναν ακόμη άσχημα. Στο παράθυρο φίλτρου ικανοτήτων σε Characters, Character Boxes, Manual Team Builder, Crew Forge και Saved Enemies, τα μεγάλα ονόματα ικανοτήτων αναδιπλώνονται πλέον σε όσες γραμμές χρειάζονται αντί να κόβονται στη μέση της λέξης - και το ίδιο ισχύει τώρα για τα μεγάλα ονόματα tags στο παράθυρο των character tags, παντού. Με το κινητό στο πλάι, ή σε κοντό παράθυρο browser, και τα δύο πιάνουν πλέον όλη την οθόνη και αφήνουν έξω το κείμενο στην κορυφή, ώστε η λίστα που ήρθες να κυλήσεις να έχει επιτέλους χώρο. Δύο από τα μικρά κουμπάκια που ήταν κάτω από το ελάχιστο μέγεθος πατήματος δεν είναι πια. Στα Characters, το Κόστος ενός χαρακτήρα τυπώνεται πλέον πάνω στην ίδια την κάρτα, στην προβολή λίστας. Και αν παίζεις στα ελληνικά, η σύντομη γραμμή που λέει σε ποιους ισχύει ένα tier του Captain Ability διαβάζεται επιτέλους στα ελληνικά. Ένα που αξίζει να ξέρεις πριν ανοίξεις το φίλτρο ικανοτήτων σε εκείνες τις πέντε οθόνες: ο αριθμός κάτω από κάθε ικανότητα ξεκινά τώρα κρυμμένος πίσω από ένα κουμπί στην κορυφή του παραθύρου, κάθε φορά που το ανοίγεις, και στην ενότητα Captain μετράει πλέον μόνο τους χαρακτήρες που την έχουν ως Captain Ability - οπότε θα δείχνει μικρότερος από πριν. Ο παλιός αριθμός ήταν ο λάθος. Το ποιους χαρακτήρες επιστρέφει ένα φίλτρο δεν άλλαξε πουθενά.',
    added: [
      {
        en: "Characters: a character's Cost is now printed on the card itself, after HP, ATK and RCV. Those numbers only show in List view, so switch out of the compact portrait view the screen opens in to see it.",
        el: 'Characters: το Κόστος ενός χαρακτήρα τυπώνεται πλέον πάνω στην ίδια την κάρτα, μετά τα HP, ATK και RCV. Αυτοί οι αριθμοί φαίνονται μόνο στην προβολή λίστας, οπότε γύρνα από τη συμπαγή προβολή με τις εικόνες που ανοίγει η οθόνη για να το δεις.',
      },
    ],
    improved: [
      {
        en: 'The one-line reminder of how tag groups combine - tags inside one group match with OR, separate groups match with AND - is now repeated inside the tag-picking pop-up, under the description it already had. It used to sit only on the page behind the pop-up, hidden at the moment you were choosing. It shows the state your groups were in when you opened the pop-up, and with the phone sideways it makes way for the tag list. You get it on Characters, Character Boxes, Rumble Characters and Auto Team Rumble Builder, and in the character-picking pop-ups inside Auto Team Builder, Crew Forge and Saved Enemies. Captain Coverage already had it.',
        el: 'Η μονή γραμμή που θυμίζει πώς συνδυάζονται τα groups από tags - τα tags μέσα στο ίδιο group ταιριάζουν με OR, τα διαφορετικά groups με AND - επαναλαμβάνεται τώρα και μέσα στο παράθυρο επιλογής tags, κάτω από την περιγραφή που είχε ήδη. Πριν βρισκόταν μόνο στη σελίδα από πίσω, κρυμμένη τη στιγμή ακριβώς που διάλεγες. Δείχνει την κατάσταση που είχαν τα groups σου όταν άνοιξες το παράθυρο, και με το κινητό στο πλάι κάνει χώρο στη λίστα με τα tags. Τη βλέπεις σε Characters, Character Boxes, Rumble Characters και Auto Team Rumble Builder, και στα παράθυρα επιλογής χαρακτήρα μέσα σε Auto Team Builder, Crew Forge και Saved Enemies. Το Captain Coverage την είχε ήδη.',
      },
      {
        en: 'Characters, Character Boxes, Manual Team Builder, Crew Forge and Saved Enemies: the ability filter pop-up gained the collapsible "How this filter works" explainer that Captain Coverage already had, at the top of the pop-up.',
        el: 'Characters, Character Boxes, Manual Team Builder, Crew Forge και Saved Enemies: το παράθυρο φίλτρου ικανοτήτων απέκτησε την πτυσσόμενη επεξήγηση «Πώς δουλεύει αυτό το φίλτρο» που είχε ήδη το Captain Coverage, στην κορυφή του παραθύρου.',
      },
      {
        en: 'Characters, Character Boxes and Manual Team Builder: in that pop-up, an ability that only counts on your Captain now says so above its name in the list, and in front of it once you add it to a group - so it no longer looks identical to the same ability listed under another section.',
        el: 'Characters, Character Boxes και Manual Team Builder: σε αυτό το παράθυρο, μια ικανότητα που μετράει μόνο στον Captain σου το γράφει πλέον πάνω από το όνομά της στη λίστα, και μπροστά της μόλις τη βάλεις σε group - οπότε δεν μπερδεύεται πια με την ίδια ικανότητα σε άλλη ενότητα.',
      },
      {
        en: 'In the same pop-up, the count of how many characters have each ability now starts hidden behind a show/hide button at the top, where it used to always be on screen. One press brings the numbers back, and it starts hidden again the next time you open the pop-up.',
        el: 'Στο ίδιο παράθυρο, ο αριθμός των χαρακτήρων που έχουν κάθε ικανότητα ξεκινά πλέον κρυμμένος πίσω από ένα κουμπί εμφάνισης στην κορυφή, ενώ πριν ήταν πάντα ορατός. Ένα πάτημα και οι αριθμοί επιστρέφουν, και την επόμενη φορά που θα ανοίξεις το παράθυρο ξεκινούν πάλι κρυμμένοι.',
      },
    ],
    fixed: [
      {
        en: 'Characters, Character Boxes, Manual Team Builder, Crew Forge and Saved Enemies: in the ability filter pop-up, long ability names were cut off mid-word - on a 375px-wide phone, 25 of the 320 names on Characters. They now wrap onto as many lines as they need, and each one lines up from the top of its row. Captain Coverage already looked like this and is unchanged.',
        el: 'Characters, Character Boxes, Manual Team Builder, Crew Forge και Saved Enemies: στο παράθυρο φίλτρου ικανοτήτων, τα μεγάλα ονόματα ικανοτήτων κόβονταν στη μέση της λέξης - σε κινητό πλάτους 375px, 25 από τα 320 ονόματα στα Characters. Τώρα αναδιπλώνονται σε όσες γραμμές χρειάζονται, και το καθένα ευθυγραμμίζεται από την κορυφή της σειράς του. Το Captain Coverage έδειχνε ήδη έτσι και δεν άλλαξε.',
      },
      {
        en: 'The pop-up behind the character tag filter no longer trims long tag names with "..." - they wrap so the whole name is readable. On a phone in landscape it was worse than that: the tag list was squeezed into a strip too thin to use. This covers every screen with that filter.',
        el: 'Το παράθυρο πίσω από το φίλτρο character tags δεν κόβει πια τα μεγάλα ονόματα tags με «...» - αναδιπλώνονται ώστε να διαβάζεται ολόκληρο το όνομα. Με το κινητό στο πλάι ήταν και χειρότερα: η λίστα με τα tags στριμωχνόταν σε μια λωρίδα πολύ λεπτή για να τη χρησιμοποιήσεις. Ισχύει σε κάθε οθόνη που έχει αυτό το φίλτρο.',
      },
      {
        en: 'Some controls inside both pop-ups were under the minimum tap size: the group title, the little x that takes a tag out of a group, the clear button in the search box, and - in the ability pop-up only - the minimum-turns picker beside a chip. They are not any more.',
        el: 'Κάποια κουμπιά μέσα και στα δύο παράθυρα ήταν κάτω από το ελάχιστο μέγεθος πατήματος: ο τίτλος του group, το μικρό x που βγάζει ένα tag από ένα group, το κουμπί καθαρισμού στο πεδίο αναζήτησης, και - μόνο στο παράθυρο ικανοτήτων - ο επιλογέας ελάχιστων γύρων δίπλα σε ένα chip. Δεν είναι πια.',
      },
      {
        en: 'In the ability filter pop-up on those five screens, the count under an ability in the Captain section counted every character who had that ability anywhere, not just the ones who have it on their Captain - which is what the filter was actually matching. It now counts the right ones, so the number will look smaller than you remember.',
        el: 'Στο παράθυρο φίλτρου ικανοτήτων σε εκείνες τις πέντε οθόνες, ο αριθμός κάτω από μια ικανότητα στην ενότητα Captain μετρούσε κάθε χαρακτήρα που την είχε οπουδήποτε, όχι μόνο όσους την έχουν στον Captain τους - που είναι αυτό που στην πραγματικότητα έψαχνε το φίλτρο. Τώρα μετράει τους σωστούς, οπότε ο αριθμός θα φαίνεται μικρότερος από ό,τι τον θυμάσαι.',
      },
      {
        en: 'In Greek, the short line saying who a Captain Ability tier applies to had shipped in English. It now reads in Greek - "όλοι οι χαρακτήρες", "Κόστος 20+" and the rest - on Captain Coverage, on a character\'s own page, and in the team coverage box on Manual Team Builder, Auto Team Builder and Saved Teams. The condition lines under it, and type, class and tag names, stay in English on purpose, because that is how the game itself writes them.',
        el: 'Στα ελληνικά, η σύντομη γραμμή που λέει σε ποιους ισχύει ένα tier του Captain Ability είχε βγει στα αγγλικά. Τώρα διαβάζεται στα ελληνικά - «όλοι οι χαρακτήρες», «Κόστος 20+» και τα λοιπά - στο Captain Coverage, στη σελίδα του ίδιου του χαρακτήρα, και στο πλαίσιο κάλυψης team σε Manual Team Builder, Auto Team Builder και Saved Teams. Οι γραμμές με τις προϋποθέσεις από κάτω, όπως και τα ονόματα type, class και tags, μένουν σκόπιμα στα αγγλικά, γιατί έτσι τα γράφει το ίδιο το παιχνίδι.',
      },
    ],
  },
  {
    version: '0.2.7',
    date: '2026-09-05',
    userVisible: false,
    headline: {
      en: 'Housekeeping only, nothing to see',
      el: 'Μόνο συμμάζεμα, τίποτα να δεις',
    },
    summaryEn:
      'Nothing in this release changed anything you can see or do. Two repairs went in behind the scenes: the step that publishes the website now waits its turn instead of racing another one, which is why a recent update briefly showed you the previous version number even though it had all the newer fixes in it; and a shared part of the filter screens can now be styled per screen, which is groundwork for tidying the filter pop-up on a few pages that still need it. It is listed here so the version numbers do not skip.',
    summaryEl:
      "Τίποτα σε αυτή την έκδοση δεν άλλαξε κάτι που να το βλέπεις ή να το κάνεις. Δύο επιδιορθώσεις έγιναν στο παρασκήνιο: το βήμα που δημοσιεύει τον ιστότοπο περιμένει πλέον τη σειρά του αντί να τρέχει κόντρα σε ένα άλλο - γι' αυτό μια πρόσφατη ενημέρωση σού έδειχνε για λίγο τον προηγούμενο αριθμό έκδοσης παρότι είχε μέσα όλες τις νεότερες διορθώσεις· και ένα κοινό κομμάτι των οθονών με φίλτρα μπορεί τώρα να πάρει στυλ ανά οθόνη, που είναι προεργασία για το συμμάζεμα του παραθύρου φίλτρων σε λίγες σελίδες που το χρειάζονται ακόμη. Μπαίνει στη λίστα μόνο για να μη λείπει αριθμός έκδοσης.",
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.2.6',
    date: '2026-09-05',
    userVisible: true,
    headline: {
      en: 'The stray "null" tooltip is gone',
      el: 'Έφυγε το άσχετο tooltip που έγραφε «null»',
    },
    summaryEn:
      'If you hovered an "Add to team" button on Captain Coverage that was perfectly usable, a little box popped up saying the word "null". That was our mistake, introduced two releases ago while fixing the opposite problem - making the greyed-out version of that button explain itself. The explanation still appears when the button is refusing a character; a button that is not refusing anything now stays quiet, as it always should have. Nothing else you can see has changed.',
    summaryEl:
      'Αν περνούσες το ποντίκι πάνω από ένα «Προσθήκη στο team» στο Captain Coverage που δούλευε κανονικά, εμφανιζόταν ένα κουτάκι που έγραφε τη λέξη «null». Δικό μας λάθος, μπήκε δύο εκδόσεις πριν ενώ διορθώναμε το αντίθετο - να εξηγεί ο εαυτός του το γκριζαρισμένο κουμπί. Η εξήγηση εμφανίζεται ακόμη όταν το κουμπί αρνείται χαρακτήρα· ένα κουμπί που δεν αρνείται τίποτα μένει τώρα σιωπηλό, όπως έπρεπε από την αρχή. Τίποτε άλλο ορατό δεν άλλαξε.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'An "Add to team" button that is not refusing anything no longer shows a tooltip reading "null" when you hover it.',
        el: 'Ένα «Προσθήκη στο team» που δεν αρνείται τίποτα δεν δείχνει πια tooltip με τη λέξη «null» όταν περνάς το ποντίκι.',
      },
    ],
  },
  {
    version: '0.2.5',
    date: '2026-09-04',
    userVisible: true,
    headline: {
      en: 'Captain Coverage reads properly out loud',
      el: 'Το Captain Coverage διαβάζεται σωστά φωναχτά',
    },
    summaryEn:
      'A round of fixes for anyone using Captain Coverage with a screen reader or a keyboard, plus one thing everybody can see. Every result card used to announce the same six words - "Open character details" - so a list of forty cards read as forty identical links; each one now says the character it opens. The six team slots had the same problem and now name their seat: Captain, Friend Captain, Sub 1 and so on. Tabbing through the results no longer jumps backwards: the crown button is painted in a card\'s top corner but used to come last, so focus went to the bottom of a card and then back up to it before moving on. The two filter cards with a switch on them used to tell a screen reader they were the label for that switch, which they never were - only the switch itself ever responded. They stopped claiming it. And the "?" help beside a tier could open a panel that ran off the right edge of the screen if you pressed a "?" on the right-hand side; it now fits the row it belongs to.',
    summaryEl:
      'Ένας γύρος διορθώσεων για όποιον χρησιμοποιεί το Captain Coverage με αναγνώστη οθόνης ή πληκτρολόγιο, συν ένα που το βλέπουν όλοι. Κάθε κάρτα αποτελέσματος ανακοίνωνε τις ίδιες λέξεις - «Άνοιγμα λεπτομερειών χαρακτήρα» - οπότε μια λίστα σαράντα καρτών διαβαζόταν ως σαράντα πανομοιότυποι σύνδεσμοι· τώρα η καθεμία λέει ποιον χαρακτήρα ανοίγει. Τα έξι team slots είχαν το ίδιο πρόβλημα και τώρα λένε τη θέση τους: Captain, Friend Captain, Sub 1 και ούτω καθεξής. Το tab στα αποτελέσματα δεν πηδά πια προς τα πίσω: το κουμπί με το στέμμα ζωγραφίζεται στην πάνω γωνία της κάρτας αλλά ερχόταν τελευταίο, οπότε το focus πήγαινε στο κάτω μέρος μιας κάρτας και μετά πίσω πάνω της. Οι δύο κάρτες φίλτρων με διακόπτη έλεγαν στον αναγνώστη οθόνης ότι είναι η ετικέτα εκείνου του διακόπτη, κάτι που ποτέ δεν ίσχυε - μόνο ο ίδιος ο διακόπτης αντιδρούσε. Σταμάτησαν να το ισχυρίζονται. Και η βοήθεια «?» δίπλα σε ένα tier μπορούσε να ανοίξει πάνελ που έβγαινε έξω από τη δεξιά άκρη της οθόνης αν πατούσες ένα «?» στα δεξιά· τώρα χωράει στη σειρά που ανήκει.',
    added: [],
    improved: [
      {
        en: 'Each result card now tells a screen reader which character it opens, instead of every card in the list saying the same thing.',
        el: 'Κάθε κάρτα αποτελέσματος λέει τώρα στον αναγνώστη οθόνης ποιον χαρακτήρα ανοίγει, αντί να λένε όλες οι κάρτες το ίδιο πράγμα.',
      },
      {
        en: 'The six team slots name their seat - Captain, Friend Captain, Sub 1 and so on - instead of all six reading as the same button.',
        el: 'Τα έξι team slots λένε τη θέση τους - Captain, Friend Captain, Sub 1 και ούτω καθεξής - αντί να διαβάζονται και τα έξι ως το ίδιο κουμπί.',
      },
    ],
    fixed: [
      {
        en: 'The "?" tier help no longer runs off the right edge of the screen when you open it from a tier button on the right-hand side.',
        el: 'Η βοήθεια «?» των tiers δεν βγαίνει πια έξω από τη δεξιά άκρη της οθόνης όταν την ανοίγεις από κουμπί tier στα δεξιά.',
      },
      {
        en: 'Tabbing through the results no longer jumps back up to a card you have already passed, because the crown button now comes in the order it is drawn.',
        el: 'Το tab στα αποτελέσματα δεν γυρίζει πια πίσω σε κάρτα που έχεις ήδη προσπεράσει, γιατί το κουμπί με το στέμμα έρχεται τώρα με τη σειρά που ζωγραφίζεται.',
      },
      {
        en: "The two filter cards with a switch on them no longer tell a screen reader that the whole card is the switch's label. Nothing about how they look has changed.",
        el: 'Οι δύο κάρτες φίλτρων με διακόπτη δεν λένε πια στον αναγνώστη οθόνης ότι ολόκληρη η κάρτα είναι η ετικέτα του διακόπτη. Η εμφάνισή τους δεν άλλαξε σε τίποτα.',
      },
    ],
  },
  {
    version: '0.2.4',
    date: '2026-09-04',
    userVisible: true,
    headline: {
      en: 'The greyed-out button really does tell you why now',
      el: 'Το γκρι κουμπί όντως σου λέει τώρα γιατί',
    },
    summaryEn:
      'Last release promised that a greyed-out "Add to team" on Captain Coverage would tell you which of the three reasons it was. It told screen readers, but not you: hovering a greyed-out button gave you nothing, because a disabled button ignores the mouse entirely and the browser never showed the note attached to it. The note now sits just outside the button, so hovering it works. It also no longer replaces the button\'s own name when read aloud, and an enabled button has stopped showing you a tooltip that just repeats what it already says. One more thing from last release: if you typed a max total cost before picking anyone - which is the natural order, since the budget sits above the results - it was still being forgotten when you opened a character and came back. It is kept now, team or no team.',
    summaryEl:
      'Η προηγούμενη έκδοση υποσχέθηκε ότι το γκριζαρισμένο «Προσθήκη στο team» στο Captain Coverage θα σου έλεγε ποιος από τους τρεις λόγους ισχύει. Το έλεγε στους αναγνώστες οθόνης, όχι σε σένα: περνώντας το ποντίκι πάνω από το γκρι κουμπί δεν έβλεπες τίποτα, γιατί ένα ανενεργό κουμπί αγνοεί εντελώς το ποντίκι και ο browser δεν εμφάνιζε ποτέ τη σημείωση που ήταν κολλημένη πάνω του. Η σημείωση μετακόμισε λίγο έξω από το κουμπί, οπότε τώρα δουλεύει. Επίσης δεν αντικαθιστά πια το ίδιο το όνομα του κουμπιού όταν διαβάζεται φωναχτά, και ένα ενεργό κουμπί σταμάτησε να σου δείχνει tooltip που απλώς επαναλάμβανε αυτό που ήδη γράφει. Κάτι ακόμη από την προηγούμενη έκδοση: αν έγραφες μέγιστο συνολικό κόστος πριν διαλέξεις κανέναν - που είναι και η φυσική σειρά, αφού το όριο βρίσκεται πάνω από τα αποτελέσματα - ξεχνιόταν ακόμη όταν άνοιγες έναν χαρακτήρα και επέστρεφες. Τώρα κρατιέται, με ομάδα ή χωρίς.',
    added: [],
    improved: [
      {
        en: 'The reason a greyed-out "Add to team" is refusing a character now also reads aloud together with the button\'s own name, instead of replacing it.',
        el: 'Ο λόγος που το γκριζαρισμένο «Προσθήκη στο team» αρνείται έναν χαρακτήρα διαβάζεται τώρα μαζί με το όνομα του ίδιου του κουμπιού, αντί να το αντικαθιστά.',
      },
    ],
    fixed: [
      {
        en: 'Hovering a greyed-out "Add to team" on Captain Coverage now actually shows why it is refusing. The note was attached to the button itself, and a disabled button ignores the mouse, so it could never appear.',
        el: 'Περνώντας το ποντίκι πάνω από ένα γκριζαρισμένο «Προσθήκη στο team» στο Captain Coverage βλέπεις επιτέλους γιατί αρνείται. Η σημείωση ήταν κολλημένη στο ίδιο το κουμπί, και ένα ανενεργό κουμπί αγνοεί το ποντίκι, οπότε δεν μπορούσε ποτέ να εμφανιστεί.',
      },
      {
        en: 'A button that is not refusing anything has stopped showing a tooltip that just repeated its own label.',
        el: 'Ένα κουμπί που δεν αρνείται τίποτα σταμάτησε να δείχνει tooltip που απλώς επαναλάμβανε την ετικέτα του.',
      },
      {
        en: 'A max total cost typed before you pick any character is kept when you open a character and come back. Only a team with characters in it was being remembered before.',
        el: 'Το μέγιστο συνολικό κόστος που γράφεις πριν διαλέξεις χαρακτήρα κρατιέται όταν ανοίγεις έναν χαρακτήρα και επιστρέφεις. Πριν θυμόταν μόνο ομάδα που είχε ήδη χαρακτήρες.',
      },
      {
        en: 'The "?" tier help and the cost note stay closable with Escape even after you click inside them.',
        el: 'Η βοήθεια «?» των tiers και η σημείωση κόστους κλείνουν με Escape ακόμη κι αφού κάνεις κλικ μέσα τους.',
      },
    ],
  },
  {
    version: '0.2.3',
    date: '2026-09-04',
    userVisible: true,
    headline: {
      en: 'Captain Coverage stops keeping things to itself',
      el: 'Το Captain Coverage σταματά να κρατά πράγματα για τον εαυτό του',
    },
    summaryEn:
      'Five small things on Captain Coverage that were either cut off, forgotten or unexplained. The seat under your Captain said "Friend ..." instead of "Friend Captain", and the cost under each team slot was clipped the same way - both now wrap and show every letter, on a phone and on a wide screen alike, and the seat name is sized to sit under the character name rather than over it. The max total cost you type is remembered when you leave the page and come back, so a restored team no longer quietly refuses characters because the budget it was built against has vanished. When "Add to team" is greyed out it now tells you which of the three reasons it is: the same character is already in the team, no free slot fits it within the budget, or all four sub slots are taken. The "?" help next to each tier closes with Escape, and so does the little cost note on a result card. And jumping to the results from a team slot no longer parks the heading behind the top bar.',
    summaryEl:
      'Πέντε μικρά πράγματα στο Captain Coverage που ήταν είτε κομμένα, είτε ξεχασμένα, είτε ανεξήγητα. Η θέση κάτω από τον Captain έγραφε «Friend ...» αντί για «Friend Captain», και το cost κάτω από κάθε team slot κοβόταν με τον ίδιο τρόπο - τώρα αναδιπλώνονται και τα δύο και φαίνεται κάθε γράμμα, τόσο στο κινητό όσο και σε φαρδιά οθόνη, ενώ το όνομα της θέσης πήρε μέγεθος που το βάζει κάτω από το όνομα του χαρακτήρα αντί για πάνω του. Το μέγιστο συνολικό κόστος που πληκτρολογείς θυμάται όταν φεύγεις από τη σελίδα και επιστρέφεις, οπότε μια ομάδα που επανέρχεται δεν αρνείται πια σιωπηλά χαρακτήρες επειδή χάθηκε το όριο με το οποίο φτιάχτηκε. Όταν το «Προσθήκη στο team» είναι ανενεργό, σου λέει πλέον ποιος από τους τρεις λόγους ισχύει: ο ίδιος χαρακτήρας είναι ήδη στο team, καμία ελεύθερη θέση δεν τον χωράει μέσα στο όριο, ή είναι πιασμένες και οι τέσσερις θέσεις sub. Η βοήθεια «?» δίπλα σε κάθε tier κλείνει με Escape, το ίδιο και η μικρή σημείωση κόστους σε μια κάρτα αποτελέσματος. Και το άλμα στα αποτελέσματα από ένα team slot δεν κρύβει πια τον τίτλο πίσω από την πάνω μπάρα.',
    added: [],
    improved: [
      {
        en: 'The "?" help beside each Captain Ability tier now closes with Escape, as does the cost note that opens from the number on a result card. Both still close on a second press, exactly as before.',
        el: 'Η βοήθεια «?» δίπλα σε κάθε tier του Captain Ability κλείνει τώρα με Escape, όπως και η σημείωση κόστους που ανοίγει από τον αριθμό σε μια κάρτα αποτελέσματος. Και οι δύο κλείνουν ακόμη και με δεύτερο πάτημα, ακριβώς όπως πριν.',
      },
      {
        en: 'A greyed-out "Add to team" now says why: the same character is already in the team, no free slot fits it within the cost budget, or all four sub slots are taken. It used to just go grey for all three.',
        el: 'Το ανενεργό «Προσθήκη στο team» λέει τώρα γιατί: ο ίδιος χαρακτήρας είναι ήδη στο team, καμία ελεύθερη θέση δεν τον χωράει μέσα στο όριο κόστους, ή είναι πιασμένες και οι τέσσερις θέσεις sub. Πριν απλώς γκριζάριζε και για τους τρεις λόγους.',
      },
    ],
    fixed: [
      {
        en: 'The team slot under your Captain reads "Friend Captain" in full again instead of "Friend ...", and the cost under a slot is no longer clipped either. This was never only a phone problem - the slots hit the same narrow width on an 820px or 1024px screen, so it is fixed at every width.',
        el: 'Το team slot κάτω από τον Captain γράφει ξανά ολόκληρο «Friend Captain» αντί για «Friend ...», και ούτε το cost κάτω από ένα slot κόβεται πια. Δεν ήταν ποτέ μόνο θέμα κινητού - τα slots φτάνουν στο ίδιο στενό πλάτος και σε οθόνη 820px ή 1024px, οπότε διορθώθηκε σε κάθε πλάτος.',
      },
      {
        en: 'The max total cost you set is kept when you open a character and come back. Before, the team returned without it, and slots then turned characters away with nothing on screen explaining the limit they were failing.',
        el: 'Το μέγιστο συνολικό κόστος που ορίζεις κρατιέται όταν ανοίγεις έναν χαρακτήρα και επιστρέφεις. Πριν, η ομάδα γύριζε χωρίς αυτό, και μετά τα slots απέρριπταν χαρακτήρες χωρίς τίποτα στην οθόνη να εξηγεί το όριο που δεν περνούσαν.',
      },
      {
        en: 'Tapping a team slot to jump to the results now stops with the results heading in view, instead of scrolling it up behind the top bar.',
        el: 'Το πάτημα ενός team slot για μετάβαση στα αποτελέσματα σταματά τώρα με τον τίτλο των αποτελεσμάτων ορατό, αντί να τον στέλνει πίσω από την πάνω μπάρα.',
      },
      {
        en: 'The seat name in a team slot is no longer printed larger than the character name underneath it.',
        el: 'Το όνομα της θέσης σε ένα team slot δεν τυπώνεται πια μεγαλύτερο από το όνομα του χαρακτήρα από κάτω.',
      },
    ],
  },
  {
    version: '0.2.2',
    date: '2026-09-04',
    userVisible: true,
    headline: {
      en: 'Devil Oars joins the roster',
      el: 'Ο Devil Oars μπαίνει στη λίστα',
    },
    summaryEn:
      "The nightly check of the game's data found one new character and brought it in: Devil Oars, Legend Revived After 500 Years - an INT Powerhouse/Striker at 6 stars, cost 55, out of Thriller Bark. It is already everywhere the app lists characters: search, Characters, Captain Coverage, both team builders and the ability filters, with its Captain Ability, its special and its potentials read and sorted like every other card. Nothing else in the app changed in this release.",
    summaryEl:
      'Ο νυχτερινός έλεγχος των δεδομένων του παιχνιδιού βρήκε έναν καινούριο χαρακτήρα και τον έφερε: τον Devil Oars, Legend Revived After 500 Years - INT Powerhouse/Striker, 6 αστέρια, cost 55, από το Thriller Bark. Βρίσκεται ήδη παντού όπου η εφαρμογή δείχνει χαρακτήρες: στην αναζήτηση, στα Characters, στο Captain Coverage, και στους δύο team builders και στα φίλτρα ικανοτήτων, με το Captain Ability, το special και τα potentials του διαβασμένα και ταξινομημένα όπως κάθε άλλης κάρτας. Τίποτε άλλο δεν άλλαξε σε αυτή την έκδοση.',
    added: [
      {
        en: 'Devil Oars - Legend Revived After 500 Years, a 6-star INT Powerhouse/Striker at cost 55, with its Captain Ability, special, sailor ability, potentials and support all read in - so he turns up in the ability filters and in Captain Coverage the same way every other character does.',
        el: 'Ο Devil Oars - Legend Revived After 500 Years, 6άστερος INT Powerhouse/Striker με cost 55, με το Captain Ability, το special, το sailor ability, τα potentials και το support του διαβασμένα - οπότε εμφανίζεται στα φίλτρα ικανοτήτων και στο Captain Coverage όπως κάθε άλλος χαρακτήρας.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.2.1',
    date: '2026-09-03',
    userVisible: true,
    headline: {
      en: 'The Captain Coverage crown is properly round',
      el: 'Το στέμμα στο Captain Coverage έγινε επιτέλους στρογγυλό',
    },
    summaryEn:
      'The little crown button in the top-right corner of each Captain Coverage result card was not quite round: four pale, see-through triangles poked out past its edge, one at each corner, so it looked like a circle sitting inside a faint square box. Those corners were the shine across the top of the crown, which was being drawn square over a round button. It is a clean circle now, with the shine curving along the round edge. Pressing it still does exactly what it did — it asks whether you want that character as Captain or Friend Captain.',
    summaryEl:
      'Το κουμπί με το στέμμα, πάνω δεξιά σε κάθε κάρτα αποτελεσμάτων του Captain Coverage, δεν ήταν εντελώς στρογγυλό: σε κάθε γωνία ξεπεταγόταν κι από ένα χλωμό, ημιδιάφανο τριγωνάκι, σαν να κάθεται ο κύκλος μέσα σε ένα αχνό τετράγωνο πλαίσιο. Αυτά τα τριγωνάκια ήταν οι γωνίες της γυαλάδας στο πάνω μέρος του στέμματος, που σχεδιαζόταν τετράγωνη πάνω σε στρογγυλό κουμπί. Τώρα ο κύκλος είναι καθαρός και η γυαλάδα ακολουθεί τη στρογγυλή άκρη. Το κουμπί κάνει ακριβώς ό,τι έκανε: το πατάς και σε ρωτάει αν θέλεις τον χαρακτήρα ως Captain ή ως Friend Captain.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'On Captain Coverage, the crown button in the top-right corner of each result card is a clean circle — the four pale see-through triangles that poked out past its corners are gone, and the shine now curves along the round edge instead of squaring off at them.',
        el: 'Στο Captain Coverage, το κουμπί με το στέμμα πάνω δεξιά σε κάθε κάρτα αποτελεσμάτων είναι πλέον καθαρός κύκλος — τα τέσσερα χλωμά ημιδιάφανα τριγωνάκια που ξεπετάγονταν από τις γωνίες του έφυγαν, και η γυαλάδα ακολουθεί τώρα τη στρογγυλή άκρη αντί να αγκωνιάζει.',
      },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-09-03',
    userVisible: true,
    headline: {
      en: 'Every release in the menu, and an update notice that speaks up',
      el: 'Ιστορικό εκδόσεων, και ενημερώσεις που δεν κρύβονται',
    },
    summaryEn:
      "The side menu has a new \"What's new\" item, sitting just above Settings, and it opens the app's whole release history — every version back to the very first, newest first, in plain language in English or Greek. If you have been away a while you can keep scrolling until you reach a version you recognise. The update notice also got honest: if it ever appeared and then vanished a second later with nothing said, that was not the screen glitching — the new version had genuinely failed to download and the app said nothing. It now stays put, tells you the download failed, and retries shortly instead of leaving you waiting up to an hour. And when the app's own background check is the first thing to spot a new version, the notice's Update button now actually works — it used to be greyed out and unpressable.",
    summaryEl:
      'Στο πλαϊνό μενού μπήκε το «Τι νέο υπάρχει», ακριβώς πάνω από τις Ρυθμίσεις, και ανοίγει όλο το ιστορικό εκδόσεων της εφαρμογής — κάθε έκδοση μέχρι την πρώτη, από την πιο πρόσφατη, σε απλά λόγια, στα ελληνικά ή στα αγγλικά. Αν έλειπες καιρό, σκρολάρεις μέχρι να βρεις έκδοση που θυμάσαι. Έγινε πιο ειλικρινής και η ειδοποίηση ενημέρωσης: αν σου εμφανιζόταν και εξαφανιζόταν ένα δευτερόλεπτο μετά χωρίς να πει τίποτα, δεν έφταιγε η οθόνη — η νέα έκδοση είχε όντως αποτύχει να κατέβει και η εφαρμογή δεν σου έλεγε κουβέντα. Τώρα δεν εξαφανίζεται: σου λέει ότι η λήψη απέτυχε και ξαναπροσπαθεί σύντομα, αντί να περιμένεις έως και μία ώρα. Και όταν τη νέα έκδοση την πιάνει πρώτος ο αυτόματος έλεγχος του παρασκηνίου, το κουμπί «Ενημέρωση» δεν μένει πια ανενεργό — πατιέται και κάνει την ενημέρωση.',
    added: [
      {
        en: 'A "What\'s new" item in the side menu, just above Settings. It opens the app\'s full release history — every version, newest first, each with a headline, a short plain-language note, and what was added, improved and fixed.',
        el: 'Το «Τι νέο υπάρχει» στο πλαϊνό μενού, ακριβώς πάνω από τις Ρυθμίσεις. Ανοίγει όλο το ιστορικό εκδόσεων — κάθε έκδοση, από την πιο πρόσφατη, με έναν τίτλο, μια σύντομη περιγραφή σε απλά λόγια και τι προστέθηκε, τι βελτιώθηκε και τι διορθώθηκε.',
      },
      {
        en: 'The history reaches all the way back to the very first release, so you can keep scrolling until you hit a version you recognise. It reads in whichever language the app is set to, English or Greek.',
        el: 'Το ιστορικό φτάνει μέχρι την πρώτη κιόλας έκδοση, οπότε μπορείς να σκρολάρεις μέχρι να βρεις κάτι που θυμάσαι. Διαβάζεται στη γλώσσα που έχεις επιλέξει στην εφαρμογή, ελληνικά ή αγγλικά.',
      },
      {
        en: 'Releases that changed nothing you could see are listed too and say exactly that, rather than being quietly left out of the numbering.',
        el: 'Οι εκδόσεις που δεν άλλαξαν κάτι που να το βλέπεις μπαίνουν κι αυτές στη λίστα και το λένε ξεκάθαρα, αντί να λείπουν και να αφήνουν κενά στην αρίθμηση.',
      },
    ],
    improved: [
      {
        en: 'On a wide screen, the Tier Coverage filter on Captain Coverage now sits beside the Super Types and Classes filters instead of claiming a whole line to itself, so there is less empty space above your results. On a phone its label now sits above its chips instead of being squeezed to one word per line.',
        el: 'Σε μεγάλη οθόνη, το φίλτρο Tier Coverage στο Captain Coverage μπαίνει πλέον δίπλα στα Super Types και Classes, αντί να πιάνει μόνο του μια ολόκληρη γραμμή, οπότε μένει λιγότερο κενό πάνω από τα αποτελέσματα. Στο κινητό, η ετικέτα του μπαίνει πλέον πάνω από τα chips του και δεν κόβεται πια σε μία λέξη ανά γραμμή.',
      },
      {
        en: 'The crown button on a Captain Coverage result card — the one that picks the leader seat — is now a circle instead of a rounded square.',
        el: 'Το κουμπί με το στέμμα στις κάρτες αποτελεσμάτων του Captain Coverage — αυτό που διαλέγει τη θέση του leader — είναι πλέον στρογγυλό, αντί για τετράγωνο με στρογγυλεμένες γωνίες.',
      },
    ],
    fixed: [
      {
        en: 'The notice announcing a new version used to appear and then disappear a few seconds later with nothing said, which read as the screen flickering for no reason. It was not a flicker: the update had genuinely failed to download. The notice now stays put and tells you the download failed and that another attempt is coming. Its Update button stays greyed out while there is genuinely nothing installed to switch to.',
        el: 'Η ειδοποίηση για νέα έκδοση εμφανιζόταν και λίγα δευτερόλεπτα μετά εξαφανιζόταν χωρίς εξήγηση, κάτι που έμοιαζε με τρεμόπαιγμα της οθόνης χωρίς λόγο. Δεν ήταν τρεμόπαιγμα: η ενημέρωση είχε πραγματικά αποτύχει να κατέβει. Τώρα η ειδοποίηση μένει στη θέση της και σου λέει ότι η λήψη απέτυχε και ότι θα γίνει νέα προσπάθεια. Το κουμπί «Ενημέρωση» μένει ανενεργό όσο δεν υπάρχει πραγματικά κάτι εγκατεστημένο για να περάσεις.',
      },
      {
        en: 'After a failed download the app used to sit idle until its next check, up to an hour later. It now tries again a minute later and keeps retrying on a short backoff, so an update you have already been told about usually arrives almost straight away.',
        el: 'Μετά από αποτυχημένη λήψη, η εφαρμογή απλώς περίμενε τον επόμενο έλεγχο, έως και μία ώρα αργότερα. Τώρα ξαναπροσπαθεί μετά από ένα λεπτό και συνεχίζει να προσπαθεί σε σύντομα διαστήματα, οπότε η ενημέρωση για την οποία είχες πάρει ειδοποίηση συνήθως έρχεται σχεδόν αμέσως.',
      },
      {
        en: 'When the app\'s own background check was the first thing to spot a new version, you got the full "update ready" notice with an Update button that was greyed out and could never be pressed — the only way out was Later or refreshing the page yourself. That button now works and installs the update.',
        el: 'Όταν τη νέα έκδοση την εντόπιζε πρώτος ο έλεγχος που τρέχει μόνος του στο παρασκήνιο, έβλεπες κανονικά την ειδοποίηση ότι η ενημέρωση είναι έτοιμη, αλλά το κουμπί «Ενημέρωση» ήταν γκριζαρισμένο και δεν πατιόταν — σου έμενε μόνο το «Αργότερα» ή να ανανεώσεις μόνος σου τη σελίδα. Πλέον το κουμπί δουλεύει και εγκαθιστά την ενημέρωση.',
      },
    ],
  },
  {
    version: '0.1.20',
    date: '2026-09-03',
    headline: {
      en: 'Cleaner coverage cards, readable pop-ups',
      el: 'Καθαρότερες κάρτες, ευανάγνωστα παράθυρα',
    },
    summaryEn:
      'Captain Coverage result cards stop claiming things you have not asked about: the "Not boosted by this Captain" badge is gone, and HP and ATK appear only once you press a tier — pressing a tier is what narrows the list to the characters that actually qualify. The favourite crown moved into the card\'s own top-right corner and gave the button row its line back. And in dark mode, text inside pop-up dialogs — the options in a choice list especially — was almost the same colour as its background; every dialog on every screen now reads properly.',
    summaryEl:
      'Οι κάρτες αποτελεσμάτων στο Captain Coverage σταματούν να ισχυρίζονται πράγματα που δεν ρώτησες: το σήμα «Not boosted by this Captain» έφυγε, και τα HP/ATK εμφανίζονται μόνο αφού πατήσεις ένα tier — το πάτημα του tier είναι που περιορίζει τη λίστα σε όσους πραγματικά πληρούν την προϋπόθεση. Το στέμμα των αγαπημένων πήγε στην πάνω δεξιά γωνία της κάρτας κι έδωσε πίσω μια ολόκληρη γραμμή στα κουμπιά. Και στο σκούρο θέμα, τα κείμενα μέσα στα αναδυόμενα παράθυρα — κυρίως οι επιλογές σε λίστες — είχαν σχεδόν το ίδιο χρώμα με το φόντο τους· τώρα διαβάζονται κανονικά παντού.',
    added: [],
    improved: [
      {
        en: 'The "Not boosted by this Captain" badge is gone, and HP and ATK show only after you press a tier.',
        el: 'Το σήμα «Not boosted by this Captain» έφυγε, και τα HP και ATK εμφανίζονται μόνο αφού πατήσεις ένα tier.',
      },
      {
        en: "The favourite crown sits in the card's top-right corner over the portrait, so the action row is back to one line.",
        el: 'Το στέμμα των αγαπημένων κάθεται στην πάνω δεξιά γωνία της κάρτας πάνω από το πορτρέτο, οπότε η γραμμή ενεργειών ξαναγίνεται μονή.',
      },
      {
        en: 'The "Best ability matches first" sort option has been removed.',
        el: 'Η επιλογή ταξινόμησης «Best ability matches first» αφαιρέθηκε.',
      },
    ],
    fixed: [
      {
        en: 'In dark mode, the choices and message text inside pop-up dialogs were nearly invisible against their own background — every dialog on every screen is now readable.',
        el: 'Στο σκούρο θέμα, οι επιλογές και τα κείμενα μέσα στα αναδυόμενα παράθυρα ήταν σχεδόν αόρατα πάνω στο φόντο τους — πλέον κάθε παράθυρο σε κάθε οθόνη διαβάζεται.',
      },
      {
        en: 'The cost hint no longer pushes HP and ATK sideways when you press a tier; they stay in the same place.',
        el: 'Η ένδειξη κόστους δεν σπρώχνει πια τα HP και ATK στο πλάι όταν πατάς ένα tier· μένουν στη θέση τους.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.1.19',
    date: '2026-09-03',
    headline: {
      en: 'Captain Coverage: crown, cost, cleaner toolbar',
      el: 'Captain Coverage: στέμμα, κόστος, καθαρή μπάρα',
    },
    summaryEn:
      'Picking a character as Captain used to make it disappear from the results list; now nobody is removed, and one crown button asks which seat you want — Captain or Friend Captain — telling you whether the seat is empty, already holds that character, or who would be replaced. Cost is readable again on team slots and result cards, the rows of filter chips moved back inside their own pickers so the toolbar takes far less height, and each tier chip now has a help button instead of a permanent block of explanation.',
    summaryEl:
      'Παλιότερα, μόλις έβαζες έναν χαρακτήρα ως Captain, αυτός εξαφανιζόταν από τη λίστα αποτελεσμάτων· πλέον δεν φεύγει κανείς, και ένα κουμπί με στέμμα σε ρωτάει ποια θέση θες — Captain ή Friend Captain — λέγοντάς σου αν η θέση είναι άδεια, αν την έχει ήδη αυτός ο χαρακτήρας, ή ποιον θα αντικαταστήσει. Το κόστος διαβάζεται ξανά σε team slots και κάρτες αποτελεσμάτων, οι σειρές με τα chips των φίλτρων γύρισαν μέσα στα ίδια τα παράθυρα φίλτρων ώστε η μπάρα να πιάνει πολύ λιγότερο ύψος, και κάθε chip tier έχει τώρα κουμπί βοήθειας αντί για μόνιμο μπλοκ κειμένου.',
    added: [
      {
        en: 'One crown button per character asks which seat to fill, Captain or Friend Captain, and each option says what it would do — empty seat, already here, or replaces someone.',
        el: 'Ένα κουμπί με στέμμα ανά χαρακτήρα σε ρωτάει ποια θέση να γεμίσει, Captain ή Friend Captain, και κάθε επιλογή λέει τι θα κάνει — άδεια θέση, ήδη εκεί, ή αντικαθιστά κάποιον.',
      },
      {
        en: 'You can replace an occupied Captain or Friend Captain seat directly, without emptying it first.',
        el: 'Μπορείς να αντικαταστήσεις κατευθείαν μια κατειλημμένη θέση Captain ή Friend Captain, χωρίς να την αδειάσεις πρώτα.',
      },
      {
        en: "Each tier chip has a help button that opens that tier's conditions in a small popover, reachable by touch and by keyboard.",
        el: 'Κάθε chip tier έχει κουμπί βοήθειας που ανοίγει τους όρους εκείνου του tier σε μικρό popover, προσβάσιμο με αφή και με πληκτρολόγιο.',
      },
    ],
    improved: [
      {
        en: 'A character that conflicts with your team or that you cannot afford stays in the list — only its add button goes away.',
        el: 'Ένας χαρακτήρας που συγκρούεται με την ομάδα σου ή που δεν σου βγαίνει σε κόστος μένει στη λίστα — φεύγει μόνο το κουμπί προσθήκης.',
      },
      {
        en: 'Cost now has its own line on the team slot and sits next to HP and ATK on the result card, even before you pick a Captain.',
        el: 'Το κόστος έχει πια δική του γραμμή στο team slot και στέκεται δίπλα σε HP και ATK στην κάρτα αποτελέσματος, ακόμα και πριν διαλέξεις Captain.',
      },
      {
        en: 'The chip rows under the filters are gone — you manage the groups inside the filter window where you built them, and CLEAR still resets everything in one press.',
        el: 'Οι σειρές με τα chips κάτω από τα φίλτρα έφυγαν — διαχειρίζεσαι τις ομάδες μέσα στο παράθυρο φίλτρου όπου τις έφτιαξες, και το CLEAR εξακολουθεί να τα μηδενίζει όλα με ένα πάτημα.',
      },
      {
        en: "Captain and every other filled team slot links to the character's page, and your half-built team is waiting for you when you come back.",
        el: 'Ο Captain και κάθε άλλη γεμάτη θέση οδηγεί στη σελίδα του χαρακτήρα, και η μισοφτιαγμένη ομάδα σου σε περιμένει όταν γυρίσεις.',
      },
      {
        en: "Search moved to the end of the controls, Character Tags now sits beside the Ability filters, and each filter's explanation moved inside its own window.",
        el: 'Η αναζήτηση πήγε στο τέλος των χειριστηρίων, τα Character Tags κάθονται πλέον δίπλα στα φίλτρα Ability, και η επεξήγηση κάθε φίλτρου μπήκε μέσα στο δικό του παράθυρο.',
      },
    ],
    fixed: [
      {
        en: 'The same character can be both Captain and Friend Captain again — saved teams always allowed it, but the page refused to build it.',
        el: 'Ο ίδιος χαρακτήρας μπορεί ξανά να είναι και Captain και Friend Captain — τα αποθηκευμένα teams πάντα το επέτρεπαν, αλλά η σελίδα αρνιόταν να το φτιάξει.',
      },
      {
        en: 'Long names no longer cut the cost off the team slot — that was hitting four names out of five.',
        el: 'Τα μεγάλα ονόματα δεν κόβουν πια το κόστος από το team slot — αυτό συνέβαινε στα τέσσερα ονόματα στα πέντε.',
      },
      {
        en: 'With no Captain selected, tier chips no longer claim the selected Captain has no such tier.',
        el: 'Όταν δεν έχεις διαλέξει Captain, τα chips tier δεν ισχυρίζονται πια ότι ο επιλεγμένος Captain δεν έχει εκείνο το tier.',
      },
      {
        en: 'The Greek interface says "Κόστος" everywhere, including the labels that had shipped in English.',
        el: 'Το ελληνικό περιβάλλον λέει «Κόστος» παντού, ακόμα και στις ετικέτες που είχαν βγει στα αγγλικά.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.1.18',
    date: '2026-09-02',
    userVisible: true,
    headline: {
      en: 'Captain Coverage stops hiding characters',
      el: 'Το Captain Coverage δεν κρύβει πια χαρακτήρες',
    },
    summaryEn:
      'Picking a Captain used to quietly delete most of the list — half the catalogue and more, and with 449 captains, Nami and every Chopper among them, the page came back completely empty. Coverage is now written on each card instead of filtering it, so only the filters you choose narrow the results. The five filter chips became one button, results load a page at a time so the ability window opens in about a third of a second instead of nearly three, and adding a character to your team no longer throws you back to the first page.',
    summaryEl:
      'Μέχρι τώρα, μόλις διάλεγες Captain, η λίστα έσβηνε σιωπηλά τους περισσότερους χαρακτήρες — πάνω από τους μισούς, ενώ με 449 captains, ανάμεσά τους η Nami και όλοι οι Chopper, η σελίδα ερχόταν εντελώς άδεια. Πλέον το coverage γράφεται πάνω σε κάθε κάρτα αντί να τη φιλτράρει, οπότε τη λίστα τη στενεύουν μόνο τα φίλτρα που βάζεις εσύ. Τα πέντε chips των φίλτρων έγιναν ένα κουμπί, τα αποτελέσματα φορτώνουν σελίδα-σελίδα ώστε το παράθυρο των abilities να ανοίγει σε περίπου ένα τρίτο του δευτερολέπτου αντί για σχεδόν τρία, και όταν προσθέτεις χαρακτήρα στην ομάδα δεν σε πετάει πια πίσω στην πρώτη σελίδα.',
    added: [
      {
        en: 'A leader button on every result card: it fills the Captain, then the Friend Captain, then replaces the Captain, so you can re-lead a finished team without emptying a slot first',
        el: 'Κουμπί leader σε κάθε κάρτα αποτελέσματος: γεμίζει πρώτα τον Captain, μετά τον Friend Captain και μετά αντικαθιστά τον Captain, ώστε να αλλάζεις leader σε έτοιμη ομάδα χωρίς να αδειάσεις slot',
      },
      {
        en: 'That button is disabled with a reason for characters with no Captain Ability or that do not fit the cost budget',
        el: 'Το κουμπί είναι απενεργοποιημένο, με εξήγηση, για χαρακτήρες χωρίς Captain Ability ή που δεν χωράνε στο cost budget',
      },
    ],
    improved: [
      {
        en: 'One ability-filter button replaces the five chips, with a removable chip per active group and a clear-all',
        el: 'Ένα κουμπί ability filter αντικαθιστά τα πέντε chips, με ένα chip που αφαιρείται ανά ενεργό group και καθαρισμό όλων',
      },
      {
        en: 'Results show a page at a time with a show-more control; the heading still reports the true total',
        el: 'Τα αποτελέσματα δείχνονται σελίδα-σελίδα με κουμπί για περισσότερα, ενώ ο τίτλος συνεχίζει να δείχνει το πραγματικό σύνολο',
      },
      {
        en: 'Tapping a team slot scrolls you down to the results instead of opening a second picker',
        el: 'Το πάτημα σε team slot σε κατεβάζει στα αποτελέσματα αντί να ανοίγει δεύτερο picker',
      },
      {
        en: 'With every sub slot full the characters stay on screen with the add button greyed out, instead of the whole list vanishing',
        el: 'Όταν όλα τα sub slots είναι γεμάτα, οι χαρακτήρες μένουν στην οθόνη με το κουμπί προσθήκης ανενεργό, αντί να εξαφανίζεται όλη η λίστα',
      },
    ],
    fixed: [
      {
        en: 'Choosing a Captain no longer removes every character that Captain does not boost',
        el: 'Η επιλογή Captain δεν αφαιρεί πια κάθε χαρακτήρα που δεν τον boostάρει αυτός ο Captain',
      },
      {
        en: 'You keep your place in the list after adding a character to the team',
        el: 'Κρατάς τη θέση σου στη λίστα αφού προσθέσεις χαρακτήρα στην ομάδα',
      },
      {
        en: 'The Character Boxes cost field waits until you stop typing, so going for 10 no longer empties the list at 1',
        el: 'Το πεδίο cost στα Character Boxes περιμένει να σταματήσεις να πληκτρολογείς, οπότε όταν πας για 10 δεν αδειάζει η λίστα στο 1',
      },
    ],
  },
  {
    version: '0.1.17',
    date: '2026-08-28',
    userVisible: false,
    headline: {
      en: 'A version number and nothing else',
      el: 'Μόνο ένας αριθμός έκδοσης',
    },
    summaryEn:
      'This release carries no changes to the app. Nothing was added, fixed or moved, and everything works exactly as it did in the previous version.',
    summaryEl:
      'Αυτή η έκδοση δεν φέρνει καμία αλλαγή στην εφαρμογή. Δεν προστέθηκε, δεν διορθώθηκε και δεν μετακινήθηκε τίποτα, και όλα δουλεύουν ακριβώς όπως και στην προηγούμενη έκδοση.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.1.16',
    date: '2026-08-23',
    headline: {
      en: 'Version marker, no app changes',
      el: 'Απλή σήμανση έκδοσης, χωρίς αλλαγές',
    },
    summaryEn:
      'This version carries no changes to the app. Nothing was added, removed or fixed for players.',
    summaryEl:
      'Αυτή η έκδοση δεν φέρνει καμία αλλαγή στην εφαρμογή. Δεν προστέθηκε, δεν αφαιρέθηκε και δεν διορθώθηκε τίποτα για τους παίκτες.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.1.15',
    date: '2026-08-19',
    headline: {
      en: 'Watch the update actually download',
      el: 'Δες την ενημέρωση να κατεβαίνει',
    },
    summaryEn:
      'The update banner used to show up only after a new version had finished downloading, so the whole wait looked like nothing was happening. It now appears the moment the download starts and carries a progress bar that measures real downloaded bytes - which matters, because the character database is most of the download and a simple file count would have raced to 96% and then frozen. The bar never runs backwards, and a full bar always means the update is ready to install.',
    summaryEl:
      'Το banner ενημέρωσης εμφανιζόταν μόνο αφού είχε κατέβει η νέα έκδοση, οπότε όλη η αναμονή έμοιαζε σαν να μη γίνεται τίποτα. Τώρα εμφανίζεται μόλις ξεκινήσει το κατέβασμα και έχει μπάρα προόδου που μετράει πραγματικά bytes - κάτι που μετράει, γιατί η βάση χαρακτήρων είναι το μεγαλύτερο μέρος του κατεβάσματος και μια απλή μέτρηση αρχείων θα πήγαινε στο 96% και μετά θα κόλλαγε. Η μπάρα δεν γυρίζει ποτέ πίσω, και όταν γεμίσει σημαίνει σίγουρα ότι η ενημέρωση είναι έτοιμη.',
    added: [
      {
        en: 'A live download progress bar in the update banner, starting the moment the new version begins downloading.',
        el: 'Ζωντανή μπάρα προόδου στο banner ενημέρωσης, από τη στιγμή που αρχίζει να κατεβαίνει η νέα έκδοση.',
      },
    ],
    improved: [
      {
        en: '"Later" works while the download is still running, and the same version does not pop the banner back up once you have snoozed it - though a newer one still will.',
        el: 'Το «Later» δουλεύει και όσο κατεβαίνει, και η ίδια έκδοση δεν ξαναβγάζει το banner αφού το αναβάλεις - μια νεότερη όμως ναι.',
      },
      {
        en: 'The reload button stays disabled until the download finishes, so a half-downloaded update cannot be thrown away by accident.',
        el: 'Το κουμπί ανανέωσης μένει ανενεργό μέχρι να ολοκληρωθεί το κατέβασμα, ώστε να μη χαθεί κατά λάθος μια μισοκατεβασμένη ενημέρωση.',
      },
    ],
    fixed: [
      {
        en: 'A slow but still-moving download is no longer given up on, while one that is genuinely stuck still resets.',
        el: 'Ένα αργό αλλά ενεργό κατέβασμα δεν εγκαταλείπεται πια, ενώ ένα πραγματικά κολλημένο εξακολουθεί να μηδενίζεται.',
      },
      {
        en: 'The bar no longer sits frozen at 99% when a finished download fails to announce itself.',
        el: 'Η μπάρα δεν μένει πια κολλημένη στο 99% όταν ένα ολοκληρωμένο κατέβασμα δεν το ανακοινώνει.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.1.14',
    date: '2026-08-17',
    userVisible: false,
    headline: {
      en: 'Maintenance only, nothing to see',
      el: 'Μόνο συντήρηση, τίποτα ορατό',
    },
    summaryEn:
      "This release only changed where the project's own checks run — on the maintainer's machine now, instead of automatically on GitHub every time. The app, its character data and the automatic data-update releases are untouched, so there is nothing new to see or do.",
    summaryEl:
      'Αυτό το release άλλαξε μόνο το πού τρέχουν οι εσωτερικοί έλεγχοι του project — τώρα τοπικά στον υπολογιστή, αντί αυτόματα στο GitHub κάθε φορά. Η εφαρμογή, τα δεδομένα των χαρακτήρων και τα αυτόματα releases με νέα δεδομένα μένουν ίδια, οπότε δεν υπάρχει κάτι καινούργιο να δεις.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.1.13',
    date: '2026-08-14',
    headline: {
      en: 'Maintenance release, nothing new on screen',
      el: 'Έκδοση συντήρησης, τίποτα νέο στην οθόνη',
    },
    summaryEn:
      'This version carried no visible change. Nothing was added, changed or fixed in the app itself — it went out only to keep the release line moving.',
    summaryEl:
      'Αυτή η έκδοση δεν έφερε καμία ορατή αλλαγή. Δεν προστέθηκε, δεν άλλαξε και δεν διορθώθηκε τίποτα μέσα στην εφαρμογή — βγήκε μόνο για να συνεχιστεί η σειρά των εκδόσεων.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.1.12',
    date: '2026-08-07',
    headline: {
      en: 'Version update with no changes',
      el: 'Ενημέρωση έκδοσης χωρίς αλλαγές',
    },
    summaryEn:
      'No work landed in this release. It only moves the version number forward, so nothing looks or behaves differently.',
    summaryEl:
      'Σε αυτή την έκδοση δεν μπήκε καμία δουλειά. Απλώς προχωράει ο αριθμός έκδοσης, οπότε τίποτα δεν αλλάζει σε εμφάνιση ή συμπεριφορά.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.1.11',
    date: '2026-07-31',
    headline: {
      en: 'Maintenance update with no visible changes',
      el: 'Ενημέρωση συντήρησης χωρίς ορατές αλλαγές',
    },
    summaryEn:
      'This release only updated the building blocks the app is made of, keeping them current and secure. No screen, filter or team-building behaviour changed. Everything works exactly as it did in the previous version.',
    summaryEl:
      'Αυτή η έκδοση ενημέρωσε μόνο τα εργαλεία και τις βιβλιοθήκες πάνω στις οποίες στηρίζεται η εφαρμογή, ώστε να μένουν φρέσκα και ασφαλή. Καμία οθόνη, κανένα φίλτρο και καμία συμπεριφορά στο χτίσιμο ομάδων δεν άλλαξε. Όλα δουλεύουν ακριβώς όπως και στην προηγούμενη έκδοση.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.1.10',
    date: '2026-07-24',
    headline: {
      en: 'Version update with no visible changes',
      el: 'Ενημέρωση έκδοσης χωρίς ορατές αλλαγές',
    },
    summaryEn:
      'No player-facing changes in this release. It exists to keep the website and the Android build on the same version number.',
    summaryEl:
      'Σε αυτή την έκδοση δεν υπάρχει καμία αλλαγή για τους παίκτες. Βγήκε ώστε η ιστοσελίδα και το Android build να έχουν τον ίδιο αριθμό έκδοσης.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.1.9',
    date: '2026-07-23',
    headline: {
      en: 'Google Drive stays connected now',
      el: 'Το Google Drive μένει πια συνδεδεμένο',
    },
    summaryEn:
      'Your Google account for Drive backup used to quietly disconnect after about an hour, so coming back to the app showed you as signed out even though you never signed out. Your account now stays connected until you disconnect it yourself, and backing out of the Google prompt no longer logs you out either.',
    summaryEl:
      'Ο λογαριασμός Google για το backup στο Drive αποσυνδεόταν αθόρυβα μετά από περίπου μία ώρα, οπότε γυρνώντας στην εφαρμογή σε έδειχνε αποσυνδεδεμένο ενώ εσύ δεν είχες κάνει τίποτα. Πλέον ο λογαριασμός μένει συνδεδεμένος μέχρι να τον αποσυνδέσεις εσύ, και το να κλείσεις το παράθυρο της Google δεν σε βγάζει έξω.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Settings: the Google account no longer disconnects on its own roughly an hour after you connect it',
        el: 'Ρυθμίσεις: ο λογαριασμός Google δεν αποσυνδέεται πια μόνος του περίπου μία ώρα μετά τη σύνδεση',
      },
      {
        en: 'Cancelling or failing the Google sign-in prompt keeps you connected instead of signing you out',
        el: 'Αν ακυρώσεις ή αποτύχει η σύνδεση με τη Google, παραμένεις συνδεδεμένος αντί να βγαίνεις έξω',
      },
      {
        en: 'Only pressing sign out actually disconnects the account',
        el: 'Μόνο το πάτημα της αποσύνδεσης αποσυνδέει πραγματικά τον λογαριασμό',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.1.8',
    date: '2026-07-22',
    userVisible: true,
    headline: {
      en: 'Filter abilities by how many turns',
      el: 'Φιλτράρισμα ικανοτήτων με βάση τους γύρους',
    },
    summaryEn:
      'Any turn-based effect in the ability picker now carries a small "min turns" box - on Captain Coverage, Characters, character boxes and the manual Team Builder. Set a number and you only see characters whose effect lasts at least that long, plus the ones whose effect is permanent. It turns an unusable list into a short one: asking for Reduce Damage of 3 turns or more cuts 867 characters down to 48.',
    summaryEl:
      'Κάθε εφέ που μετριέται σε γύρους έχει τώρα ένα μικρό πεδίο "min turns" μέσα στον picker ικανοτήτων - στο Captain Coverage, στα Characters, στα character boxes και στον χειροκίνητο Team Builder. Βάζεις έναν αριθμό και βλέπεις μόνο χαρακτήρες που το εφέ τους κρατάει τουλάχιστον τόσο, μαζί με όσους το έχουν μόνιμο. Έτσι μια αδιάβαστη λίστα γίνεται σύντομη: με Reduce Damage 3 γύρων και πάνω, οι 867 χαρακτήρες γίνονται 48.',
    added: [
      {
        en: 'A minimum-turns setting on every ability chip whose effect is measured in turns',
        el: 'Ρύθμιση ελάχιστων γύρων σε κάθε ability chip που μετριέται σε γύρους',
      },
      {
        en: 'Effects that last forever show up as "Permanent" instead of an odd 99 or 999 turn count',
        el: 'Τα εφέ που κρατάνε για πάντα εμφανίζονται ως "Permanent" αντί για παράξενα 99 ή 999 γύρους',
      },
    ],
    improved: [
      {
        en: 'The turns box is hidden for abilities that have no turn information, so it can never empty your results by accident',
        el: 'Το πεδίο γύρων κρύβεται σε ικανότητες που δεν έχουν πληροφορία γύρων, οπότε δεν μπορεί να σου αδειάσει τα αποτελέσματα κατά λάθος',
      },
    ],
    fixed: [
      {
        en: 'Two chips for the same ability - one for Captain, one for the rest - no longer interfere with each other in the same filter set',
        el: 'Δύο chip για την ίδια ικανότητα, ένα για Captain και ένα για τα υπόλοιπα, δεν μπερδεύονται πια μεταξύ τους στο ίδιο σετ φίλτρων',
      },
    ],
  },
  {
    version: '0.1.7',
    date: '2026-07-22',
    headline: {
      en: 'Ability filters keep the section you picked',
      el: 'Τα φίλτρα ικανοτήτων κρατούν τη σωστή ενότητα',
    },
    summaryEn:
      'Some effects show up twice in the ability picker — once as a Captain requirement, once in their own category; Enemy Damage Reduction is one of 62. Picking one from the Special section wrongly turned it into a Captain-only requirement and lit both tiles, and the results collapsed from 351 matching characters to 11. Now the section you click decides, and the Captain version and the non-Captain version can be picked as two separate filters.',
    summaryEl:
      'Κάποια εφέ εμφανίζονται δύο φορές στον επιλογέα ικανοτήτων: μία ως απαίτηση Captain και μία στη δική τους κατηγορία — το Enemy Damage Reduction είναι ένα από τα 62. Αν το διάλεγες από την ενότητα Special, η εφαρμογή το μετέτρεπε λανθασμένα σε απαίτηση μόνο για Captain και άναβε και τα δύο πλακίδια, με αποτέλεσμα η λίστα να πέφτει από 351 χαρακτήρες σε 11. Πλέον μετράει η ενότητα που πάτησες, και η Captain και η μη-Captain εκδοχή διαλέγονται ως δύο ξεχωριστά φίλτρα.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Picking a shared effect from its own category no longer forces it to Captain scope, so the character list stops collapsing to a handful of results.',
        el: 'Η επιλογή ενός κοινού εφέ από τη δική του κατηγορία δεν το κλειδώνει πια σε Captain, οπότε η λίστα χαρακτήρων δεν καταρρέει σε μια χούφτα αποτελέσματα.',
      },
      {
        en: 'Only the tile you actually clicked lights up, instead of both copies of the same effect.',
        el: 'Ανάβει μόνο το πλακίδιο που πάτησες, όχι και τα δύο αντίγραφα του ίδιου εφέ.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.1.6',
    date: '2026-07-22',
    headline: {
      en: 'Ten dead potential filters now work',
      el: 'Δέκα νεκρά φίλτρα potential δουλεύουν πια',
    },
    summaryEn:
      "Ten Potential Ability filters on Captain Coverage returned nothing at all. Pick Enrage, Cooldown Reduction, Last Tap, Ship Bind resistance, Double or Triple Special Activation, Rush, Hunger resistance or Special Use Limit resistance and you got zero characters, every single time — they were searching for the app's own wording instead of the wording the character data actually uses. All ten now return real results, from 9 characters for Triple Special Activation up to 677 for Enrage.",
    summaryEl:
      'Δέκα φίλτρα Potential Ability στο Captain Coverage δεν έβγαζαν απολύτως τίποτα. Διάλεγες Enrage, Cooldown Reduction, Last Tap, αντοχή σε Ship Bind, Double ή Triple Special Activation, Rush, αντοχή σε Hunger ή σε Special Use Limit και έπαιρνες κάθε φορά μηδέν χαρακτήρες — έψαχναν τη διατύπωση της ίδιας της εφαρμογής αντί για τη διατύπωση που έχουν τα δεδομένα των χαρακτήρων. Και τα δέκα δίνουν πλέον πραγματικά αποτελέσματα, από 9 χαρακτήρες για το Triple Special Activation μέχρι 677 για το Enrage.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Enrage, Cooldown Reduction, Hunger resistance, Ship Bind resistance and Special Use Limit resistance now list the characters that have them instead of coming back empty.',
        el: 'Τα Enrage, Cooldown Reduction, αντοχή σε Hunger, αντοχή σε Ship Bind και αντοχή σε Special Use Limit δείχνουν πια τους χαρακτήρες που τα έχουν, αντί να γυρίζουν άδεια.',
      },
      {
        en: 'Last Tap and Rush were reading a data field that was empty for every character; they now read the real potential list — 105 and 21 characters.',
        el: 'Τα Last Tap και Rush διάβαζαν ένα πεδίο που ήταν άδειο για κάθε χαρακτήρα· τώρα διαβάζουν την πραγματική λίστα potential — 105 και 21 χαρακτήρες.',
      },
      {
        en: 'Double and Triple Special Activation return 82 and 9 characters instead of none.',
        el: 'Τα Double και Triple Special Activation επιστρέφουν 82 και 9 χαρακτήρες αντί για κανέναν.',
      },
      {
        en: 'Slot Bind resistance picked up 42 more characters that used a newer wording.',
        el: 'Η αντοχή σε Slot Bind κέρδισε 42 ακόμα χαρακτήρες που χρησιμοποιούσαν νεότερη διατύπωση.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.1.5',
    date: '2026-07-22',
    userVisible: true,
    headline: {
      en: 'Sailor ability filters finally return characters',
      el: 'Τα φίλτρα sailor ability επιτέλους βγάζουν χαρακτήρες',
    },
    summaryEn:
      'Filtering by a crewmate (sailor) ability was mostly giving you an empty page. Boosts written for a type, like "boosts base ATK of [STR] characters", matched nobody at all, and class lists, orb carry-over, special charge and status recovery all skipped characters that clearly have them. Sixty of those filters are fixed, so asking for a sailor effect now returns the units that really have it — including abilities a character only gets at max level.',
    summaryEl:
      'Το φιλτράρισμα με crewmate (sailor) ability σου έβγαζε τις περισσότερες φορές άδεια σελίδα. Τα boosts που γράφονται ανά type, όπως «boosts base ATK of [STR] characters», δεν έβρισκαν κανέναν, ενώ λίστες με classes, orb carry-over, special charge και status recovery προσπερνούσαν χαρακτήρες που προφανώς τα έχουν. Διορθώθηκαν 60 τέτοια φίλτρα, οπότε όταν ζητάς ένα sailor effect παίρνεις πλέον τους χαρακτήρες που πραγματικά το έχουν — μαζί με τα abilities που ένας χαρακτήρας αποκτά μόνο στο max level.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Sailor boosts aimed at a type ([STR], [DEX] and so on) now match characters instead of returning zero',
        el: 'Τα sailor boosts που στοχεύουν type ([STR], [DEX] κ.λπ.) βρίσκουν πλέον χαρακτήρες αντί για μηδέν',
      },
      {
        en: 'Boosts listing several classes, or scoped to cost or the top row, are read correctly',
        el: 'Τα boosts που αναφέρουν πολλά classes, ή αφορούν cost ή την πάνω σειρά, διαβάζονται σωστά',
      },
      {
        en: 'Orb carry-over, healing from [RCV] orbs, special charge triggers and type damage are matched',
        el: 'Πιάνονται orb carry-over, θεραπεία από [RCV] orbs, triggers για special charge και type damage',
      },
      {
        en: 'Paralysis and Burn recovery wordings that were missed are now included',
        el: 'Συμπεριλαμβάνονται πλέον διατυπώσεις για recovery από Paralysis και Burn που έλειπαν',
      },
      {
        en: 'Sailor abilities that only appear on a maxed character are no longer dropped',
        el: 'Δεν χάνονται πια τα sailor abilities που εμφανίζονται μόνο σε maxed χαρακτήρα',
      },
    ],
  },
  {
    version: '0.1.4',
    date: '2026-07-22',
    userVisible: true,
    headline: {
      en: 'Support abilities matched far more accurately',
      el: 'Πολύ πιο σωστό ταίριασμα στα support',
    },
    summaryEn:
      'All 67 support ability filters were checked one by one and 44 of them were wrong. Supports that boost base ATK, HP and RCV together only counted as ATK; supports that apply DEF Down, Delay, Poison or Increase Damage Taken were not detected at all. Search for a support effect now and you get the characters that really have it.',
    summaryEl:
      'Ελέγχθηκαν ένα προς ένα και τα 67 φίλτρα support ικανοτήτων και τα 44 ήταν λάθος. Τα support που ανεβάζουν μαζί base ATK, HP και RCV μετρούσαν μόνο ως ATK, ενώ όσα βάζουν DEF Down, Delay, Poison ή Increase Damage Taken δεν εντοπίζονταν καθόλου. Τώρα ψάχνεις ένα support εφέ και σου βγαίνουν οι χαρακτήρες που το έχουν όντως.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Supports that boost "base ATK, HP and RCV" now count for all three stats instead of piling everyone into the ATK filter.',
        el: 'Τα support που ανεβάζουν «base ATK, HP and RCV» μετρούν πλέον και στα τρία στατιστικά, αντί να στοιβάζονται όλα στο φίλτρο ATK.',
      },
      {
        en: 'Supports that apply DEF Down, Resistance Reduction, Delay, Increase Damage Taken or Poison to enemies are now detected.',
        el: 'Εντοπίζονται πλέον τα support που βάζουν στους εχθρούς DEF Down, Resistance Reduction, Delay, Increase Damage Taken ή Poison.',
      },
      {
        en: 'Status-recovery names now match the ones players know, including Chain Coefficient Reduction, Chain Multiplier Limit and Silence (Special Bind).',
        el: 'Τα ονόματα για status recovery ταιριάζουν πλέον με αυτά που ξέρουν οι παίκτες, όπως Chain Coefficient Reduction, Chain Multiplier Limit και Silence (Special Bind).',
      },
      {
        en: 'Supports that boost ATK against delayed or poisoned enemies are recognised, and a false [AUTO+] match on a DEF Up support is gone.',
        el: 'Αναγνωρίζονται τα support που ανεβάζουν ATK απέναντι σε delayed ή poisoned εχθρούς, και έφυγε ένα λανθασμένο ταίριασμα [AUTO+] σε support DEF Up.',
      },
    ],
  },
  {
    version: '0.1.3',
    date: '2026-07-22',
    headline: {
      en: 'Six special filters that found nothing now work',
      el: 'Έξι φίλτρα special που δεν έβρισκαν τίποτα δουλεύουν',
    },
    summaryEn:
      'A whole group of special-ability filters was returning an empty list, because the app was looking for wording the game never actually uses. Filtering by enemy DEF Down, orb chance boost, Critical Hit Damage, Critical Hit Rate, Chain Boundary and Switch Effect / VS Gauge reduction now brings up the characters that really have them. Set Target and class change now also count when a character only does it in their Super Special. On phones, the search bar on Characters moved to the bottom of the filters, right above the character grid.',
    summaryEl:
      'Μια ολόκληρη ομάδα φίλτρων για special abilities δεν επέστρεφε τίποτα, επειδή η εφαρμογή έψαχνε διατύπωση που το παιχνίδι δεν χρησιμοποιεί ποτέ. Το φιλτράρισμα για DEF Down στους εχθρούς, boost στην πιθανότητα orbs, Critical Hit Damage, Critical Hit Rate, Chain Boundary και μείωση Switch Effect / VS Gauge βγάζει πλέον τους χαρακτήρες που όντως τα έχουν. Το Set Target και η αλλαγή class μετράνε τώρα και όταν ο χαρακτήρας τα κάνει μόνο στο Super Special του. Στα κινητά, η μπάρα αναζήτησης στην οθόνη Characters πήγε στο τέλος των φίλτρων, ακριβώς πάνω από το πλέγμα των χαρακτήρων.',
    added: [],
    improved: [
      {
        en: 'On phones the Characters search bar now sits directly above the character grid instead of in the middle of the filters',
        el: 'Στα κινητά η μπάρα αναζήτησης στην οθόνη Characters είναι πλέον ακριβώς πάνω από το πλέγμα χαρακτήρων, αντί για ανάμεσα στα φίλτρα',
      },
    ],
    fixed: [
      {
        en: 'Filtering for specials that cut enemy defence returned nothing at all; it now lists every character whose special does it',
        el: 'Το φίλτρο για specials που μειώνουν την άμυνα των εχθρών δεν έβγαζε τίποτα· τώρα δείχνει κάθε χαρακτήρα που το κάνει',
      },
      {
        en: 'Filtering for orb chance boosts now returns results instead of an empty list',
        el: 'Το φίλτρο για boost στην πιθανότητα orbs βγάζει πλέον αποτελέσματα αντί για άδεια λίστα',
      },
      {
        en: 'The Critical Hit Damage and Critical Hit Rate filters now find the characters that grant those buffs',
        el: 'Τα φίλτρα Critical Hit Damage και Critical Hit Rate βρίσκουν πλέον τους χαρακτήρες που δίνουν αυτά τα buffs',
      },
      {
        en: 'The Chain Boundary filter now finds the characters that set chain boundaries',
        el: 'Το φίλτρο Chain Boundary βρίσκει πλέον τους χαρακτήρες που θέτουν chain boundaries',
      },
      {
        en: 'The Switch Effect and VS Gauge reduction filters now return the VS units that do it',
        el: 'Τα φίλτρα για μείωση Switch Effect και VS Gauge επιστρέφουν πλέον τα VS units που το κάνουν',
      },
      {
        en: 'Set Target and class change are now recognised on characters that only apply them in their Super Special',
        el: 'Το Set Target και η αλλαγή class αναγνωρίζονται πλέον και σε χαρακτήρες που τα κάνουν μόνο στο Super Special τους',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.1.2',
    date: '2026-07-21',
    headline: {
      en: 'Filter by several types and classes',
      el: 'Φιλτράρισμα σε πολλούς types και classes',
    },
    summaryEn:
      'Type and class filters now take more than one value at a time, on every screen that has them. Pick STR and QCK and say whether you want characters that are either one, or characters that are both. Since a character holds at most two types, the app blocks impossible combinations out loud instead of quietly handing you an empty list. Two old filtering bugs surfaced and were fixed along the way.',
    summaryEl:
      'Τα φίλτρα type και class δέχονται πλέον περισσότερες από μία τιμές, σε κάθε οθόνη που τα έχει. Διάλεξε STR και QCK και όρισε αν θέλεις χαρακτήρες που είναι είτε το ένα είτε το άλλο, ή χαρακτήρες που είναι και τα δύο. Επειδή ένας χαρακτήρας έχει το πολύ δύο types, η εφαρμογή μπλοκάρει φανερά τους αδύνατους συνδυασμούς αντί να σου δίνει σιωπηλά άδεια λίστα.',
    added: [
      {
        en: 'Multi-select type and class filters with Any / All matching, on every screen that filters characters.',
        el: 'Πολλαπλή επιλογή type και class με λογική Any / All, σε κάθε οθόνη που φιλτράρει χαρακτήρες.',
      },
    ],
    improved: [
      {
        en: 'Adding a third type switches the match mode to Any and tells you why, instead of returning nothing.',
        el: 'Αν προσθέσεις τρίτο type, η λογική γυρίζει σε Any και σου λέει γιατί, αντί να μη γυρίζει τίποτα.',
      },
      {
        en: 'The match mode only appears once you have picked two values, since with one it does nothing.',
        el: 'Η επιλογή λογικής εμφανίζεται μόνο αφού διαλέξεις δύο τιμές, αφού με μία δεν αλλάζει τίποτα.',
      },
    ],
    fixed: [
      {
        en: "Class filters now read a character's full class list, so units whose classes you edited locally are found.",
        el: 'Τα φίλτρα class διαβάζουν πλέον όλη τη λίστα class ενός χαρακτήρα, οπότε βρίσκονται και μονάδες που έχεις διορθώσει τοπικά.',
      },
      {
        en: 'Type filtering no longer matches on a text fragment, and dual-type characters are found no matter which order their two types are stored in.',
        el: 'Το φιλτράρισμα type δεν ταιριάζει πια με κομμάτι κειμένου, και οι χαρακτήρες διπλού type βρίσκονται όποια κι αν είναι η σειρά των δύο types τους.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.1.1',
    date: '2026-07-21',
    userVisible: true,
    headline: {
      en: 'Character tag filters in the last four pickers',
      el: 'Φίλτρα character tags και στους τελευταίους τέσσερις pickers',
    },
    summaryEn:
      'Every list of characters in the app now filters by crew and family tags the same way. The four pickers that were still missing it are done: the Auto Team Builder requirement-source picker, its manual-lock picker, its exclude-characters picker, and the Rumble manual slot picker. The difference is big — one picker dropped from 337 candidates to 7 once a tag was applied. Each of these filters only narrows the list in front of you, and a caption in the picker says so, so it is never confused with the tag requirements you set for the whole team.',
    summaryEl:
      'Κάθε λίστα χαρακτήρων στην εφαρμογή φιλτράρεται πλέον με tags πληρώματος και οικογένειας με τον ίδιο τρόπο. Οι τέσσερις pickers που έλειπαν μπήκαν κι αυτοί: ο requirement-source picker του Auto Team Builder, ο manual-lock picker, ο picker για exclude χαρακτήρων και ο manual slot picker στο Rumble. Η διαφορά είναι μεγάλη — ένας picker έπεσε από 337 υποψήφιους σε 7 μόλις μπήκε ένα tag. Αυτά τα φίλτρα στενεύουν μόνο τη λίστα που βλέπεις μπροστά σου, και μια σημείωση μέσα στον picker το λέει καθαρά, ώστε να μην μπερδεύεται με τα tag requirements που βάζεις για όλη την ομάδα.',
    added: [
      {
        en: 'Filter by character tags in the Auto Team Builder requirement-source picker, the manual-lock picker and the exclude-characters picker',
        el: 'Φιλτράρισμα με character tags στον requirement-source picker του Auto Team Builder, στον manual-lock picker και στον picker για exclude χαρακτήρων',
      },
      {
        en: "The same tag filter in the Rumble manual slot picker, applied before the grid's 80-result limit so you see the candidates you actually asked for",
        el: 'Το ίδιο φίλτρο tags και στον manual slot picker του Rumble, που εφαρμόζεται πριν το όριο των 80 αποτελεσμάτων, ώστε να βλέπεις τους υποψήφιους που πραγματικά ζήτησες',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.1.0',
    date: '2026-07-20',
    headline: {
      en: 'Character tag filters on every list',
      el: 'Φίλτρα character tags σε όλες τις λίστες',
    },
    summaryEn:
      'The AND/OR tag filter that already worked for ability tags now works for character tags too, and it finally appears on the pages that were missing it: Characters, Character Boxes, Rumble Characters, and the character picker that opens inside other screens. Build groups of tags, combine them with AND or OR, and cut a 1716-entry Rumble list down to the handful you actually meant. Two annoying bugs around that button are fixed as well.',
    summaryEl:
      'Το φίλτρο tags με AND/OR που δούλευε ήδη για ability tags δουλεύει τώρα και για character tags, και εμφανίζεται επιτέλους στις σελίδες που δεν το είχαν: Characters, Character Boxes, Rumble Characters και τον character picker που ανοίγει μέσα σε άλλες οθόνες. Φτιάχνεις ομάδες από tags, τις συνδυάζεις με AND ή OR, και κόβεις μια λίστα 1716 Rumble χαρακτήρων στους λίγους που πραγματικά εννοούσες. Διορθώθηκαν και δύο ενοχλητικά προβλήματα γύρω από αυτό το κουμπί.',
    added: [
      {
        en: 'Character-tag filtering with AND/OR groups on Characters, Character Boxes and Rumble Characters.',
        el: 'Φιλτράρισμα με character tags και ομάδες AND/OR σε Characters, Character Boxes και Rumble Characters.',
      },
      {
        en: 'The same tag filter inside the character picker that other screens open in a window.',
        el: 'Το ίδιο φίλτρο tags και μέσα στον character picker που ανοίγουν άλλες οθόνες σε παράθυρο.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'The tag filter button could stay greyed out forever after the page loaded; it now becomes usable as soon as the list is ready.',
        el: 'Το κουμπί του φίλτρου tags μπορούσε να μείνει για πάντα ανενεργό μετά τη φόρτωση· τώρα ενεργοποιείται μόλις ετοιμαστεί η λίστα.',
      },
      {
        en: 'If the tag list failed to load once, the button stayed dead; tapping it now tries again.',
        el: 'Αν η λίστα των tags αποτύγχανε μία φορά να φορτώσει, το κουμπί έμενε νεκρό· τώρα με ένα πάτημα ξαναπροσπαθεί.',
      },
      {
        en: 'The character tag window no longer animates at full speed for people whose device is set to reduce motion.',
        el: 'Το παράθυρο των character tags δεν κάνει πια κανονικό animation σε όσους έχουν ζητήσει λιγότερη κίνηση στη συσκευή τους.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.100',
    date: '2026-07-19',
    headline: {
      en: 'Ability filters now work in groups',
      el: 'Τα φίλτρα abilities δουλεύουν πλέον σε ομάδες',
    },
    summaryEn:
      'Ability filtering was rebuilt around tag groups: you put a few effects in a group and choose whether a character must have all of them or just one, and you can stack several groups together. The same picker is used everywhere you filter — Characters, Captain Coverage, Character Boxes, Manual Team Builder and the character image picker — so it works the same way on every screen. The picker itself also stopped misbehaving on phones, where the huge list of tags used to push everything out of reach.',
    summaryEl:
      'Το φιλτράρισμα abilities ξαναχτίστηκε γύρω από ομάδες tags: βάζεις κάποια effects σε μια ομάδα και διαλέγεις αν ο χαρακτήρας πρέπει να τα έχει όλα ή έστω ένα, και μπορείς να συνδυάσεις πολλές ομάδες μαζί. Ο ίδιος picker χρησιμοποιείται παντού όπου φιλτράρεις — Characters, Captain Coverage, Character Boxes, Manual Team Builder και στην επιλογή εικόνας χαρακτήρα — οπότε δουλεύει ίδια σε κάθε οθόνη. Επίσης, ο picker σταμάτησε να «ξεφεύγει» στο κινητό, όπου η τεράστια λίστα tags έσπρωχνε τα πάντα εκτός οθόνης.',
    added: [
      {
        en: 'Group ability tags and pick per group whether a character needs every tag or just one of them.',
        el: 'Ομαδοποίησε tags abilities και διάλεξε ανά ομάδα αν ο χαρακτήρας χρειάζεται όλα τα tags ή έστω ένα.',
      },
      {
        en: 'Combine several groups in one filter to describe exactly the character you are hunting for.',
        el: 'Συνδύασε πολλές ομάδες σε ένα φίλτρο για να περιγράψεις ακριβώς τον χαρακτήρα που ψάχνεις.',
      },
      {
        en: 'One shared filter picker across Characters, Captain Coverage, Character Boxes, Manual Team Builder and the character image picker.',
        el: 'Ένας κοινός picker φίλτρων σε Characters, Captain Coverage, Character Boxes, Manual Team Builder και στην επιλογή εικόνας χαρακτήρα.',
      },
    ],
    improved: [
      {
        en: 'Filter chips show how many requirements you have picked in that category across all your groups.',
        el: 'Τα chips των φίλτρων δείχνουν πόσες απαιτήσεις έχεις διαλέξει σε κάθε κατηγορία, από όλες τις ομάδες μαζί.',
      },
    ],
    fixed: [
      {
        en: 'On a phone the tag picker now scrolls inside its own panel instead of stretching the whole window, so a group you just added stays in view.',
        el: 'Στο κινητό ο picker των tags κάνει πλέον scroll μέσα στο δικό του πάνελ αντί να τεντώνει όλο το παράθυρο, οπότε μια ομάδα που μόλις πρόσθεσες μένει μπροστά στα μάτια σου.',
      },
      {
        en: 'The picker no longer says "0 characters match" while you have not added a single tag group yet.',
        el: 'Ο picker δεν λέει πια «0 χαρακτήρες ταιριάζουν» ενώ δεν έχεις προσθέσει ακόμα καμία ομάδα tags.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.99',
    date: '2026-07-19',
    headline: {
      en: 'Poison cure filter shows only real cures',
      el: 'Το φίλτρο Poison cure δείχνει μόνο πραγματικά cures',
    },
    summaryEn:
      'Removing Poison from the enemy is not the same as curing Poison on your own crew, but one character was slipping into the Poison cure filter for exactly that reason. Since Poison ignores barriers and kills straight through survive-at-1-HP, that was a bad character to be counting on. The filter now tells the two apart sentence by sentence, so abilities that hit enemies and crew in the same breath — like Monet or Shirahoshi — still count as the real cures they are.',
    summaryEl:
      "Το να αφαιρείς Poison από τον εχθρό δεν είναι το ίδιο με το να καθαρίζεις Poison από το δικό σου crew, όμως ένας χαρακτήρας τρύπωνε στο φίλτρο Poison cure ακριβώς γι' αυτόν τον λόγο. Κι επειδή το Poison αγνοεί τα barrier και σε σκοτώνει ακόμη κι όταν επιβιώνεις με 1 HP, ήταν κακή επιλογή για να βασιστείς. Πλέον το φίλτρο ξεχωρίζει τις δύο περιπτώσεις πρόταση προς πρόταση, οπότε abilities που πιάνουν και εχθρούς και crew μαζί — όπως της Monet ή της Shirahoshi — μετράνε κανονικά ως cures.",
    added: [],
    improved: [],
    fixed: [
      {
        en: 'A character who only strips Poison from enemies no longer counts as a Poison cure for your crew',
        el: 'Χαρακτήρας που αφαιρεί Poison μόνο από τους εχθρούς δεν μετράει πια ως Poison cure για το crew σου',
      },
      {
        en: 'Abilities that mention enemies and crew in the same line, like Monet and Shirahoshi, are still recognised as genuine cures',
        el: 'Abilities που αναφέρουν εχθρούς και crew στην ίδια γραμμή, όπως της Monet και της Shirahoshi, εξακολουθούν να αναγνωρίζονται ως πραγματικά cures',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.98',
    date: '2026-07-18',
    headline: {
      en: 'Ability filters get match counts and repairs',
      el: 'Τα φίλτρα ικανοτήτων: μετρητές και διορθώσεις',
    },
    summaryEn:
      'When you pick a requirement in the ability picker, it now tells you how many characters actually satisfy it, counted for the mode you are in — and warns you when the answer is five or fewer, which happens a lot in Captain mode ("Enemy Resilience" matches 137 characters overall but exactly one as a Captain). Several filters that were quietly broken were repaired as well, including one that returned nothing at all, and two confusing filter names were changed to say which side of the fight they belong to.',
    summaryEl:
      'Όταν διαλέγεις απαίτηση στον picker ικανοτήτων, σου λέει πλέον πόσοι χαρακτήρες την καλύπτουν πραγματικά, μετρημένοι για τη λειτουργία στην οποία βρίσκεσαι — και σε προειδοποιεί όταν είναι πέντε ή λιγότεροι, κάτι που συμβαίνει συχνά σε Captain mode (το «Enemy Resilience» ταιριάζει με 137 χαρακτήρες συνολικά, αλλά μόνο με έναν ως Captain). Διορθώθηκαν επίσης φίλτρα που δεν δούλευαν σωστά, ανάμεσά τους ένα που δεν επέστρεφε απολύτως τίποτα, και άλλαξαν δύο μπερδεμένα ονόματα φίλτρων ώστε να φαίνεται σε ποια πλευρά της μάχης ανήκουν.',
    added: [
      {
        en: 'Each requirement tile shows how many characters match it, counted for Captain mode when you are in Captain mode.',
        el: 'Κάθε απαίτηση δείχνει πόσοι χαρακτήρες την καλύπτουν, μετρημένοι για Captain mode όταν είσαι σε Captain mode.',
      },
      {
        en: 'A warning on requirements that almost nothing satisfies, so you know before you build.',
        el: 'Προειδοποίηση στις απαιτήσεις που σχεδόν κανείς δεν καλύπτει, ώστε να το ξέρεις πριν φτιάξεις ομάδα.',
      },
    ],
    improved: [
      {
        en: '"Resilience" is now "Protect from Defeat (Resilience)", so it is no longer confused with the enemy buff of the same name.',
        el: 'Το «Resilience» έγινε «Protect from Defeat (Resilience)», για να μην μπερδεύεται με το ομώνυμο buff του εχθρού.',
      },
      {
        en: 'The chain debuff cure is now findable by its in-game name, "Chain Coefficient Reduction", instead of a name that described the opposite effect.',
        el: 'Η θεραπεία του chain debuff βρίσκεται πλέον με το όνομά της στο παιχνίδι, «Chain Coefficient Reduction», αντί για ένα όνομα που περιέγραφε το αντίθετο εφέ.',
      },
    ],
    fixed: [
      {
        en: 'The Protect from Defeat filter returned zero characters; it now returns the 67 that actually have it.',
        el: 'Το φίλτρο Protect from Defeat δεν επέστρεφε κανέναν χαρακτήρα· τώρα επιστρέφει τους 67 που όντως το έχουν.',
      },
      {
        en: 'Asking for a high number of turns wiped out permanent cures: Remove Poison returned none of its 107, Remove Paralysis none of its 84 and Remove Stun none at all. A permanent removal now satisfies any turn requirement.',
        el: 'Ζητώντας μεγάλο αριθμό γύρων εξαφανίζονταν οι μόνιμες θεραπείες: το Remove Poison δεν επέστρεφε κανέναν από τους 107 του, το Remove Paralysis κανέναν από τους 84 και το Remove Stun κανέναν απολύτως. Πλέον μια μόνιμη αφαίρεση καλύπτει οποιαδήποτε απαίτηση γύρων.',
      },
      {
        en: 'Boosts against delayed enemies missed six Captains whose text lists Delay together with other statuses (122 to 128).',
        el: 'Τα boosts εναντίον delayed εχθρών έχαναν έξι Captains που αναφέρουν το Delay μαζί με άλλα statuses (από 122 σε 128).',
      },
      {
        en: 'Barrier duration reduction missed characters whose second effect is joined with "and" instead of a comma, such as Blackbeard and Caribou.',
        el: 'Η μείωση διάρκειας Barrier έχανε χαρακτήρες που το δεύτερο εφέ τους ενώνεται με «and» αντί για κόμμα, όπως ο Blackbeard και ο Caribou.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.97',
    date: '2026-07-18',
    headline: {
      en: 'Delayed-effect specials stop going missing',
      el: 'Δεν χάνονται πια τα specials με καθυστερημένο effect',
    },
    summaryEn:
      'Some specials describe their effect as landing "in the next turn" instead of "in the following turn" — the same thing, worded differently. Those were quietly skipped when you filtered for delayed effects. Doc Q and Blackbeard now show up in that filter where they always belonged.',
    summaryEl:
      'Κάποια specials γράφουν ότι το effect τους πέφτει «in the next turn» αντί για «in the following turn» — το ίδιο πράγμα, με άλλα λόγια. Αυτά έμεναν αθόρυβα εκτός όταν φιλτράριζες για καθυστερημένα effects. Ο Doc Q και ο Blackbeard εμφανίζονται πλέον εκεί που ανήκαν εξαρχής.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The delayed-effect special filter now also catches specials worded "in the next turn", adding Doc Q and Blackbeard',
        el: 'Το φίλτρο για specials με καθυστερημένο effect πιάνει πλέον και τη διατύπωση «in the next turn», προσθέτοντας τον Doc Q και τον Blackbeard',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.96',
    date: '2026-07-18',
    userVisible: true,
    headline: {
      en: 'Three ability filters stop listing opposites',
      el: 'Τρία φίλτρα σταματούν να δείχνουν τα αντίθετα',
    },
    summaryEn:
      'Three filters in the ability picker were returning characters that do the opposite of what you asked for. "Increase Damage Taken" mixed in every character that removes the debuff alongside those that inflict it, and the buff-duration filter listed characters that shorten enemy buffs instead of extending your own. Both lists are much shorter and correct now, so what you pick is what you get.',
    summaryEl:
      'Τρία φίλτρα στον picker ικανοτήτων έβγαζαν χαρακτήρες που κάνουν ακριβώς το αντίθετο από αυτό που ζητούσες. Το "Increase Damage Taken" ανακάτευε όσους αφαιρούν το debuff μαζί με όσους το ρίχνουν, ενώ το φίλτρο για τη διάρκεια των buff έδειχνε χαρακτήρες που κόβουν τα buff των εχθρών αντί να επεκτείνουν τα δικά σου. Και οι δύο λίστες είναι τώρα πολύ πιο μικρές και σωστές, οπότε παίρνεις αυτό που διάλεξες.',
    added: [],
    improved: [],
    fixed: [
      {
        en: '"Increase Damage Taken" now lists only the 99 characters that actually inflict it, instead of 214 that included every debuff remover',
        el: 'Το "Increase Damage Taken" δείχνει πλέον μόνο τους 99 χαρακτήρες που πραγματικά το ρίχνουν, αντί για 214 που περιλάμβαναν και όσους το αφαιρούν',
      },
      {
        en: 'The buff-duration filter dropped from 264 to 213 characters, losing the ones that shorten enemy buffs rather than extend yours',
        el: 'Το φίλτρο διάρκειας buff έπεσε από 264 σε 213 χαρακτήρες, χάνοντας όσους κόβουν buff εχθρών αντί να επεκτείνουν τα δικά σου',
      },
      {
        en: "Charlotte Smoothie appears again under the filter for removing an enemy's Increase Defense, which a typo in the game's own text had hidden",
        el: 'Η Charlotte Smoothie εμφανίζεται ξανά στο φίλτρο για αφαίρεση του Increase Defense των εχθρών, που την έκρυβε ένα ορθογραφικό στο ίδιο το κείμενο του παιχνιδιού',
      },
    ],
  },
  {
    version: '0.0.95',
    date: '2026-07-17',
    headline: {
      en: 'PERFECT-timing abilities show up again',
      el: 'Οι ικανότητες με PERFECT εμφανίζονται ξανά',
    },
    summaryEn:
      'The tap-timing filter was blind to anything written in the plural — "3 PERFECTs in a row", "N consecutive PERFECTs" — which is exactly how most captains word it. Gear Third Luffy, Law, Akainu, Morley and roughly a hundred more were simply missing from it. Matches went from 331 to 436, and nothing wrong crept in: effects that only make PERFECTs easier to hit still stay out.',
    summaryEl:
      'Το φίλτρο για tap timing δεν έβλεπε τίποτα γραμμένο στον πληθυντικό — «3 PERFECTs in a row», «N consecutive PERFECTs» — που είναι ακριβώς ο τρόπος που το γράφουν οι περισσότεροι captains. Gear Third Luffy, Law, Akainu, Morley και άλλοι εκατό περίπου απλώς έλειπαν. Τα αποτελέσματα πήγαν από 331 σε 436, χωρίς να μπει τίποτα άσχετο: τα εφέ που απλώς κάνουν τα PERFECT πιο εύκολα μένουν εκτός.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Abilities that ask for consecutive PERFECTs are now matched by the tap-timing filter — 105 characters that were missing came back.',
        el: 'Οι ικανότητες που ζητούν συνεχόμενα PERFECT πιάνονται πλέον από το φίλτρο tap timing — 105 χαρακτήρες που έλειπαν επέστρεψαν.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.94',
    date: '2026-07-17',
    headline: {
      en: 'Special filters catch more characters',
      el: 'Τα φίλτρα special πιάνουν περισσότερους χαρακτήρες',
    },
    summaryEn:
      'Another pass over the Special filters on Captain Coverage. A handful of characters whose special is worded unusually were being missed, and one was filed under exactly the effect her special says it does not touch. The tap-timing filter was also renamed, because players search for "PERFECT" and the old name returned nothing.',
    summaryEl:
      'Ακόμα ένα πέρασμα στα φίλτρα Special του Captain Coverage. Λίγοι χαρακτήρες με ασυνήθιστη διατύπωση στο special τους έμεναν εκτός, ενώ μία καταχωρούνταν ακριβώς στο effect που το special της λέει ρητά ότι δεν αγγίζει. Το φίλτρο tap timing μετονομάστηκε κιόλας, γιατί οι παίκτες ψάχνουν «PERFECT» και το παλιό όνομα δεν έβγαζε τίποτα.',
    added: [],
    improved: [
      {
        en: 'The tap-timing filter is now called "Tap-Timing Requirement (PERFECT)", so searching for PERFECT actually finds it.',
        el: 'Το φίλτρο tap timing λέγεται πλέον «Tap-Timing Requirement (PERFECT)», ώστε η αναζήτηση για PERFECT να το βρίσκει.',
      },
    ],
    fixed: [
      {
        en: 'Characters who remove Damage Reduction from all enemies were missed by that filter and now show up.',
        el: 'Χαρακτήρες που αφαιρούν Damage Reduction από όλους τους εχθρούς έλειπαν από το φίλτρο και εμφανίζονται πια.',
      },
      {
        en: 'Saintess Gunko was listed under Threshold Damage Reduction removal, the one effect her special explicitly leaves alone. She is now under the effect she really removes.',
        el: 'Η Saintess Gunko εμφανιζόταν στην αφαίρεση Threshold Damage Reduction, το μοναδικό effect που το special της ρητά δεν πειράζει. Τώρα βρίσκεται στο effect που όντως αφαιρεί.',
      },
      {
        en: "Bobbin's special cures two debuffs in one sentence; the ATK DOWN half was being ignored and is now matched.",
        el: 'Το special του Bobbin καθαρίζει δύο debuffs σε μία πρόταση· το κομμάτι του ATK DOWN αγνοούνταν και πλέον αναγνωρίζεται.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.93',
    date: '2026-07-17',
    userVisible: true,
    headline: {
      en: 'Searching "Color Affinity" finds it now',
      el: 'Η αναζήτηση «Color Affinity» βρίσκει πλέον αποτέλεσμα',
    },
    summaryEn:
      'The buff the game normally calls Color Affinity was only listed as "Boost Type Effects", so typing color affinity in the ability filter returned nothing at all — even though 426 characters have it. It is now shown as Boost Type Effects (Color Affinity) and turns up under either name.',
    summaryEl:
      'Το buff που το παιχνίδι το λέει συνήθως Color Affinity ήταν καταχωρημένο μόνο ως «Boost Type Effects», οπότε αν έγραφες color affinity στο φίλτρο των abilities δεν έβγαινε τίποτα — παρότι το έχουν 426 χαρακτήρες. Πλέον εμφανίζεται ως Boost Type Effects (Color Affinity) και το βρίσκεις και με τα δύο ονόματα.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The Color Affinity buff is findable by the name players actually use',
        el: 'Το buff Color Affinity βρίσκεται πλέον με το όνομα που χρησιμοποιούν οι παίκτες',
      },
    ],
  },
  {
    version: '0.0.92',
    date: '2026-07-17',
    userVisible: true,
    headline: {
      en: 'Special filters tell the truth about cures',
      el: 'Τα φίλτρα special λένε την αλήθεια για τα cures',
    },
    summaryEn:
      'A pass over 23 special-ability filters found that a lot of specials were being described wrongly. Cures that last a few turns were shown as clearing a status permanently, maxed characters were listed with their level 1 turn counts, and one filter was so broken it found almost nobody. All of that is corrected, so what a special filter promises is what the special does.',
    summaryEl:
      'Ένα πέρασμα σε 23 φίλτρα special ικανοτήτων έδειξε ότι πολλά special περιγράφονταν λάθος. Cures που κρατούν λίγους γύρους εμφανίζονταν σαν να καθαρίζουν μόνιμα το status, οι maxed χαρακτήρες καταγράφονταν με τους γύρους του level 1, και ένα φίλτρο ήταν τόσο χαλασμένο που δεν έβρισκε σχεδόν κανέναν. Όλα αυτά διορθώθηκαν, ώστε αυτό που υπόσχεται ένα φίλτρο special να είναι αυτό που κάνει το special.',
    added: [],
    improved: [],
    fixed: [
      {
        en: '50 characters advertised a permanent status clear for what is really a cure lasting a set number of turns. Kalifa, for example, showed a permanent Paralysis clear while her real Poison clear was missing.',
        el: '50 χαρακτήρες διαφήμιζαν μόνιμο καθάρισμα status ενώ στην πραγματικότητα κάνουν cure για συγκεκριμένους γύρους. Η Kalifa, π.χ., έδειχνε μόνιμο καθάρισμα Paralysis ενώ το πραγματικό της Poison clear έλειπε.',
      },
      {
        en: 'Maxed characters showed their level 1 turn counts. Gladius cures Despair for 2 turns but was listed as 1; 144 entries across 75 characters are now right.',
        el: 'Οι maxed χαρακτήρες έδειχναν τους γύρους του level 1. Ο Gladius κάνει cure στο Despair για 2 γύρους ενώ γραφόταν 1· 144 εγγραφές σε 75 χαρακτήρες είναι πλέον σωστές.',
      },
      {
        en: 'The Chain multiplier boost filter matched only 2 characters out of 312, because those specials always add a decimal ("Adds 0.5x to Chain multiplier") and the decimal point broke the match. It finds them now.',
        el: 'Το φίλτρο για boost στον Chain multiplier έβρισκε μόλις 2 χαρακτήρες από 312, γιατί αυτά τα special προσθέτουν πάντα δεκαδικό («Adds 0.5x to Chain multiplier») και η τελεία χαλούσε το ταίριασμα. Τώρα τους βρίσκει.',
      },
    ],
  },
  {
    version: '0.0.91',
    date: '2026-07-17',
    headline: {
      en: 'Version marker, no app changes',
      el: 'Απλή σήμανση έκδοσης, χωρίς αλλαγές',
    },
    summaryEn:
      'This version carries no changes to the app. Nothing was added, removed or fixed for players.',
    summaryEl:
      'Αυτή η έκδοση δεν φέρνει καμία αλλαγή στην εφαρμογή. Δεν προστέθηκε, δεν αφαιρέθηκε και δεν διορθώθηκε τίποτα για τους παίκτες.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.90',
    date: '2026-07-16',
    headline: {
      en: 'Ability filters finally find the right units',
      el: 'Τα φίλτρα ικανοτήτων βρίσκουν επιτέλους τις σωστές μονάδες',
    },
    summaryEn:
      "A long sweep through how the app reads ability text, and the effect on filters is big. Several filters had been missing most of the characters that belong in them: end-of-turn damage went from 19 captains to 127, boost against Poisoned enemies from 7 to 53, and removing an enemy's Percent Damage Reduction from 99 characters to 347. Others were catching units that never belonged, like Chain Lock being counted as an orb lock. Filter results in Captain Coverage and Auto Team Builder now line up far better with what the abilities actually say.",
    summaryEl:
      'Μια μεγάλη σάρωση στο πώς διαβάζει η εφαρμογή τα κείμενα των ικανοτήτων, με μεγάλη διαφορά στα φίλτρα. Αρκετά φίλτρα έχαναν τους περισσότερους χαρακτήρες που τους ανήκουν: το end-of-turn damage πήγε από 19 captain σε 127, το boost εναντίον δηλητηριασμένων εχθρών από 7 σε 53 και η αφαίρεση του Percent Damage Reduction του εχθρού από 99 χαρακτήρες σε 347. Άλλα πάλι έπιαναν μονάδες που δεν είχαν καμία σχέση, όπως το Chain Lock που μετρούσε ως orb lock. Τα αποτελέσματα σε Captain Coverage και Auto Team Builder ταιριάζουν πλέον πολύ καλύτερα με αυτό που λένε πραγματικά οι ικανότητες.',
    added: [],
    improved: [
      {
        en: "Effects written only in a character's super special, or only in the special's top level, are now read too - so maxed units stop looking weaker than they are.",
        el: "Εφέ που γράφονται μόνο στο super special ή μόνο στο ανώτατο επίπεδο του special διαβάζονται πλέον κι αυτά, οπότε οι maxed μονάδες σταματούν να φαίνονται πιο αδύναμες απ' ό,τι είναι.",
      },
      {
        en: 'Far more characters now show up under end-of-turn damage, boost against Poisoned enemies, boost against delayed enemies and boost against DEF-reduced enemies.',
        el: 'Πολύ περισσότεροι χαρακτήρες εμφανίζονται πλέον σε end-of-turn damage, boost εναντίον δηλητηριασμένων, boost εναντίον καθυστερημένων και boost εναντίον εχθρών με μειωμένο DEF.',
      },
      {
        en: "Enemy Percent Damage Reduction removal is found wherever it appears in a special's list, not only when it happens to be listed second.",
        el: 'Η αφαίρεση Percent Damage Reduction του εχθρού βρίσκεται όπου κι αν εμφανίζεται μέσα στη λίστα ενός special, όχι μόνο όταν τύχει να είναι δεύτερη.',
      },
      {
        en: 'Durations written as a range, like "reduces duration by 1-5 turns", are now understood.',
        el: 'Διάρκειες γραμμένες ως εύρος, όπως «μειώνει τη διάρκεια κατά 1-5 turns», γίνονται πλέον κατανοητές.',
      },
    ],
    fixed: [
      {
        en: 'Chain Lock no longer counts as an orb lock, and locking orbs no longer counts as locking the chain multiplier.',
        el: 'Το Chain Lock δεν μετράει πια ως orb lock, και το κλείδωμα orbs δεν μετράει ως κλείδωμα του chain multiplier.',
      },
      {
        en: 'Characters that merely mention "Additional Damage" or "Base ATK Boost" are no longer listed as granting it.',
        el: 'Χαρακτήρες που απλώς αναφέρουν «Additional Damage» ή «Base ATK Boost» δεν εμφανίζονται πια ως να το δίνουν.',
      },
      {
        en: '"Nullifies Remove Beneficial Effects", which protects your own buffs, is no longer read as stripping the enemy\'s.',
        el: 'Το «Nullifies Remove Beneficial Effects», που προστατεύει τα δικά σου buff, δεν διαβάζεται πια ως αφαίρεση των buff του εχθρού.',
      },
      {
        en: 'Class Change is no longer confused with an "Advantageous Class" damage boost, and "changes both Classes" is now recognised.',
        el: 'Το Class Change δεν μπερδεύεται πια με boost «Advantageous Class», και το «changes both Classes» αναγνωρίζεται πλέον.',
      },
      {
        en: 'The Weaken filter now finds the units that actually inflict Weaken, and is spelled the way the game spells it.',
        el: 'Το φίλτρο Weaken βρίσκει πλέον τις μονάδες που όντως ρίχνουν Weaken, και γράφεται όπως το γράφει το παιχνίδι.',
      },
      {
        en: 'The chain multiplier minimum/maximum filter stopped matching "MAX HP" and Minimum-Chain ATK Down.',
        el: 'Το φίλτρο ελάχιστου/μέγιστου chain multiplier σταμάτησε να πιάνει το «MAX HP» και το Minimum-Chain ATK Down.',
      },
      {
        en: '"Fixed True Typeless damage" is now recognised as fixed damage.',
        el: 'Το «Fixed True Typeless damage» αναγνωρίζεται πλέον ως fixed damage.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.89',
    date: '2026-07-14',
    userVisible: true,
    headline: {
      en: 'Poison filter stops listing the wrong Captains',
      el: 'Το φίλτρο Poison σταματά να δείχνει λάθος Captains',
    },
    summaryEn:
      'Searching for characters that poison enemies was handing back seven captains that poison nothing at all — Luffy VS Kaido, Master Caesar, Caesar, Hancock and Reiju only let poison from somewhere else get past enemy Debuff Protection. They are gone, and so are matches where the text was really about removing Poison or hitting enemies that are already poisoned. The filter now lists 4 genuine poison captains instead of 11 — Magellan and Reiju — and 64 characters overall instead of 77.',
    summaryEl:
      'Η αναζήτηση για χαρακτήρες που ρίχνουν Poison στους εχθρούς έβγαζε επτά captains που δεν ρίχνουν τίποτα — οι Luffy VS Kaido, Master Caesar, Caesar, Hancock και Reiju απλώς αφήνουν poison από αλλού να περάσει το Debuff Protection του εχθρού. Έφυγαν, μαζί με τα matches όπου το κείμενο μιλούσε στην πραγματικότητα για αφαίρεση Poison ή για χτύπημα σε ήδη δηλητηριασμένους εχθρούς. Το φίλτρο δείχνει τώρα 4 πραγματικούς poison captains αντί για 11 — Magellan και Reiju — και 64 χαρακτήρες συνολικά αντί για 77.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Captains that only let poison bypass enemy immunity no longer appear as characters that poison enemies',
        el: 'Οι captains που απλώς αφήνουν το poison να περάσει το immunity του εχθρού δεν εμφανίζονται πια σαν χαρακτήρες που ρίχνουν Poison',
      },
      {
        en: 'Abilities that remove Poison, or that boost damage against already poisoned enemies, no longer count as inflicting it',
        el: 'Τα abilities που αφαιρούν Poison, ή που ανεβάζουν damage σε ήδη δηλητηριασμένους εχθρούς, δεν μετράνε πια σαν να το ρίχνουν',
      },
    ],
  },
  {
    version: '0.0.88',
    date: '2026-07-14',
    headline: {
      en: 'Delayed-effect filter drops two wrong matches',
      el: 'Το φίλτρο delayed effect χωρίς δύο λάθος αποτελέσματα',
    },
    summaryEn:
      'The filter for effects that fire on a later turn was also catching characters whose ATK simply climbs each turn up to a cap "after 20 turns" — Elizabello II is the clear case, where nothing actually launches on turn 20 and the boost is already running from turn one. Those two entries no longer appear, so the filter shows only genuinely delayed effects.',
    summaryEl:
      'Το φίλτρο για effects που ενεργοποιούνται σε επόμενο γύρο έπιανε και χαρακτήρες που απλώς ανεβάζουν ATK κάθε γύρο μέχρι ένα ταβάνι «μετά από 20 γύρους» — χαρακτηριστική περίπτωση ο Elizabello II, όπου τίποτα δεν ενεργοποιείται στον 20ό γύρο και το boost δουλεύει ήδη από τον πρώτο. Αυτές οι δύο καταχωρήσεις δεν εμφανίζονται πια, οπότε το φίλτρο δείχνει μόνο πραγματικά καθυστερημένα effects.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Characters whose ATK only ramps up to a cap after a number of turns no longer show in the delayed-effect filter.',
        el: 'Χαρακτήρες που απλώς ανεβάζουν ATK μέχρι ένα ταβάνι μετά από κάποιους γύρους δεν εμφανίζονται πλέον στο φίλτρο delayed effect.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.87',
    date: '2026-07-14',
    headline: {
      en: 'Resistance-down filter finds more specials',
      el: 'Το φίλτρο Resistance-down βρίσκει περισσότερα specials',
    },
    summaryEn:
      "Some specials describe lowering an enemy's Type or Class Resistance with wording the filter did not recognise, so those characters were missing from the results. That wording is now understood, and characters like Caesar & Monet show up when you filter for a resistance-down effect. Nothing that was already listed changed.",
    summaryEl:
      'Κάποια specials περιγράφουν τη μείωση του Type ή Class Resistance ενός εχθρού με διατύπωση που το φίλτρο δεν αναγνώριζε, οπότε αυτοί οι χαρακτήρες έλειπαν από τα αποτελέσματα. Τώρα η διατύπωση αναγνωρίζεται και χαρακτήρες όπως ο Caesar & Monet εμφανίζονται όταν φιλτράρεις για resistance-down. Ό,τι έβγαινε ήδη παραμένει ίδιο.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Specials that lower enemy Type or Class Resistance are now picked up whatever wording the game uses for them.',
        el: 'Τα specials που ρίχνουν το Type ή Class Resistance των εχθρών πιάνονται πλέον όποια διατύπωση κι αν χρησιμοποιεί το παιχνίδι.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.86',
    date: '2026-07-14',
    headline: {
      en: 'ATK Down cures no longer over-counted',
      el: 'Πιο σωστά αποτελέσματα στα cure για ATK Down',
    },
    summaryEn:
      'Minimum-Chain ATK Down and Maximum-Chain ATK Down are separate debuffs from plain ATK Down, and a character that only clears the chain version will not save you from the plain one. Five Captains — the Ace and Burgess variants and Sanji & Reiju — used to show up when you filtered for ATK Down removal even though they only cure the chain variant. They no longer appear there, so the list you get is the list that will actually work in the fight.',
    summaryEl:
      'Το Minimum-Chain ATK Down και το Maximum-Chain ATK Down είναι ξεχωριστά debuff από το σκέτο ATK Down, και όποιος καθαρίζει μόνο την chain εκδοχή δεν σε σώζει από το κανονικό. Πέντε Captains — οι εκδοχές του Ace και του Burgess και οι Sanji & Reiju — εμφανίζονταν όταν φιλτράριζες για αφαίρεση ATK Down, ενώ καθαρίζουν μόνο την chain εκδοχή. Δεν βγαίνουν πια εκεί, οπότε η λίστα που βλέπεις είναι αυτή που θα δουλέψει στη μάχη.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Characters that only clear Minimum-Chain or Maximum-Chain ATK Down no longer appear in the plain ATK Down cure filter',
        el: 'Οι χαρακτήρες που καθαρίζουν μόνο Minimum-Chain ή Maximum-Chain ATK Down δεν εμφανίζονται πια στο φίλτρο για σκέτο ATK Down',
      },
      {
        en: 'Characters who cure both keep showing up, so nothing genuinely useful was lost',
        el: 'Όσοι καθαρίζουν και τα δύο παραμένουν στη λίστα, οπότε δεν χάθηκε κάτι πραγματικά χρήσιμο',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.85',
    date: '2026-07-14',
    headline: {
      en: 'Typeless damage specials are found correctly',
      el: 'Τα specials με typeless damage βρίσκονται σωστά',
    },
    summaryEn:
      'Looking for characters that deal "Other" (typeless) damage — the kind that hits every colour for the same amount — was missing everyone whose text adds True or Fixed in the middle, like "Typeless True damage" or "Typeless Fixed True damage". That was 94 characters, including Kizaru, Whitebeard and Cat Viper. They now appear. Plain True damage stays out of this filter on purpose: it ignores enemy DEF but still follows the colour matchup, so it is a different thing.',
    summaryEl:
      'Η αναζήτηση για χαρακτήρες με «Other» (typeless) damage — αυτό που χτυπάει το ίδιο σε κάθε χρώμα — έχανε όσους έχουν True ή Fixed ανάμεσα στις λέξεις, όπως «Typeless True damage» ή «Typeless Fixed True damage». Ήταν 94 χαρακτήρες, μεταξύ τους Kizaru, Whitebeard και Cat Viper. Πλέον εμφανίζονται κανονικά. Το σκέτο True damage μένει επίτηδες εκτός αυτού του φίλτρου: αγνοεί το DEF του εχθρού αλλά εξακολουθεί να ακολουθεί το matchup των χρωμάτων, οπότε είναι άλλο πράγμα.',
    added: [],
    improved: [],
    fixed: [
      {
        en: '94 characters with "Typeless True" or "Typeless Fixed True" damage now appear under the typeless damage filter.',
        el: '94 χαρακτήρες με «Typeless True» ή «Typeless Fixed True» damage εμφανίζονται πλέον στο φίλτρο typeless damage.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.84',
    date: '2026-07-14',
    headline: {
      en: 'Orb Effects filter now means Orb Effects',
      el: 'Το φίλτρο Orb Effects σημαίνει πλέον Orb Effects',
    },
    summaryEn:
      'Asking for captains that boost Orb Effects gave back 29 characters, but only 3 of them actually do it. The rest were captains that boost orb drop chances, make orbs beneficial, or work with Orb Amplification — different mechanics that happened to mention orbs. The filter now returns only the real Orb Effects boosters.',
    summaryEl:
      "Ζητώντας captains που ενισχύουν τα Orb Effects έπαιρνες 29 χαρακτήρες, ενώ μόνο οι 3 το κάνουν στ' αλήθεια. Οι υπόλοιποι ανέβαζαν την πιθανότητα για orbs, έκαναν τα orbs beneficial ή δούλευαν με Orb Amplification — άλλοι μηχανισμοί που απλώς ανέφεραν orbs. Πλέον το φίλτρο επιστρέφει μόνο τους πραγματικούς.",
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Captain Coverage: the Orb Effects boost filter dropped from 29 results to the 3 captains that genuinely grant it (Lucci & Kaku, Nami & Sanji, Vasco Shot)',
        el: 'Captain Coverage: το φίλτρο για boost σε Orb Effects πέρασε από 29 αποτελέσματα στους 3 captains που το δίνουν πραγματικά (Lucci & Kaku, Nami & Sanji, Vasco Shot)',
      },
      {
        en: 'Captains that only raise orb drop chances or make orbs beneficial, like Shanks, Rayleigh, Eneru and Jinbe, are no longer mixed in',
        el: 'Captains που απλώς ανεβάζουν την πιθανότητα για orbs ή τα κάνουν beneficial, όπως ο Shanks, ο Rayleigh, ο Eneru και ο Jinbe, δεν μπερδεύονται πια μέσα',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.83',
    date: '2026-07-14',
    userVisible: true,
    headline: {
      en: 'Percent damage keeps up with new wording',
      el: 'Το Percent Damage πιάνει και τη νέα διατύπωση',
    },
    summaryEn:
      'Some characters now describe their percent-HP damage as "reduces enemies\' HP by N%" rather than the older phrasing, and those were about to fall out of the Percent Damage filter the next time the game data refreshed. The filter recognises both wordings now, so units like Law - Finger-Controlled Boulder stay in the list. Specials that cost you your own HP are still correctly kept out of it.',
    summaryEl:
      'Κάποιοι χαρακτήρες περιγράφουν πλέον το percent-HP damage τους ως "reduces enemies\' HP by N%" αντί για την παλιότερη διατύπωση, και ήταν έτοιμοι να πέσουν έξω από το φίλτρο Percent Damage στην επόμενη ανανέωση δεδομένων. Το φίλτρο αναγνωρίζει τώρα και τις δύο διατυπώσεις, οπότε χαρακτήρες όπως ο Law - Finger-Controlled Boulder μένουν στη λίστα. Τα specials που σου κοστίζουν δικό σου HP σωστά εξακολουθούν να μην μπαίνουν εκεί.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Characters whose text says "reduces enemies\' HP by a percentage" keep their Percent Damage tag instead of silently disappearing from the filter',
        el: 'Χαρακτήρες που γράφουν "reduces enemies\' HP by a percentage" κρατάνε το tag Percent Damage αντί να εξαφανίζονται αθόρυβα από το φίλτρο',
      },
    ],
  },
  {
    version: '0.0.82',
    date: '2026-07-14',
    headline: {
      en: 'Defeat Enemy filter finds real executes only',
      el: 'Το Defeat Enemy βρίσκει μόνο πραγματικά execute',
    },
    summaryEn:
      'The Defeat Enemy filter had been lumping three unrelated things together: the genuine instant-KO effect, captains that merely gain ATK after you defeat an enemy, and characters that protect your crew from being defeated. It now matches only the real "instantly defeats" wording, so 34 captains that never had an execute have left that list.',
    summaryEl:
      'Το φίλτρο Defeat Enemy έβαζε στο ίδιο τσουβάλι τρία άσχετα πράγματα: το γνήσιο instant-KO, captains που απλώς παίρνουν ATK αφού νικήσεις έναν εχθρό, και χαρακτήρες που προστατεύουν την ομάδα από ήττα. Πλέον πιάνει μόνο το πραγματικό «instantly defeats», οπότε 34 captains που δεν είχαν ποτέ execute έφυγαν από αυτή τη λίστα.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Captains whose ability only stacks ATK after a defeated enemy no longer appear under Defeat Enemy.',
        el: 'Captains που απλώς μαζεύουν ATK αφού πέσει ένας εχθρός δεν εμφανίζονται πια στο Defeat Enemy.',
      },
      {
        en: 'Loss Prevention characters — the ones that stop your crew from being defeated — are no longer counted as the opposite effect.',
        el: 'Οι χαρακτήρες Loss Prevention — αυτοί που εμποδίζουν την ήττα της ομάδας σου — δεν μετράνε πια ως το αντίθετο εφέ.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.81',
    date: '2026-07-14',
    headline: {
      en: 'PERFECT filter now finds 193 Captains',
      el: 'Το φίλτρο PERFECT βρίσκει πια 193 Captains',
    },
    summaryEn:
      'The Captain Coverage filter for Captains whose boost depends on PERFECT tap timing was only catching the ones whose text literally said "PERFECT hits". Captains that ask for the third PERFECT in a row, or that keep the boost until your first non-PERFECT hit, or that reward each PERFECT you land, were all missing from the list. The filter now returns 193 Captains instead of 38.',
    summaryEl:
      'Το φίλτρο του Captain Coverage για Captains που το boost τους εξαρτάται από PERFECT tap timing έπιανε μόνο όσους έγραφαν κατά λέξη «PERFECT hits». Captains που ζητούν το τρίτο συνεχόμενο PERFECT, ή που κρατούν το boost μέχρι το πρώτο χτύπημα που δεν είναι PERFECT, ή που ανταμείβουν κάθε PERFECT, έλειπαν όλοι από τη λίστα. Πλέον το φίλτρο επιστρέφει 193 Captains αντί για 38.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The PERFECT tap-timing filter now finds every Captain whose boost is gated on PERFECT hits, however the ability is worded — 193 Captains instead of 38.',
        el: 'Το φίλτρο PERFECT tap timing βρίσκει πλέον κάθε Captain που το boost του απαιτεί PERFECT, όπως κι αν είναι διατυπωμένο — 193 Captains αντί για 38.',
      },
      {
        en: 'The same fix reaches specials, which now match 149 characters instead of 139.',
        el: 'Η ίδια διόρθωση φτάνει και στα specials, που πιάνουν πια 149 χαρακτήρες αντί για 139.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.80',
    date: '2026-07-13',
    userVisible: true,
    headline: {
      en: 'Bind-curing Captains show up again',
      el: 'Ξαναβρίσκονται οι Captains που καθαρίζουν Bind',
    },
    summaryEn:
      'Captains whose ability removes Bind duration "completely" were not being tagged as Bind removers, so filtering for that effect never returned them. Four of them — Kizaru, both S-Shark versions and RRG — are now recognised, and enemy Percent Damage Reduction removals written the same way are picked up too.',
    summaryEl:
      'Οι Captains που το ability τους αφαιρεί το Bind duration «completely» δεν καταγράφονταν ως Bind removers, οπότε το φίλτρο για αυτό το effect δεν τους έβρισκε ποτέ. Τέσσερις από αυτούς — ο Kizaru, και οι δύο εκδοχές του S-Shark και ο RRG — αναγνωρίζονται πλέον, ενώ πιάνονται και οι αφαιρέσεις Percent Damage Reduction του εχθρού που είναι γραμμένες με τον ίδιο τρόπο.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Filtering for Bind removal now returns 4 more Captains that were being missed',
        el: 'Το φίλτρο για αφαίρεση Bind επιστρέφει πλέον 4 Captains ακόμη που έλειπαν',
      },
      {
        en: 'Captains that remove the enemy\'s Percent Damage Reduction "completely" are matched too',
        el: 'Πιάνονται και οι Captains που αφαιρούν «completely» το Percent Damage Reduction του εχθρού',
      },
    ],
  },
  {
    version: '0.0.79',
    date: '2026-07-13',
    userVisible: true,
    headline: {
      en: 'Color Affinity captains, only the real ones',
      el: 'Captain με Color Affinity, μόνο οι πραγματικοί',
    },
    summaryEn:
      'Filtering for captains that grant Color Affinity or Type Effects used to return far too many. Of the 56 captains it listed, only 25 actually hand you the buff. The other 31 merely mention it — they extend its duration, boost its effect, convert it, or require you to already have one — and they no longer show up under that filter.',
    summaryEl:
      "Το φίλτρο για Captain που δίνουν Color Affinity ή Type Effects έβγαζε πολύ περισσότερους απ' όσους έπρεπε. Από τους 56 που εμφάνιζε, μόνο οι 25 σου δίνουν όντως το buff. Οι υπόλοιποι 31 απλώς το αναφέρουν — επεκτείνουν τη διάρκειά του, ενισχύουν το εφέ του, το μετατρέπουν ή απαιτούν να το έχεις ήδη — και δεν εμφανίζονται πλέον σε αυτό το φίλτρο.",
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The Color Affinity / Type Effects captain filter went from 56 matches down to the 25 captains that genuinely grant the buff.',
        el: 'Το φίλτρο Captain για Color Affinity / Type Effects έπεσε από 56 αποτελέσματα στους 25 Captain που πραγματικά δίνουν το buff.',
      },
      {
        en: 'Captains that only boost or lengthen an existing Color Affinity buff, such as Vegapunk Shaka, are no longer counted as granting one.',
        el: 'Οι Captain που απλώς ενισχύουν ή παρατείνουν ένα υπάρχον Color Affinity buff, όπως ο Vegapunk Shaka, δεν μετρούν πλέον σαν να το δίνουν.',
      },
    ],
  },
  {
    version: '0.0.78',
    date: '2026-07-13',
    headline: {
      en: 'Chain Multiplier Growth Rate filter corrected',
      el: 'Διόρθωση στο φίλτρο Chain Multiplier Growth Rate',
    },
    summaryEn:
      'Mostly routine internal updates. The one thing you will notice is on captain filtering: looking for captains that boost Chain Multiplier Growth Rate no longer returns two units that do not actually grant it — they only extend or amplify a growth-rate buff someone else gave you. Their specials are unaffected and still match as before.',
    summaryEl:
      'Κυρίως εσωτερικές ενημερώσεις ρουτίνας. Το ένα πράγμα που θα προσέξεις αφορά το φιλτράρισμα των captains: όταν ψάχνεις captains που δίνουν boost στο Chain Multiplier Growth Rate, δεν σου βγαίνουν πια δύο units που στην ουσία δεν το δίνουν — απλώς επεκτείνουν ή ενισχύουν ένα growth-rate buff που σου έδωσε κάποιος άλλος. Τα specials τους δεν επηρεάζονται και εξακολουθούν να ταιριάζουν κανονικά.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The Chain Multiplier Growth Rate captain filter now lists only captains that genuinely grant it, not units that merely extend or amplify an existing buff',
        el: 'Το φίλτρο captain για Chain Multiplier Growth Rate δείχνει πλέον μόνο captains που το δίνουν πραγματικά, όχι units που απλώς επεκτείνουν ή ενισχύουν ένα υπάρχον buff',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.77',
    date: '2026-07-11',
    headline: {
      en: 'One captain no longer an orb changer',
      el: 'Ένας captain δεν είναι πια orb changer',
    },
    summaryEn:
      "A small correction to how Captain Abilities are read. Kaido & Big Mom's captain ability talks about changing an orb's multiplier, not its type, but the app was reading it as an orb change and listing the unit among orb-changing captains. It no longer does; the other 65 orb-changing captains are unaffected. The rest of this release was test maintenance with nothing to see.",
    summaryEl:
      'Μια μικρή διόρθωση στο πώς διαβάζονται τα Captain Abilities. Το captain ability των Kaido & Big Mom μιλάει για αλλαγή στο Orb Multiplier, όχι στον τύπο του orb, αλλά η εφαρμογή το διάβαζε ως αλλαγή orb και έβγαζε τη μονάδα ανάμεσα στους captain που αλλάζουν orbs. Πλέον όχι, ενώ οι υπόλοιποι 65 τέτοιοι captain μένουν ως έχουν. Τα υπόλοιπα της έκδοσης ήταν συντήρηση tests, χωρίς κάτι ορατό.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Kaido & Big Mom no longer show up when you filter for captains that change orbs.',
        el: 'Οι Kaido & Big Mom δεν εμφανίζονται πια όταν φιλτράρεις για captain που αλλάζουν orbs.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.76',
    date: '2026-07-11',
    userVisible: true,
    headline: {
      en: 'A missing Paralysis-reduction Captain found',
      el: 'Βρέθηκε ένας Captain που έλειπε από το Paralysis reduction',
    },
    summaryEn:
      'One captain was quietly missing from two ability searches. Luffy & Whitebeard\'s ability is written "reduces Paralysis and Despair duration 1 turn", without the usual "by", and the filter did not recognise that wording, so he never appeared. He does now: Paralysis-duration captains go from 63 to 64 and Despair-duration captains from 67 to 68. Nothing that already matched has changed.',
    summaryEl:
      'Ένας captain έλειπε αθόρυβα από δύο αναζητήσεις ability. Το ability του Luffy & Whitebeard γράφει "reduces Paralysis and Despair duration 1 turn", χωρίς το συνηθισμένο "by", και το φίλτρο δεν αναγνώριζε αυτή τη διατύπωση, οπότε δεν εμφανιζόταν ποτέ. Τώρα εμφανίζεται: οι captains για Paralysis duration πάνε από 63 σε 64 και για Despair duration από 67 σε 68. Ό,τι έβγαινε ήδη σωστά έμεινε ίδιο.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Luffy & Whitebeard now shows up under Paralysis and Despair duration reduction — the wording of his ability was slipping past the filter',
        el: 'Ο Luffy & Whitebeard εμφανίζεται πλέον στο Paralysis και Despair duration reduction — η διατύπωση του ability του ξέφευγε από το φίλτρο',
      },
    ],
  },
  {
    version: '0.0.75',
    date: '2026-07-11',
    headline: {
      en: 'Despair filters stop catching Sailor Despair',
      el: 'Τα φίλτρα Despair δεν πιάνουν πια Sailor Despair',
    },
    summaryEn:
      'Filtering for characters that remove Despair also returned characters that only shorten Sailor Despair — a completely different debuff that disables a sailor ability rather than the Captain Ability. The two are now kept apart. The Despair filter gives a slightly shorter but correct list (Zoro & Sanji and Basil Hawkins drop out, for example), and the separate Sailor Despair filter is untouched.',
    summaryEl:
      'Το φίλτρο για χαρακτήρες που καθαρίζουν Despair έβγαζε και χαρακτήρες που απλώς μειώνουν το Sailor Despair — ένα εντελώς άλλο debuff, που κλειδώνει τη sailor ability και όχι την Captain Ability. Τα δύο ξεχωρίζουν πλέον. Το φίλτρο Despair δίνει λίγο μικρότερη αλλά σωστή λίστα (φεύγουν π.χ. οι Zoro & Sanji και ο Basil Hawkins), ενώ το ξεχωριστό φίλτρο Sailor Despair μένει ως έχει.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Despair-removal filters no longer list characters whose text only reduces Sailor Despair.',
        el: 'Τα φίλτρα αφαίρεσης Despair δεν δείχνουν πια χαρακτήρες που το κείμενό τους μειώνει μόνο Sailor Despair.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.74',
    date: '2026-07-11',
    headline: {
      en: 'Chain Multiplier filter stops listing wrong characters',
      el: 'Το φίλτρο Chain Multiplier σταματάει τα λάθη',
    },
    summaryEn:
      'Filtering for a Chain Multiplier boost used to pull in 143 characters that do not actually have it: 63 whose Captain Ability boosts the chain multiplier growth rate, and 40 that only boost ATK at the start of the chain. Those are different effects and they no longer show up under this filter. The filter now matches only wording that really says the chain multiplier is boosted, which in the current data means it comes back empty instead of misleading you.',
    summaryEl:
      'Όταν φιλτράριζες για boost στο Chain Multiplier, έβγαιναν 143 χαρακτήρες που στην πραγματικότητα δεν το έχουν: 63 που η Captain Ability τους ανεβάζει το chain multiplier growth rate και 40 που απλώς ανεβάζουν ATK στην αρχή του chain. Είναι άλλα effects και δεν εμφανίζονται πια σε αυτό το φίλτρο. Πλέον πιάνει μόνο κείμενα που όντως λένε ότι ανεβαίνει το chain multiplier, που με τα σημερινά δεδομένα σημαίνει ότι γυρίζει άδειο αντί να σε παραπλανά.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'The Chain Multiplier boost filter no longer returns 143 characters that only boost the chain multiplier growth rate or ATK at the start of the chain.',
        el: 'Το φίλτρο για boost στο Chain Multiplier δεν γυρίζει πια 143 χαρακτήρες που απλώς ανεβάζουν το chain multiplier growth rate ή το ATK στην αρχή του chain.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.73',
    date: '2026-07-11',
    headline: {
      en: 'Special damage filter stops showing defensive captains',
      el: 'Το φίλτρο special damage δεν δείχνει πια αμυντικούς captains',
    },
    summaryEn:
      'When you filtered for Captains whose special deals damage, fifteen Captains turned up that do the exact opposite: they reduce the damage your crew takes from BOMB orbs. Eustass Kid, Franky, Vegapunk, S-Bear, S-Shark and the rest are out of that filter now. At the same time, nine genuine damage specials whose multiplier has a decimal point were being skipped, and they appear again.',
    summaryEl:
      'Όταν φιλτράριζες Captains με special που κάνει damage, εμφανίζονταν δεκαπέντε Captains που κάνουν ακριβώς το αντίθετο: μειώνουν το damage που τρώει το crew σου από BOMB orbs. Ο Eustass Kid, ο Franky, ο Vegapunk, ο S-Bear, ο S-Shark και οι υπόλοιποι έφυγαν από αυτό το φίλτρο. Παράλληλα, εννιά πραγματικά damage specials με δεκαδικό πολλαπλασιαστή τα προσπερνούσε το φίλτρο, και ξαναεμφανίζονται.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Captains who only cut the damage your crew takes from BOMB and SUPERBOMB orbs no longer count as damage-dealing specials',
        el: 'Οι Captains που απλώς μειώνουν το damage που τρώει το crew σου από BOMB και SUPERBOMB orbs δεν μετράνε πια ως specials που κάνουν damage',
      },
      {
        en: 'Specials whose damage multiplier is written with a decimal (like 1.5x) are found by the filter again',
        el: 'Τα specials με δεκαδικό πολλαπλασιαστή damage (π.χ. 1.5x) ξαναβρίσκονται από το φίλτρο',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.72',
    date: '2026-07-11',
    headline: {
      en: 'Healer Captains show up in the filters again',
      el: 'Οι healer Captains ξαναεμφανίζονται στα φίλτρα',
    },
    summaryEn:
      'Filtering for Captains that heal was quietly missing most of them. Any Captain whose text is written with a decimal — "recovers 1.5x character\'s RCV in HP at the end of each turn" — was skipped, which took out around 27 of the best-known healers, including Marco, Rayleigh, Shanks, Big Mom, Magellan and Cavendish. They are all matched now, and the older wording that says "health" instead of "HP" is recognised too. Captains found for end-of-turn healing went from 315 to 342.',
    summaryEl:
      "Το φίλτρο για Captains που κάνουν heal έχανε σιωπηλά τους περισσότερους. Όποιος Captain είχε δεκαδικό στο κείμενό του — «recovers 1.5x character's RCV in HP at the end of each turn» — απλώς προσπερνιόταν, κάτι που έκοβε περίπου 27 από τους πιο γνωστούς healers, ανάμεσά τους Marco, Rayleigh, Shanks, Big Mom, Magellan και Cavendish. Τώρα βρίσκονται όλοι, ενώ αναγνωρίζεται και η παλιότερη διατύπωση με «health» αντί για «HP». Οι Captains που βρίσκονται για heal στο τέλος του γύρου πήγαν από 315 σε 342.",
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Captains whose healing is written with a decimal multiplier (1.5x RCV) are found again — about 27 well-known healers were missing from the results.',
        el: 'Οι Captains που το heal τους γράφεται με δεκαδικό πολλαπλασιαστή (1.5x RCV) βρίσκονται ξανά — περίπου 27 γνωστοί healers έλειπαν από τα αποτελέσματα.',
      },
      {
        en: 'The older "recovers a small amount of health" wording counts as healing too.',
        el: 'Και η παλιότερη διατύπωση «recovers a small amount of health» μετράει πλέον ως heal.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.71',
    date: '2026-07-11',
    headline: {
      en: 'Damage reduction captains listed correctly',
      el: 'Σωστή λίστα για captains που μειώνουν damage',
    },
    summaryEn:
      'Searching for captains that reduce the damage you take was returning characters that do the exact opposite. Glass cannons whose ability increases damage received, counter captains that deal back the damage taken, and healers that recover a share of the damage taken were all being counted as damage reducers. Now only captains that genuinely reduce incoming damage come back.',
    summaryEl:
      'Η αναζήτηση για captains που μειώνουν το damage που τρως έβγαζε χαρακτήρες που κάνουν ακριβώς το αντίθετο. Glass cannons που αυξάνουν το damage received, counter captains που επιστρέφουν το damage, και healers που γιατρεύουν μέρος του damage μετρούσαν όλοι ως μείωση damage. Πλέον επιστρέφουν μόνο όσοι πραγματικά μειώνουν το damage που δέχεσαι.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Captain Coverage: the damage reduction filter no longer shows glass-cannon captains like Dellinger and Blackbeard, whose ability actually increases the damage you take',
        el: 'Captain Coverage: το φίλτρο μείωσης damage δεν δείχνει πια glass-cannon captains όπως ο Dellinger και ο Blackbeard, που στην πραγματικότητα αυξάνουν το damage που δέχεσαι',
      },
      {
        en: 'Counter captains such as Law and heal-from-damage captains such as Magellan are out of that filter too',
        el: 'Βγήκαν από το ίδιο φίλτρο και counter captains όπως ο Law, καθώς και όσοι γιατρεύουν με βάση το damage, όπως ο Magellan',
      },
      {
        en: 'The same mistake in the special filters is gone: 71 characters that appeared there wrongly no longer do',
        el: 'Το ίδιο λάθος διορθώθηκε και στα φίλτρα special: 71 χαρακτήρες που εμφανίζονταν λανθασμένα δεν εμφανίζονται πια',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.70',
    date: '2026-07-11',
    userVisible: true,
    headline: {
      en: 'Special cooldown filters tell the truth',
      el: 'Τα φίλτρα για το special cooldown λένε την αλήθεια',
    },
    summaryEn:
      'The Reduce Special Charge filter was picking up characters whose ability text only mentioned special cooldown in passing, so the list was longer than it should have been. It now matches only characters that genuinely cut special cooldown at the start of the fight, and about twenty wrongly-listed captains dropped out. There is also a new filter for the opposite family - characters that restore or advance special cooldown - and a misspelled filter label is fixed.',
    summaryEl:
      "Το φίλτρο Reduce Special Charge έπιανε και χαρακτήρες που απλώς ανέφεραν το special cooldown στο κείμενό τους, οπότε η λίστα ήταν μεγαλύτερη απ' ό,τι έπρεπε. Τώρα δείχνει μόνο χαρακτήρες που πραγματικά κόβουν special cooldown στην αρχή της μάχης, και έφυγαν περίπου είκοσι captains που δεν είχαν καμία δουλειά εκεί. Μπήκε επίσης ένα νέο φίλτρο για την αντίθετη κατηγορία, τους χαρακτήρες που επαναφέρουν ή προωθούν το special cooldown, και διορθώθηκε μια ορθογραφία σε ετικέτα φίλτρου.",
    added: [
      {
        en: 'New "Restore/Advance Special Cooldown" filter for characters that give special charge back or push it forward',
        el: 'Νέο φίλτρο "Restore/Advance Special Cooldown" για χαρακτήρες που επιστρέφουν ή προωθούν το special cooldown',
      },
    ],
    improved: [
      {
        en: 'Reduce Special Charge now lists only real holders - roughly twenty captains that only mentioned the words are gone',
        el: 'Το Reduce Special Charge δείχνει πλέον μόνο πραγματικούς κατόχους - έφυγαν περίπου είκοσι captains που απλώς ανέφεραν τις λέξεις',
      },
    ],
    fixed: [
      {
        en: 'The filter labels read "Reduce Special Charge" and "Reduce Ship Special Charge" instead of the misspelled "Change"',
        el: 'Οι ετικέτες των φίλτρων γράφουν πλέον "Reduce Special Charge" και "Reduce Ship Special Charge" αντί για το λανθασμένο "Change"',
      },
    ],
  },
  {
    version: '0.0.69',
    date: '2026-07-11',
    headline: {
      en: 'Character Tags filter on Captain Coverage',
      el: 'Φίλτρο Character Tags στο Captain Coverage',
    },
    summaryEn:
      'Captain Coverage results get a Character Tags filter, the same picker you know from Auto Team Builder: type to search, add as many tags as you like, and the list keeps everyone carrying at least one of them — so each tag you add widens the results rather than shrinking them. Two filters that had been quietly handing back wrong lists were repaired too.',
    summaryEl:
      'Τα αποτελέσματα στο Captain Coverage αποκτούν φίλτρο Character Tags, με τον ίδιο επιλογέα που ξέρεις από το Auto Team Builder: γράφεις για αναζήτηση, προσθέτεις όσα tags θέλεις, και η λίστα κρατάει όποιον έχει έστω ένα από αυτά — κάθε tag δηλαδή ανοίγει τη λίστα, δεν τη στενεύει. Διορθώθηκαν επίσης δύο φίλτρα που έβγαζαν σιωπηλά λάθος αποτελέσματα.',
    added: [
      {
        en: 'Character Tags filter on the Captain Coverage results, with search, suggestion chips and a Clear button.',
        el: 'Φίλτρο Character Tags στα αποτελέσματα του Captain Coverage, με αναζήτηση, προτεινόμενα chips και κουμπί καθαρισμού.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'The "Remove SFX" special filter found nobody, because the data spells that effect "Blindness". It now returns 183 characters through specials, 123 through sailor abilities and 6 through support.',
        el: 'Το φίλτρο special «Remove SFX» δεν έβρισκε κανέναν, επειδή στα δεδομένα το εφέ γράφεται «Blindness». Τώρα επιστρέφει 183 χαρακτήρες από specials, 123 από sailor ικανότητες και 6 από support.',
      },
      {
        en: 'Captains who turn orbs favorable were missing from the lists — Snakeman, Kurozumi Orochi and Dr. Vegapunk among them, including the ones written with the [S. BOMB] orb.',
        el: 'Captains που κάνουν τα orbs ευνοϊκά έλειπαν από τις λίστες — ανάμεσά τους Snakeman, Kurozumi Orochi και Dr. Vegapunk, μαζί με όσους γράφονται με το [S. BOMB] orb.',
      },
      {
        en: 'Abilities with a second condition ("if your crew has 5 [STR] characters") were being dropped entirely; they now count for Sanji, Jabra, Caesar and others.',
        el: 'Ικανότητες με δεύτερη προϋπόθεση («αν η ομάδα σου έχει 5 [STR] χαρακτήρες») χάνονταν εντελώς· τώρα μετράνε κανονικά για Sanji, Jabra, Caesar και άλλους.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.68',
    date: '2026-07-10',
    headline: {
      en: 'Housekeeping release, nothing visible',
      el: 'Έκδοση συντήρησης, χωρίς ορατή αλλαγή',
    },
    summaryEn:
      'This release carried no changes you can see or use in the app. It exists only to move the version number forward.',
    summaryEl:
      'Αυτή η έκδοση δεν έφερε καμία αλλαγή που να τη δεις ή να τη χρησιμοποιήσεις μέσα στην εφαρμογή. Βγήκε μόνο για να προχωρήσει η αρίθμηση των εκδόσεων.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.67',
    date: '2026-07-08',
    userVisible: true,
    headline: {
      en: 'You get told when a new version is out',
      el: 'Ειδοποίηση όταν βγαίνει νέα έκδοση',
    },
    summaryEn:
      'A small banner now appears in the corner when a newer version of the app is ready. Update asks you to confirm, then installs it and reloads; Later hides the banner and brings it back after a while. On Android the same banner checks for a new release and takes you to its download page.',
    summaryEl:
      'Ένα μικρό banner εμφανίζεται πλέον στη γωνία όταν είναι έτοιμη νεότερη έκδοση της εφαρμογής. Το Update σου ζητάει επιβεβαίωση, μετά την εγκαθιστά και κάνει reload· το Later κρύβει το banner και το ξαναφέρνει αργότερα. Στο Android το ίδιο banner ελέγχει αν βγήκε νέα έκδοση και σε πάει στη σελίδα λήψης της.',
    added: [
      {
        en: 'New-version banner with Update and Later, on the web app and as a PWA',
        el: 'Banner νέας έκδοσης με Update και Later, στο web app και ως PWA',
      },
      {
        en: 'On Android the app checks for a newer release and opens its download page',
        el: 'Στο Android η εφαρμογή ελέγχει για νεότερη έκδοση και ανοίγει τη σελίδα λήψης της',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.66',
    date: '2026-07-08',
    userVisible: true,
    headline: {
      en: 'Sharing works even when copying fails',
      el: 'Το share δουλεύει ακόμη κι όταν αποτυγχάνει η αντιγραφή',
    },
    summaryEn:
      'Almost all of this release is maintenance work you will never see: release checks, speed measurements and safety nets around the automatic data updates. The one thing you will notice is on Saved Teams, where sharing no longer dead-ends if your browser refuses clipboard access.',
    summaryEl:
      'Σχεδόν όλη αυτή η έκδοση είναι δουλειά συντήρησης που δεν θα δεις ποτέ: έλεγχοι έκδοσης, μετρήσεις ταχύτητας και δικλείδες γύρω από τις αυτόματες ενημερώσεις δεδομένων. Το μόνο που θα προσέξεις είναι στις Αποθηκευμένες ομάδες, όπου το share δεν κολλάει πια αν ο browser σου δεν επιτρέπει πρόσβαση στο πρόχειρο.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'When the browser blocks copying, Saved Teams now shows the share link and code on screen so you can select them by hand, and says exactly why the copy failed.',
        el: 'Όταν ο browser μπλοκάρει την αντιγραφή, οι Αποθηκευμένες ομάδες δείχνουν πλέον το share link και τον κωδικό στην οθόνη για να τα επιλέξεις με το χέρι, και σου λένε ακριβώς γιατί απέτυχε η αντιγραφή.',
      },
      {
        en: "On phones, sharing a team can go through the phone's own share sheet.",
        el: 'Στα κινητά, το μοίρασμα μιας ομάδας μπορεί να γίνει μέσω του κανονικού share της συσκευής.',
      },
    ],
  },
  {
    version: '0.0.65',
    date: '2026-07-04',
    headline: {
      en: 'Clear storage warnings, tidier Greek',
      el: 'Ξεκάθαρα μηνύματα αποθήκευσης, καλύτερα ελληνικά',
    },
    summaryEn:
      'Most of this release was behind-the-scenes checks and documentation. What you can actually see: when your browser is full or refuses to store anything, saving a team or a comparison now says so plainly and tells you what to do about it, instead of quietly failing. The Greek wording in the builders and Saved Teams was also tidied up so the same thing is called the same thing everywhere.',
    summaryEl:
      'Το μεγαλύτερο μέρος αυτής της έκδοσης ήταν έλεγχοι και τεκμηρίωση στο παρασκήνιο. Αυτό που θα δεις όντως: όταν ο browser σου είναι γεμάτος ή δεν επιτρέπει αποθήκευση, η αποθήκευση μιας ομάδας ή μιας σύγκρισης το λέει καθαρά και σου εξηγεί τι να κάνεις, αντί να αποτυγχάνει σιωπηλά. Επίσης τακτοποιήθηκαν τα ελληνικά στους builders και στα Saved Teams, ώστε το ίδιο πράγμα να λέγεται παντού με τον ίδιο τρόπο.',
    added: [],
    improved: [
      {
        en: "Greek wording in the Auto and Manual Team Builder and in Saved Teams now reads consistently, with the game's own terms kept as players say them",
        el: 'Τα ελληνικά στον Auto και τον Manual Team Builder και στα Saved Teams είναι πλέον συνεπή, κρατώντας τους όρους του παιχνιδιού όπως τους λένε οι παίκτες',
      },
    ],
    fixed: [
      {
        en: 'When browser storage is full or blocked, saving teams or a comparison draft now shows a clear message and a way out instead of failing silently',
        el: 'Όταν ο αποθηκευτικός χώρος του browser είναι γεμάτος ή κλειστός, η αποθήκευση ομάδων ή πρόχειρης σύγκρισης δείχνει πλέον καθαρό μήνυμα και λύση, αντί να αποτυγχάνει σιωπηλά',
      },
      {
        en: 'A damaged comparison draft is now cleared with a notice, instead of leaving the compare panel in a broken state',
        el: 'Μια χαλασμένη πρόχειρη σύγκριση καθαρίζεται πλέον με ειδοποίηση, αντί να αφήνει το panel σύγκρισης χαλασμένο',
      },
      {
        en: 'The reason chips on a picked character no longer say it was chosen for your filters or for being the newest unit when something else actually decided it',
        el: 'Τα chips εξήγησης σε έναν επιλεγμένο χαρακτήρα δεν λένε πια ότι μπήκε λόγω των φίλτρων σου ή επειδή είναι ο νεότερος, όταν στην πραγματικότητα τον έκρινε κάτι άλλο',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.64',
    date: '2026-07-03',
    headline: {
      en: 'Import errors that tell you what to do',
      el: 'Λάθη εισαγωγής που σου λένε τι να κάνεις',
    },
    summaryEn:
      'Most of this release went into behind-the-scenes checks, but two things changed on screen. When importing a saved team from a file, a link or a share code fails, the app now names the exact reason and tells you how to fix it, instead of a single generic "import failed". And Saved Teams, Saved Enemies, Captain Coverage, the manual builder and the pickers got proper labels and focus order, so they can be used with a screen reader and the keyboard.',
    summaryEl:
      'Το μεγαλύτερο μέρος αυτής της έκδοσης πήγε σε ελέγχους στο παρασκήνιο, αλλά δύο πράγματα άλλαξαν στην οθόνη. Όταν αποτυγχάνει η εισαγωγή αποθηκευμένης ομάδας από αρχείο, link ή share code, η εφαρμογή λέει τώρα τον ακριβή λόγο και πώς να το διορθώσεις, αντί για ένα γενικό «η εισαγωγή απέτυχε». Επίσης οι οθόνες Saved Teams, Saved Enemies, Captain Coverage, ο χειροκίνητος builder και τα picker απέκτησαν σωστές ετικέτες και σειρά εστίασης, ώστε να δουλεύουν με screen reader και πληκτρολόγιο.',
    added: [],
    improved: [
      {
        en: 'A failed team import now says what exactly went wrong - empty input, broken JSON, a mangled share code, or a payload with no team in it - and what to do about it.',
        el: 'Μια αποτυχημένη εισαγωγή ομάδας λέει πλέον τι ακριβώς πήγε στραβά - κενό περιεχόμενο, χαλασμένο JSON, κακοφορμισμένο share code ή περιεχόμενο χωρίς ομάδα - και τι να κάνεις.',
      },
      {
        en: 'The "Importing teams..." message appears right away, instead of after the team cards have been drawn.',
        el: 'Το μήνυμα «Γίνεται εισαγωγή ομάδων...» εμφανίζεται αμέσως, αντί αφού έχουν σχεδιαστεί οι κάρτες των ομάδων.',
      },
      {
        en: 'Screen-reader labels and keyboard focus on Saved Teams, Saved Enemies, Captain Coverage, the manual builder and the ability and character pickers.',
        el: 'Ετικέτες για screen reader και εστίαση με πληκτρολόγιο σε Saved Teams, Saved Enemies, Captain Coverage, τον χειροκίνητο builder και τα picker ικανοτήτων και χαρακτήρων.',
      },
    ],
    fixed: [
      {
        en: 'A rejected import no longer leaves a half-imported team behind in Saved Teams.',
        el: 'Μια εισαγωγή που απορρίπτεται δεν αφήνει πια μισοπερασμένη ομάδα στα Saved Teams.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.63',
    date: '2026-06-30',
    userVisible: true,
    headline: {
      en: 'Correct Captain multipliers, repaired saved teams',
      el: 'Σωστά Captain multipliers, επισκευή στα saved teams',
    },
    summaryEn:
      'Almost everything in this release is maintenance you cannot see — internal checks, tests, docs and dependency updates. Two things do show up. Captain abilities that give a bigger boost only under a condition ("2x, 2.5x if...") are read correctly now, so Captain Coverage shows the right multiplier and the right characters. And if your saved-teams storage on the device got damaged, Saved Teams repairs what it can, drops what it cannot, and tells you what happened instead of showing a broken or empty list.',
    summaryEl:
      'Σχεδόν όλο αυτό το release είναι συντήρηση που δεν φαίνεται — εσωτερικοί έλεγχοι, tests, docs και ενημερώσεις βιβλιοθηκών. Δύο πράγματα όμως φαίνονται. Τα captain abilities που δίνουν μεγαλύτερο boost μόνο υπό συνθήκη ("2x, 2.5x αν...") διαβάζονται πλέον σωστά, οπότε το Captain Coverage δείχνει το σωστό multiplier και τους σωστούς χαρακτήρες. Και αν τα αποθηκευμένα saved teams στη συσκευή χαλάσουν, η σελίδα Saved Teams φτιάχνει ό,τι μπορεί, πετάει ό,τι δεν σώζεται και σου λέει τι έγινε, αντί να δείχνει σπασμένη ή άδεια λίστα.',
    added: [],
    improved: [],
    fixed: [
      {
        en: 'Captain boosts with a conditional or alternative multiplier are read correctly, so Captain Coverage lists the right tier and the right characters',
        el: 'Τα captain boosts με υπό συνθήκη ή εναλλακτικό multiplier διαβάζονται σωστά, οπότε το Captain Coverage δείχνει το σωστό tier και τους σωστούς χαρακτήρες',
      },
      {
        en: 'Damaged saved-team records are repaired or removed with a clear message, instead of breaking the Saved Teams list',
        el: 'Τα χαλασμένα saved teams επισκευάζονται ή αφαιρούνται με ξεκάθαρο μήνυμα, αντί να χαλάει η λίστα των Saved Teams',
      },
    ],
  },
  {
    version: '0.0.62',
    date: '2026-06-26',
    headline: {
      en: 'Friend Captain slot and snappier filters',
      el: 'Θέση Friend Captain και πιο γρήγορα φίλτρα',
    },
    summaryEn:
      "The team you build inside Captain Coverage now has a real Friend Captain slot alongside the Captain and four subs, and it behaves the way the game does: the Friend Captain's cost does not eat your cost budget, and its picker is not cut down by whatever budget is left. The team condition summary also counts the Friend Captain now instead of ignoring it. Separately, tapping ability filter chips on Saved Teams, Saved Enemies and Manual Team Builder reacts much faster on long lists.",
    summaryEl:
      'Η ομάδα που χτίζεις μέσα στο Captain Coverage έχει πλέον κανονική θέση Friend Captain, δίπλα στον Captain και τα τέσσερα subs, και συμπεριφέρεται όπως στο παιχνίδι: το cost του Friend Captain δεν τρώει το cost budget σου και ο picker του δεν περιορίζεται από το budget που περισσεύει. Η σύνοψη των condition της ομάδας μετράει επίσης τον Friend Captain, αντί να τον αγνοεί. Ξεχωριστά, το πάτημα των ability chips σε Saved Teams, Saved Enemies και Manual Team Builder αντιδρά πολύ πιο γρήγορα σε μεγάλες λίστες.',
    added: [
      {
        en: 'Captain Coverage teams now have their own Friend Captain slot next to the Captain and four subs.',
        el: 'Οι ομάδες στο Captain Coverage έχουν πλέον δική τους θέση Friend Captain, δίπλα στον Captain και τα τέσσερα subs.',
      },
    ],
    improved: [
      {
        en: "The Friend Captain's cost no longer counts against your team cost budget, and its picker is not limited by the cost left over.",
        el: 'Το cost του Friend Captain δεν μετράει πια στο team cost budget, και ο picker του δεν περιορίζεται από το cost που έμεινε.',
      },
      {
        en: 'Ability filter chips on Saved Teams, Saved Enemies and Manual Team Builder respond noticeably faster.',
        el: 'Τα ability chips σε Saved Teams, Saved Enemies και Manual Team Builder αντιδρούν αισθητά πιο γρήγορα.',
      },
    ],
    fixed: [
      {
        en: "The Captain Coverage team summary now takes the Friend Captain into account when it says whether the team meets the Captain's conditions.",
        el: 'Η σύνοψη ομάδας στο Captain Coverage λαμβάνει πλέον υπόψη τον Friend Captain όταν λέει αν η ομάδα πληροί τα condition του Captain.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.61',
    date: '2026-06-25',
    headline: {
      en: 'Version update with no changes',
      el: 'Ενημέρωση έκδοσης χωρίς αλλαγές',
    },
    summaryEn:
      'No work landed in this release. It only moves the version number forward, so the app behaves exactly as in the previous one.',
    summaryEl:
      'Σε αυτή την έκδοση δεν μπήκε καμία δουλειά. Απλώς προχωράει ο αριθμός έκδοσης, οπότε η εφαρμογή συμπεριφέρεται ακριβώς όπως στην προηγούμενη.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.60',
    date: '2026-06-25',
    headline: {
      en: 'Version number only, no changes',
      el: 'Μόνο αλλαγή αριθμού έκδοσης, καμία αλλαγή',
    },
    summaryEn:
      'This release carries no changes at all. The version number moved forward on its own, with nothing added, improved or fixed. If you are already up to date, there is nothing new to look for.',
    summaryEl:
      'Αυτή η έκδοση δεν φέρνει καμία απολύτως αλλαγή. Ο αριθμός έκδοσης προχώρησε από μόνος του, χωρίς προσθήκες, βελτιώσεις ή διορθώσεις. Αν είσαι ήδη ενημερωμένος, δεν υπάρχει κάτι καινούργιο να ψάξεις.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.59',
    date: '2026-06-25',
    headline: {
      en: 'Version update with no visible changes',
      el: 'Ενημέρωση έκδοσης χωρίς ορατές αλλαγές',
    },
    summaryEn:
      'Nothing changed for players in this release. It was published only to keep the website and the Android build on the same version number.',
    summaryEl:
      'Σε αυτή την έκδοση δεν άλλαξε τίποτα για τους παίκτες. Βγήκε μόνο για να μείνουν η ιστοσελίδα και το Android build στον ίδιο αριθμό έκδοσης.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.58',
    date: '2026-06-25',
    headline: {
      en: 'Routine rebuild, no visible changes',
      el: 'Τυπική επανέκδοση, χωρίς ορατές αλλαγές',
    },
    summaryEn:
      'Another version with no changes behind it. Same app, new version number, so the web and Android builds stay in step.',
    summaryEl:
      'Άλλη μια έκδοση χωρίς καμία αλλαγή από πίσω. Ίδια εφαρμογή, νέος αριθμός έκδοσης, ώστε web και Android να παραμένουν συγχρονισμένα.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.57',
    date: '2026-06-25',
    userVisible: false,
    headline: {
      en: 'Version number only, no changes',
      el: 'Μόνο αλλαγή αριθμού έκδοσης',
    },
    summaryEn:
      'Nothing landed in this release beyond the version number itself. The app behaves exactly as it did in the previous one.',
    summaryEl:
      'Σε αυτή την έκδοση δεν μπήκε τίποτα πέρα από τον ίδιο τον αριθμό έκδοσης. Η εφαρμογή συμπεριφέρεται ακριβώς όπως και στην προηγούμενη.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.56',
    date: '2026-06-25',
    headline: {
      en: 'Compare two Auto Team Builder teams',
      el: 'Σύγκριση δύο ομάδων στο Auto Team Builder',
    },
    summaryEn:
      'Auto Team Builder can now put two teams side by side: the one it just built, one you saved earlier, or one you import from a file. It marks slot by slot where they differ and shows the numbers for each, so you can tell whether a new suggestion is really an upgrade before you keep it.',
    summaryEl:
      'Το Auto Team Builder μπορεί τώρα να βάλει δύο ομάδες δίπλα δίπλα: αυτή που μόλις έφτιαξε, μία που είχες αποθηκεύσει ή μία που κάνεις εισαγωγή από αρχείο. Σου δείχνει θέση προς θέση πού διαφέρουν και τα νούμερα της καθεμιάς, ώστε να καταλάβεις αν η νέα πρόταση είναι όντως καλύτερη πριν την κρατήσεις.',
    added: [
      {
        en: 'A comparison panel in Auto Team Builder for the current result against a saved or imported team.',
        el: 'Πάνελ σύγκρισης στο Auto Team Builder, για το τρέχον αποτέλεσμα απέναντι σε μια αποθηκευμένη ή εισαγόμενη ομάδα.',
      },
      {
        en: 'Slot-by-slot differences are marked, with the key numbers shown for both teams.',
        el: 'Οι διαφορές σημειώνονται θέση προς θέση, με τα βασικά νούμερα και για τις δύο ομάδες.',
      },
      {
        en: 'The comparison stays open while you keep rebuilding, so you do not have to set it up again.',
        el: 'Η σύγκριση μένει ανοιχτή όσο συνεχίζεις να ξαναχτίζεις, ώστε να μην τη στήνεις από την αρχή.',
      },
    ],
    improved: [],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.55',
    date: '2026-06-24',
    headline: {
      en: 'See why a character was left out',
      el: 'Δες γιατί κόπηκε ένας χαρακτήρας',
    },
    summaryEn:
      'Every slot in an Auto Team Builder result can now tell you which characters were considered for it and why they were turned down. Instead of guessing why the unit you expected is missing, you get the actual reason next to the slot, in both languages.',
    summaryEl:
      "Κάθε θέση στο αποτέλεσμα του Auto Team Builder μπορεί πια να σου πει ποιοι χαρακτήρες εξετάστηκαν γι' αυτήν και γιατί απορρίφθηκαν. Αντί να μαντεύεις γιατί λείπει ο χαρακτήρας που περίμενες, βλέπεις τον πραγματικό λόγο δίπλα στη θέση, και στις δύο γλώσσες.",
    added: [
      {
        en: 'Each result slot can show the characters it rejected and the reason for each one.',
        el: 'Κάθε θέση του αποτελέσματος δείχνει ποιους χαρακτήρες απέρριψε και για ποιον λόγο τον καθένα.',
      },
    ],
    improved: [],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.54',
    date: '2026-06-24',
    userVisible: true,
    headline: {
      en: 'Auto Team Builder explains every pick',
      el: 'Ο Auto Team Builder εξηγεί κάθε επιλογή',
    },
    summaryEn:
      'Every slot in a generated team now comes with a reason. You get a short line saying why that character was chosen, the details behind it, and — when the builder had to loosen one of your requirements to fill the team — it tells you which one it relaxed instead of quietly handing you a team you did not ask for.',
    summaryEl:
      'Κάθε slot σε μια ομάδα που φτιάχνεται αυτόματα συνοδεύεται πλέον από εξήγηση. Βλέπεις μια σύντομη γραμμή για το γιατί μπήκε αυτός ο χαρακτήρας, τις λεπτομέρειες από πίσω και, όταν ο builder χρειάστηκε να χαλαρώσει κάποια απαίτησή σου για να γεμίσει την ομάδα, σου λέει ποια χαλάρωσε αντί να σου δίνει σιωπηλά μια ομάδα που δεν ζήτησες.',
    added: [
      {
        en: 'A summary and details for each slot explaining why that character was picked',
        el: 'Σύνοψη και λεπτομέρειες σε κάθε slot που εξηγούν γιατί επιλέχθηκε αυτός ο χαρακτήρας',
      },
      {
        en: 'The builder says which requirement it had to relax when it cannot fill the team strictly',
        el: 'Ο builder λέει ποια απαίτηση χαλάρωσε όταν δεν μπορεί να γεμίσει την ομάδα αυστηρά',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.53',
    date: '2026-06-24',
    userVisible: true,
    headline: {
      en: 'Share a saved team with a link',
      el: 'Μοιράσου μια αποθηκευμένη ομάδα με link',
    },
    summaryEn:
      'Saved Teams can now leave your device. Every team has a Share button that copies a link or a short code, and anyone who pastes it gets that exact crew opened in the Manual Team Builder. You can also copy the plain JSON for one team or for a whole selection.',
    summaryEl:
      'Οι Αποθηκευμένες ομάδες μπορούν πλέον να φύγουν από τη συσκευή σου. Κάθε ομάδα έχει κουμπί Share που αντιγράφει ένα link ή έναν σύντομο κωδικό, και όποιος τον κάνει επικόλληση βλέπει ακριβώς αυτή την ομάδα να ανοίγει στο Manual Team Builder. Μπορείς επίσης να αντιγράψεις το σκέτο JSON για μία ομάδα ή για όσες έχεις επιλέξει.',
    added: [
      {
        en: 'Share button on every saved team: copies a link or a short share code.',
        el: 'Κουμπί Share σε κάθε αποθηκευμένη ομάδα: αντιγράφει link ή σύντομο κωδικό.',
      },
      {
        en: 'Paste a share link, a share code or saved-teams JSON to import a crew, without needing a file.',
        el: 'Κάνε επικόλληση share link, κωδικού ή JSON αποθηκευμένων ομάδων για να εισάγεις ομάδα, χωρίς να χρειάζεσαι αρχείο.',
      },
      {
        en: 'Copy the JSON of one team, or of all the teams you have selected.',
        el: 'Αντιγραφή του JSON μίας ομάδας ή όλων των ομάδων που έχεις επιλέξει.',
      },
      {
        en: 'A shared link opens the crew straight in the Manual Team Builder.',
        el: 'Ένα κοινόχρηστο link ανοίγει την ομάδα κατευθείαν στο Manual Team Builder.',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.52',
    date: '2026-06-24',
    headline: {
      en: 'Project description only, nothing to see',
      el: 'Μόνο περιγραφή του project, τίποτα ορατό',
    },
    summaryEn:
      "This release only updated the project's own description and links. Nothing changed in the app itself.",
    summaryEl:
      'Αυτή η έκδοση ενημέρωσε μόνο την περιγραφή και τα links του project. Στην ίδια την εφαρμογή δεν άλλαξε τίποτα.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.51',
    date: '2026-06-24',
    headline: {
      en: 'Build your team one slot at a time',
      el: 'Χτίσε την ομάδα μία θέση τη φορά',
    },
    summaryEn:
      'Auto Team Builder gained an optional guided mode. With it on, each press of Build locks in one more slot instead of filling the whole team at once, so you can watch the team take shape and change course before it is finished. It is off by default and normal building works exactly as before. In guided mode the builder also refuses to quietly hand you a relaxed, watered-down team.',
    summaryEl:
      'Ο Auto Team Builder απέκτησε προαιρετικό guided mode. Όταν είναι ενεργό, κάθε πάτημα του Build κλειδώνει μία ακόμα θέση αντί να γεμίζει όλη την ομάδα μονομιάς, ώστε να βλέπεις την ομάδα να χτίζεται και να αλλάξεις πορεία πριν τελειώσει. Είναι απενεργοποιημένο εξ ορισμού και το κανονικό χτίσιμο δουλεύει ακριβώς όπως πριν. Στο guided mode ο builder αρνείται επίσης να σου δώσει σιωπηλά μια χαλαρωμένη, υποβαθμισμένη ομάδα.',
    added: [
      {
        en: 'Guided mode in Auto Team Builder: one slot locked per Build press, off by default.',
        el: 'Guided mode στον Auto Team Builder: μία θέση κλειδώνει σε κάθε πάτημα του Build, απενεργοποιημένο εξ ορισμού.',
      },
    ],
    improved: [
      {
        en: "The leader's chosen branch is remembered between guided steps, so the team stays consistent as it grows.",
        el: 'Το επιλεγμένο branch του leader θυμάται ανάμεσα στα βήματα, ώστε η ομάδα να μένει συνεπής καθώς μεγαλώνει.',
      },
      {
        en: 'A guided build will not settle for a relaxed fallback team behind your back.',
        el: 'Ένα guided build δεν συμβιβάζεται με χαλαρωμένη εναλλακτική ομάδα πίσω από την πλάτη σου.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.50',
    date: '2026-06-24',
    userVisible: true,
    headline: {
      en: 'Ability filters everywhere, plus install to home screen',
      el: 'Ability filters παντού και εγκατάσταση στην αρχική οθόνη',
    },
    summaryEn:
      'The ability filter rail is now on every list of characters: Characters and character boxes, Saved Teams, Saved Enemies and the Manual Team Builder slot picker, so you can hunt for an effect wherever you happen to be looking. Captain Coverage no longer makes you pick a Captain before you can do anything — browse and filter freely, including by which Supers are present, and pick a Captain when you are ready. Captain stat boosts are sorted into clear tiers with a proper picker, and the site can be installed like a normal app.',
    summaryEl:
      'Το ability filter μπαίνει πλέον σε κάθε λίστα χαρακτήρων: Χαρακτήρες και character boxes, Saved Teams, Saved Enemies και ο slot picker του Manual Team Builder, οπότε ψάχνεις ένα effect όπου κι αν βρίσκεσαι. Το Captain Coverage δεν σε αναγκάζει πια να διαλέξεις πρώτα Captain — κάνεις browse και φιλτράρεις ελεύθερα, ακόμη και με βάση ποια Supers υπάρχουν, και βάζεις Captain όταν είσαι έτοιμος. Τα stat boosts των Captain μπαίνουν σε καθαρά tiers με κανονικό picker, και το site εγκαθίσταται σαν κανονική εφαρμογή.',
    added: [
      {
        en: 'Ability filters on Characters and character boxes, Saved Teams, Saved Enemies and the Manual Team Builder slot picker',
        el: 'Ability filters στους Χαρακτήρες και τα character boxes, στα Saved Teams, στα Saved Enemies και στον slot picker του Manual Team Builder',
      },
      {
        en: 'Browse and filter in Captain Coverage before choosing a Captain, including filtering by which Supers are present',
        el: 'Browse και φιλτράρισμα στο Captain Coverage πριν διαλέξεις Captain, με φίλτρο και για το ποια Supers υπάρχουν',
      },
      {
        en: 'Install the site as an app from a prompt on your phone',
        el: 'Εγκατάσταση του site σαν εφαρμογή, από ένα prompt στο κινητό',
      },
    ],
    improved: [
      {
        en: 'Captain stat boosts are grouped into strict tiers, and the Captain ability filters got a proper picker instead of a flat list',
        el: 'Τα stat boosts των Captain ομαδοποιούνται σε αυστηρά tiers, και τα Captain ability filters απέκτησαν κανονικό picker αντί για μια απλή λίστα',
      },
    ],
    fixed: [
      {
        en: "Text on a character's detail page can be selected and copied on mobile",
        el: 'Το κείμενο στη σελίδα χαρακτήρα επιλέγεται και αντιγράφεται και στο κινητό',
      },
    ],
  },
  {
    version: '0.0.49',
    date: '2026-06-23',
    headline: {
      en: 'Filter Characters by Captain Ability',
      el: 'Φίλτρο Captain Ability στη σελίδα Characters',
    },
    summaryEn:
      'The Characters page gets a Captain Ability filter: open the picker, choose the effects you care about, and only characters whose own Captain Ability provides them stay in the list. Everything else in this release was library and security updates with nothing to see on screen.',
    summaryEl:
      'Η σελίδα Characters αποκτά φίλτρο Captain Ability: ανοίγεις τον picker, διαλέγεις τα effects που σε ενδιαφέρουν και μένουν στη λίστα μόνο οι χαρακτήρες που τα έχουν στη δική τους Captain Ability. Τα υπόλοιπα σε αυτή την έκδοση ήταν ενημερώσεις βιβλιοθηκών και ασφάλειας, χωρίς κάτι ορατό στην οθόνη.',
    added: [
      {
        en: 'Captain Ability filter on the Characters page — pick effects and see only the characters whose own Captain Ability has them.',
        el: 'Φίλτρο Captain Ability στη σελίδα Characters — διαλέγεις effects και βλέπεις μόνο όσους τα έχουν στη δική τους Captain Ability.',
      },
    ],
    improved: [],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.48',
    date: '2026-06-04',
    headline: {
      en: 'Ship picker and filter panels look tidier',
      el: 'Πιο τακτοποιημένα ship picker και φίλτρα',
    },
    summaryEn:
      'The Ship picker and the ability requirement panels got a layout pass. Cards and options now line up in a proper grid and reflow instead of squeezing or overlapping, which mostly shows on phones and narrow windows.',
    summaryEl:
      'Το ship picker και τα πάνελ με τις απαιτήσεις abilities πήραν μια δουλειά στη διάταξη. Οι κάρτες και οι επιλογές μπαίνουν πλέον σε κανονικό grid και αναδιατάσσονται αντί να στριμώχνονται ή να πέφτουν η μία πάνω στην άλλη, κάτι που φαίνεται κυρίως σε κινητά και στενά παράθυρα.',
    added: [],
    improved: [
      {
        en: 'Ship picker options sit in a clean grid and adapt to the screen width.',
        el: 'Οι επιλογές του ship picker μπαίνουν σε καθαρό grid και προσαρμόζονται στο πλάτος της οθόνης.',
      },
      {
        en: 'Ability requirement panels keep their spacing and styling on small screens.',
        el: 'Τα πάνελ με τις απαιτήσεις abilities κρατούν τα κενά και το στιλ τους σε μικρές οθόνες.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.47',
    date: '2026-06-02',
    headline: {
      en: 'Housekeeping release, nothing changed on screen',
      el: 'Έκδοση συντήρησης, τίποτα δεν άλλαξε στην οθόνη',
    },
    summaryEn:
      'This one was pure tidying up inside the app: the styling of the ability requirement picker, the ship picker and several other screens was reorganised into smaller pieces that are easier to maintain. Nothing you can see or do changed. Everything looks and behaves exactly as it did before.',
    summaryEl:
      'Αυτή η έκδοση ήταν καθαρά εσωτερική τακτοποίηση: τα στυλ του ability requirement picker, του ship picker και μερικών ακόμη οθονών ξαναμοιράστηκαν σε μικρότερα κομμάτια που συντηρούνται πιο εύκολα. Τίποτα από όσα βλέπεις ή κάνεις δεν άλλαξε. Όλα δείχνουν και λειτουργούν ακριβώς όπως πριν.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.46',
    date: '2026-06-02',
    headline: {
      en: 'The same filter bar on every character list',
      el: 'Η ίδια μπάρα φίλτρων σε κάθε λίστα χαρακτήρων',
    },
    summaryEn:
      'Characters, Captain Coverage and Character Boxes now share one filter row instead of three different toolbars: search, type, class, cost and favourites all sit in the same place and behave the same way, and each dropdown finally carries a label saying what it filters. Saved Enemies was reorganised into clear sections for the list, the editor, team association and importing.',
    summaryEl:
      'Οι σελίδες Characters, Captain Coverage και Character Boxes μοιράζονται πλέον μία μπάρα φίλτρων αντί για τρεις διαφορετικές: αναζήτηση, type, class, cost και αγαπημένα βρίσκονται στο ίδιο σημείο και λειτουργούν το ίδιο, ενώ κάθε λίστα επιλογής έχει επιτέλους ετικέτα που λέει τι φιλτράρει. Η σελίδα Saved Enemies χωρίστηκε σε καθαρές ενότητες για τη λίστα, την επεξεργασία, τη σύνδεση με ομάδες και το import.',
    added: [],
    improved: [
      {
        en: 'Characters, Captain Coverage and Character Boxes filter the same way, from the same row.',
        el: 'Οι σελίδες Characters, Captain Coverage και Character Boxes φιltράρουν με τον ίδιο τρόπο, από την ίδια μπάρα.',
      },
      {
        en: 'Every filter dropdown now shows a label — Type, Class, Favorites, Membership — instead of only a placeholder.',
        el: 'Κάθε φίλτρο δείχνει πλέον ετικέτα — Type, Class, Favorites, Membership — και όχι μόνο κείμενο μέσα στο πεδίο.',
      },
      {
        en: 'Saved Enemies is split into clear sections: overview, editor, team association and import.',
        el: 'Η σελίδα Saved Enemies χωρίστηκε σε καθαρές ενότητες: επισκόπηση, επεξεργασία, σύνδεση με ομάδες και import.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.45',
    date: '2026-05-31',
    headline: {
      en: 'Routine rebuild, no visible changes',
      el: 'Τυπική επανέκδοση, χωρίς ορατές αλλαγές',
    },
    summaryEn:
      'This version went out with no changes at all. It is a routine rebuild that keeps the web app and the Android build on the same version number.',
    summaryEl:
      'Αυτή η έκδοση βγήκε χωρίς καμία αλλαγή. Είναι μια τυπική επανέκδοση, ώστε το web app και το Android build να μένουν στον ίδιο αριθμό έκδοσης.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.44',
    date: '2026-05-27',
    userVisible: true,
    headline: {
      en: 'Every character shows in the manual pickers',
      el: 'Όλοι οι χαρακτήρες φαίνονται στους χειροκίνητους pickers',
    },
    summaryEn:
      'The manual pick and exclude pickers used to hide characters that did not match the filters set on the page. Now every character is always there to choose, and both pickers open as a compact thumbnail grid with a List/Compact toggle, so you see far more at once. Picking a dual or VS captain asks which side you want locked into the slot instead of guessing for you.',
    summaryEl:
      'Οι pickers για χειροκίνητη επιλογή και για αποκλεισμό έκρυβαν χαρακτήρες που δεν ταίριαζαν με τα φίλτρα της σελίδας. Πλέον όλοι οι χαρακτήρες είναι πάντα διαθέσιμοι, και οι δύο pickers ανοίγουν σε συμπαγές πλέγμα με μικρογραφίες, με διακόπτη List/Compact, ώστε να βλέπεις πολύ περισσότερους μαζί. Όταν διαλέγεις dual ή VS captain, σε ρωτάει ποια πλευρά θέλεις να κλειδώσει στη θέση αντί να το μαντεύει.',
    added: [
      {
        en: 'Compact thumbnail grid in the manual and exclude pickers, with a List/Compact toggle',
        el: 'Συμπαγές πλέγμα με μικρογραφίες στους pickers χειροκίνητης επιλογής και αποκλεισμού, με διακόπτη List/Compact',
      },
      {
        en: 'Picking a dual or VS captain now asks for the side you want: the first character, the second, or both',
        el: 'Όταν διαλέγεις dual ή VS captain, σε ρωτάει ποια πλευρά θέλεις: τον πρώτο χαρακτήρα, τον δεύτερο ή και τους δύο',
      },
    ],
    improved: [
      {
        en: "The manual and exclude pickers list every character, whatever the page's filters say",
        el: 'Οι pickers χειροκίνητης επιλογής και αποκλεισμού δείχνουν όλους τους χαρακτήρες, ανεξάρτητα από τα φίλτρα της σελίδας',
      },
    ],
    fixed: [
      {
        en: 'The options in the dual/VS captain prompt were almost invisible on the dark theme; they now read white, with the selected one highlighted',
        el: 'Οι επιλογές στο παράθυρο για dual/VS captain ήταν σχεδόν αόρατες στο σκούρο θέμα· τώρα φαίνονται λευκές, με τονισμένη την επιλεγμένη',
      },
    ],
  },
  {
    version: '0.0.43',
    date: '2026-05-24',
    headline: {
      en: 'Internal maintenance only',
      el: 'Μόνο εσωτερική συντήρηση',
    },
    summaryEn:
      'Only an internal test check around Captain Coverage was corrected. Nothing you see or do in the app changed.',
    summaryEl:
      'Διορθώθηκε μόνο ένας εσωτερικός έλεγχος γύρω από το Captain Coverage. Τίποτα από όσα βλέπεις ή κάνεις στην εφαρμογή δεν άλλαξε.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.42',
    date: '2026-05-24',
    headline: {
      en: 'Auto Team Builder says what it gave up',
      el: 'Ο Auto Team Builder λέει τι θυσίασε',
    },
    summaryEn:
      'When the builder cannot find a team that meets everything you asked for, it no longer hands you a result in silence. A final team report now lists every requirement you set — types, classes, character tags, character names, Captain Ability tier coverage, Super Tandem and Super Special — and marks each one as passed, relaxed or not requested. For the relaxed ones it shows what you asked for next to what the team actually covers.',
    summaryEl:
      'Όταν ο builder δεν βρίσκει ομάδα που να καλύπτει όλα όσα ζήτησες, δεν σου δίνει πια σιωπηλά ένα αποτέλεσμα. Μια νέα αναφορά τελικής ομάδας απαριθμεί κάθε απαίτηση που έβαλες — types, classes, character tags, ονόματα, κάλυψη tier του Captain Ability, Super Tandem και Super Special — και τη σημειώνει ως καλυμμένη, χαλαρωμένη ή μη ζητούμενη. Για τις χαλαρωμένες δείχνει τι ζήτησες δίπλα σε αυτό που τελικά καλύπτει η ομάδα.',
    added: [
      {
        en: 'A final team report on each result, marking every requirement as Passed, Relaxed or Not applicable.',
        el: 'Αναφορά τελικής ομάδας σε κάθε αποτέλεσμα, με κάθε απαίτηση σημειωμένη ως καλυμμένη, χαλαρωμένη ή μη ζητούμενη.',
      },
      {
        en: 'For a relaxed requirement, the report shows what you requested against what the team really covers.',
        el: 'Για κάθε χαλαρωμένη απαίτηση, η αναφορά δείχνει τι ζήτησες σε σχέση με αυτό που πράγματι καλύπτει η ομάδα.',
      },
    ],
    improved: [
      {
        en: 'The team coverage summary is easier to read and matches what the report says.',
        el: 'Η σύνοψη κάλυψης της ομάδας διαβάζεται πιο εύκολα και συμφωνεί με όσα λέει η αναφορά.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.41',
    date: '2026-05-23',
    userVisible: true,
    headline: {
      en: 'Faster Auto Team Builder, better teams',
      el: 'Πιο γρήγορος Auto Team Builder, καλύτερες ομάδες',
    },
    summaryEn:
      'Auto Team Builder got a serious pass over both how it picks and how fast it picks. Results come back noticeably quicker, and the teams it returns hold up better against the requirements you set. Captain Coverage also reads captain abilities more accurately, so the characters a Captain really boosts are counted correctly.',
    summaryEl:
      'Ο Auto Team Builder δέχτηκε σοβαρή δουλειά τόσο στο πώς διαλέγει όσο και στο πόσο γρήγορα διαλέγει. Τα αποτελέσματα βγαίνουν αισθητά πιο γρήγορα και οι ομάδες που επιστρέφει ταιριάζουν καλύτερα σε όσα έχεις ζητήσει. Επίσης το Captain Coverage διαβάζει πιο σωστά τα captain abilities, οπότε μετριούνται σωστά οι χαρακτήρες που πραγματικά boostάρει ένας Captain.',
    added: [],
    improved: [
      {
        en: 'Auto builds finish faster',
        el: 'Τα auto builds τελειώνουν πιο γρήγορα',
      },
      {
        en: 'The teams the builder returns match your requirements more closely',
        el: 'Οι ομάδες που επιστρέφει ο builder ταιριάζουν πιο πολύ σε αυτά που ζήτησες',
      },
      {
        en: 'Captain Coverage counts boosted characters more accurately, with clearer wording',
        el: 'Το Captain Coverage μετράει πιο σωστά τους boosted χαρακτήρες, με πιο ξεκάθαρη διατύπωση',
      },
    ],
    fixed: [],
  },
  {
    version: '0.0.40',
    date: '2026-05-21',
    userVisible: true,
    headline: {
      en: 'Captain Coverage now shows every tier',
      el: 'Το Captain Coverage δείχνει πλέον κάθε tier',
    },
    summaryEn:
      'Captains that boost different amounts for different rarities or cost brackets used to be squashed into one line. Now each band is its own tier, universal effects sit apart from the conditional ones, and your team pages show a summary of which crewmates each tier actually reaches. Captains that only give utility, like Special cooldown or damage reduction, finally appear too.',
    summaryEl:
      'Οι Captain που δίνουν διαφορετικό boost ανά rarity ή ανά cost στριμώχνονταν παλιά σε μία γραμμή. Τώρα κάθε ζώνη έχει το δικό της tier, τα καθολικά εφέ ξεχωρίζουν από τα υπό συνθήκη, και οι σελίδες της ομάδας σου δείχνουν σύνοψη με το ποιους crewmates πιάνει πραγματικά κάθε tier. Εμφανίζονται επιτέλους και οι Captain που δίνουν μόνο utility, όπως μείωση Special cooldown ή μείωση ζημιάς.',
    added: [
      {
        en: 'A team coverage summary on your team screens: which of your crew each Captain tier actually boosts.',
        el: 'Σύνοψη κάλυψης στις σελίδες της ομάδας σου: ποιους από την ομάδα σου boostάρει πραγματικά κάθε tier του Captain.',
      },
      {
        en: 'Separate tiers per rarity band and per cost range, each with its own multiplier and conditions.',
        el: 'Ξεχωριστά tiers ανά rarity και ανά εύρος cost, το καθένα με τον δικό του πολλαπλασιαστή και τις δικές του προϋποθέσεις.',
      },
      {
        en: 'Captains with a Powered Up or Gear state, and ones that trigger on consecutive PERFECTs, are shown as their own tiers.',
        el: 'Οι Captain με κατάσταση Powered Up ή Gear, και όσοι ενεργοποιούνται με συνεχόμενα PERFECT, εμφανίζονται ως δικά τους tiers.',
      },
    ],
    improved: [
      {
        en: 'A tier that mixes a universal HP boost with a conditional ATK boost is shown as one entry with both halves, instead of two confusing rows.',
        el: 'Ένα tier που συνδυάζει καθολικό HP boost με υπό συνθήκη ATK boost εμφανίζεται ως μία εγγραφή με τα δύο μέρη του, αντί για δύο μπερδεμένες γραμμές.',
      },
      {
        en: 'Captains that only offer utility, such as Special cooldown reduction or damage mitigation, now get a coverage entry instead of none.',
        el: 'Οι Captain που προσφέρουν μόνο utility, όπως μείωση Special cooldown ή μείωση ζημιάς, έχουν πλέον εγγραφή κάλυψης αντί για καμία.',
      },
      {
        en: 'Captains that share one multiplier across ATK and HP now keep both halves instead of losing one.',
        el: 'Οι Captain που μοιράζουν έναν πολλαπλασιαστή σε ATK και HP κρατούν πλέον και τα δύο μέρη αντί να χάνεται το ένα.',
      },
      {
        en: 'Auto Team Builder warns you clearly when it is searching your favourites only, so an empty result is not a mystery.',
        el: 'Ο Auto Team Builder σε προειδοποιεί καθαρά όταν ψάχνει μόνο στα αγαπημένα σου, ώστε ένα άδειο αποτέλεσμα να μη σου φαίνεται ανεξήγητο.',
      },
    ],
    fixed: [
      {
        en: 'Two dominant-type Captains with clashing types, such as an INT one next to a DEX one, returned an empty team. The type filter now stands down instead and you get real suggestions.',
        el: 'Δύο Captain με απαίτηση κυρίαρχου type που δεν ταίριαζαν μεταξύ τους, π.χ. ένας INT δίπλα σε έναν DEX, έβγαζαν άδεια ομάδα. Τώρα το φίλτρο type υποχωρεί και παίρνεις κανονικές προτάσεις.',
      },
      {
        en: 'Tiers that only unlock "if you defeated an enemy last turn" are no longer listed, because they said nothing about how to build the team.',
        el: 'Δεν εμφανίζονται πια tiers που ξεκλειδώνουν μόνο «αν νίκησες εχθρό τον προηγούμενο γύρο», γιατί δεν σου έλεγαν τίποτα για το πώς να στήσεις την ομάδα.',
      },
    ],
  },
  {
    version: '0.0.39',
    date: '2026-05-19',
    headline: {
      en: 'Manual builder filters, enemy-team links, box filter',
      el: 'Φίλτρα στον manual builder, σύνδεση enemy-ομάδας, φίλτρο box',
    },
    summaryEn:
      'The Manual Team Builder became a lot easier to work with: you can filter the character list by type, class and tag, drag characters straight into a slot or swap them between slots, and it warns you when a slot or the whole composition does not fit. Captain Coverage gained filters for a specific Captain Ability, for characters that have a Super Tandem, and for showing only what is in your character box. On Saved Enemies you can now link the teams that beat an enemy to that enemy and open them from its card, and typing an enemy name suggests matches.',
    summaryEl:
      'Ο Manual Team Builder έγινε πολύ πιο βολικός: μπορείς να φιλτράρεις τη λίστα χαρακτήρων ανά type, class και tag, να σύρεις χαρακτήρες κατευθείαν σε ένα slot ή να τους ανταλλάξεις μεταξύ slots, και σε προειδοποιεί όταν ένα slot ή όλη η σύνθεση δεν στέκει. Στο Captain Coverage προστέθηκαν φίλτρα για συγκεκριμένο Captain Ability, για χαρακτήρες που έχουν Super Tandem, και για να βλέπεις μόνο ό,τι υπάρχει στο character box σου. Στα Saved Enemies μπορείς πλέον να συνδέσεις με έναν εχθρό τις ομάδες που τον περνάνε και να τις ανοίγεις από την κάρτα του, ενώ όταν γράφεις όνομα εχθρού σου προτείνονται αντιστοιχίες.',
    added: [
      {
        en: 'Manual Team Builder: filter the character list by type, class and tag',
        el: 'Manual Team Builder: φιλτράρισμα της λίστας χαρακτήρων ανά type, class και tag',
      },
      {
        en: 'Manual Team Builder: drag a character into a slot or drag one slot onto another to swap',
        el: 'Manual Team Builder: σύρσιμο χαρακτήρα σε slot, ή slot πάνω σε slot για εναλλαγή',
      },
      {
        en: 'Manual Team Builder: warnings when a character does not fit the slot or the team composition is off',
        el: 'Manual Team Builder: προειδοποιήσεις όταν ένας χαρακτήρας δεν ταιριάζει στο slot ή η σύνθεση δεν στέκει',
      },
      {
        en: 'Captain Coverage: filter by a specific Captain Ability effect, and show only characters that have a Super Tandem',
        el: 'Captain Coverage: φίλτρο για συγκεκριμένο effect του Captain Ability, και εμφάνιση μόνο χαρακτήρων που έχουν Super Tandem',
      },
      {
        en: 'Captain Coverage: limit the results to one of your character boxes',
        el: 'Captain Coverage: περιορισμός των αποτελεσμάτων σε ένα από τα character boxes σου',
      },
      {
        en: 'Saved Enemies: attach saved teams to an enemy and open them from the enemy card',
        el: 'Saved Enemies: σύνδεση saved teams με έναν εχθρό και άνοιγμά τους από την κάρτα του',
      },
      {
        en: 'Saved Enemies: suggestions while you type enemy text',
        el: 'Saved Enemies: προτάσεις καθώς πληκτρολογείς το κείμενο του εχθρού',
      },
    ],
    improved: [
      {
        en: 'Crew Forge screenshot import now handles pictures of a different shape by scaling the slot layout to the image',
        el: 'Το import από screenshot στο Crew Forge δέχεται πλέον και εικόνες με άλλες αναλογίες, προσαρμόζοντας τη διάταξη των slots στην εικόνα',
      },
      {
        en: 'Layouts across the app fit narrow phone screens better',
        el: 'Οι διατάξεις σε όλη την εφαρμογή χωράνε καλύτερα σε στενές οθόνες κινητού',
      },
      {
        en: 'Every pop-up window now has a clear way to close it',
        el: 'Κάθε αναδυόμενο παράθυρο έχει πλέον ξεκάθαρο τρόπο να κλείσει',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.38',
    date: '2026-05-15',
    headline: {
      en: 'First Coverage and Second Coverage',
      el: 'First Coverage και Second Coverage',
    },
    summaryEn:
      'Captain coverage is now split into two clearly named levels. "First Coverage" is the Captain\'s plain HP/ATK boost scope; "Second Coverage" is the stricter check that every targetable part of the Captain Ability applies to a unit. The new names appear everywhere coverage does - Captain Coverage, Auto Team Builder and the character page - and the reading of Captain Ability text was rebuilt underneath, so the covered-character lists are more accurate.',
    summaryEl:
      'Το captain coverage χωρίζεται πλέον σε δύο ξεκάθαρα επίπεδα. Το «First Coverage» είναι το απλό scope του Captain για HP/ATK, ενώ το «Second Coverage» είναι ο αυστηρός έλεγχος ότι ισχύει για μια μονάδα κάθε στοχευμένο κομμάτι του Captain Ability. Τα νέα ονόματα εμφανίζονται παντού όπου υπάρχει coverage - Captain Coverage, Auto Team Builder και σελίδα χαρακτήρα - και από κάτω ξαναγράφτηκε ο τρόπος που διαβάζεται το κείμενο του Captain Ability, ώστε οι λίστες καλυμμένων χαρακτήρων να είναι πιο σωστές.',
    added: [],
    improved: [
      {
        en: '"Full Coverage" is now "Second Coverage" and "Captain Coverage Ability" is now "First Coverage", with help text that explains the difference.',
        el: 'Το «Full Coverage» έγινε «Second Coverage» και το «Captain Coverage Ability» έγινε «First Coverage», με επεξηγήσεις που δείχνουν τη διαφορά.',
      },
      {
        en: 'Captain Ability text is read more carefully, so the list of covered characters matches what the Captain really boosts.',
        el: 'Το κείμενο του Captain Ability διαβάζεται πιο προσεκτικά, οπότε η λίστα καλυμμένων χαρακτήρων ταιριάζει με αυτό που πραγματικά κάνει boost ο Captain.',
      },
      {
        en: 'Refreshed character data and thumbnails, including newly released units.',
        el: 'Ανανεωμένα δεδομένα χαρακτήρων και thumbnails, μαζί με μονάδες που μόλις βγήκαν.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.37',
    date: '2026-05-12',
    userVisible: true,
    headline: {
      en: 'Save teams from Captain Coverage',
      el: 'Αποθήκευση ομάδας μέσα από το Captain Coverage',
    },
    summaryEn:
      "After putting a team together around a Captain in Captain Coverage, you can name it and save it on the spot, and it tells you straight away whether it worked. In Saved Teams, opening a team now asks where you want it — which builder it should load into — and Manual Team Builder can open a saved team from a link, clearing characters or ships you no longer have instead of failing. Ability filters also read a character's Super Special now, so effects that only appear there can be searched.",
    summaryEl:
      'Αφού στήσεις ομάδα γύρω από έναν Captain στο Captain Coverage, της δίνεις όνομα και την αποθηκεύεις επιτόπου, και βλέπεις αμέσως αν πέτυχε. Στα Saved Teams, όταν ανοίγεις μια ομάδα σε ρωτάει πού τη θέλεις — σε ποιον builder θα φορτώσει — και ο Manual Team Builder ανοίγει saved team κατευθείαν από link, καθαρίζοντας χαρακτήρες ή ships που δεν έχεις πια αντί να κολλάει. Τα ability filters διαβάζουν πλέον και το Super Special, οπότε ψάχνεις και effects που εμφανίζονται μόνο εκεί.',
    added: [
      {
        en: 'Name and save a team straight from Captain Coverage, with a clear success or error message',
        el: 'Δίνεις όνομα και αποθηκεύεις ομάδα κατευθείαν από το Captain Coverage, με ξεκάθαρο μήνυμα επιτυχίας ή λάθους',
      },
      {
        en: 'Choose which builder a saved team opens in, from Saved Teams',
        el: 'Διαλέγεις σε ποιον builder θα ανοίξει ένα saved team, μέσα από τα Saved Teams',
      },
      {
        en: 'Open a saved team from a link in Manual Team Builder; characters and ships you no longer have are cleared instead of breaking the load',
        el: 'Ανοίγεις saved team από link στον Manual Team Builder· χαρακτήρες και ships που δεν έχεις πια καθαρίζονται αντί να χαλάει το φόρτωμα',
      },
    ],
    improved: [
      {
        en: 'Ability filters now also look at Super Special text, so effects that only show up on a Super Special are searchable',
        el: 'Τα ability filters κοιτάνε πλέον και το κείμενο του Super Special, οπότε βρίσκεις effects που υπάρχουν μόνο εκεί',
      },
    ],
    fixed: [
      {
        en: 'The Auto Team Builder treats titled variants of the same character (a Gear Four Luffy and a Luffy dual unit) as one unit, so it will not put both on the same team',
        el: 'Ο Auto Team Builder βλέπει τις εκδοχές του ίδιου χαρακτήρα (έναν Gear Four Luffy και ένα dual unit με Luffy) ως τον ίδιο, οπότε δεν τους βάζει και τους δύο στην ίδια ομάδα',
      },
    ],
  },
  {
    version: '0.0.36',
    date: '2026-05-11',
    headline: {
      en: 'Back up your crews to Google Drive',
      el: 'Backup των crews σου στο Google Drive',
    },
    summaryEn:
      'Google Drive backup gets its own Drive Sync page instead of being buried in Settings. Sign in with Google in a popup, then — before anything is written anywhere — you get a review screen listing every saved team, favorite, character box, saved enemy, favorite ship and character override that would be added, changed, kept or removed, and you can flip any single row before confirming. You choose whether to merge both sides, replace Drive with this device, or replace this device with Drive.',
    summaryEl:
      'Το backup στο Google Drive αποκτά δική του σελίδα, τη Drive Sync, αντί να είναι χωμένο μέσα στα Settings. Κάνεις σύνδεση με Google σε popup και, πριν γραφτεί οτιδήποτε πουθενά, βλέπεις μια οθόνη ελέγχου με κάθε saved team, favorite, character box, saved enemy, αγαπημένο ship και character override που θα προστεθεί, θα αλλάξει, θα μείνει ή θα φύγει — και μπορείς να αλλάξεις μία μία τις γραμμές πριν πατήσεις επιβεβαίωση. Εσύ διαλέγεις αν θα συγχωνευτούν οι δύο πλευρές, αν το Drive θα γίνει αντίγραφο της συσκευής, ή η συσκευή αντίγραφο του Drive.',
    added: [
      {
        en: 'A dedicated Drive Sync page with Google sign-in, backup and restore in one place.',
        el: 'Ξεχωριστή σελίδα Drive Sync με σύνδεση Google, backup και restore σε ένα μέρος.',
      },
      {
        en: 'A review step before every sync: see exactly what will be added, changed, kept or removed, row by row.',
        el: 'Έλεγχος πριν από κάθε sync: βλέπεις ακριβώς τι θα προστεθεί, θα αλλάξει, θα μείνει ή θα φύγει, γραμμή γραμμή.',
      },
      {
        en: 'Override any single row of the plan before it runs — keep the device copy, take the Drive copy, or drop it.',
        el: 'Αλλάζεις όποια γραμμή θέλεις πριν εκτελεστεί — κρατάς τη συσκευή, παίρνεις το Drive, ή τη βγάζεις.',
      },
      {
        en: 'Pick merge, replace Drive, or replace this device.',
        el: 'Διαλέγεις merge, αντικατάσταση του Drive ή αντικατάσταση της συσκευής.',
      },
    ],
    improved: [],
    fixed: [
      {
        en: 'Google sign-in now opens in a popup and hands you back to the app properly instead of stalling on the redirect.',
        el: 'Η σύνδεση με Google ανοίγει πλέον σε popup και σε γυρίζει σωστά στην εφαρμογή, αντί να κολλάει στο redirect.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.35',
    date: '2026-05-09',
    headline: {
      en: 'Internal loading clean-up, nothing visible',
      el: 'Εσωτερική τακτοποίηση, τίποτα ορατό',
    },
    summaryEn:
      'This one only tidied up how pages wait for your saved data before they draw. Favorites, Character Boxes, Saved Teams and the rest behave exactly as they did, so there is no visible change.',
    summaryEl:
      'Εδώ τακτοποιήθηκε μόνο ο τρόπος που οι σελίδες περιμένουν τα αποθηκευμένα σου δεδομένα πριν εμφανιστούν. Favorites, Character Boxes, Saved Teams και τα υπόλοιπα δουλεύουν ακριβώς όπως πριν, οπότε δεν υπάρχει ορατή αλλαγή.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.34',
    date: '2026-05-09',
    headline: {
      en: 'Manual Team Builder arrives, smarter captain choices',
      el: 'Έρχεται ο Manual Team Builder, εξυπνότερες επιλογές captain',
    },
    summaryEn:
      "A Manual Team Builder page lets you put a crew together slot by slot: search for candidates, watch the cost as you go, pick a ship and see straight away whether your Captain's conditions are met. Automatic builds are stricter too, keeping only teams where the Captain Ability covers the whole crew. For VS and dual-character Captains you now choose which side of the ability to build around, and each character shows which branch it belongs to.",
    summaryEl:
      'Η σελίδα Manual Team Builder σού επιτρέπει να στήσεις crew θέση θέση: ψάχνεις υποψήφιους, βλέπεις το cost να ανεβαίνει, διαλέγεις ship και βλέπεις αμέσως αν πληρούνται οι όροι του Captain. Και οι αυτόματες ομάδες έγιναν πιο αυστηρές, κρατώντας μόνο όσες ο Captain Ability καλύπτει ολόκληρο το crew. Για VS και διπλούς Captain διαλέγεις πλέον σε ποιο σκέλος της ability θα στηριχτείς, και κάθε χαρακτήρας δείχνει σε ποιο σκέλος ανήκει.',
    added: [
      {
        en: 'Manual Team Builder: fill each slot yourself, search candidates, keep an eye on cost and pick your ship',
        el: 'Manual Team Builder: γεμίζεις μόνος σου κάθε θέση, ψάχνεις υποψήφιους, προσέχεις το cost και διαλέγεις ship',
      },
      {
        en: 'Choose which branch of a VS or dual-character Captain the team is built around, with a branch label on every character',
        el: 'Επιλέγεις σε ποιο branch ενός VS ή διπλού Captain στηρίζεται η ομάδα, με ετικέτα branch σε κάθε χαρακτήρα',
      },
      {
        en: 'A live Captain condition status while you build by hand',
        el: 'Ζωντανή ένδειξη για τους όρους του Captain όσο χτίζεις με το χέρι',
      },
    ],
    improved: [
      {
        en: 'Automatic teams must now have the Captain Ability covering every crew member, and leaders are chosen accordingly',
        el: 'Οι αυτόματες ομάδες πρέπει πλέον να έχουν Captain Ability που καλύπτει όλο το crew, και οι leaders επιλέγονται ανάλογα',
      },
      {
        en: 'Captain coverage reads VS and dual-character leaders correctly instead of mixing their two sides',
        el: 'Το captain coverage διαβάζει σωστά τους VS και διπλούς leaders αντί να μπερδεύει τα δύο τους σκέλη',
      },
      {
        en: 'Clearer, roomier action buttons on each manual candidate',
        el: 'Πιο καθαρά και πιο άνετα κουμπιά ενεργειών σε κάθε υποψήφιο στο manual',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.33',
    date: '2026-05-09',
    headline: {
      en: 'A lighter, smoother navigation menu',
      el: 'Πιο ελαφρύ και ομαλό μενού πλοήγησης',
    },
    summaryEn:
      'The side navigation menu was stripped of its heavy blur and glow effects, so it slides open smoothly even on slower phones. The whole menu now scrolls as one, which means the language flags at the bottom stay reachable on short screens instead of being trapped below an inner scroll area.',
    summaryEl:
      'Το πλαϊνό μενού πλοήγησης έχασε τα βαριά εφέ θολώματος και λάμψης, οπότε ανοίγει ομαλά ακόμα και σε πιο αργά κινητά. Πλέον κυλάει όλο μαζί, που σημαίνει ότι οι σημαίες γλώσσας στο κάτω μέρος φτάνονται πάντα σε μικρές οθόνες, αντί να μένουν κλεισμένες μέσα σε ξεχωριστή περιοχή κύλισης.',
    added: [],
    improved: [
      {
        en: 'The navigation menu opens and animates smoothly, without the heavy blur behind it.',
        el: 'Το μενού πλοήγησης ανοίγει και κινείται ομαλά, χωρίς το βαρύ θόλωμα από πίσω.',
      },
      {
        en: 'The menu scrolls as a whole, so the language flags at the bottom are always reachable on small screens.',
        el: 'Το μενού κυλάει ενιαία, οπότε οι σημαίες γλώσσας στο τέλος είναι πάντα προσβάσιμες σε μικρές οθόνες.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.32',
    date: '2026-05-09',
    headline: {
      en: 'Behind-the-scenes tidy-up only',
      el: 'Μόνο τεχνική τακτοποίηση',
    },
    summaryEn:
      'Nothing changed on any screen in this one. It only cleaned up how the app is built and dropped some packages that were no longer used.',
    summaryEl:
      'Σε αυτή την έκδοση δεν άλλαξε τίποτα σε καμία οθόνη. Έγινε μόνο τακτοποίηση στον τρόπο που χτίζεται η εφαρμογή και αφαιρέθηκαν πακέτα που δεν χρησιμοποιούνταν πια.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.31',
    date: '2026-05-09',
    userVisible: false,
    headline: {
      en: 'Housekeeping release, nothing to see',
      el: 'Έκδοση συντήρησης, τίποτα ορατό',
    },
    summaryEn:
      'This one only touched the build setup and a few background libraries. Nothing changed in how the app looks or behaves.',
    summaryEl:
      'Αυτή η έκδοση άγγιξε μόνο τη διαδικασία build και μερικές βιβλιοθήκες που τρέχουν από πίσω. Τίποτα δεν άλλαξε στην εμφάνιση ή στη συμπεριφορά της εφαρμογής.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.30',
    date: '2026-05-09',
    headline: {
      en: 'No visible change in this release',
      el: 'Καμία ορατή αλλαγή σε αυτή την έκδοση',
    },
    summaryEn:
      'This one only touched how the app gets built and published: character data is now refreshed before each new version goes out. Nothing changed in the app itself.',
    summaryEl:
      'Αυτή η έκδοση άγγιξε μόνο τον τρόπο που χτίζεται και δημοσιεύεται η εφαρμογή: τα δεδομένα των χαρακτήρων ανανεώνονται πλέον πριν βγει κάθε νέα έκδοση. Μέσα στην εφαρμογή δεν άλλαξε τίποτα.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.29',
    date: '2026-05-09',
    headline: {
      en: 'Housekeeping release, nothing visible',
      el: 'Έκδοση συντήρησης, χωρίς ορατή αλλαγή',
    },
    summaryEn:
      'This release carried no changes you can see or use in the app. It exists only to move the version number forward.',
    summaryEl:
      'Αυτή η έκδοση δεν έφερε καμία αλλαγή που να τη δεις ή να τη χρησιμοποιήσεις μέσα στην εφαρμογή. Βγήκε μόνο για να προχωρήσει η αρίθμηση των εκδόσεων.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.28',
    date: '2026-05-08',
    userVisible: true,
    headline: {
      en: 'Cost filter and bulk edits in Character Boxes',
      el: 'Φίλτρο cost και μαζικές ενέργειες στα Character Boxes',
    },
    summaryEn:
      'Character Boxes can now be narrowed by cost. Set a minimum and a maximum and only the units that fit show up, and the new bulk controls let you add or remove the whole filtered selection at once instead of tapping character after character.',
    summaryEl:
      'Τα Character Boxes φιλτράρονται πλέον και με βάση το cost. Βάζεις ελάχιστο και μέγιστο και βλέπεις μόνο όσους χωράνε, ενώ με τις νέες μαζικές ενέργειες προσθέτεις ή αφαιρείς όλη τη φιλτραρισμένη επιλογή με μια κίνηση, αντί για έναν-έναν.',
    added: [
      {
        en: 'Minimum and maximum cost filter in Character Boxes',
        el: 'Φίλτρο ελάχιστου και μέγιστου cost στα Character Boxes',
      },
      {
        en: 'Add or remove every filtered character in one action',
        el: 'Πρόσθεση ή αφαίρεση όλων των φιλτραρισμένων χαρακτήρων με μία ενέργεια',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.27',
    date: '2026-05-07',
    userVisible: true,
    headline: {
      en: 'A tidier menu, grouped by what you do',
      el: 'Πιο τακτοποιημένο μενού, ανά χρήση',
    },
    summaryEn:
      'The side menu is no longer one long list. Its entries are now sorted into Browse, Build, and Saved & Sync, and only one group stays open at a time, so the screen you want is visible without scrolling.',
    summaryEl:
      'Το πλαϊνό μενού δεν είναι πια μία ατέλειωτη λίστα. Οι επιλογές του χωρίστηκαν σε Περιήγηση, Χτίσιμο και Αποθήκευση & Sync, και μένει ανοιχτή μία ομάδα κάθε φορά, ώστε να βλέπεις τη σελίδα που θέλεις χωρίς scroll.',
    added: [],
    improved: [
      {
        en: 'The side menu groups its screens into Browse, Build and Saved & Sync, opening one group at a time.',
        el: 'Το πλαϊνό μενού ομαδοποιεί τις σελίδες σε Περιήγηση, Χτίσιμο και Αποθήκευση & Sync, ανοίγοντας μία ομάδα τη φορά.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.0.26',
    date: '2026-05-07',
    headline: {
      en: 'Stricter Auto Team Builder requirements',
      el: 'Πιο αυστηρές απαιτήσεις στον Auto Team Builder',
    },
    summaryEn:
      'The Auto Team Builder can now be told to respect more of what a fight actually asks for: Super Tandem criteria, Super Special criteria, and that both Captains cover the boost on their own rather than only as a pair. You can also narrow the search to specific character tags or names, with suggestions as you type, and save the whole setup to a file so you can reuse it later. While a build runs, the progress panel tells you which leader pair it is on, how many candidates it has checked and how long the current step has taken.',
    summaryEl:
      'Ο Auto Team Builder μπορεί πλέον να λάβει υπόψη πολύ περισσότερα από όσα ζητάει μια μάχη: Super Tandem criteria, Super Special criteria, αλλά και να απαιτεί να καλύπτουν και οι δύο Captain το boost από μόνοι τους, όχι μόνο σαν ζευγάρι. Μπορείς επίσης να περιορίσεις την αναζήτηση σε συγκεκριμένα tags ή ονόματα χαρακτήρων, με προτάσεις καθώς πληκτρολογείς, και να αποθηκεύσεις όλο το setup σε αρχείο για να το ξαναχρησιμοποιήσεις. Όσο τρέχει το build, το panel προόδου σου δείχνει σε ποιο leader pair βρίσκεται, πόσους υποψήφιους έχει ελέγξει και πόση ώρα κρατάει το τρέχον βήμα.',
    added: [
      {
        en: 'Require the team to cover the Super Tandem criteria',
        el: 'Απαίτηση η ομάδα να καλύπτει τα Super Tandem criteria',
      },
      {
        en: 'Require the team to cover the Super Special criteria',
        el: 'Απαίτηση η ομάδα να καλύπτει τα Super Special criteria',
      },
      {
        en: 'Option to demand full Captain Ability coverage from both leaders, not just from the pair combined',
        el: 'Επιλογή να ζητάς πλήρη κάλυψη Captain Ability και από τους δύο leaders, όχι μόνο από το ζευγάρι συνολικά',
      },
      {
        en: 'Narrow the search to specific character tags or names, with suggestions while you type',
        el: 'Περιορισμός της αναζήτησης σε συγκεκριμένα tags ή ονόματα χαρακτήρων, με προτάσεις καθώς γράφεις',
      },
      {
        en: 'Download your build setup as a file so you can load it again later',
        el: 'Κατέβασμα του setup σου σε αρχείο, για να το φορτώσεις ξανά αργότερα',
      },
    ],
    improved: [
      {
        en: 'The progress panel now shows the leader pair being tried, candidates checked, characters ruled out and time spent on the current step',
        el: 'Το panel προόδου δείχνει πλέον το leader pair που δοκιμάζεται, πόσοι υποψήφιοι ελέγχθηκαν, πόσοι αποκλείστηκαν και πόση ώρα κρατάει το τρέχον βήμα',
      },
    ],
    fixed: [
      {
        en: 'Captain Ability effects are no longer counted as special abilities, so asking for an effect no longer matches a character that only has it on their Captain Ability',
        el: 'Τα effects του Captain Ability δεν μετράνε πια ως special abilities, οπότε όταν ζητάς ένα effect δεν σου βγαίνει χαρακτήρας που το έχει μόνο στο Captain Ability του',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.25',
    date: '2026-05-03',
    headline: {
      en: "Build around the Captain's own ability",
      el: 'Χτίσε γύρω από το Captain Ability',
    },
    summaryEn:
      "Auto Team Builder learned to build around a Captain's own ability. You can ask for captain ability requirements, pin a specific character into a manual slot and have the builder respect it, and say how much leader boost a unit must actually receive. Teams now also show whether the Captain's conditions are really met. On top of that, the site gained readable guide pages on team building, Auto Team Builder and Pirate Rumble.",
    summaryEl:
      'Ο Auto Team Builder έμαθε να χτίζει γύρω από το ίδιο το Captain Ability. Μπορείς να ζητήσεις captain ability requirements, να καρφώσεις συγκεκριμένο χαρακτήρα σε μια χειροκίνητη θέση και να ορίσεις πόσο leader boost πρέπει όντως να παίρνει μια μονάδα. Οι ομάδες δείχνουν πλέον και αν πληρούνται πραγματικά οι προϋποθέσεις του Captain. Μπήκαν επίσης σελίδες-οδηγοί για team building, Auto Team Builder και Pirate Rumble.',
    added: [
      {
        en: 'Captain ability requirements in Auto Team Builder, with a picker and summary chips showing what you asked for.',
        el: 'Captain ability requirements στον Auto Team Builder, με picker και chips που δείχνουν τι ζήτησες.',
      },
      {
        en: 'Lock a specific character into a manual slot, and the builder keeps it there.',
        el: 'Κλείδωμα συγκεκριμένου χαρακτήρα σε χειροκίνητη θέση, που ο builder τη σέβεται.',
      },
      {
        en: 'Leader boost controls: pick the priority and the boost range a unit has to fall in.',
        el: 'Έλεγχοι leader boost: διαλέγεις προτεραιότητα και το εύρος boost που πρέπει να πιάνει μια μονάδα.',
      },
      {
        en: "A status line telling you whether your team satisfies the Captain's conditions.",
        el: 'Ένδειξη που σου λέει αν η ομάδα σου καλύπτει τις προϋποθέσεις του Captain.',
      },
      {
        en: 'Guide pages for team building, Auto Team Builder, Pirate Rumble and the character database.',
        el: 'Σελίδες-οδηγοί για team building, Auto Team Builder, Pirate Rumble και τη βάση χαρακτήρων.',
      },
    ],
    improved: [
      {
        en: 'When an exact team is possible the builder tries that first, and when it is not, it relaxes the search more sensibly.',
        el: 'Όταν υπάρχει ακριβής ομάδα, ο builder τη δοκιμάζει πρώτη, και όταν δεν υπάρχει, χαλαρώνει την αναζήτηση πιο λογικά.',
      },
      {
        en: 'Clearer messages when an ability or battle requirement cannot be satisfied.',
        el: 'Πιο καθαρά μηνύματα όταν μια απαίτηση ικανότητας ή μάχης δεν μπορεί να ικανοποιηθεί.',
      },
    ],
    fixed: [
      {
        en: 'Special Bind no longer counts as plain Bind, so Bind filters stop pulling in the wrong characters.',
        el: 'Το Special Bind δεν μετράει πια ως απλό Bind, οπότε τα φίλτρα Bind σταματούν να βγάζουν λάθος χαρακτήρες.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.24',
    date: '2026-05-01',
    userVisible: false,
    headline: {
      en: 'Site moves to its own address',
      el: 'Το site πάει στη δική του διεύθυνση',
    },
    summaryEn:
      'A housekeeping release. Links, the sitemap and the records search engines read now point at optcteambuilder.com instead of the old address. Nothing inside the app looks or behaves differently.',
    summaryEl:
      'Release συντήρησης. Τα links, το sitemap και όσα διαβάζουν οι μηχανές αναζήτησης δείχνουν πλέον στο optcteambuilder.com αντί για την παλιά διεύθυνση. Μέσα στην εφαρμογή δεν αλλάζει τίποτα.',
    added: [],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.23',
    date: '2026-05-01',
    headline: {
      en: 'Captain Coverage arrives, Auto Builder handles several battles',
      el: 'Έρχεται το Captain Coverage, ο Auto Builder πιάνει πολλές μάχες',
    },
    summaryEn:
      'Captain Coverage is the big new page: pick a Captain and see every character its Captain Ability actually boosts, with search, favorites-only, a team cost limit, sorting, and filters for Special, Crewmate, Potential and Support abilities. Auto Team Builder setups can now describe several battles in a row and demand groups of characters ("two units with this ability"), and Saved Enemies stores the whole thing. The old separate Team Builder page is gone — manual slot-by-slot building lives inside Auto Team Builder now.',
    summaryEl:
      'Το Captain Coverage είναι η μεγάλη νέα σελίδα: διαλέγεις έναν Captain και βλέπεις όλους τους χαρακτήρες που πραγματικά boostάρει η Captain Ability του, με αναζήτηση, μόνο favorites, όριο team cost, ταξινόμηση και φίλτρα για Special, Crewmate, Potential και Support abilities. Τα setup του Auto Team Builder μπορούν τώρα να περιγράφουν πολλές μάχες στη σειρά και να ζητούν ομάδες χαρακτήρων («δύο units με αυτή την ability»), και τα Saved Enemies τα κρατούν όλα. Η παλιά ξεχωριστή σελίδα Team Builder καταργήθηκε — το χτίσιμο slot προς slot γίνεται πλέον μέσα στον Auto Team Builder.',
    added: [
      {
        en: 'Captain Coverage page: choose a Captain and see everyone their Captain Ability boosts.',
        el: 'Σελίδα Captain Coverage: διαλέγεις Captain και βλέπεις ποιους boostάρει η Captain Ability του.',
      },
      {
        en: 'Filter Captain Coverage by Special, Crewmate, Potential and Support abilities.',
        el: 'Φιλτράρισμα στο Captain Coverage με Special, Crewmate, Potential και Support abilities.',
      },
      {
        en: 'Search, favorites-only, team cost limit and sorting on the Captain Coverage results.',
        el: 'Αναζήτηση, μόνο favorites, όριο team cost και ταξινόμηση στα αποτελέσματα του Captain Coverage.',
      },
      {
        en: 'An Auto Team Builder setup can hold several battles in a row, and Saved Enemies keeps all of them.',
        el: 'Ένα setup στον Auto Team Builder μπορεί να έχει πολλές μάχες στη σειρά, και τα Saved Enemies τις κρατούν όλες.',
      },
      {
        en: 'Required character groups: ask for a set number of characters carrying a given ability.',
        el: 'Required character groups: ζητάς συγκεκριμένο αριθμό χαρακτήρων που έχουν μια ability.',
      },
      {
        en: 'The character picker can show favorites only, or leave out hidden characters.',
        el: 'Ο character picker μπορεί να δείχνει μόνο favorites ή να αφήνει έξω τους κρυμμένους χαρακτήρες.',
      },
    ],
    improved: [
      {
        en: 'The same ability requirement can now be added twice and stays twice, instead of being silently merged.',
        el: 'Η ίδια ability requirement μπορεί πλέον να μπει δύο φορές και να μείνει δύο φορές, αντί να συγχωνεύεται στα κρυφά.',
      },
      {
        en: 'Manual slot-by-slot team building moved into Auto Team Builder; the standalone Team Builder page was retired.',
        el: 'Το χειροκίνητο χτίσιμο slot προς slot μεταφέρθηκε στον Auto Team Builder· η ξεχωριστή σελίδα Team Builder καταργήθηκε.',
      },
      {
        en: 'Analytics now run behind a consent choice you make yourself.',
        el: 'Τα analytics τρέχουν πλέον μόνο αν δώσεις εσύ τη συγκατάθεσή σου.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.22',
    date: '2026-04-30',
    headline: {
      en: 'Separate cost limits for Captains and crew',
      el: 'Ξεχωριστά όρια cost για Captains και πλήρωμα',
    },
    summaryEn:
      'The Auto Team Builder can now treat your Captain slots differently from the rest of the crew. You set one cost range for the Captain and Friend Captain and another for the four crew slots, so you can leave room for an expensive Captain without the builder spending your whole budget on subs. Teams you had already saved keep working exactly as before.',
    summaryEl:
      'Ο Auto Team Builder μπορεί πλέον να ξεχωρίζει τις θέσεις των Captain από το υπόλοιπο πλήρωμα. Ορίζεις ένα εύρος cost για Captain και Friend Captain και ένα άλλο για τις τέσσερις θέσεις του πληρώματος, ώστε να μένει χώρος για έναν ακριβό Captain χωρίς να φεύγει όλο το budget στα subs. Ό,τι είχες ήδη αποθηκευμένο δουλεύει ακριβώς όπως πριν.',
    added: [
      {
        en: 'Separate cost ranges in the Auto Team Builder: one for the Captain and Friend Captain, one for the rest of the crew.',
        el: 'Ξεχωριστά εύρη cost στον Auto Team Builder: ένα για Captain και Friend Captain, ένα για το υπόλοιπο πλήρωμα.',
      },
      {
        en: 'You can also pick which characters are allowed to fill the Captain slots and which can fill the crew slots.',
        el: 'Μπορείς επίσης να διαλέξεις ποιοι χαρακτήρες επιτρέπεται να μπουν στις θέσεις Captain και ποιοι στις θέσεις του πληρώματος.',
      },
    ],
    improved: [
      {
        en: 'Older saved auto-build setups still load and build the same teams.',
        el: 'Οι παλιότερες αποθηκευμένες ρυθμίσεις auto-build φορτώνουν και βγάζουν τις ίδιες ομάδες.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.21',
    date: '2026-04-30',
    headline: {
      en: 'New Rumble characters page and box filter',
      el: 'Νέα σελίδα Rumble characters και φίλτρο box',
    },
    summaryEn:
      'There is now a page just for Rumble characters, where you search by name and filter by type, class and role, and mark or hide favourites. The Auto Team Builder can also stick to the characters in your box, so it stops suggesting units you do not own. Special abilities are picked with turn controls you can edit before you apply them.',
    summaryEl:
      'Υπάρχει πλέον ξεχωριστή σελίδα για τους Rumble χαρακτήρες, όπου ψάχνεις με το όνομα και φιλτράρεις ανά type, class και role, ενώ βάζεις ή κρύβεις αγαπημένα. Ο Auto Team Builder μπορεί επίσης να μείνει μόνο στους χαρακτήρες του box σου, ώστε να μη σου προτείνει units που δεν έχεις. Τα special abilities επιλέγονται με πεδία turn που τα αλλάζεις πριν τα εφαρμόσεις.',
    added: [
      {
        en: 'Rumble characters page with search, type, class and role filters, favourites and a hide-favourites switch',
        el: 'Σελίδα Rumble characters με αναζήτηση, φίλτρα type, class και role, αγαπημένα και διακόπτη απόκρυψης αγαπημένων',
      },
      {
        en: 'Box filter in the Auto Team Builder, so teams are built only from characters you actually have',
        el: 'Φίλτρο box στον Auto Team Builder, ώστε οι ομάδες να χτίζονται μόνο από χαρακτήρες που έχεις',
      },
      {
        en: 'Special ability picker with editable turn values that you confirm before they apply',
        el: 'Special ability picker με πεδία turn που αλλάζεις και επιβεβαιώνεις πριν εφαρμοστούν',
      },
    ],
    improved: [],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.20',
    date: '2026-04-30',
    headline: {
      en: 'Pirate Rumble gets its own team builder',
      el: 'Ο Rumble αποκτά δικό του team builder',
    },
    summaryEn:
      "This is the big Rumble release. There is now a separate Auto Team Builder for Pirate Rumble: you enter the opponent's team, say which buffs matter most to you, keep the build inside the Rumble cost, and compare the teams it produces before you keep one. Finished teams go to a new Saved Rumble Teams page, and settings and teams can be exported and imported. The Characters page also filters faster, and there is a new Drive Sync page for keeping your data on Google Drive.",
    summaryEl:
      'Αυτή είναι η μεγάλη έκδοση για το Rumble. Υπάρχει πλέον ξεχωριστός Auto Team Builder για το Pirate Rumble: βάζεις την ομάδα του αντιπάλου, δηλώνεις ποια buffs σε ενδιαφέρουν περισσότερο, κρατάς το build μέσα στο Rumble cost και συγκρίνεις τις ομάδες που βγάζει πριν κρατήσεις μία. Οι έτοιμες ομάδες πάνε στη νέα σελίδα Saved Rumble Teams, ενώ ομάδες και ρυθμίσεις μπορούν να γίνουν export και import. Η σελίδα Characters φιλτράρει πιο γρήγορα και προστέθηκε σελίδα Drive Sync για να κρατάς τα δεδομένα σου στο Google Drive.',
    added: [
      {
        en: 'Auto Team Builder for Pirate Rumble, with export and import of teams and settings.',
        el: 'Auto Team Builder για το Pirate Rumble, με export και import ομάδων και ρυθμίσεων.',
      },
      {
        en: 'Saved Rumble Teams page: load, edit and delete your Rumble crews.',
        el: 'Σελίδα Saved Rumble Teams: φόρτωση, επεξεργασία και διαγραφή των Rumble ομάδων σου.',
      },
      {
        en: 'Buff focus: rank which stats you care about most, and which to ignore entirely.',
        el: 'Buff focus: βάζεις σειρά προτεραιότητας στα stats που σε νοιάζουν και ποια να αγνοηθούν τελείως.',
      },
      {
        en: 'Opponent awareness: enter the enemy team so debuffs are aimed at the active slots before the bench.',
        el: 'Opponent awareness: βάζεις την ομάδα του αντιπάλου ώστε τα debuffs να πηγαίνουν πρώτα στις ενεργές θέσεις και μετά στον πάγκο.',
      },
      {
        en: 'Optional bench slots, so you can build with or without reserves.',
        el: 'Προαιρετικές θέσεις πάγκου, για build με ή χωρίς ρεζέρβες.',
      },
      {
        en: 'Closest cost mode: get the strongest team that lands as close as possible to your Rumble cost.',
        el: 'Λειτουργία closest cost: βγάζει την πιο δυνατή ομάδα που πλησιάζει όσο γίνεται το Rumble cost σου.',
      },
      {
        en: 'Exclude characters you never want the builder to pick.',
        el: 'Εξαίρεση χαρακτήρων που δεν θέλεις να διαλέγει ποτέ ο builder.',
      },
      {
        en: 'A total buff summary for the team the builder produced.',
        el: 'Συνολική σύνοψη buffs για την ομάδα που έβγαλε ο builder.',
      },
      {
        en: 'Drive Sync page for storing your data on Google Drive.',
        el: 'Σελίδα Drive Sync για αποθήκευση των δεδομένων σου στο Google Drive.',
      },
    ],
    improved: [
      {
        en: 'Two generated teams can be compared side by side — score, Rumble cost, roles, types and buffs — while the build progress is shown as it runs.',
        el: 'Δύο ομάδες συγκρίνονται πλέον δίπλα δίπλα — σκορ, Rumble cost, ρόλοι, types και buffs — ενώ βλέπεις και την πρόοδο του build καθώς τρέχει.',
      },
      {
        en: 'The Characters page opens in compact view, and each active filter shows as a badge you can remove on its own or clear a whole category at once.',
        el: 'Η σελίδα Characters ανοίγει σε compact προβολή και κάθε ενεργό φίλτρο εμφανίζεται ως badge που το βγάζεις μεμονωμένα ή καθαρίζεις ολόκληρη την κατηγορία.',
      },
      {
        en: 'Replacing a slot by hand now suggests similar characters instead of leaving you to search blind.',
        el: 'Όταν αλλάζεις μια θέση με το χέρι, σου προτείνονται πλέον παρόμοιοι χαρακτήρες αντί να ψάχνεις στα τυφλά.',
      },
      {
        en: 'Buff tooltips are easier to read.',
        el: 'Τα tooltips των buffs διαβάζονται πιο εύκολα.',
      },
      {
        en: 'The home page shows real content immediately while the app is still loading.',
        el: 'Η αρχική σελίδα δείχνει κανονικό περιεχόμενο αμέσως, όσο η εφαρμογή ακόμα φορτώνει.',
      },
    ],
    fixed: [
      {
        en: '"Cora" is now recognised as the same person as Corazon / Donquixote Rosinante, so the builder stops putting two of him on one team.',
        el: 'Το «Cora» αναγνωρίζεται πλέον ως ο ίδιος με τον Corazon / Donquixote Rosinante, οπότε ο builder δεν βάζει δύο φορές τον ίδιο στην ομάδα.',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.19',
    date: '2026-04-28',
    headline: {
      en: 'Auto Team Builder gets real filters',
      el: 'Ο Auto Team Builder αποκτά πραγματικά φίλτρα',
    },
    summaryEn:
      'This is the release where you can finally tell the Auto Team Builder exactly what you want: a cost budget, a minimum and maximum leader ATK and HP boost, and whether a required ability has to sit on the Captain or on a crew slot. You can also exclude a whole Character Box in one move and copy your manual picks from one slot into others. On top of that, Characters, Character Boxes and Team Builder get sorting and a "hide favorites" filter, and the site opens on a proper homepage.',
    summaryEl:
      'Σε αυτή την έκδοση ο Auto Team Builder αρχίζει να ακούει τι ακριβώς ζητάς: όριο cost, ελάχιστο και μέγιστο leader boost σε ATK και HP, και αν μια ικανότητα πρέπει να βρίσκεται στον Captain ή σε crew slot. Μπορείς επίσης να κόψεις ολόκληρο Character Box με μία κίνηση και να αντιγράψεις τις χειροκίνητες επιλογές σου από ένα slot σε άλλα. Παράλληλα, οι Χαρακτήρες, τα Character Boxes και ο Team Builder αποκτούν ταξινόμηση και φίλτρο «κρύψε τα αγαπημένα», ενώ το site ανοίγει πια σε κανονική αρχική σελίδα.',
    added: [
      {
        en: 'Cost range in Auto Team Builder: set a minimum and maximum cost and only get teams that fit it',
        el: 'Εύρος cost στον Auto Team Builder: βάζεις ελάχιστο και μέγιστο και παίρνεις μόνο ομάδες που χωράνε',
      },
      {
        en: 'Ask for a specific leader boost: minimum and maximum ATK and HP multipliers, plus filtering and sorting captains by how much they boost',
        el: 'Ζητάς συγκεκριμένο leader boost: ελάχιστο και μέγιστο πολλαπλασιαστή σε ATK και HP, με φίλτρα και ταξινόμηση captains ανά boost',
      },
      {
        en: 'Ability requirements can now target a slot: Captain only, a crew slot only, or anywhere on the team',
        el: 'Οι απαιτήσεις ικανοτήτων μπορούν πλέον να στοχεύουν slot: μόνο Captain, μόνο crew slot, ή οπουδήποτε στην ομάδα',
      },
      {
        en: 'Exclude an entire Character Box at once instead of ticking characters one by one',
        el: 'Εξαιρείς ολόκληρο Character Box με μιας, αντί να τσεκάρεις χαρακτήρες έναν έναν',
      },
      {
        en: 'Copy manual picks from one slot into one or more other slots, with duplicates skipped',
        el: 'Αντιγράφεις χειροκίνητες επιλογές από ένα slot σε ένα ή περισσότερα άλλα, χωρίς διπλά',
      },
      {
        en: 'Sort Characters, Character Boxes and Team Builder by name A-Z or Z-A, by newest or oldest character, or by captain boost',
        el: 'Ταξινόμηση σε Χαρακτήρες, Character Boxes και Team Builder: όνομα Α-Ω ή Ω-Α, νεότεροι ή παλαιότεροι χαρακτήρες, ή captain boost',
      },
      {
        en: '"Hide favorites" filter, so the characters you already flagged stay out of the results',
        el: 'Φίλτρο «κρύψε τα αγαπημένα», για να μένουν εκτός αποτελεσμάτων όσοι χαρακτήρες έχεις ήδη σημειώσει',
      },
      {
        en: 'A real homepage that points at the main tools, with clearer page titles and descriptions throughout',
        el: 'Κανονική αρχική σελίδα που οδηγεί στα βασικά εργαλεία, με πιο καθαρούς τίτλους και περιγραφές παντού',
      },
    ],
    improved: [
      {
        en: 'Locking manual picks no longer strangles the search: the builder finds far more valid teams around the characters you insisted on',
        el: 'Το κλείδωμα χειροκίνητων επιλογών δεν στραγγαλίζει πια την αναζήτηση: ο builder βρίσκει πολύ περισσότερες έγκυρες ομάδες γύρω από τους χαρακτήρες που επέμεινες',
      },
      {
        en: 'Captain abilities are read more accurately, with ATK and HP boosts kept apart and conditional boosts understood (Brook among the ones that were wrong)',
        el: 'Οι captain abilities διαβάζονται πιο σωστά: τα boosts σε ATK και HP δεν μπερδεύονται μεταξύ τους και τα conditional boosts αναγνωρίζονται (ο Brook ήταν ένας από αυτούς που έβγαιναν λάθος)',
      },
      {
        en: 'When the same character exists in several versions, the builder now reaches for the newer one',
        el: 'Όταν ο ίδιος χαρακτήρας υπάρχει σε πολλές εκδοχές, ο builder πιάνει πλέον τη νεότερη',
      },
      {
        en: 'Super Type, Super Class and Super Special requirements are applied to every slot consistently',
        el: 'Οι απαιτήσεις Super Type, Super Class και Super Special εφαρμόζονται με συνέπεια σε κάθε slot',
      },
      {
        en: 'Google Drive backup in Settings asks clearer questions and the manual sync is simpler to follow',
        el: 'Το backup στο Google Drive στις Ρυθμίσεις ρωτάει πιο καθαρά και το χειροκίνητο sync είναι πιο απλό',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.18',
    date: '2026-04-26',
    userVisible: true,
    headline: {
      en: 'Send a suggested character to a manual slot',
      el: 'Στείλε προτεινόμενο χαρακτήρα σε χειροκίνητη θέση',
    },
    summaryEn:
      'When the builder suggests a team, you can now take any character from that result and drop it straight into a manual slot, then keep building the rest around it. Search and filters were regrouped on the Characters and Team Builder pages so the controls sit where you expect them, and a couple of duplicated pickers were taken off the character boxes page. The Team Builder page also opens with a short intro explaining what the tool does, and there is now a plain page listing every public page of the site.',
    summaryEl:
      'Όταν ο builder σου προτείνει μια ομάδα, μπορείς πλέον να πάρεις όποιον χαρακτήρα θέλεις από το αποτέλεσμα και να τον βάλεις κατευθείαν σε χειροκίνητη θέση, και μετά να χτίσεις τα υπόλοιπα γύρω του. Η αναζήτηση και τα φίλτρα αναδιατάχθηκαν στις σελίδες Characters και Team Builder ώστε τα κουμπιά να είναι εκεί που τα περιμένεις, ενώ έφυγαν και δύο διπλά picker από τη σελίδα με τα character boxes. Η σελίδα Team Builder ανοίγει τώρα με μια σύντομη εισαγωγή για το τι κάνει το εργαλείο, και υπάρχει και μια απλή σελίδα με όλες τις δημόσιες σελίδες.',
    added: [
      {
        en: "Add a character from the builder's result straight into a manual slot",
        el: 'Προσθήκη χαρακτήρα από το αποτέλεσμα του builder κατευθείαν σε χειροκίνητη θέση',
      },
      {
        en: 'A sitemap page listing every public page of the site',
        el: 'Σελίδα sitemap με όλες τις δημόσιες σελίδες του site',
      },
    ],
    improved: [
      {
        en: 'Search and filters regrouped on the Characters and Team Builder pages',
        el: 'Αναδιάταξη αναζήτησης και φίλτρων στις σελίδες Characters και Team Builder',
      },
      {
        en: 'A short intro on the Team Builder page explaining what it does',
        el: 'Σύντομη εισαγωγή στη σελίδα Team Builder που εξηγεί τι κάνει',
      },
      {
        en: 'Two unused pickers removed from the character boxes page, so there is less to scroll past',
        el: 'Αφαιρέθηκαν δύο αχρησιμοποίητα picker από τη σελίδα με τα character boxes, οπότε έχεις λιγότερο scroll',
      },
      {
        en: 'The app is easier to find through a search engine',
        el: 'Η εφαρμογή βρίσκεται πιο εύκολα μέσα από μηχανή αναζήτησης',
      },
    ],
    fixed: [],
  },
  {
    version: '0.0.17',
    date: '2026-04-24',
    headline: {
      en: 'See every ability a character has',
      el: 'Δες όλες τις ικανότητες ενός χαρακτήρα',
    },
    summaryEn:
      'In the team builder and in your Character Boxes, each character now shows their abilities grouped by where they come from — Captain, Special, sailor, support — with a count for each group. Abilities that match what you are filtering for are highlighted, so you can size a character up without opening their page.',
    summaryEl:
      'Στο team builder και στα Boxes χαρακτήρων, κάθε χαρακτήρας δείχνει τώρα τις ικανότητές του ομαδοποιημένες ανά προέλευση — Captain, Special, sailor, support — με το πλήθος της κάθε ομάδας. Όσες ταιριάζουν με το φίλτρο σου τονίζονται, οπότε κρίνεις τον χαρακτήρα χωρίς να ανοίξεις τη σελίδα του.',
    added: [
      {
        en: 'An ability breakdown on character cards in the team builder and Character Boxes, grouped by Captain, Special, sailor and support.',
        el: 'Ανάλυση ικανοτήτων στις κάρτες χαρακτήρων στο team builder και στα Boxes χαρακτήρων, χωρισμένη σε Captain, Special, sailor και support.',
      },
      {
        en: 'The abilities that match your current filter are highlighted inside that breakdown.',
        el: 'Οι ικανότητες που ταιριάζουν με το τρέχον φίλτρο σου τονίζονται μέσα σε αυτή την ανάλυση.',
      },
    ],
    improved: [],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.16',
    date: '2026-04-24',
    headline: {
      en: 'Character names become real links',
      el: 'Τα ονόματα χαρακτήρων γίνονται σύνδεσμοι',
    },
    summaryEn:
      "Character names on the Characters page and inside the team builder are now real links to the character's page, so opening a character is a single tap and the back button behaves the way you expect. The Auto Team Builder also got cleaner buttons and clearer feedback while a team is being put together.",
    summaryEl:
      'Τα ονόματα στη σελίδα Characters και μέσα στον team builder είναι πλέον κανονικοί σύνδεσμοι προς τη σελίδα του χαρακτήρα, οπότε ανοίγεις έναν χαρακτήρα με ένα πάτημα και το κουμπί επιστροφής δουλεύει όπως περιμένεις. Ο Auto Team Builder πήρε επίσης πιο καθαρά κουμπιά και σαφέστερη ενημέρωση όσο χτίζεται η ομάδα.',
    added: [],
    improved: [
      {
        en: 'Opening a character from Characters or the team builder is one tap on its name, and works with the back button and screen readers.',
        el: 'Ανοίγεις έναν χαρακτήρα από τα Characters ή τον team builder με ένα πάτημα στο όνομά του, και δουλεύει σωστά με το back και με τους αναγνώστες οθόνης.',
      },
      {
        en: 'Auto Team Builder buttons look tidier and say more clearly what is happening while a team is built.',
        el: 'Τα κουμπιά του Auto Team Builder είναι πιο τακτοποιημένα και λένε πιο καθαρά τι γίνεται όσο χτίζεται η ομάδα.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.15',
    date: '2026-04-24',
    userVisible: true,
    headline: {
      en: 'Potential and support ability filters arrive',
      el: 'Έρχονται φίλτρα για potential και support abilities',
    },
    summaryEn:
      'You can now ask for more than a special: potential and support abilities join the ability picker, so a search can demand exactly the effects you need. Pasted enemy text is read better too — the app proposes the abilities it recognised and lets you choose which ones to apply, and it keeps the original text with the saved enemy. Auto Team Builder gains an option to accept any Friend Captain, and Settings lets you control how much of your device the build is allowed to use.',
    summaryEl:
      'Πλέον δεν ζητάς μόνο specials: στο picker των abilities μπαίνουν και potential και support, ώστε η αναζήτηση να ζητάει ακριβώς τα effects που χρειάζεσαι. Το enemy text που κάνεις paste διαβάζεται καλύτερα — η εφαρμογή σου προτείνει τα abilities που αναγνώρισε και διαλέγεις ποια θα εφαρμοστούν, ενώ κρατάει και το αρχικό κείμενο μαζί με τον αποθηκευμένο εχθρό. Ο Auto Team Builder αποκτά επιλογή να δέχεται οποιονδήποτε Friend Captain, και στα Settings ρυθμίζεις πόσο θα φορτώνει τη συσκευή σου το build.',
    added: [
      {
        en: 'Potential and support abilities can now be required in Saved Enemies and the Team Builder',
        el: 'Μπορείς πλέον να ζητάς potential και support abilities σε Saved Enemies και Team Builder',
      },
      {
        en: 'A window lists the abilities found in pasted enemy text so you pick which ones to apply',
        el: 'Ένα παράθυρο δείχνει τα abilities που βρέθηκαν στο enemy text, για να διαλέξεις ποια θα εφαρμοστούν',
      },
      {
        en: 'Auto Team Builder can fill the Friend Captain slot with any character',
        el: 'Ο Auto Team Builder μπορεί να γεμίσει το Friend Captain slot με οποιονδήποτε χαρακτήρα',
      },
      {
        en: 'Settings lets you set how many parallel workers the auto build uses',
        el: 'Στα Settings ορίζεις πόσους παράλληλους workers χρησιμοποιεί το auto build',
      },
    ],
    improved: [
      {
        en: 'Enemy text parsing understands more mechanics and more wordings',
        el: 'Η ανάγνωση του enemy text καταλαβαίνει περισσότερα mechanics και περισσότερες διατυπώσεις',
      },
      {
        en: 'Saved and exported enemies keep the original text you pasted',
        el: 'Οι αποθηκευμένοι και εξαγόμενοι εχθροί κρατούν το αρχικό κείμενο που έκανες paste',
      },
      {
        en: 'More character portraits available in the pickers',
        el: 'Περισσότερα portraits χαρακτήρων διαθέσιμα στα pickers',
      },
      {
        en: 'Character editing no longer asks for max level and max EXP, which nothing used',
        el: 'Η επεξεργασία χαρακτήρα δεν ζητάει πια max level και max EXP, που δεν χρησίμευαν πουθενά',
      },
    ],
    fixed: [
      {
        en: 'An ability requirement set to 0 turns is now accepted instead of being ignored',
        el: 'Ένα ability requirement με 0 turns γίνεται πλέον δεκτό αντί να αγνοείται',
      },
    ],
  },
  {
    version: '0.0.14',
    date: '2026-04-22',
    userVisible: true,
    headline: {
      en: 'Bring your own box into the app',
      el: 'Φέρε το box σου μέσα στην εφαρμογή',
    },
    summaryEn:
      'You can now load the characters and ships you actually own into the app, either from an OPTCbx export or straight from screenshots, and check the result before anything is saved. The Auto Team Builder also tells you much more while it works: how far along it is and how long the current step has been running. Settings gained a language switcher and a clearer picture of your Google Drive backup.',
    summaryEl:
      'Τώρα μπορείς να φορτώσεις μέσα στην εφαρμογή τους χαρακτήρες και τα πλοία που πραγματικά έχεις, είτε από export του OPTCbx είτε κατευθείαν από screenshots, και να ελέγξεις το αποτέλεσμα πριν αποθηκευτεί οτιδήποτε. Ο Auto Team Builder σου λέει επίσης πολύ περισσότερα όσο δουλεύει: πόσο έχει προχωρήσει και πόση ώρα τρέχει το τρέχον βήμα. Στις Ρυθμίσεις μπήκε αλλαγή γλώσσας και πιο καθαρή εικόνα για το backup σου στο Google Drive.',
    added: [
      {
        en: 'Import Inventory in Settings: read your box from an OPTCbx JSON or from screenshots, review what matched and what did not, then save it into a character box and your favourite ships.',
        el: 'Εισαγωγή Inventory στις Ρυθμίσεις: διαβάζει το box σου από OPTCbx JSON ή από screenshots, βλέπεις τι ταίριαξε και τι όχι, και μετά το αποθηκεύεις σε ένα box χαρακτήρων και στα αγαπημένα σου πλοία.',
      },
      {
        en: 'A language switcher in the top bar, so Greek and English are one tap apart.',
        el: 'Αλλαγή γλώσσας από την πάνω μπάρα, ώστε ελληνικά και αγγλικά να απέχουν ένα πάτημα.',
      },
      {
        en: 'Ready-made Crew Forge image layouts, so your crew pictures come out framed correctly.',
        el: 'Έτοιμα layouts εικόνας στο Crew Forge, ώστε οι φωτογραφίες της ομάδας σου να βγαίνουν σωστά καδραρισμένες.',
      },
      {
        en: 'A Terms of Service page, linked from Settings and the footer.',
        el: 'Σελίδα Όρων Χρήσης, με σύνδεσμο από τις Ρυθμίσεις και το υποσέλιδο.',
      },
    ],
    improved: [
      {
        en: 'Auto Team Builder now shows an overall percentage and a live timer for the step it is on, instead of a progress bar that told you nothing.',
        el: 'Ο Auto Team Builder δείχνει πλέον συνολικό ποσοστό και ζωντανό χρονόμετρο για το βήμα που τρέχει, αντί για μια μπάρα που δεν σου έλεγε τίποτα.',
      },
      {
        en: 'Team building uses at most four workers even on powerful phones, so the app stays responsive while it searches.',
        el: 'Το χτίσιμο ομάδας χρησιμοποιεί το πολύ τέσσερις workers ακόμη και σε δυνατά κινητά, ώστε η εφαρμογή να μένει ζωντανή όσο ψάχνει.',
      },
      {
        en: 'The character picker loads 48 characters at a time instead of 24, with search and filters right in the panel.',
        el: 'Ο επιλογέας χαρακτήρων φορτώνει 48 χαρακτήρες τη φορά αντί για 24, με αναζήτηση και φίλτρα μέσα στο ίδιο πάνελ.',
      },
      {
        en: 'Settings shows when your Drive backup was last checked and whether the backup file is really there, with a refresh button.',
        el: 'Οι Ρυθμίσεις δείχνουν πότε ελέγχθηκε τελευταία φορά το backup στο Drive και αν το αρχείο υπάρχει πραγματικά, με κουμπί ανανέωσης.',
      },
      {
        en: 'A back button in the top bar on detail screens, so you no longer have to hunt for the way out.',
        el: 'Κουμπί επιστροφής στην πάνω μπάρα στις σελίδες λεπτομερειών, ώστε να μην ψάχνεις πώς θα βγεις.',
      },
      {
        en: 'Two more characters now show their artwork instead of a blank frame.',
        el: 'Δύο ακόμη χαρακτήρες δείχνουν πλέον την εικόνα τους αντί για κενό πλαίσιο.',
      },
    ],
    fixed: [],
  },
  {
    version: '0.0.13',
    date: '2026-04-20',
    headline: {
      en: 'Crew Forge, Google sync and a side menu',
      el: 'Crew Forge, Google sync και πλαϊνό μενού',
    },
    summaryEn:
      'A new Crew Forge screen lets you put a crew together, and you can start it from a screenshot of your box: the app reads the characters off the picture and lets you correct any it picks wrong. You can also connect a Google account so your favourites, your character box and your saved teams follow you to another device. Navigation moved off the bottom tab bar into a side menu you open from the button in the header.',
    summaryEl:
      'Μια νέα οθόνη Crew Forge σου επιτρέπει να στήσεις crew, ακόμα και ξεκινώντας από screenshot του box σου: η εφαρμογή διαβάζει τους χαρακτήρες από την εικόνα και μπορείς να διορθώσεις όποιον δεν βρήκε σωστά. Μπορείς επίσης να συνδέσεις λογαριασμό Google, ώστε τα favorites, το character box και τα saved teams σου να σε ακολουθούν σε άλλη συσκευή. Η πλοήγηση έφυγε από το κάτω tab bar και πήγε σε πλαϊνό μενού που ανοίγει από το κουμπί στο header.',
    added: [
      {
        en: 'New Crew Forge screen for putting a crew together',
        el: 'Νέα οθόνη Crew Forge για να στήνεις crew',
      },
      {
        en: 'Import a crew from a screenshot of your box, then fix by hand any character the app read wrong',
        el: 'Import crew από screenshot του box σου, με δυνατότητα να διορθώσεις με το χέρι όποιον χαρακτήρα διάβασε λάθος',
      },
      {
        en: 'Connect a Google account and carry your favourites, character box and saved teams to another device',
        el: 'Σύνδεση με λογαριασμό Google, για να μεταφέρεις favorites, character box και saved teams σε άλλη συσκευή',
      },
    ],
    improved: [
      {
        en: 'Every screen is now reachable from a side menu in the header instead of the bottom tab bar',
        el: 'Όλες οι οθόνες ανοίγουν πλέον από πλαϊνό μενού στο header, αντί για το κάτω tab bar',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.12',
    date: '2026-04-20',
    headline: {
      en: 'Your own boxes and character edits',
      el: 'Δικά σου boxes και διορθώσεις χαρακτήρων',
    },
    summaryEn:
      'You can now keep your own character boxes and correct character data yourself. A new Character Boxes screen lets you group the units you actually own and search inside them, while a new character editor lets you add or fix a character, image included. Auto Team Builder also got quicker, stopped asking for confirmation on every filter, and now reaches for the strongest units first.',
    summaryEl:
      'Μπορείς πλέον να φτιάχνεις τα δικά σου character boxes και να διορθώνεις μόνος σου στοιχεία χαρακτήρων. Η νέα οθόνη Character Boxes σε αφήνει να ομαδοποιήσεις τις μονάδες που έχεις πραγματικά και να ψάχνεις μέσα τους, ενώ ο νέος επεξεργαστής χαρακτήρα σου επιτρέπει να προσθέσεις ή να διορθώσεις έναν χαρακτήρα, μαζί με την εικόνα του. Ο Auto Team Builder έγινε πιο γρήγορος, σταμάτησε να ζητάει επιβεβαίωση σε κάθε φίλτρο και πιάνει πρώτα τις πιο δυνατές μονάδες.',
    added: [
      {
        en: 'Character Boxes screen: create boxes, put characters in them, and search or filter inside each one.',
        el: 'Οθόνη Character Boxes: φτιάχνεις boxes, βάζεις μέσα χαρακτήρες και ψάχνεις ή φιλτράρεις μέσα στο καθένα.',
      },
      {
        en: 'A character editor for adding or correcting a character, with your own image upload.',
        el: 'Επεξεργαστής χαρακτήρα για προσθήκη ή διόρθωση, με ανέβασμα δικής σου εικόνας.',
      },
      {
        en: "Auto Team Builder can require every slot to fall inside the leader's super effect scope.",
        el: 'Ο Auto Team Builder μπορεί να απαιτεί κάθε θέση να πέφτει μέσα στο super effect scope του leader.',
      },
      {
        en: 'Super Tandem and Final Tap details on the character page.',
        el: 'Στοιχεία Super Tandem και Final Tap στη σελίδα του χαρακτήρα.',
      },
    ],
    improved: [
      {
        en: 'Auto Team Builder now goes for the strongest units first.',
        el: 'Ο Auto Team Builder διαλέγει πλέον πρώτα τις πιο δυνατές μονάδες.',
      },
      {
        en: 'Character lists open faster, because the catalog is kept ready instead of rebuilt each time.',
        el: 'Οι λίστες χαρακτήρων ανοίγουν πιο γρήγορα, γιατί ο κατάλογος μένει έτοιμος αντί να ξαναφτιάχνεται κάθε φορά.',
      },
      {
        en: 'Turning a filter on or off no longer asks you to confirm every time.',
        el: 'Το άναμμα ή το σβήσιμο ενός φίλτρου δεν σου ζητάει πια επιβεβαίωση κάθε φορά.',
      },
      {
        en: 'Characters with missing stats are now marked as incomplete, instead of showing blanks that read like zeros.',
        el: 'Οι χαρακτήρες με ελλιπή στοιχεία σημειώνονται πλέον ως ημιτελείς, αντί να δείχνουν κενά που μοιάζουν με μηδενικά.',
      },
      {
        en: 'The candidate limit in Auto Team Builder can be left empty for no limit at all.',
        el: 'Το όριο υποψηφίων στον Auto Team Builder μπορεί να μείνει κενό, χωρίς κανένα όριο.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.11',
    date: '2026-04-13',
    userVisible: true,
    headline: {
      en: 'Privacy pages, cookie choice and full backup',
      el: 'Πολιτικές απορρήτου και πλήρες backup',
    },
    summaryEn:
      'Settings now links to a Privacy Policy and a Cookie Policy you can read inside the app, and a banner asks before anything about your visit is measured — say no and nothing is tracked, and you can change your answer later in Settings. Settings also gained a one-file backup: everything you keep on the device (favourite characters, favourite ships, saved teams and saved enemies) exports into a single file and imports back on another device.',
    summaryEl:
      'Στις Ρυθμίσεις μπήκαν η Πολιτική Απορρήτου και η Πολιτική Cookies, που τις διαβάζεις μέσα στην εφαρμογή, και ένα banner που ρωτάει πριν μετρηθεί οτιδήποτε — αν πεις όχι, δεν καταγράφεται τίποτα, και αλλάζεις γνώμη όποτε θες από τις Ρυθμίσεις. Μπήκε επίσης ενιαίο backup: όσα κρατάς στη συσκευή (αγαπημένοι χαρακτήρες, αγαπημένα ships, saved teams και saved enemies) βγαίνουν σε ένα αρχείο και μπαίνουν πίσω σε άλλη συσκευή.',
    added: [
      {
        en: 'Export everything you have saved in one file, and import it back on another device',
        el: 'Export όλων όσων έχεις αποθηκεύσει σε ένα αρχείο, και import τους σε άλλη συσκευή',
      },
      {
        en: 'Privacy Policy and Cookie Policy pages, opened from Settings',
        el: 'Σελίδες Privacy Policy και Cookie Policy, που ανοίγουν από τις Ρυθμίσεις',
      },
      {
        en: 'A consent banner: accept or reject analytics cookies, and change the answer later in Settings',
        el: 'Banner συγκατάθεσης: δέχεσαι ή απορρίπτεις τα analytics cookies, και το αλλάζεις μετά από τις Ρυθμίσεις',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.10',
    date: '2026-04-13',
    headline: {
      en: 'Super types, cost limits, fuller character pages',
      el: 'Super types, όρια cost και πιο πλήρεις καρτέλες',
    },
    summaryEn:
      "Super type and Super class characters are now read correctly everywhere in the app, and each character's page shows their Super Special criteria and Support details. Auto Team Builder learned to respect a quest's leader cost restriction, lets you pick the extra drop mode, and can filter by the leader's Super Special criteria. The character page itself was rebuilt so stats, art and text are easier to read.",
    summaryEl:
      'Οι Super type και Super class χαρακτήρες αναγνωρίζονται πλέον σωστά σε όλη την εφαρμογή, και η καρτέλα του κάθε χαρακτήρα δείχνει τα criteria του Super Special και τα support στοιχεία του. Ο Auto Team Builder μαθαίνει το cost restriction του leader, σε αφήνει να διαλέξεις extra drop mode και μπορεί να φιλτράρει με βάση τα criteria του leader Super Special. Η ίδια η καρτέλα χαρακτήρα ξαναχτίστηκε ώστε stats, εικόνες και κείμενα να διαβάζονται πιο εύκολα.',
    added: [
      {
        en: 'Super type and Super class characters are recognised across the app.',
        el: 'Οι Super type και Super class χαρακτήρες αναγνωρίζονται σε όλη την εφαρμογή.',
      },
      {
        en: "Auto Team Builder can keep the team inside a quest's leader cost restriction.",
        el: 'Ο Auto Team Builder μπορεί να κρατά την ομάδα μέσα στο cost restriction του leader.',
      },
      {
        en: 'Extra drop mode can be chosen in Auto Team Builder.',
        el: 'Μπορείς να διαλέξεις extra drop mode μέσα στον Auto Team Builder.',
      },
      {
        en: "New Auto Team Builder filter for the leader's Super Special criteria.",
        el: 'Νέο φίλτρο στον Auto Team Builder για τα criteria του leader Super Special.',
      },
      {
        en: 'Character pages now show Super Special criteria, notes, and which characters a unit supports.',
        el: 'Η καρτέλα χαρακτήρα δείχνει πια τα criteria και τις σημειώσεις του Super Special, καθώς και ποιους χαρακτήρες κάνει support.',
      },
    ],
    improved: [
      {
        en: 'The character page was redesigned — spacing, portraits and stats are clearer.',
        el: 'Η καρτέλα χαρακτήρα ξαναχτίστηκε — πιο καθαρές αποστάσεις, εικόνες και stats.',
      },
      {
        en: 'Two rarely used Auto Team Builder switches are gone (require every special to support the team, and same Captain as Friend Captain), so the setup screen is shorter.',
        el: 'Έφυγαν δύο διακόπτες που σχεδόν κανείς δεν χρησιμοποιούσε στον Auto Team Builder (να υποστηρίζουν όλα τα specials την ομάδα, και ίδιος Captain με Friend Captain), οπότε η οθόνη ρυθμίσεων είναι πιο σύντομη.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.9',
    date: '2026-04-13',
    headline: {
      en: 'Nothing new for players here',
      el: 'Καμία αλλαγή για τους παίκτες',
    },
    summaryEn:
      "This release only touched the project's own setup notes. Nothing changed in the app, so you will not see any difference on any screen.",
    summaryEl:
      'Αυτή η έκδοση άλλαξε μόνο τις εσωτερικές σημειώσεις του project. Τίποτα δεν άλλαξε στην εφαρμογή, οπότε δεν θα δεις καμία διαφορά σε καμία οθόνη.',
    added: [],
    improved: [],
    fixed: [],
    userVisible: false,
  },
  {
    version: '0.0.8',
    date: '2026-04-13',
    headline: {
      en: 'Faster Auto Team Builder, backups for favourites',
      el: 'Πιο γρήγορος Auto Team Builder, backup αγαπημένων',
    },
    summaryEn:
      'The Auto Team Builder now runs several searches at the same time, shows a progress bar while it works and tells you how long the worst case could take. In Settings you choose how hard it pushes your device, and you back up or restore your favourites and saved teams from the same place. Picking a ship got a search box, and a built team no longer comes back with the same character in two slots.',
    summaryEl:
      'Ο Auto Team Builder τρέχει πλέον πολλές αναζητήσεις μαζί, δείχνει μπάρα προόδου όσο δουλεύει και σου λέει πόσο μπορεί να κρατήσει στη χειρότερη περίπτωση. Από τα Settings διαλέγεις πόσο θα πιέσει τη συσκευή σου και από εκεί κάνεις backup ή επαναφορά στα αγαπημένα και στις αποθηκευμένες ομάδες. Η επιλογή ship απέκτησε αναζήτηση, και η ομάδα δεν βγάζει πια τον ίδιο χαρακτήρα σε δύο θέσεις.',
    added: [
      {
        en: 'Performance settings for the Auto Team Builder: pick how many searches run at once, or let the app decide for you',
        el: 'Ρυθμίσεις απόδοσης για τον Auto Team Builder: διαλέγεις πόσες αναζητήσεις τρέχουν ταυτόχρονα ή το αφήνεις στην εφαρμογή',
      },
      {
        en: 'Progress bar and a worst-case time estimate while a team is being built',
        el: 'Μπάρα προόδου και εκτίμηση χρόνου για τη χειρότερη περίπτωση όσο χτίζεται η ομάδα',
      },
      {
        en: 'Back up and restore your favourites and your saved teams, now all from Settings',
        el: 'Backup και επαναφορά για τα αγαπημένα και τις αποθηκευμένες ομάδες, όλα πλέον από τα Settings',
      },
      {
        en: 'Search a ship by name instead of scrolling the whole list, with quick actions on each result',
        el: 'Αναζήτηση ship με το όνομα αντί να σκρολάρεις όλη τη λίστα, με γρήγορες ενέργειες σε κάθε αποτέλεσμα',
      },
      {
        en: 'An enemy setup can now ask for a number of characters with the same mechanic, and that number survives export and import',
        el: 'Ένα enemy setup μπορεί τώρα να ζητά συγκεκριμένο αριθμό χαρακτήρων με το ίδιο mechanic, και ο αριθμός διατηρείται σε export και import',
      },
    ],
    improved: [
      {
        en: 'The Auto Team Builder asks for confirmation before you flip a switch that would throw away the team it just found, and keeps the old setting if you cancel',
        el: 'Ο Auto Team Builder ρωτάει πριν αλλάξεις διακόπτη που θα πετάξει την ομάδα που μόλις βρήκε, και κρατάει την παλιά ρύθμιση αν ακυρώσεις',
      },
      {
        en: 'The ship picker and the enemy mechanic picker fit properly on small screens, with headers and footers that stay put',
        el: 'Ο ship picker και ο enemy mechanic picker χωράνε σωστά σε μικρές οθόνες, με header και footer που μένουν στη θέση τους',
      },
    ],
    fixed: [
      {
        en: 'A built team can no longer contain the same character twice',
        el: 'Μια ομάδα δεν μπορεί πια να περιέχει τον ίδιο χαρακτήρα δύο φορές',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.7',
    date: '2026-04-12',
    headline: {
      en: 'Sharper ability reading, links that open',
      el: 'Πιο σωστές ικανότητες, links που ανοίγουν',
    },
    summaryEn:
      "The team builder now reads a character's ability text more carefully: when several effects are written one after the other, only the main one counts, so characters stop picking up tags they never had. A correction list was added for the characters whose ability was still read wrong. And a link to an inner page — shared or refreshed — now opens that page instead of an error screen.",
    summaryEl:
      'Ο builder διαβάζει πιο προσεκτικά το κείμενο των ικανοτήτων: όταν είναι γραμμένα πολλά εφέ στη σειρά, μετράει πλέον μόνο το κύριο, οπότε οι χαρακτήρες σταματούν να παίρνουν ικανότητες που δεν έχουν. Προστέθηκε και λίστα διορθώσεων για όσους χαρακτήρες συνέχιζαν να διαβάζονται λάθος. Τέλος, ένα link προς εσωτερική σελίδα ανοίγει πια κανονικά, είτε το μοιραστείς είτε κάνεις refresh.',
    added: [
      {
        en: 'A correction list that fixes specific characters whose ability was detected wrong.',
        el: 'Λίστα διορθώσεων που φτιάχνει συγκεκριμένους χαρακτήρες με λάθος ανίχνευση ικανότητας.',
      },
    ],
    improved: [
      {
        en: 'When an ability text chains several effects, only the main one is used for filtering.',
        el: 'Όταν το κείμενο μιας ικανότητας έχει πολλά εφέ στη σειρά, για το φιλτράρισμα χρησιμοποιείται μόνο το κύριο.',
      },
    ],
    fixed: [
      {
        en: 'Shared or refreshed links to an inner page no longer land on a "page not found".',
        el: 'Τα links προς εσωτερικές σελίδες δεν καταλήγουν πια σε «η σελίδα δεν βρέθηκε».',
      },
    ],
    userVisible: true,
  },
  {
    version: '0.0.6',
    date: '2026-04-11',
    headline: {
      en: 'Import a team from an empty list',
      el: 'Εισαγωγή ομάδας από την άδεια λίστα',
    },
    summaryEn:
      'If you have never saved a team, the Saved Teams page used to be a dead end. Now an import button sits right there on the empty page, so you can bring in a backup or a team someone shared with you without hunting for the option somewhere else.',
    summaryEl:
      'Μέχρι τώρα, αν δεν είχες καμία αποθηκευμένη ομάδα, η σελίδα Αποθηκευμένες ομάδες ήταν αδιέξοδο. Πλέον το κουμπί εισαγωγής βρίσκεται εκεί ακριβώς, στην άδεια σελίδα, ώστε να φέρεις ένα backup ή μια ομάδα που σου έστειλαν χωρίς να ψάχνεις την επιλογή αλλού.',
    added: [
      {
        en: 'Import button on the Saved Teams page when you have no teams saved yet',
        el: 'Κουμπί εισαγωγής στις Αποθηκευμένες ομάδες όταν δεν έχεις ακόμη καμία ομάδα',
      },
    ],
    improved: [],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.5',
    date: '2026-04-11',
    userVisible: true,
    headline: {
      en: 'Auto Team Builder gets real controls',
      el: 'Ο Auto Team Builder αποκτά πραγματικές ρυθμίσεις',
    },
    summaryEn:
      "The Auto Team Builder now lets you tell it what you actually own and what you want to see. You can keep it to your favourite ships only, block ships and characters you never want it to pick, force the Captain and Friend Captain to be the same character, and stop it filling a team with several versions of the same unit. Saved Enemies also gained tick boxes for deleting or exporting a batch at once, plus a way to paste an enemy's text and have its mechanics filled in for you.",
    summaryEl:
      'Ο Auto Team Builder σε αφήνει πλέον να του πεις τι πραγματικά έχεις και τι θέλεις να βλέπεις. Μπορείς να τον κρατήσεις μόνο στα αγαπημένα σου ships, να μπλοκάρεις ships και χαρακτήρες που δεν θέλεις να διαλέγει, να απαιτήσεις ο Captain και ο Friend Captain να είναι ο ίδιος χαρακτήρας, και να μην γεμίζει η ομάδα με πολλές εκδοχές του ίδιου χαρακτήρα. Στα Saved Enemies μπήκαν κουτάκια επιλογής για μαζική διαγραφή ή export, και μπορείς να κάνεις επικόλληση το κείμενο ενός εχθρού για να συμπληρωθούν μόνα τους τα mechanics του.',
    added: [
      {
        en: 'Limit the Auto Team Builder to your favourite ships only',
        el: 'Περιορισμός του Auto Team Builder μόνο στα αγαπημένα σου ships',
      },
      {
        en: 'Exclude specific ships and characters so results never include them',
        el: 'Αποκλεισμός συγκεκριμένων ships και χαρακτήρων ώστε να μην βγαίνουν ποτέ στα αποτελέσματα',
      },
      {
        en: 'Option to require the Captain and Friend Captain to be the same character',
        el: 'Επιλογή ώστε ο Captain και ο Friend Captain να είναι υποχρεωτικά ο ίδιος χαρακτήρας',
      },
      {
        en: 'Option to allow each base character only once in a team',
        el: 'Επιλογή ώστε κάθε βασικός χαρακτήρας να μπαίνει μόνο μία φορά στην ομάδα',
      },
      {
        en: 'Select several Saved Enemies and delete or export them in one go',
        el: 'Πολλαπλή επιλογή στα Saved Enemies για μαζική διαγραφή ή export',
      },
      {
        en: "Paste an enemy's text and have its mechanics and abilities read out of it",
        el: 'Επικόλληση του κειμένου ενός εχθρού για αυτόματη ανάγνωση των mechanics και των abilities του',
      },
    ],
    improved: [
      {
        en: 'Clearer layout for the candidate cards in the manual picker',
        el: 'Πιο ξεκάθαρη διάταξη στις κάρτες υποψηφίων της χειροκίνητης επιλογής',
      },
      {
        en: 'A ship thumbnail that was missing from the picker now shows up',
        el: 'Εμφανίζεται πλέον ένα ship thumbnail που έλειπε από τον picker',
      },
    ],
    fixed: [
      {
        en: 'Warning messages from the pasted enemy text are now readable instead of running together',
        el: 'Τα μηνύματα προειδοποίησης από το επικολλημένο κείμενο εχθρού διαβάζονται πλέον κανονικά, αντί να είναι όλα κολλημένα',
      },
    ],
  },
  {
    version: '0.0.4',
    date: '2026-04-04',
    headline: {
      en: 'Import saved enemies from a file',
      el: 'Μαζική εισαγωγή αποθηκευμένων εχθρών',
    },
    summaryEn:
      'On Saved Enemies you can now bring in a whole batch of enemy setups at once: pick a JSON file or just drag it onto the page. Enemies you already have get updated instead of duplicated, broken records are skipped, and a message tells you exactly what went in and what did not.',
    summaryEl:
      'Στους Αποθηκευμένους εχθρούς μπορείς πλέον να φέρεις πολλά setup εχθρών μαζί: διαλέγεις ένα αρχείο JSON ή απλώς το σέρνεις πάνω στη σελίδα. Όσοι εχθροί υπάρχουν ήδη ενημερώνονται αντί να διπλογραφτούν, οι χαλασμένες εγγραφές αγνοούνται, και ένα μήνυμα σου λέει ακριβώς τι μπήκε και τι όχι.',
    added: [
      {
        en: 'Bulk import on Saved Enemies, from a file picker or by dragging the file onto the page.',
        el: 'Μαζική εισαγωγή στους Αποθηκευμένους εχθρούς, από επιλογή αρχείου ή σέρνοντας το αρχείο πάνω στη σελίδα.',
      },
      {
        en: 'Enemies you already saved are updated by the import instead of appearing twice.',
        el: 'Οι εχθροί που έχεις ήδη αποθηκευμένους ενημερώνονται από την εισαγωγή αντί να εμφανιστούν δεύτερη φορά.',
      },
      {
        en: 'A result message after every import, including which records were rejected.',
        el: 'Μήνυμα αποτελέσματος μετά από κάθε εισαγωγή, μαζί με τις εγγραφές που απορρίφθηκαν.',
      },
    ],
    improved: [],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.3',
    date: '2026-04-04',
    headline: {
      en: 'Ship picker, exclusions and saved presets',
      el: 'Ship picker, αποκλεισμοί και presets',
    },
    summaryEn:
      'The Auto Team Builder gets a proper ship picker with artwork instead of a plain dropdown list, and you can now tell the builder which characters and ships to keep out of your team entirely. Saved Teams remember the ship each crew used, and you can load a saved team back into the builder as a starting point. The app also shows its version and a credits badge.',
    summaryEl:
      'Ο Auto Team Builder αποκτά κανονικό picker για το ship, με εικόνες αντί για απλή λίστα, και μπορείς πλέον να πεις στον builder ποιους χαρακτήρες και ποια ships να μη βάλει καθόλου στην ομάδα. Τα Saved Teams κρατάνε πια και το ship τους, ενώ μπορείς να φορτώσεις ένα αποθηκευμένο team ως αφετηρία. Η εφαρμογή δείχνει επίσης την έκδοσή της και ένα credits badge.',
    added: [
      {
        en: 'A ship picker with ship artwork, replacing the plain dropdown.',
        el: 'Παράθυρο επιλογής ship με εικόνες, στη θέση της απλής λίστας.',
      },
      {
        en: 'Exclude characters and ships so the builder never puts them in a team, with search and one-tap clearing.',
        el: 'Αποκλεισμός χαρακτήρων και ships, με αναζήτηση και καθάρισμα με ένα πάτημα, ώστε να μην μπαίνουν ποτέ σε ομάδα.',
      },
      {
        en: 'Load a saved team back into the builder and keep building from it.',
        el: 'Φόρτωμα αποθηκευμένου team μέσα στον builder, για να συνεχίσεις από εκεί.',
      },
      {
        en: 'Saved Teams now show the ship of each crew.',
        el: 'Τα Saved Teams δείχνουν πλέον και το ship κάθε ομάδας.',
      },
    ],
    improved: [
      {
        en: 'Ships you cannot use appear labelled and locked in the picker instead of silently missing.',
        el: 'Τα ships που δεν μπορείς να χρησιμοποιήσεις εμφανίζονται με ετικέτα και κλειδωμένα, αντί να λείπουν χωρίς εξήγηση.',
      },
      {
        en: 'The app now shows which version you are running, plus a credits badge.',
        el: 'Η εφαρμογή δείχνει πλέον ποια έκδοση τρέχεις, μαζί με ένα credits badge.',
      },
    ],
    fixed: [],
    userVisible: true,
  },
  {
    version: '0.0.2',
    date: '2026-04-04',
    userVisible: true,
    headline: {
      en: 'A searchable character picker with portraits',
      el: 'Νέο picker χαρακτήρων με εικόνες και αναζήτηση',
    },
    summaryEn:
      "Filling a team slot now opens a proper character picker instead of a plain list. It shows every character's portrait, has a search box and filters, so you can find the unit you want and drop it straight into the slot you were filling.",
    summaryEl:
      'Όταν γεμίζεις ένα team slot, ανοίγει πλέον ένα κανονικό picker χαρακτήρων αντί για μια απλή λίστα. Δείχνει το portrait κάθε χαρακτήρα, έχει πεδίο αναζήτησης και φίλτρα, ώστε να βρίσκεις αμέσως τη μονάδα που θες και να τη βάζεις κατευθείαν στο slot που συμπλήρωνες.',
    added: [
      {
        en: 'Character picker with portraits, search and filters when you fill a slot',
        el: 'Picker χαρακτήρων με portraits, αναζήτηση και φίλτρα όταν γεμίζεις ένα slot',
      },
    ],
    improved: [],
    fixed: [],
  },
  {
    version: '0.0.1',
    date: '2026-04-04',
    userVisible: true,
    headline: {
      en: 'The first release: build and save crews',
      el: 'Η πρώτη έκδοση: φτιάξε και αποθήκευσε ομάδες',
    },
    summaryEn:
      'This is where OPTC Team Builder starts. You can browse characters, let the Auto Team Builder put a crew together around a Captain and a cost budget, or pick every slot yourself, and then save the crews you like so they are there even without internet. Enemy presets, OPTCbx favourite imports and full Greek and English are in from day one.',
    summaryEl:
      'Από εδώ ξεκινάει το OPTC Team Builder. Ψάχνεις χαρακτήρες, αφήνεις τον Auto Team Builder να στήσει ομάδα γύρω από έναν Captain και ένα όριο cost, ή διαλέγεις μόνος σου κάθε θέση, και μετά αποθηκεύεις τις ομάδες που σου αρέσουν ώστε να τις έχεις και χωρίς ίντερνετ. Από την πρώτη μέρα υπάρχουν προεπιλογές εχθρών, εισαγωγή αγαπημένων από το OPTCbx και πλήρη ελληνικά και αγγλικά.',
    added: [
      {
        en: 'Auto Team Builder: choose your Captain first or let it decide, set the cost budget, and watch the progress while it searches.',
        el: 'Auto Team Builder: διαλέγεις πρώτος τον Captain σου ή τον αφήνεις να αποφασίσει, βάζεις όριο cost και βλέπεις την πρόοδο όσο ψάχνει.',
      },
      {
        en: 'Build a team only from your favourites, so it never suggests characters you do not own.',
        el: 'Χτίσιμο ομάδας μόνο από τα αγαπημένα σου, ώστε να μη σου προτείνει χαρακτήρες που δεν έχεις.',
      },
      {
        en: 'Manual picks with search and filters, plus your own ship choice for the run.',
        el: 'Χειροκίνητες επιλογές με αναζήτηση και φίλτρα, και δικό σου πλοίο για το run.',
      },
      {
        en: 'Saved enemies: build an enemy preset with the abilities and mechanics it needs, or load one from a JSON file.',
        el: 'Αποθηκευμένοι εχθροί: φτιάχνεις προεπιλογή εχθρού με τις ικανότητες και τα mechanics που χρειάζεται, ή τη φορτώνεις από αρχείο JSON.',
      },
      {
        en: 'Saved Teams: keep your crews offline, edit them, delete several at once, and import or export them.',
        el: 'Αποθηκευμένες ομάδες: κρατάς τις ομάδες σου offline, τις επεξεργάζεσαι, σβήνεις πολλές μαζί και τις κάνεις import ή export.',
      },
      {
        en: 'Import your favourites straight from OPTCbx.',
        el: 'Εισαγωγή των αγαπημένων σου απευθείας από το OPTCbx.',
      },
      {
        en: 'Download a finished team so you can keep it or share the file.',
        el: 'Κατέβασμα της έτοιμης ομάδας για να την κρατήσεις ή να μοιραστείς το αρχείο.',
      },
      {
        en: 'Tap any character in a team to open its full details.',
        el: 'Πατάς οποιονδήποτε χαρακτήρα μέσα σε μια ομάδα και ανοίγουν όλες οι λεπτομέρειές του.',
      },
      {
        en: 'The whole app in Greek and English.',
        el: 'Όλη η εφαρμογή σε ελληνικά και αγγλικά.',
      },
    ],
    improved: [],
    fixed: [],
  },
];
