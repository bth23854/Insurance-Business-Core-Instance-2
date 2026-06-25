import bcrypt from "bcryptjs";
import {
  db, users, chatRooms, forums, blogPosts, podcasts,
  insuranceProducts, promotions, formations, companies,
  newsletters, newsletterSubscriptions
} from "@workspace/db";

async function seed() {
  console.log("🌱 Seeding InsuranceCore Cameroun...\n");

  const hash = (p: string) => bcrypt.hashSync(p, 10);
  const PASS = hash("demo1234");

  // ─── Users ───────────────────────────────────────────────────────────
  const demoUsers = [
    { email:"admin@insurancecore.cm",   passwordHash:PASS, role:"admin"         as const, firstName:"Admin",    lastName:"System",        verified:true  },
    { email:"client@demo.cm",           passwordHash:PASS, role:"client"        as const, firstName:"Marie",    lastName:"Nkomo",         verified:true  },
    { email:"bloggueur@demo.cm",        passwordHash:PASS, role:"bloggueur"     as const, firstName:"Pierre",   lastName:"Biya",          verified:true  },
    { email:"journaliste@demo.cm",      passwordHash:PASS, role:"journaliste"   as const, firstName:"Sophie",   lastName:"Mbarga",        verified:true  },
    { email:"ecole@demo.cm",            passwordHash:PASS, role:"ecole"         as const, firstName:"Institut", lastName:"ESSEC",          verified:true  },
    { email:"compagnie@demo.cm",        passwordHash:PASS, role:"compagnie"     as const, firstName:"Activa",   lastName:"Assurances",    verified:true  },
    { email:"professionnel@demo.cm",    passwordHash:PASS, role:"professionnel" as const, firstName:"Jean",     lastName:"Fotso",         verified:true  },
  ];

  const insertedUsers: any[] = [];
  for (const u of demoUsers) {
    try {
      const [user] = await db.insert(users).values(u).returning().onConflictDoNothing();
      if (user) { insertedUsers.push(user); console.log(`  ✓ ${user.role.padEnd(14)} ${user.email}`); }
      else { const existing = await db.query.users.findFirst({ where:(t,{eq})=>eq(t.email,u.email) }); if(existing) insertedUsers.push(existing); }
    } catch { console.log(`  ⚠ skip ${u.email}`); }
  }

  const adminId   = insertedUsers.find(u=>u.role==="admin")?.id ?? 1;
  const blogueurId = insertedUsers.find(u=>u.role==="bloggueur")?.id ?? adminId;
  const compagnieId = insertedUsers.find(u=>u.role==="compagnie")?.id ?? adminId;
  const ecoleId   = insertedUsers.find(u=>u.role==="ecole")?.id ?? adminId;

  // ─── Chat rooms ──────────────────────────────────────────────────────
  console.log("\n  Salons de chat :");
  const rooms = ["général","auto","santé","habitation","professionnels","vie","voyage"];
  const roomDescs = ["Discussion générale","Assurance automobile","Assurance maladie","Multirisque habitation","Courtiers & pros","Assurance vie","Voyage & expatriation"];
  for (let i=0;i<rooms.length;i++) {
    try { await db.insert(chatRooms).values({ name:rooms[i], description:roomDescs[i] }).onConflictDoNothing(); console.log(`  ✓ #${rooms[i]}`); } catch {}
  }

  // ─── Companies ───────────────────────────────────────────────────────
  console.log("\n  Compagnies d'assurance :");
  const companiesList = [
    { name:"Activa Assurances",        registrationNumber:"MINFI-001-2005", city:"Yaoundé",   address:"Avenue Monseigneur Vogt",  userId:compagnieId, verified:true  },
    { name:"Allianz Cameroun",         registrationNumber:"MINFI-002-2003", city:"Douala",    address:"Rue du Commerce",          userId:adminId,     verified:true  },
    { name:"AXA Assurances Cameroun",  registrationNumber:"MINFI-003-2001", city:"Yaoundé",   address:"Boulevard du 20 Mai",      userId:adminId,     verified:true  },
    { name:"NSIA Assurances",          registrationNumber:"MINFI-004-2008", city:"Douala",    address:"Akwa",                     userId:adminId,     verified:true  },
    { name:"Prudential Africare",      registrationNumber:"MINFI-005-2015", city:"Yaoundé",   address:"Bastos",                   userId:adminId,     verified:false },
  ];
  for (const c of companiesList) {
    try { await db.insert(companies).values(c).onConflictDoNothing(); console.log(`  ✓ ${c.name}`); } catch {}
  }

  // ─── Insurance products ──────────────────────────────────────────────
  console.log("\n  Produits d'assurance :");
  const productsList = [
    { name:"AutoPlus Cameroun",        type:"Auto",          description:"Couverture complète pour votre véhicule personnel ou professionnel",        coverage:"Dommages tous accidents, vol, incendie, bris de glaces, responsabilité civile, assistance",  priceMonthly:"15000" },
    { name:"SantéFamille Intégrale",   type:"Santé",         description:"Protection santé pour toute la famille avec couverture hospitalière étendue", coverage:"Hospitalisation 100%, consultations, médicaments, analyses, urgences, maternité",             priceMonthly:"25000" },
    { name:"MaisonProtégée",           type:"Habitation",    description:"Assurance multirisque habitation pour propriétaires et locataires",            coverage:"Incendie, vol, dégâts des eaux, catastrophes naturelles, responsabilité civile vie privée",  priceMonthly:"8000"  },
    { name:"VieSécurisée Plus",        type:"Vie",           description:"Assurance vie et épargne avec garantie décès et invalidité permanente",        coverage:"Décès toutes causes, invalidité permanente, épargne progressive garantie",                 priceMonthly:"20000" },
    { name:"VoyageurCM Mondial",       type:"Voyage",        description:"Protection complète pour vos déplacements internationaux",                     coverage:"Annulation, retard, assistance rapatriement, bagages, responsabilité civile à l'étranger",  priceMonthly:"5000"  },
    { name:"ProRisques Entreprise",    type:"Professionnel", description:"Responsabilité professionnelle pour indépendants et PME",                      coverage:"RC Pro, pertes d'exploitation, matériel professionnel, local commercial, cyber-risques",    priceMonthly:"35000" },
    { name:"MotoSécurité",             type:"Auto",          description:"Assurance dédiée aux motos et scooters",                                       coverage:"Responsabilité civile, vol, incendie, accident corporel du conducteur",                     priceMonthly:"6000"  },
    { name:"SantéSenior",              type:"Santé",         description:"Couverture santé adaptée aux personnes de plus de 60 ans",                    coverage:"Hospitalisation, soins dentaires et optiques, médicaments longue durée, aide à domicile",   priceMonthly:"40000" },
  ];
  for (const p of productsList) {
    try { await db.insert(insuranceProducts).values(p).onConflictDoNothing(); console.log(`  ✓ ${p.name} (${p.type})`); } catch {}
  }

  // ─── Promotions ───────────────────────────────────────────────────────
  console.log("\n  Promotions :");
  const promos = [
    { title:"Offre Bienvenue AutoPlus",     description:"50% de réduction le premier mois pour toute nouvelle souscription AutoPlus",    discountPercent:50, validUntil:new Date("2025-12-31"), active:true },
    { title:"Pack Famille SantéPlus",       description:"Enfants gratuits jusqu'à 12 ans avec SantéFamille Intégrale",                   discountPercent:30, validUntil:new Date("2025-09-30"), active:true },
    { title:"Promo Ramadan Habitation",     description:"Tarif spécial MaisonProtégée, sans frais de dossier",                           discountPercent:20, validUntil:new Date("2025-08-15"), active:true },
    { title:"Offre Étudiant VoyageurCM",    description:"Tarif étudiant avec justificatif de scolarité",                                 discountPercent:40, validUntil:new Date("2025-07-31"), active:true },
    { title:"Mois de la Prévoyance",        description:"Souscription VieSécurisée : 3 mois offerts pour tout engagement annuel",        discountPercent:25, validUntil:new Date("2025-11-30"), active:true },
  ];
  for (const p of promos) {
    try { await db.insert(promotions).values(p).onConflictDoNothing(); console.log(`  ✓ ${p.title}`); } catch {}
  }

  // ─── Formations ───────────────────────────────────────────────────────
  console.log("\n  Formations :");
  const formationsList = [
    { title:"Introduction à l'assurance au Cameroun",           category:"Fondamentaux",    level:"Débutant",      description:"Comprendre le secteur des assurances, les acteurs, la réglementation MINFI et vos droits en tant qu'assuré.",            price:"15000",  duration:"8h",  instructorId:ecoleId },
    { title:"Lire et comprendre son contrat d'assurance",       category:"Pratique",        level:"Débutant",      description:"Décryptez les clauses, exclusions et garanties de votre contrat d'assurance auto, santé ou habitation.",              price:"10000",  duration:"4h",  instructorId:ecoleId },
    { title:"Devenir courtier en assurance au Cameroun",        category:"Professionnel",   level:"Intermédiaire", description:"Conditions d'agrément MINFI, responsabilités, gestion portefeuille clients et développement commercial.",              price:"75000",  duration:"40h", instructorId:ecoleId },
    { title:"Gestion des sinistres et indemnisation",           category:"Pratique",        level:"Intermédiaire", description:"Procédures de déclaration, négociation avec les compagnies, recours et arbitrage en cas de litige.",                  price:"25000",  duration:"12h", instructorId:ecoleId },
    { title:"Micro-assurance et inclusion financière",          category:"Innovation",      level:"Intermédiaire", description:"Les nouveaux modèles d'assurance adaptés aux populations à faibles revenus et aux PME camerounaises.",                price:"20000",  duration:"6h",  instructorId:ecoleId },
    { title:"Assurance vie et planification successorale",      category:"Patrimonial",     level:"Avancé",        description:"Structurer un patrimoine, optimiser sa transmission et protéger ses proches via les produits d'assurance vie.",        price:"50000",  duration:"16h", instructorId:ecoleId },
    { title:"Droit des assurances CEMAC — Module Expert",       category:"Droit",           level:"Avancé",        description:"Maîtriser le cadre juridique de la CIMA, le Code des assurances de la zone CEMAC et la jurisprudence applicable.",    price:"90000",  duration:"30h", instructorId:ecoleId },
  ];
  for (const f of formationsList) {
    try { await db.insert(formations).values(f).onConflictDoNothing(); console.log(`  ✓ ${f.title.substring(0,50)}...`); } catch {}
  }

  // ─── Forums ───────────────────────────────────────────────────────────
  console.log("\n  Forums :");
  const forumList = [
    { title:"Questions sur l'assurance auto au Cameroun",   category:"Auto",           description:"Posez vos questions sur l'assurance automobile, les accidents et les remboursements",   creatorId:blogueurId },
    { title:"Assurance santé : comparatifs et conseils",    category:"Santé",          description:"Tout sur l'assurance maladie, hospitalisation et remboursements",                       creatorId:blogueurId },
    { title:"Réglementation MINFI et conformité",           category:"Réglementation", description:"Actualités réglementaires, CIMA et Code des assurances",                               creatorId:adminId    },
    { title:"Forum des courtiers agréés",                   category:"Professionnels", description:"Espace réservé aux courtiers et professionnels de l'assurance",                        creatorId:blogueurId },
    { title:"Témoignages et retours d'expérience",         category:"Communauté",     description:"Partagez vos expériences avec les compagnies d'assurance",                             creatorId:blogueurId },
    { title:"Souscription et démarches administratives",   category:"Pratique",       description:"Aide pour vos dossiers de souscription, pièces justificatives et formulaires",         creatorId:adminId    },
  ];
  for (const f of forumList) {
    try { await db.insert(forums).values(f).onConflictDoNothing(); console.log(`  ✓ ${f.title}`); } catch {}
  }

  // ─── Blog posts ───────────────────────────────────────────────────────
  console.log("\n  Articles de blog :");
  const posts = [
    { title:"Comment choisir son assurance auto au Cameroun ?",          category:"Auto",          excerpt:"Guide pratique pour sélectionner la meilleure couverture automobile selon votre profil.",     content:"Choisir une assurance automobile adaptée à vos besoins est essentiel au Cameroun. Voici les points clés :\n\n1. La couverture minimale légale (RC obligatoire)\n2. Les garanties optionnelles (vol, incendie, tous risques)\n3. Comment comparer les tarifs des compagnies agréées MINFI\n4. Les pièces justificatives requises\n5. Les délais de remboursement en cas de sinistre\n\nContactez plusieurs courtiers agréés pour obtenir des devis comparatifs.", published:true, authorId:blogueurId },
    { title:"Les réformes de l'assurance santé au Cameroun en 2024",     category:"Santé",         excerpt:"Comprendre les changements récents dans la réglementation de l'assurance maladie.",           content:"Le secteur de l'assurance santé au Cameroun connaît d'importantes réformes. Ces changements visent à améliorer la couverture médicale pour tous les Camerounais.\n\nPoints clés des réformes :\n- Extension de la couverture obligatoire\n- Nouvelles obligations pour les employeurs\n- Tarification encadrée pour les produits basiques\n- Création du Registre National des Assurés", published:true, authorId:blogueurId },
    { title:"Guide complet de l'assurance habitation au Cameroun",       category:"Habitation",    excerpt:"Protégez votre foyer : tout ce que vous devez savoir sur la multirisque habitation.",         content:"L'assurance habitation est souvent négligée au Cameroun, pourtant elle est indispensable.\n\nQue couvre-t-elle ?\n• Incendie et dommages électriques\n• Vol et cambriolage\n• Dégâts des eaux\n• Catastrophes naturelles\n• Responsabilité civile vie privée\n\nComment souscrire ?\n1. Évaluez la valeur de votre bien\n2. Comparez 3 devis minimum\n3. Lisez attentivement les exclusions\n4. Conservez vos justificatifs d'achat", published:true, authorId:blogueurId },
    { title:"Micro-assurance : l'inclusion financière pour tous",         category:"Innovation",    excerpt:"Les nouvelles offres d'assurance accessibles aux plus modestes au Cameroun.",                 content:"La micro-assurance révolutionne l'accès à la protection financière au Cameroun. Des produits à partir de 2 000 FCFA/mois permettent désormais aux ménages à faibles revenus de se protéger.\n\nExemples concrets :\n- Assurance agricole pour les petits exploitants\n- Couverture accident pour les commerçants informels\n- Protection décès accessible via Mobile Money", published:true, authorId:blogueurId },
    { title:"Comprendre votre contrat d'assurance : les pièges à éviter", category:"Pratique",     excerpt:"Les clauses cachées et exclusions qui peuvent vous surprendre lors d'un sinistre.",            content:"Votre contrat d'assurance regorge de subtilités. Voici les points à vérifier impérativement avant de signer :\n\n1. Les franchises (montant à votre charge)\n2. Les délais de carence (période sans couverture)\n3. Les exclusions de garantie\n4. Les plafonds d'indemnisation\n5. La procédure de déclaration de sinistre\n6. La clause de résiliation\n\nN'hésitez pas à demander des explications à votre courtier.", published:true, authorId:blogueurId },
    { title:"Assurance vie au Cameroun : préparez l'avenir de vos proches", category:"Vie",        excerpt:"Comprendre les produits d'assurance vie disponibles et leurs avantages fiscaux.",              content:"L'assurance vie est le meilleur outil pour protéger votre famille et constituer un patrimoine. En cas de décès, vos bénéficiaires désignés reçoivent le capital garanti, sans passer par la succession.\n\nAvantages :\n✓ Capital garanti hors succession\n✓ Épargne progressive\n✓ Bénéficiaires librement désignés\n✓ Avantages fiscaux potentiels\n✓ Disponible dès 20 000 FCFA/mois", published:true, authorId:blogueurId },
  ];
  for (const p of posts) {
    try { await db.insert(blogPosts).values(p).onConflictDoNothing(); console.log(`  ✓ ${p.title.substring(0,55)}...`); } catch {}
  }

  // ─── Podcasts ─────────────────────────────────────────────────────────
  console.log("\n  Podcasts :");
  const podcastList = [
    { title:"L'assurance au Cameroun : état des lieux 2024",     category:"Actualité",  description:"Tour d'horizon complet du secteur : chiffres clés, acteurs, défis et perspectives",          durationSec:1800, published:true, authorId:ecoleId },
    { title:"Comment se faire rembourser par son assurance ?",   category:"Pratique",   description:"Conseils pratiques pour optimiser vos remboursements et éviter les refus",                    durationSec:1200, published:true, authorId:ecoleId },
    { title:"La CIMA expliquée simplement",                      category:"Droit",      description:"La Conférence Interafricaine des Marchés d'Assurances décryptée pour le grand public",       durationSec:2100, published:true, authorId:ecoleId },
    { title:"Assurance auto obligatoire : tout ce qu'il faut savoir", category:"Auto", description:"La RC obligatoire, les sanctions, les démarches en cas d'accident",                           durationSec:900,  published:true, authorId:ecoleId },
    { title:"Interview : un courtier raconte son quotidien",     category:"Portrait",   description:"Emmanuel Toko, courtier à Douala depuis 15 ans, partage son expérience",                     durationSec:2700, published:true, authorId:ecoleId },
  ];
  for (const p of podcastList) {
    try { await db.insert(podcasts).values(p).onConflictDoNothing(); console.log(`  ✓ ${p.title}`); } catch {}
  }

  // ─── Newsletters ──────────────────────────────────────────────────────
  console.log("\n  Newsletters :");
  const nlList = [
    { title:"Newsletter Juin 2024 — Actualités assurance",   content:"Bonjour,\n\nVoici les actualités du mois de juin dans le secteur des assurances au Cameroun :\n\n• Nouvelles offres d'assurance santé\n• Réforme de l'assurance auto\n• Spotlight : micro-assurance agricole\n\nÀ bientôt,\nL'équipe InsuranceCore", published:true, publishedAt:new Date("2024-06-01"), authorId:adminId },
    { title:"Newsletter Mai 2024 — Guide pratique sinistre", content:"Chers abonnés,\n\nCe mois-ci, nous avons préparé un guide pratique sur la déclaration de sinistre. Découvrez comment maximiser vos chances d'indemnisation.\n\nCordialement,\nInsuranceCore", published:true, publishedAt:new Date("2024-05-01"), authorId:adminId },
  ];
  for (const n of nlList) {
    try { await db.insert(newsletters).values(n).onConflictDoNothing(); console.log(`  ✓ ${n.title}`); } catch {}
  }

  // ─── Newsletter subscriptions ─────────────────────────────────────────
  const demoEmails = ["demo1@test.cm","demo2@test.cm"];
  for (const email of demoEmails) {
    try { await db.insert(newsletterSubscriptions).values({ email }).onConflictDoNothing(); } catch {}
  }

  console.log("\n╔════════════════════════════════════════════╗");
  console.log("║  ✅ Seed InsuranceCore terminé avec succès ║");
  console.log("╚════════════════════════════════════════════╝");
  console.log("\nComptes de démonstration (mot de passe : demo1234)");
  console.log("  admin@insurancecore.cm  → Administrateur");
  console.log("  client@demo.cm          → Client");
  console.log("  compagnie@demo.cm       → Compagnie (gestion dossiers)");
  console.log("  bloggueur@demo.cm       → Bloggueur");
  console.log("  professionnel@demo.cm   → Professionnel\n");

  process.exit(0);
}

seed().catch(e => { console.error("❌ Seed échoué :", e); process.exit(1); });
