    (() => {
      "use strict";

      // Apply warm BriefReady fallback palette only when opened standalone (outside a themed host)
      if (!getComputedStyle(document.documentElement).getPropertyValue("--background").trim()) {
        document.documentElement.classList.add("br-standalone");
      }

      const SAMPLES = [
        {
          id: "slide-example",
          label: "Pitch Deck Example",
          text: "Build a modern website quickly."
        },
        {
          id: "bakery-email",
          label: "Bakery Redesign",
          text: "Hi! We run a neighborhood bakery and need a fresh, eye-catching website for local customers to increase custom cake inquiries. We definitely need a Home page, Menu page, Gallery, and a Contact / Order Inquiry form. No online payments needed yet, and we don't need a blog right now — maybe a blog later in phase 2. Something clean and mobile-friendly, similar to a boutique cafe. We already have our logo and menu PDF ready, and we'd love to launch in 3 weeks before our anniversary sale. Budget is reasonable — let us know what you charge."
        },
        {
          id: "fitness-app-chat",
          label: "Fitness Booking App",
          text: "Hey, looking for a simple mobile app for our gym members on iOS and Android. They should be able to do class booking, login, and get notifications. Make it sleek, intuitive, and scalable — with all the usual features. We need it ASAP and have a flexible budget. Can you start this week?"
        },
        {
          id: "college-portal",
          label: "Student Event Portal",
          text: "Need a web app for college students to register for our annual tech fest. Must include signup, login, team dashboard, and CSV export for organizers. Built with React and Flask so our team can maintain it later. No payment gateway required since registration is free. Deadline is March 15, 2027. Hosting and design guidelines aren't finalized yet."
        },
        {
          id: "saas-mvp-clear",
          label: "Well-Defined SaaS MVP",
          text: "We need a B2B SaaS web app for freelance architects to track client approvals and share project files. Required screens: Landing page, Pricing page, Login/Signup, Dashboard, and Client Portal. Key features: user authentication, file upload, email notifications, Stripe subscription payments, and PDF export. Preferred stack: Next.js, Node.js, and PostgreSQL, deployed on Vercel. It must be responsive across desktop and mobile. We will supply all brand guidelines, copy, and Figma wireframes. Goal: launch MVP to onboard 50 beta teams. Timeline: within 6 weeks. Budget: ₹1,20,000 fixed. We need full source code handover."
        }
      ];

      // ---------------------------------------------------------------------
      // Deterministic Brief Analyzer (Ported & Enhanced from BriefReady)
      // ---------------------------------------------------------------------
      const PROJECT_TYPES = [
        [/\b(?:b2b\s+)?saas\s+(?:web\s+)?app(?:lication)?\b/i, "SaaS web application", "Web application built as a subscription/multi-user product."],
        [/\be-?commerce\s+(?:web\s*)?(?:site|store|platform)\b/i, "E-commerce store", "Online store for browsing and purchasing products."],
        [/\bonline\s+(?:store|shop)\b/i, "E-commerce store", "Online store for selling products."],
        [/\blanding\s+page\b/i, "Landing page", "Single-page promotional or conversion-focused website."],
        [/\bportfolio\s+(?:web\s*)?(?:site|page)\b/i, "Portfolio website", "Website showcasing work, projects, or services."],
        [/\bmobile\s+app(?:lication)?\b/i, "Mobile application", "Application designed for smartphones/tablets."],
        [/\bweb\s+app(?:lication)?\b/i, "Web application", "Interactive software application delivered via browser."],
        [/\badmin\s+(?:panel|portal|dashboard)\b/i, "Admin dashboard", "Internal interface for managing data or users."],
        [/\b(?:web\s+)?portal\b/i, "Web portal", "Role-based portal for access or self-service."],
        [/\bdashboard\b/i, "Dashboard interface", "Data and workflow overview interface."],
        [/\bbooking\s+(?:system|platform|app|site)\b/i, "Booking system", "System for scheduling appointments or reservations."],
        [/\bwebsite\s+redesign\b|\bredesign\b/i, "Website redesign", "Refresh of an existing site or product."],
        [/\bwebsite\b|\bweb\s+site\b|\bsite\b/i, "Website development", "Design and development of a website."],
        [/\bblog\b/i, "Blog platform", "Publishing platform for articles and updates."],
        [/\bapp(?:lication)?\b/i, "Software application", "Application requested — confirm web vs. mobile platform."]
      ];

      const PAGES = [
        [/\blanding\s+page\b/gi, "Landing page"],
        [/\bhome\s*(?:page|screen)?\b/gi, "Home page"],
        [/\babout\s*(?:us)?\s*(?:page)?\b/gi, "About page"],
        [/\bpricing\s*(?:page|section)?\b/gi, "Pricing page"],
        [/\bmenu\s*(?:page)?\b/gi, "Menu page"],
        [/\bgallery\s*(?:page)?\b/gi, "Gallery page"],
        [/\bcontact\s*(?:us)?\s*(?:\/\s*order\s+inquiry\s+)?(?:page|form)?\b/gi, "Contact / inquiry page"],
        [/\bcheckout\s*(?:page|flow)?\b/gi, "Checkout flow"],
        [/\bclient\s+portal\b/gi, "Client portal"],
        [/\bteam\s+dashboard\b/gi, "Team dashboard"],
        [/\blogin\s*\/\s*signup\b/gi, "Login & signup"],
        [/\bblog\b/gi, "Blog"]
      ];

      const FEATURES = [
        [/\bstripe\s+(?:subscription\s+)?payments?\b/i, "Stripe subscription payments"],
        [/\b(?:razorpay|paypal|upi)\s*(?:payments?|integration)?\b/i, "Online payment integration"],
        [/\bpayment\s+gateway\b|\bonline\s+payments?\b|\bpayments?\b/i, "Online payments"],
        [/\buser\s+authentication\b|\bauthentication\b|\bsignup\b|\blogin\b/i, "User authentication & accounts"],
        [/\bclass\s+booking\b|\bbookings?\b|\breservations?\b/i, "Booking & scheduling"],
        [/\bemail\s+notifications?\b|\bnotifications?\b/i, "Notifications"],
        [/\bfile\s+uploads?\b/i, "File upload"],
        [/\bcsv\s+export\b|\bpdf\s+export\b/i, "Data export (CSV/PDF)"],
        [/\bclient\s+approvals?\b/i, "Approval workflow"],
        [/\bshare\s+project\s+files?\b/i, "Project file sharing"],
        [/\bregister\b|\bregistration\b/i, "Registration flow"],
        [/\bresponsive\s+across\s+desktop\s+and\s+mobile\b|\bmobile-?friendly\b|\bresponsive\b/i, "Responsive layout"]
      ];

      const TECH = [
        [/\bnext\.?js\b/i, "Next.js"],
        [/\breact\s+native\b/i, "React Native"],
        [/\breact\b/i, "React"],
        [/\bnode\.?js\b/i, "Node.js"],
        [/\bflask\b/i, "Flask"],
        [/\bdjango\b/i, "Django"],
        [/\bpostgresql\b|\bpostgres\b/i, "PostgreSQL"],
        [/\bvercel\b/i, "Vercel"],
        [/\bios\s+and\s+android\b/i, "iOS & Android"],
        [/\bfigma\b/i, "Figma"]
      ];

      const VAGUE_GROUPS = [
        {
          category: "Design & Brand",
          title: "Design meaning is unspecified",
          detail: "Subjective style words do not define visual references, typography, colors, or layout preferences.",
          priority: "high",
          q: (p) => `What visual style feels closest to what you meant by ${p}?`,
          patterns: [/\bmodern\b/gi, /\bclean\b/gi, /\bsleek\b/gi, /\bfresh\b/gi, /\beye-?catching\b/gi, /\bintuitive\b/gi, /\bsimilar\s+to\s+[^.,;\n]+/gi, /\bprofessional\b/gi, /\bminimal(?:ist)?\b/gi, /\bnice\b/gi]
        },
        {
          category: "Timeline",
          title: "Timeline is unspecified",
          detail: "Urgency wording does not establish a firm target date, milestone schedule, or review window.",
          priority: "high",
          q: (p) => `When you mention ${p}, which launch window works best for you?`,
          patterns: [/\bquickly\b/gi, /\bfast\b/gi, /\basap\b/gi, /\bsoon\b/gi, /\burgent(?:ly)?\b/gi, /\bthis\s+week\b/gi, /\bimmediately\b/gi]
        },
        {
          category: "Budget",
          title: "Budget range is unclear",
          detail: "Non-numeric budget language leaves pricing expectations and scope trade-offs open.",
          priority: "high",
          q: (p) => `To suggest the right scope for ${p}, which budget comfort zone fits best?`,
          patterns: [/\breasonable(?:\s+budget)?\b/gi, /\bflexible\s+budget\b/gi, /\baffordable\b/gi, /\bcheap\b/gi, /\blet\s+us\s+know\s+what\s+you\s+charge\b/gi]
        },
        {
          category: "Scope & Features",
          title: "Open-ended scope wording",
          detail: "Broad qualifiers hide specific functional requirements and acceptance criteria.",
          priority: "high",
          q: (p) => `What should be included in Version 1 instead of open-ended ${p}?`,
          patterns: [/\ball\s+the\s+usual(?:\s+features)?\b/gi, /\bscalable\b/gi, /\bsimple\b/gi, /\bbasic\b/gi, /\bfull-?featured\b/gi, /\band\s+more\b/gi, /\betc\.?\b/gi]
        }
      ];

      const NEG_RE = /\b(?:no|not|without|don'?t\s+need(?:\s+a|\s+an)?|not\s+required)\b[^.,;\n]{0,24}$/i;
      const TRAIL_NEG_RE = /^\s*(?:is\s+not\s+required|not\s+needed(?:\s+yet)?|not\s+required|is\s+free)\b/i;
      const HEDGE_RE = /\b(?:maybe|perhaps|probably|possibly|might|phase\s*2|later|nice\s+to\s+have|not\s+sure)\b/i;

      function clauseBounds(text, start, end) {
        const delim = ".!?;—\n";
        let l = start;
        while (l > 0 && !delim.includes(text[l - 1])) l--;
        let r = end;
        while (r < text.length && !delim.includes(text[r])) r++;
        return [l, r];
      }
      function isNegated(text, start, end) {
        const [l, r] = clauseBounds(text, start, end);
        const beforeParts = text.slice(Math.max(l, start - 36), start).split(/(?:,|\band\b|\bbut\b|\bsince\b)/i);
        const before = beforeParts[beforeParts.length - 1] || "";
        const after = text.slice(end, Math.min(r, end + 30));
        return NEG_RE.test(before) || TRAIL_NEG_RE.test(after);
      }
      function isHedged(text, start, end) {
        const [l, r] = clauseBounds(text, start, end);
        const clause = text.slice(l, r);
        const cl = clause.lastIndexOf(",", start - l);
        const cr = clause.indexOf(",", end - l);
        const seg = clause.slice(cl === -1 ? 0 : cl + 1, cr === -1 ? clause.length : cr);
        return HEDGE_RE.test(seg);
      }
      function overlaps(s, e, used) {
        return used.some(([us, ue]) => !(e <= us || s >= ue));
      }
      function quoteList(evs) {
        const q = evs.slice(0, 3).map((e) => `“${e.phrase.trim()}”`);
        if (q.length <= 1) return q[0] || "this detail";
        if (q.length === 2) return `${q[0]} and ${q[1]}`;
        return `${q.slice(0, -1).join(", ")}, and ${q[q.length - 1]}`;
      }

      // ---------------------------------------------------------------------
      // Smart AI Option & Recommendation Engine (Domino's Help-Desk Style)
      // ---------------------------------------------------------------------
      function detectDomain(text) {
        const t = text.toLowerCase();
        if (/\b(bakery|cake|cafe|coffee|restaurant|food|menu|catering)\b/.test(t)) return "food";
        if (/\b(gym|fitness|workout|yoga|trainer|health|clinic|patient)\b/.test(t)) return "fitness";
        if (/\b(saas|b2b|architect|analytics|workflow|enterprise|subscription|crm)\b/.test(t)) return "saas";
        if (/\b(college|student|fest|school|university|campus|event|hackathon)\b/.test(t)) return "campus";
        if (/\b(shop|store|e-?commerce|product|cart|checkout|clothing|jewelry)\b/.test(t)) return "ecommerce";
        return "general";
      }

      function detectCurrency(text) {
        if (/\$/.test(text)) return "USD";
        if (/€/.test(text)) return "EUR";
        if (/£/.test(text)) return "GBP";
        return "INR";
      }

      function buildGuidedQuestionMeta(req, ctx) {
        const domain = ctx.domain;
        const curr = ctx.currency;
        const heavyScope = ctx.confirmedFeatures.length >= 3 || /mobile\s+app|ios\s+and\s+android/i.test(ctx.text);
        const ev = req.evidence || [];
        const phrase = ev.length ? ev[0].phrase : "";

        const base = {
          why_asking: "Prevents rework and keeps both sides on the same page.",
          risk_if_skipped: "Teams often guess differently when this stays open.",
          input_type: "single",
          allow_custom: true,
          allow_unsure: true,
          unsure_label: "Not sure yet — recommend the best option for me",
          options: []
        };

        // Tentative / Phase 2 items (e.g. "maybe a blog later")
        if (req.title.startsWith("Tentative:")) {
          const item = req.title.replace("Tentative:", "").trim();
          return {
            ...base,
            why_asking: `You mentioned “${phrase || item}” tentatively — deciding now avoids surprise mid-project changes.`,
            risk_if_skipped: "Leaving “maybe” items open often causes scope creep and missed deadlines.",
            options: [
              { id: "v1-yes", label: `Include ${item} in Launch (v1)`, desc: "Build and polish it for the first release", tag: null, recommended: false, reaction: `Got it! We’ll add ${item} to the launch scope and keep it visible in the checklist.` },
              { id: "v1-phase2", label: `Keep ${item} for Phase 2 (later)`, desc: "Launch faster now, add it after go-live", tag: "AI Pick", recommended: true, reaction: `Smart call — launching without ${item} keeps timeline & cost lean, and we can plug it in cleanly in Phase 2.` },
              { id: "v1-skip", label: "Skip it completely", desc: "Not needed for this project", tag: null, recommended: false, reaction: `Marked ${item} as excluded so nobody wastes time or budget building it.` }
            ]
          };
        }

        if (req.category === "Design & Brand") {
          const pickMap = {
            food: "warm",
            fitness: "bold",
            saas: "sharp",
            campus: "vibrant",
            ecommerce: "clean",
            general: "clean"
          };
          const rec = pickMap[domain] || "clean";
          const opts = [
            { id: "clean", label: "Clean & Minimal", desc: "Lots of white space, crisp typography, calm colors", tag: rec === "clean" ? "AI Pick" : null, recommended: rec === "clean", reaction: "Clean & minimal is timeless and loads fast — especially great on mobile." },
            { id: "warm", label: "Warm & Boutique", desc: "Soft earthy tones, inviting photos, handcrafted feel", tag: rec === "warm" ? "AI Pick" : null, recommended: rec === "warm", reaction: "Love it! Warm boutique visuals fit food, cafe & local brands wonderfully and build instant trust." },
            { id: "bold", label: "Bold & Energetic", desc: "High contrast, punchy headlines, action-driven layout", tag: rec === "bold" ? "AI Pick" : null, recommended: rec === "bold", reaction: "Bold & energetic works great for action-focused apps — keeps buttons and bookings impossible to miss." },
            { id: "sharp", label: "Sharp & Product-Led", desc: "Structured grid, subtle borders, modern SaaS polish", tag: rec === "sharp" ? "AI Pick" : null, recommended: rec === "sharp", reaction: "Product-led design makes complex workflows feel effortless and trustworthy for professional teams." },
            { id: "vibrant", label: "Vibrant & Friendly", desc: "Bright accents, playful cards, easy scanning", tag: rec === "vibrant" ? "AI Pick" : null, recommended: rec === "vibrant", reaction: "Vibrant & friendly boosts engagement and makes event registration feel exciting!" },
            {
              id: "refs", label: "I’ll share 2–3 reference links", desc: "Paste sites or apps whose look & feel you love", tag: "Most Exact", recommended: false,
              reaction: "Reference links are gold — they eliminate 90% of visual misunderstandings.",
              followup: {
                category: "Design & Brand",
                title: "Reference links / brand notes",
                question: "Which 1–3 websites, apps, or styles should we use as inspiration?",
                why_asking: "Even one real example is clearer than ten adjectives.",
                input_type: "single",
                allow_custom: true,
                allow_unsure: true,
                options: [
                  { id: "ref-apple", label: "Simple & Apple-like", desc: "Ultra-clean, big visuals, zero clutter", recommended: false },
                  { id: "ref-stripe", label: "Structured like Stripe / Notion", desc: "Clear hierarchy, neat cards, crisp readability", recommended: true, tag: "AI Pick" },
                  { id: "ref-local", label: "Boutique Instagram / cafe aesthetic", desc: "Rich imagery, warm accents, cozy typography", recommended: false }
                ]
              }
            }
          ];
          return {
            ...base,
            why_asking: "Words like “modern” or “clean” mean totally different things to different people.",
            risk_if_skipped: "Visual misalignment is the #1 reason for extra design revision rounds.",
            options: opts
          };
        }

        if (req.category === "Timeline") {
          const recId = heavyScope ? "6-8w" : "3-4w";
          return {
            ...base,
            why_asking: "A real launch window helps us prioritize must-haves vs. nice-to-haves.",
            risk_if_skipped: "Unspoken “ASAP” deadlines cause rushed QA and missed launch dates.",
            options: [
              {
                id: "urgent", label: "Urgent · Under 2 weeks", desc: "Best for a focused single-page or MVP launch", tag: "Fastest", recommended: false,
                risk_flag: heavyScope ? "tight_timeline" : null,
                reaction: heavyScope
                  ? "Heads up: under 2 weeks is tight for your feature set. We recommend shipping a lean Phase 1 MVP first and rolling out extras next."
                  : "Fast sprint! To hit under 2 weeks, we’ll lock copy & approvals quickly and skip extra polish loops."
              },
              { id: "3-4w", label: "Standard · 3–4 weeks", desc: "Enough time for design review, build & testing", tag: recId === "3-4w" ? "AI Pick" : "Balanced", recommended: recId === "3-4w", reaction: "3–4 weeks is the sweet spot — comfortable space for feedback rounds without losing momentum." },
              { id: "6-8w", label: "Comfortable · 6–8 weeks", desc: "Ideal for web/mobile apps, logins & integrations", tag: recId === "6-8w" ? "AI Pick" : null, recommended: recId === "6-8w", reaction: "6–8 weeks gives enough runway for UX wireframes, full functionality, and thorough device testing." },
              { id: "flexible", label: "Flexible · Quality over speed", desc: "No hard deadline — focus on getting it right", tag: null, recommended: false, reaction: "Great! We’ll propose a relaxed milestone plan with clear weekly check-ins." },
              { id: "fixed-date", label: "Fixed event / launch date", desc: "Type your exact date below (sale, demo, fest)", tag: null, recommended: false, reaction: "Got it — working backward from your fixed date ensures testing finishes before launch day!" }
            ]
          };
        }

        if (req.category === "Budget") {
          const tiers = {
            INR: [
              { id: "starter", label: "₹15,000 – ₹35,000", desc: "Lean starter site or simple clickable MVP", risk_flag: heavyScope ? "low_budget" : null },
              { id: "standard", label: "₹35,000 – ₹80,000", desc: "Multi-page site or focused web app with polish", tag: !heavyScope ? "AI Pick" : "Popular", recommended: !heavyScope },
              { id: "full", label: "₹80,000 – ₹2,00,000+", desc: "Custom app, auth, payments, or mobile build", tag: heavyScope ? "AI Pick" : null, recommended: heavyScope },
              { id: "hourly", label: "Hourly / Milestone Retainer", desc: "Pay per sprint or approved deliverable", tag: null, recommended: false }
            ],
            USD: [
              { id: "starter", label: "$500 – $1,500", desc: "Lean starter site or simple landing MVP", risk_flag: heavyScope ? "low_budget" : null },
              { id: "standard", label: "$1,500 – $4,000", desc: "Multi-page site or focused web app with polish", tag: !heavyScope ? "AI Pick" : "Popular", recommended: !heavyScope },
              { id: "full", label: "$4,000 – $10,000+", desc: "Custom app, auth, payments, or mobile build", tag: heavyScope ? "AI Pick" : null, recommended: heavyScope },
              { id: "hourly", label: "Hourly / Sprint Retainer", desc: "Flexible billing as scope evolves", tag: null, recommended: false }
            ],
            EUR: [
              { id: "starter", label: "€500 – €1,500", desc: "Lean starter site or simple landing MVP", risk_flag: heavyScope ? "low_budget" : null },
              { id: "standard", label: "€1,500 – €3,800", desc: "Multi-page site or focused web app with polish", tag: !heavyScope ? "AI Pick" : "Popular", recommended: !heavyScope },
              { id: "full", label: "€3,800 – €9,500+", desc: "Custom app, auth, payments, or mobile build", tag: heavyScope ? "AI Pick" : null, recommended: heavyScope },
              { id: "hourly", label: "Hourly / Sprint Retainer", desc: "Flexible billing as scope evolves", tag: null, recommended: false }
            ],
            GBP: [
              { id: "starter", label: "£400 – £1,200", desc: "Lean starter site or simple landing MVP", risk_flag: heavyScope ? "low_budget" : null },
              { id: "standard", label: "£1,200 – £3,000", desc: "Multi-page site or focused web app with polish", tag: !heavyScope ? "AI Pick" : "Popular", recommended: !heavyScope },
              { id: "full", label: "£3,000 – £8,000+", desc: "Custom app, auth, payments, or mobile build", tag: heavyScope ? "AI Pick" : null, recommended: heavyScope },
              { id: "hourly", label: "Hourly / Sprint Retainer", desc: "Flexible billing as scope evolves", tag: null, recommended: false }
            ]
          };
          const selectedTiers = (tiers[curr] || tiers.INR).map((t) => ({
            ...t,
            reaction: t.risk_flag === "low_budget"
              ? "Good to know early! At this range, we recommend prioritizing core features first (or a mobile-friendly web app instead of native iOS + Android)."
              : t.id === "hourly"
              ? "Hourly/milestone billing works nicely when ideas are still evolving."
              : "Thanks for sharing a range — we can now tailor a crisp fixed-price scope with zero hidden costs!"
          }));
          return {
            ...base,
            why_asking: "Knowing a comfort zone lets us recommend the smartest version — no overbuilding or awkward quotes.",
            risk_if_skipped: "Proposals often miss the mark by 2–3× when budget expectations stay hidden.",
            options: selectedTiers
          };
        }

        if (req.category === "Scope & Features" || req.category === "Pages & Features") {
          const domainFeatures = {
            food: [
              { id: "f-menu", label: "Menu / Catalog page", desc: "Prices, items, dietary tags", recommended: true, tag: "AI Pick" },
              { id: "f-inquiry", label: "Custom Order / Inquiry Form", desc: "Capture leads & cake requests", recommended: true, tag: "AI Pick" },
              { id: "f-wa", label: "One-tap WhatsApp Order Button", desc: "Instant chat orders from mobile", recommended: true, tag: "Popular" },
              { id: "f-pay", label: "Online Payments / Checkout", desc: "Cards, UPI, or wallet checkout", followup: paymentFollowup() },
              { id: "f-map", label: "Store Hours, Map & Reviews", desc: "Help local walk-ins find you" }
            ],
            fitness: [
              { id: "f-book", label: "Class Schedule & Slot Booking", desc: "Pick time, reserve spot, cancel", recommended: true, tag: "AI Pick", followup: bookingFollowup() },
              { id: "f-auth", label: "Member Login & Profile", desc: "Personal bookings & membership status", recommended: true, tag: "AI Pick", followup: authFollowup() },
              { id: "f-notif", label: "Class Reminders (Push/Email)", desc: "Reduce no-shows automatically", recommended: true, tag: "Popular" },
              { id: "f-pay", label: "Online Membership Payments", desc: "Renew plans & drop-in passes", followup: paymentFollowup() },
              { id: "f-admin", label: "Trainer / Admin Schedule View", desc: "Manage capacity & attendance" }
            ],
            saas: [
              { id: "f-auth", label: "User Accounts & Roles", desc: "Admin, team & client permissions", recommended: true, tag: "AI Pick", followup: authFollowup() },
              { id: "f-dash", label: "Core Dashboard & Filters", desc: "Live view of items & status", recommended: true, tag: "AI Pick" },
              { id: "f-pay", label: "Subscription Billing", desc: "Plans, invoices & upgrades", followup: paymentFollowup() },
              { id: "f-exp", label: "Reports / Export (CSV/PDF)", desc: "Shareable summaries" },
              { id: "f-notif", label: "Email / Slack Alerts", desc: "Notify on key updates" }
            ],
            campus: [
              { id: "f-reg", label: "Student Registration Form", desc: "Individual or team signup", recommended: true, tag: "AI Pick" },
              { id: "f-auth", label: "Login & Team Dashboard", desc: "Edit team details & status", recommended: true, tag: "AI Pick", followup: authFollowup() },
              { id: "f-qr", label: "QR Check-in / Entry Pass", desc: "Fast desk scanning on event day", tag: "Popular" },
              { id: "f-csv", label: "Organizer CSV Export", desc: "Download participant sheets" },
              { id: "f-pay", label: "Paid Ticket Checkout", desc: "Only if event has entry fees", followup: paymentFollowup() }
            ],
            general: [
              { id: "f-home", label: "Home & Clear Services Page", desc: "Explain what you do + strong CTA", recommended: true, tag: "AI Pick" },
              { id: "f-contact", label: "Contact / Lead Capture Form", desc: "Email or WhatsApp notifications", recommended: true, tag: "AI Pick" },
              { id: "f-about", label: "About / Trust & Testimonials", desc: "Social proof & team story" },
              { id: "f-book", label: "Booking / Appointment Picker", desc: "Let visitors grab a slot", followup: bookingFollowup() },
              { id: "f-pay", label: "Online Payments / Checkout", desc: "Sell products or services online", followup: paymentFollowup() },
              { id: "f-admin", label: "Easy Self-Edit / Admin Panel", desc: "Update text or items yourself" }
            ]
          };
          return {
            ...base,
            input_type: "multi",
            why_asking: "Picking exact must-haves prevents hidden features from inflating cost or delaying launch.",
            risk_if_skipped: "“All the usual features” is the #1 source of disputes at handover.",
            options: (domainFeatures[domain] || domainFeatures.general).map((o) => ({ ...o, reaction: "Locked in for Version 1 planning!" }))
          };
        }

        if (req.category === "Content & Assets") {
          return {
            ...base,
            why_asking: "Design and build speed depend heavily on who supplies text, images, and logo files.",
            risk_if_skipped: "Projects commonly stall for weeks waiting on missing copy or photos.",
            options: [
              { id: "c-all", label: "I have logo, text & photos ready", desc: "Can send everything before kickoff", tag: "Fastest", recommended: true, reaction: "Awesome — having assets ready keeps delivery fast and predictable!" },
              { id: "c-logo", label: "Logo ready · Need help with text/photos", desc: "Use curated stock photos & light copy polish", tag: "Popular", recommended: false, reaction: "Easy! We’ll include light copywriting & high-quality royalty-free imagery in the plan." },
              { id: "c-scratch", label: "Need you to create everything", desc: "Logo, brand look, full copywriting & visuals", risk_flag: "content_scope", reaction: "Noted — we’ll flag branding & copywriting as separate deliverable items so timeline & pricing stay transparent." },
              { id: "c-wip", label: "Still finalizing — send within a week", desc: "Use clean placeholders temporarily", reaction: "Works for us! We’ll start layout with clear placeholders and swap in your final files once ready." }
            ]
          };
        }

        if (req.category === "Audience") {
          return {
            ...base,
            input_type: "multi",
            why_asking: "Knowing who visits (and on which device) shapes layout, speed, and tone.",
            risk_if_skipped: "Desktop-first designs often frustrate phone-heavy customers.",
            options: [
              { id: "a-mobile", label: "Local customers (mostly mobile)", desc: "Big tap targets, WhatsApp/call actions", recommended: domain === "food" || domain === "fitness", tag: domain === "food" || domain === "fitness" ? "AI Pick" : null },
              { id: "a-student", label: "Students / young adults", desc: "Fast, friendly, phone-first flows", recommended: domain === "campus", tag: domain === "campus" ? "AI Pick" : null },
              { id: "a-b2b", label: "Business teams / B2B (desktop + mobile)", desc: "Clear dashboards, data density, efficiency", recommended: domain === "saas", tag: domain === "saas" ? "AI Pick" : null },
              { id: "a-family", label: "General consumers / families", desc: "Simple language, accessible contrast", recommended: domain === "general", tag: domain === "general" ? "AI Pick" : null },
              { id: "a-staff", label: "Internal staff / organizers", desc: "Quick actions, exports, permissions" }
            ]
          };
        }

        if (req.category === "Goals") {
          return {
            ...base,
            why_asking: "Every design & feature choice should serve one main outcome.",
            risk_if_skipped: "Without a top goal, screens get crowded and don’t convert visitors.",
            options: [
              { id: "g-leads", label: "More inquiries & WhatsApp leads", desc: "Turn visitors into direct messages/calls", recommended: domain === "food" || domain === "general", tag: domain === "food" || domain === "general" ? "AI Pick" : null },
              { id: "g-book", label: "More bookings / registrations", desc: "Frictionless signups & reservations", recommended: domain === "fitness" || domain === "campus", tag: domain === "fitness" || domain === "campus" ? "AI Pick" : null },
              { id: "g-sales", label: "Online sales / subscriptions", desc: "Checkout revenue & recurring plans", recommended: domain === "saas" || domain === "ecommerce", tag: domain === "saas" || domain === "ecommerce" ? "AI Pick" : null },
              { id: "g-brand", label: "Build credibility & showcase work", desc: "Strong portfolio or company presence" },
              { id: "g-auto", label: "Save team time / automate tasks", desc: "Replace spreadsheets & manual chats" }
            ]
          };
        }

        if (req.category === "Hosting & Handover") {
          return {
            ...base,
            why_asking: "Avoids last-minute surprises about domain logins, monthly server bills, and code ownership.",
            risk_if_skipped: "Handover stalls if nobody agreed who owns the domain & hosting.",
            options: [
              { id: "h-cloud", label: "Set up low-cost cloud hosting for me", desc: "e.g. Vercel / Netlify connected to my domain", tag: "AI Pick", recommended: true, reaction: "Super smooth — cloud hosting is fast, reliable, and often free at starter traffic levels." },
              { id: "h-have", label: "I already have domain & hosting", desc: "Deploy to our existing account" },
              { id: "h-code", label: "Full source code handover only", desc: "My internal team handles deployment & upkeep" },
              { id: "h-care", label: "Manage hosting & monthly care plan", desc: "Ongoing updates, backups & minor fixes" }
            ]
          };
        }

        if (req.category === "Project Type") {
          return {
            ...base,
            why_asking: "A marketing website, web app, and native mobile app have very different costs and timelines.",
            risk_if_skipped: "Saying “an app” when you mean a mobile-friendly website can triple the quote.",
            options: [
              { id: "p-site", label: "Business / Portfolio Website", desc: "Info pages, gallery, inquiry forms", tag: "Fastest", recommended: domain === "food" || domain === "general", reaction: "A crisp responsive website is fast to build, SEO-friendly, and works on every phone!" },
              { id: "p-webapp", label: "Interactive Web App / Portal", desc: "Logins, dashboards, bookings in browser", tag: "AI Pick", recommended: domain === "saas" || domain === "campus", reaction: "Web apps work on both laptops and phones with zero App Store approval delays." },
              { id: "p-mobile", label: "Mobile App (iOS & Android)", desc: "Downloadable from App Store / Play Store", risk_flag: "mobile_cost", reaction: "Native/cross-platform mobile apps take longer due to store reviews — great when push alerts & offline use matter!" },
              { id: "p-ecom", label: "E-Commerce Store", desc: "Product catalog, cart & online checkout" },
              { id: "p-design", label: "UI/UX Design Only (Figma)", desc: "Clickable prototype before development" }
            ]
          };
        }

        // Generic fallback (e.g., manually added requirement)
        return {
          ...base,
          options: [
            { id: "gen-v1", label: "Must-have for Launch (v1)", desc: "Include right away in initial scope", tag: "AI Pick", recommended: true },
            { id: "gen-p2", label: "Nice-to-have (Phase 2)", desc: "Save for after launch" },
            { id: "gen-call", label: "Let’s discuss on a quick 10-min call", desc: "Needs a short conversation first" },
            { id: "gen-skip", label: "Not needed — remove", desc: "Exclude from scope" }
          ]
        };
      }

      function paymentFollowup() {
        return {
          category: "Payments",
          title: "Payment gateway preference",
          question: "Since you picked Online Payments, which payment option do your customers prefer?",
          why_asking: "Each gateway has different fees, setup docs, and supported countries.",
          input_type: "single",
          allow_custom: true,
          allow_unsure: true,
          options: [
            { id: "pay-upi", label: "UPI / Razorpay (India)", desc: "GPay, PhonePe, Paytm, cards & netbanking", tag: "AI Pick", recommended: true },
            { id: "pay-stripe", label: "Stripe (Global Cards & Subscriptions)", desc: "Best for international or SaaS recurring plans" },
            { id: "pay-paypal", label: "PayPal", desc: "Easy global checkout" },
            { id: "pay-cod", label: "Manual UPI / Pay on Delivery", desc: "No gateway fees at launch" }
          ]
        };
      }
      function authFollowup() {
        return {
          category: "Authentication",
          title: "Preferred login method",
          question: "How would you like users to sign in?",
          why_asking: "Simple sign-in increases completion rates and reduces password reset support.",
          input_type: "single",
          allow_custom: true,
          allow_unsure: true,
          options: [
            { id: "auth-google", label: "1-Click Google Sign-In", desc: "Fastest for users, no password fatigue", tag: "AI Pick", recommended: true },
            { id: "auth-email", label: "Email & Password", desc: "Classic signup with verification link" },
            { id: "auth-otp", label: "Phone Number OTP", desc: "Great for local mobile users (SMS cost applies)" }
          ]
        };
      }
      function bookingFollowup() {
        return {
          category: "Booking Flow",
          title: "Booking reminders & confirmation",
          question: "What should happen right after someone books a slot?",
          why_asking: "Automated notifications prevent double-bookings and no-shows.",
          input_type: "single",
          allow_custom: true,
          allow_unsure: true,
          options: [
            { id: "bk-auto", label: "Instant confirmation + reminder", desc: "Email/SMS sent automatically", tag: "AI Pick", recommended: true },
            { id: "bk-manual", label: "Request sent for manual approval", desc: "Admin confirms via dashboard or WhatsApp" },
            { id: "bk-gcal", label: "Sync with Google Calendar", desc: "Avoid conflicts with your existing schedule" }
          ]
        };
      }

      function analyzeRequest(raw) {
        const text = raw.trim();
        const used = [];
        const reqs = [];
        let rid = 0;
        const addReq = (status, category, title, detail, evidence, priority = "medium", question = null) => {
          rid++;
          reqs.push({
            id: `req-${rid}`,
            status,
            category,
            title,
            detail,
            evidence,
            priority,
            question,
            marker: status === "missing" ? "To be confirmed." : null,
            original_status: status
          });
        };

        let primaryType = null;
        for (const [re, label, desc] of PROJECT_TYPES) {
          const m = re.exec(text);
          if (m && !overlaps(m.index, m.index + m[0].length, used)) {
            const s = m.index, e = s + m[0].length;
            const ev = [{ phrase: text.slice(s, e), start: s, end: e }];
            if (isNegated(text, s, e)) {
              addReq("out_of_scope", "Project Type", `Excluded: ${label}`, "Explicitly marked as not required.", ev, "low");
            } else if (isHedged(text, s, e)) {
              addReq("unclear", "Project Type", `Tentative: ${label}`, "Mentioned tentatively — confirm v1 scope.", ev, "medium", `Is “${ev[0].phrase}” required for launch?`);
            } else {
              addReq("confirmed", "Project Type", label, desc, ev, "high");
              primaryType = label;
            }
            used.push([s, e]);
            if (primaryType) break;
          }
        }

        const confirmedPages = [];
        for (const [re, label] of PAGES) {
          re.lastIndex = 0;
          let m;
          while ((m = re.exec(text)) !== null) {
            const s = m.index, e = s + m[0].length;
            if (overlaps(s, e, used)) continue;
            const ev = [{ phrase: text.slice(s, e), start: s, end: e }];
            if (isNegated(text, s, e)) {
              addReq("out_of_scope", "Pages & Structure", `No ${label.toLowerCase()} (excluded)`, "Explicitly ruled out for the initial scope.", ev, "low");
            } else if (isHedged(text, s, e)) {
              addReq("unclear", "Pages & Structure", `Tentative: ${label}`, "Mentioned for a possible later phase — confirm v1 inclusion.", ev, "medium", `Is “${ev[0].phrase}” needed at launch?`);
            } else {
              addReq("confirmed", "Pages & Structure", label, "Explicitly requested page, screen, or section.", ev, "medium");
              confirmedPages.push(label);
            }
            used.push([s, e]);
            break;
          }
        }

        const confirmedFeatures = [];
        for (const [re, label] of FEATURES) {
          const m = re.exec(text);
          if (!m) continue;
          const s = m.index, e = s + m[0].length;
          if (overlaps(s, e, used)) continue;
          const ev = [{ phrase: text.slice(s, e), start: s, end: e }];
          if (isNegated(text, s, e)) {
            addReq("out_of_scope", "Features", `No ${label.toLowerCase()} (excluded)`, "Explicitly excluded from the current scope.", ev, "low");
          } else {
            addReq("confirmed", "Features", label, "Explicit functional requirement found in the request.", ev, "medium");
            confirmedFeatures.push(label);
          }
          used.push([s, e]);
        }

        const techFound = [], techEv = [];
        for (const [re, label] of TECH) {
          const m = re.exec(text);
          if (m && !overlaps(m.index, m.index + m[0].length, used)) {
            const s = m.index, e = s + m[0].length;
            techFound.push(label);
            techEv.push({ phrase: text.slice(s, e), start: s, end: e });
            used.push([s, e]);
          }
        }
        if (techFound.length) {
          addReq("confirmed", "Tech Stack & Platform", `Platform / stack: ${techFound.join(", ")}`, "Explicitly requested technology stack, host, or platform.", techEv, "medium");
        }

        const tlMatch = /\b(?:deadline\s+is\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,?\s+\d{4})?|(?:in|within)\s+\d+\s+(?:day|days|week|weeks|month|months))\b/i.exec(text);
        let hasConcreteTimeline = false;
        if (tlMatch && !overlaps(tlMatch.index, tlMatch.index + tlMatch[0].length, used)) {
          const s = tlMatch.index, e = s + tlMatch[0].length;
          addReq("confirmed", "Timeline", `Target timeline: ${text.slice(s, e)}`, "Concrete deadline or duration stated by the client.", [{ phrase: text.slice(s, e), start: s, end: e }], "high");
          hasConcreteTimeline = true;
          used.push([s, e]);
        }

        const budMatch = /(?:₹|rs\.?\s*|\$|€|£)\s?\d[\d,]*(?:\s+fixed)?|\bbudget\s*[:=-]\s*[^\n.;]+/i.exec(text);
        let hasConcreteBudget = false;
        if (budMatch && !overlaps(budMatch.index, budMatch.index + budMatch[0].length, used)) {
          const s = budMatch.index, e = s + budMatch[0].length;
          addReq("confirmed", "Budget", `Stated budget: ${text.slice(s, e).trim()}`, "Explicit budget figure stated in the request.", [{ phrase: text.slice(s, e), start: s, end: e }], "high");
          hasConcreteBudget = true;
          used.push([s, e]);
        }

        const audMatch = /\bfor\s+(?:our\s+|the\s+)?(?:college\s+students|students|local\s+customers|freelance\s+architects|small\s+business(?:es|\s+owners)?|gym\s+members|customers|patients|teachers|startups|teams|freelancers)\b/i.exec(text);
        let hasAudience = false;
        if (audMatch && !overlaps(audMatch.index, audMatch.index + audMatch[0].length, used)) {
          const s = audMatch.index, e = s + audMatch[0].length;
          addReq("confirmed", "Audience", `Target audience: ${text.slice(s, e)}`, "Intended user group identified in the request.", [{ phrase: text.slice(s, e), start: s, end: e }], "medium");
          hasAudience = true;
          used.push([s, e]);
        }

        const goalMatch = /\b(?:to\s+(?:increase|grow|collect|track|sell|accept|showcase|reduce|onboard)\s+[^.,;\n]{3,55}|goal\s*[:=-]\s*[^.,;\n]{3,65})/i.exec(text);
        let hasGoal = false;
        if (goalMatch && !overlaps(goalMatch.index, goalMatch.index + goalMatch[0].length, used)) {
          const s = goalMatch.index, e = s + goalMatch[0].length;
          addReq("confirmed", "Goals", "Project goal stated", `Primary outcome referenced: “${text.slice(s, e)}”.`, [{ phrase: text.slice(s, e), start: s, end: e }], "medium");
          hasGoal = true;
          used.push([s, e]);
        }

        const cUnres = /\b(?:hosting|design\s+guidelines|content|copy|logo)\s+(?:and\s+[a-z\s]+)?(?:aren't|are\s+not|not)\s+(?:finalized|ready)(?:\s+yet)?\b/i.exec(text);
        let hasContentUnclear = false, hasContentConfirmed = false;
        if (cUnres && !overlaps(cUnres.index, cUnres.index + cUnres[0].length, used)) {
          const s = cUnres.index, e = s + cUnres[0].length;
          addReq("unclear", "Content & Assets", "Brand / content assets not finalized", "Client noted required guidelines or assets are still pending.", [{ phrase: text.slice(s, e), start: s, end: e }], "medium", `For “${text.slice(s, e)}” — how should we handle assets & branding?`);
          hasContentUnclear = true;
          used.push([s, e]);
        } else {
          const cReady = /\b(?:we|i)\s+(?:already\s+)?(?:have|will\s+(?:supply|provide|send))\s+(?:our\s+|all\s+)?(?:logo|brand\s+guidelines|copy|content|menu\s+pdf|figma\s+wireframes)[^.,;\n]{0,40}/i.exec(text);
          if (cReady && !overlaps(cReady.index, cReady.index + cReady[0].length, used)) {
            const s = cReady.index, e = s + cReady[0].length;
            addReq("confirmed", "Content & Assets", "Client-supplied assets confirmed", `Asset readiness stated: “${text.slice(s, e)}”.`, [{ phrase: text.slice(s, e), start: s, end: e }], "medium");
            hasContentConfirmed = true;
            used.push([s, e]);
          }
        }

        const hostMatch = /\b(?:source\s+code\s+handover|deployed\s+on\s+(?:vercel|netlify|aws|render))\b/i.exec(text);
        let hasHosting = false;
        if (hostMatch && !hasContentUnclear && !overlaps(hostMatch.index, hostMatch.index + hostMatch[0].length, used)) {
          const s = hostMatch.index, e = s + hostMatch[0].length;
          addReq("confirmed", "Hosting & Handover", "Deployment / handover noted", "Hosting or code handover preference is explicitly stated.", [{ phrase: text.slice(s, e), start: s, end: e }], "low");
          hasHosting = true;
          used.push([s, e]);
        }

        let hasVagueTimeline = false, hasVagueBudget = false;
        for (const group of VAGUE_GROUPS) {
          const evs = [];
          const seen = new Set();
          for (const re of group.patterns) {
            re.lastIndex = 0;
            let m;
            while ((m = re.exec(text)) !== null) {
              const s = m.index, e = s + m[0].length;
              if (overlaps(s, e, used)) continue;
              const ph = text.slice(s, e);
              if (seen.has(ph.toLowerCase())) continue;
              seen.add(ph.toLowerCase());
              evs.push({ phrase: ph, start: s, end: e });
              used.push([s, e]);
              if (evs.length >= 4) break;
            }
            if (evs.length >= 4) break;
          }
          if (!evs.length) continue;
          if (group.category === "Timeline" && !hasConcreteTimeline) hasVagueTimeline = true;
          if (group.category === "Budget") hasVagueBudget = true;
          addReq("unclear", group.category, group.title, group.detail, evs, group.priority, group.q(quoteList(evs)));
        }

        const hasScope = confirmedPages.length > 0 || confirmedFeatures.length > 0;
        if (!hasScope) addReq("missing", "Pages & Features", "Page count & core features", "No specific pages, screens, or functional features were listed.", [], "high", "Which must-have features or pages do you want in Version 1?");
        if (!hasConcreteTimeline && !hasVagueTimeline) addReq("missing", "Timeline", "Target deadline & milestones", "No delivery date, launch window, or review schedule was stated.", [], "high", "What launch timeline works best for this project?");
        if (!hasConcreteBudget && !hasVagueBudget) addReq("missing", "Budget", "Budget & pricing model", "No budget range, fixed cap, or billing expectation was mentioned.", [], "high", "Which budget comfort zone should we plan around?");
        if (!hasContentConfirmed && !hasContentUnclear) addReq("missing", "Content & Assets", "Content & asset responsibility", "Unclear who supplies copy, images, logo, and brand assets.", [], "medium", "Who will provide the logo, text copy, and photos?");
        if (!hasAudience) addReq("missing", "Audience", "Target audience", "The intended users or customer segment are not defined.", [], "medium", "Who are the main people who will use this?");
        if (!hasGoal) addReq("missing", "Goals", "Primary goal & success criteria", "No measurable outcome or business objective is stated.", [], "medium", "What is the #1 goal you want this project to achieve?");
        if (!hasHosting) addReq("missing", "Hosting & Handover", "Hosting, domain & handover", "Deployment environment, domain ownership, and maintenance are unaddressed.", [], "low", "How should we handle hosting, domain, and handover?");
        if (!primaryType) addReq("missing", "Project Type", "Project type & platform", "Deliverable type (website, mobile app, API, design) is not stated.", [], "high", "What type of product are we building?");

        const sOrder = { confirmed: 0, unclear: 1, missing: 2, out_of_scope: 3 };
        const pOrder = { high: 0, medium: 1, low: 2 };
        reqs.sort((a, b) => sOrder[a.status] - sOrder[b.status] || pOrder[a.priority] - pOrder[b.priority]);

        const ctx = {
          text,
          domain: detectDomain(text),
          currency: detectCurrency(text),
          confirmedFeatures,
          confirmedPages
        };

        const nonDeliv = new Set(["Timeline", "Budget", "Audience", "Goals"]);
        let did = 0;
        const deliverables = reqs
          .filter((r) => r.status === "confirmed" && !nonDeliv.has(r.category))
          .map((r) => ({
            id: `del-${++did}`,
            title: r.title,
            category: r.category,
            source_req_id: r.id,
            evidence_summary: r.evidence.slice(0, 2).map((e) => `“${e.phrase}”`).join(", "),
            checked: false
          }));

        let qid = 0;
        const questions = reqs
          .filter((r) => (r.status === "unclear" || r.status === "missing") && r.question)
          .map((r) => {
            const meta = buildGuidedQuestionMeta(r, ctx);
            return {
              id: `q-${++qid}`,
              priority: r.priority,
              category: r.category,
              question: r.question,
              why_asking: meta.why_asking,
              risk_if_skipped: meta.risk_if_skipped,
              input_type: meta.input_type,
              allow_custom: meta.allow_custom,
              allow_unsure: meta.allow_unsure,
              unsure_label: meta.unsure_label,
              options: meta.options,
              selected_options: [],
              unsure_mode: false,
              custom_note: "",
              source_req_id: r.id,
              source_status: r.status,
              evidence_phrases: r.evidence.map((e) => e.phrase),
              answered: false,
              answered_by: null,
              answered_at: null,
              client_answer: "",
              included_in_link: true,
              is_followup: false,
              parent_q_id: null
            };
          })
          .sort((a, b) => pOrder[a.priority] - pOrder[b.priority]);

        let title = primaryType ? `${primaryType.replace(/\b\w/g, (c) => c.toUpperCase())} Brief` : "Draft Project Brief";
        title = title.replace(/\bSaas\b/g, "SaaS");
        if (hasAudience && audMatch) {
          const aud = audMatch[0].replace(/^for\s+(?:our|the)?\s*/i, "").trim().replace(/\b\w/g, (c) => c.toUpperCase());
          title = `${title.replace(" Brief", "")} Brief — ${aud}`;
        }

        const bits = [];
        if (primaryType) {
          const lt = primaryType.toLowerCase();
          bits.push(/development|redesign|prototype$/.test(lt) ? lt : `${/^[aeiou]/.test(lt) ? "an" : "a"} ${lt}`);
        }
        const preview = confirmedPages.concat(confirmedFeatures).slice(0, 4);
        if (preview.length) bits.push(`featuring ${preview.map((x) => x.toLowerCase()).join(", ")}`);

        const brief = {
          title,
          summary: "",
          original_text: text,
          domain: ctx.domain,
          currency: ctx.currency,
          greeting: "Hi! To make sure we understand your project completely (with zero surprises), tap the best options below. Takes about 2 minutes.",
          notes: "Review all classifications before sharing. Missing items are intentionally left as “To be confirmed.” so no assumptions sneak into scope.",
          counts: { confirmed: 0, unclear: 0, missing: 0, out_of_scope: 0 },
          initial_score: 0,
          clarity: { score: 0, readiness: "Needs Discovery", readiness_note: "", penalty: 0, breakdown: [] },
          requirements: reqs,
          deliverables,
          questions,
          activity: [
            {
              actor: "ai",
              text: `Analyzed request: found ${reqs.filter((r) => r.status === "confirmed").length} confirmed, ${reqs.filter((r) => r.status === "unclear").length} unclear, and ${reqs.filter((r) => r.status === "missing").length} missing item(s). Built ${questions.length} guided option question(s).`,
              time: nowTime()
            }
          ],
          _previewBits: bits
        };

        computeClarity(brief, true);
        updateAutoSummary(brief);
        return brief;
      }

      function computeClarity(brief, saveInitial = false) {
        const reqs = brief.requirements;
        const confirmedByCat = (cat) => reqs.some((r) => r.category === cat && r.status === "confirmed");
        const unclearByCat = (cat) => reqs.some((r) => r.category === cat && r.status === "unclear");
        const anyConfirmed = (cats) => reqs.some((r) => cats.includes(r.category) && r.status === "confirmed");

        const hasType = confirmedByCat("Project Type");
        const hasScope = anyConfirmed(["Pages & Structure", "Features", "Scope & Features", "Pages & Features"]);
        const hasDesignConf = confirmedByCat("Design & Brand");
        const hasDesignUnclear = unclearByCat("Design & Brand");
        const hasTimelineConf = confirmedByCat("Timeline");
        const hasTimelineUnclear = unclearByCat("Timeline");
        const hasBudgetConf = confirmedByCat("Budget");
        const hasBudgetUnclear = unclearByCat("Budget");
        const hasAud = confirmedByCat("Audience");
        const hasContentConf = confirmedByCat("Content & Assets");
        const hasContentUnclear = unclearByCat("Content & Assets");
        const hasGoal = confirmedByCat("Goals");
        const hasHost = confirmedByCat("Hosting & Handover");

        const breakdown = [
          { dimension: "Project type & platform", earned: hasType ? 20 : 0, max: 20 },
          { dimension: "Pages, screens & features", earned: hasScope ? 20 : 0, max: 20 },
          { dimension: "Design clarity", earned: hasDesignConf ? 10 : hasDesignUnclear ? 4 : hasContentConf ? 6 : 3, max: 10 },
          { dimension: "Timeline & deadline", earned: hasTimelineConf ? 15 : hasTimelineUnclear ? 4 : 0, max: 15 },
          { dimension: "Budget & pricing", earned: hasBudgetConf ? 10 : hasBudgetUnclear ? 3 : 0, max: 10 },
          { dimension: "Target audience", earned: hasAud ? 8 : 0, max: 8 },
          { dimension: "Content & assets", earned: hasContentConf ? 7 : hasContentUnclear ? 2 : 0, max: 7 },
          { dimension: "Goal / success criteria", earned: hasGoal ? 5 : 0, max: 5 },
          { dimension: "Hosting & handover", earned: hasHost ? 5 : 0, max: 5 }
        ];

        const remainingUnclear = reqs.filter((r) => r.status === "unclear" && !r.title.startsWith("Tentative:")).length;
        const penalty = Math.min(14, Math.max(0, (remainingUnclear - 1) * 4));
        const score = Math.max(0, Math.min(100, breakdown.reduce((a, b) => a + b.earned, 0) - penalty));
        const readiness = score >= 75 && !hasBudgetUnclear ? "Ready to Estimate" : score >= 40 ? "Partially Defined" : "Needs Discovery";
        const readiness_note = readiness === "Ready to Estimate"
          ? "Most core decisions are aligned. Confirm any remaining minor items before kickoff."
          : readiness === "Partially Defined"
          ? "Key direction exists, but open scope, design, or commercial questions still need client answers."
          : "Do not estimate or start building yet — share the Client Guide to clear high-priority gaps first.";

        brief.clarity = { score, readiness, readiness_note, penalty, breakdown };
        if (saveInitial) brief.initial_score = score;
      }

      function updateAutoSummary(brief) {
        const c = {
          confirmed: brief.requirements.filter((r) => r.status === "confirmed").length,
          unclear: brief.requirements.filter((r) => r.status === "unclear").length,
          missing: brief.requirements.filter((r) => r.status === "missing").length
        };
        const bits = brief._previewBits || [];
        brief.summary = bits.length
          ? `The client requested ${bits.join(" ")}. Currently ${c.confirmed} item(s) are confirmed, ${c.unclear} item(s) need clarification, and ${c.missing} key decision(s) remain “To be confirmed.”`
          : `Early-stage request with ${c.confirmed} confirmed item(s), ${c.unclear} unclear item(s), and ${c.missing} missing decision(s) marked “To be confirmed.”`;
      }

      function detectRiskAlerts(brief) {
        const alerts = [];
        const qs = brief.questions;
        const tlQ = qs.find((q) => q.category === "Timeline" && q.answered);
        const budQ = qs.find((q) => q.category === "Budget" && q.answered);
        const contentQ = qs.find((q) => q.category === "Content & Assets" && q.answered);
        const typeQ = qs.find((q) => q.category === "Project Type" && q.answered);
        const scopeCount = brief.requirements.filter((r) => r.status === "confirmed" && ["Features", "Pages & Structure", "Scope & Features"].includes(r.category)).length;
        const isMobile = /mobile\s+app|ios\s+and\s+android/i.test(brief.original_text) || (typeQ && typeQ.selected_options.includes("p-mobile"));

        if (tlQ && tlQ.selected_options.includes("urgent") && (scopeCount >= 3 || isMobile)) {
          alerts.push({
            level: "high",
            title: "Timeline vs. Scope Mismatch",
            body: `Client selected “Urgent (Under 2 weeks)” with ${scopeCount} confirmed feature(s)${isMobile ? " / mobile app" : ""}. Suggest splitting into Phase 1 MVP + Phase 2.`,
            fixLabel: "Add Phase 1 MVP Note",
            fixAction: () => {
              brief.notes = `${brief.notes}\n• Risk check: Under-2-week timeline applies to Phase 1 MVP only; secondary features move to Phase 2.`.trim();
              logActivity("ai", "Added Phase 1 MVP protection note to Brief Review Notes.");
              renderAll();
              toast("Phase 1 MVP note added to brief!");
            }
          });
        }
        if (budQ && budQ.selected_options.includes("starter") && (scopeCount >= 4 || isMobile)) {
          alerts.push({
            level: "high",
            title: "Budget vs. Platform Gap",
            body: "Starter budget selected alongside complex features or mobile app. Recommend a lean responsive web app or phased delivery.",
            fixLabel: "Flag Trade-off Note",
            fixAction: () => {
              brief.notes = `${brief.notes}\n• Risk check: Starter budget aligned — recommend responsive web MVP before native mobile apps.`.trim();
              logActivity("ai", "Flagged budget/platform trade-off in Review Notes.");
              renderAll();
              toast("Trade-off note saved!");
            }
          });
        }
        if (contentQ && contentQ.selected_options.includes("c-scratch")) {
          alerts.push({
            level: "medium",
            title: "Content Creation Responsibility",
            body: "Client wants logo, copywriting & visuals created from scratch — make sure this extra work is priced clearly in deliverables.",
            fixLabel: "Add Deliverable",
            fixAction: () => {
              if (!brief.deliverables.some((d) => /copywriting/i.test(d.title))) {
                brief.deliverables.push({ id: `del-ai-${++state.customSeq}`, title: "Copywriting & visual asset creation", category: "Content & Assets", source_req_id: contentQ.source_req_id, evidence_summary: "Client requested full content creation", checked: false });
                logActivity("ai", "Added copywriting & visual assets to Deliverables checklist.");
                renderAll();
                toast("Added to Deliverables checklist!");
              } else {
                toast("Already listed in Deliverables.");
              }
            }
          });
        }

        const unsureQs = qs.filter((q) => q.unsure_mode);
        if (unsureQs.length) {
          alerts.push({
            level: "medium",
            title: `${unsureQs.length} “Recommend for me” item(s) still open`,
            body: `Kept honestly marked “To be confirmed” for: ${unsureQs.map((q) => q.category).join(", ")}. Share your suggestion before quoting.`,
            fixLabel: "Discuss in Chat",
            fixAction: () => openDirectChatWithContext(unsureQs[0].category, unsureQs[0].question)
          });
        }

        const highOpen = qs.filter((q) => !q.answered && !q.unsure_mode && q.priority === "high").length;
        if (highOpen > 0) {
          alerts.push({
            level: "info",
            title: `${highOpen} high-priority gap(s) waiting for client input`,
            body: "These usually cause the biggest misunderstandings (design look, deadline, budget, or v1 scope).",
            fixLabel: "Open Client Guide →",
            fixAction: () => switchRole("client")
          });
        }
        return alerts;
      }

      // ---------------------------------------------------------------------
      // State, Encoding (Real Offline Link / Code Sync), and Helpers
      // ---------------------------------------------------------------------
      const state = {
        brief: null,
        role: "team",           // "team" | "client"
        activeTab: "connect",   // "connect" | "questions" | "requirements" | "deliverables" | "brief"
        activeFilter: "all",
        channel: "whatsapp",
        shareChannel: "whatsapp",
        highlightedReqId: null,
        visibleLayers: { confirmed: true, unclear: true, out_of_scope: true },
        customSeq: 500,
        clientMode: "chat",     // "chat" | "cards"
        clientCardIdx: 0,
        clientShowSummary: false,
        clientEditingQId: null,
        externalClientMode: false,
        pendingReplyPayload: null,
        tour: { active: false, key: "landing", idx: 0 },
        chat: {
          open: false,
          tab: "ai",               // "ai" | "direct"
          topic: "General",
          topicQuestion: "",
          resolved: false,
          unreadForTeam: 0,
          unreadForClient: 0,
          aiMessages: [],
          directMessages: []
        }
      };

      const $ = (id) => document.getElementById(id);
      const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
      const statusLabel = (s) => s === "out_of_scope" ? "Excluded" : s[0].toUpperCase() + s.slice(1);
      const badgeCls = (s) => {
        if (s === "confirmed") return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
        if (s === "unclear") return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
        if (s === "missing") return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30";
        return "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30";
      };
      // Chat IDs must differ between the team's and the client's browsers,
      // otherwise importing a reply code drops messages as "already seen".
      function chatId(prefix) {
        return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      }
      function nowTime() {
        return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
      function logActivity(actor, text) {
        if (!state.brief) return;
        state.brief.activity.unshift({ actor, text, time: nowTime() });
      }

      function encodePayload(obj) {
        const bytes = new TextEncoder().encode(JSON.stringify(obj));
        let bin = "";
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      }
      function decodePayload(str) {
        const pad = str.replace(/-/g, "+").replace(/_/g, "/");
        const padded = pad + "=".repeat((4 - (pad.length % 4)) % 4);
        const bin = atob(padded);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return JSON.parse(new TextDecoder().decode(bytes));
      }

      function buildClientShareCode() {
        const b = state.brief;
        const selectedQs = b.questions
          .filter((q) => q.included_in_link !== false)
          .map((q) => ({
            id: q.id,
            priority: q.priority,
            category: q.category,
            question: q.question,
            why_asking: q.why_asking,
            risk_if_skipped: q.risk_if_skipped,
            input_type: q.input_type,
            allow_custom: q.allow_custom,
            allow_unsure: q.allow_unsure,
            unsure_label: q.unsure_label,
            source_req_id: q.source_req_id,
            options: q.options.map((o) => ({
              id: o.id, label: o.label, desc: o.desc, tag: o.tag, recommended: !!o.recommended,
              risk_flag: o.risk_flag || null, reaction: o.reaction || null, followup: o.followup || null
            }))
          }));
        return "BRQ-" + encodePayload({
          t: b.title,
          g: b.greeting,
          o: b.original_text.slice(0, 600),
          d: b.domain,
          c: b.currency,
          q: selectedQs
        });
      }

      function buildClientReplyCode() {
        const b = state.brief;
        const answers = b.questions
          .filter((q) => q.answered || q.unsure_mode)
          .map((q) => ({
            id: q.id,
            category: q.category,
            question: q.question,
            source_req_id: q.source_req_id,
            selected_options: q.selected_options || [],
            unsure_mode: !!q.unsure_mode,
            custom_note: q.custom_note || "",
            client_answer: q.client_answer || "",
            is_followup: !!q.is_followup,
            parent_q_id: q.parent_q_id || null
          }));
        return "BRA-" + encodePayload({ t: b.title, at: new Date().toISOString(), a: answers, c: state.chat.directMessages.slice(-20) });
      }

      function makeShareUrl(prefixHash, code) {
        const base = window.location.href.split("#")[0];
        if (false) { // preview host cannot pass #client-q= links, so share codes only
          return `${base}#${prefixHash}=${code}`;
        }
        return code;
      }

      let toastTimer;
      function toast(msg) {
        const el = $("toast");
        el.textContent = msg;
        el.classList.remove("hidden");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
      }

      function copyText(text, msg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => toast(msg)).catch(() => fallbackCopy(text, msg));
        } else {
          fallbackCopy(text, msg);
        }
      }
      function fallbackCopy(text, msg) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        toast(msg);
      }
      function download(content, name, mime) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([content], { type: mime }));
        a.download = name;
        a.click();
        toast(`Downloaded ${name}`);
      }

      // ---------------------------------------------------------------------
      // Applying Answers, Follow-Up Branching, and Syncing Deliverables
      // ---------------------------------------------------------------------
      function applyAnswerToQuestion(q, { selectedIds = [], unsure = false, custom = "", actor = "client" }) {
        const b = state.brief;
        const opts = q.options || [];
        const pickedLabels = opts.filter((o) => selectedIds.includes(o.id)).map((o) => o.label);
        let summaryParts = [...pickedLabels];
        if (custom.trim()) summaryParts.push(custom.trim());

        q.selected_options = selectedIds;
        q.custom_note = custom.trim();
        q.unsure_mode = !!unsure;
        q.answered_by = actor;
        q.answered_at = nowTime();

        if (unsure) {
          q.answered = false;
          q.client_answer = custom.trim() ? `Needs team recommendation — ${custom.trim()}` : "Not sure yet — requested team recommendation (To be confirmed).";
        } else {
          if (!summaryParts.length) return false;
          q.answered = true;
          q.client_answer = summaryParts.join("; ");
        }

        // Sync linked requirement
        const linked = b.requirements.find((r) => r.id === q.source_req_id);
        if (linked) {
          if (unsure) {
            linked.status = "unclear";
            linked.marker = "To be confirmed.";
            linked.detail = `Client asked for your recommendation: “${q.client_answer}”`;
          } else {
            linked.status = "confirmed";
            linked.marker = null;
            linked.detail = `Confirmed (${actor === "client" ? "Client Guide" : "Team"}): ${q.client_answer}`;
          }
          syncDeliv(linked);
        }

        // Spawn contextual branching follow-ups (Domino's Help-Desk style!)
        const spawned = [];
        opts.forEach((o) => {
          if (selectedIds.includes(o.id) && o.followup) {
            const exists = b.questions.some((xq) => xq.parent_q_id === q.id && xq.category === o.followup.category);
            if (!exists) {
              const fq = {
                id: `q-fu-${++state.customSeq}`,
                priority: "medium",
                category: o.followup.category,
                question: o.followup.question,
                why_asking: o.followup.why_asking,
                risk_if_skipped: "Clarifying this follow-up avoids setup delays later.",
                input_type: o.followup.input_type || "single",
                allow_custom: true,
                allow_unsure: true,
                unsure_label: "Not sure yet — recommend the best option for me",
                options: o.followup.options.map((fo) => ({ ...fo })),
                selected_options: [],
                unsure_mode: false,
                custom_note: "",
                source_req_id: q.source_req_id,
                source_status: "unclear",
                evidence_phrases: [],
                answered: false,
                answered_by: null,
                answered_at: null,
                client_answer: "",
                included_in_link: true,
                is_followup: true,
                parent_q_id: q.id
              };
              const parentIdx = b.questions.findIndex((xq) => xq.id === q.id);
              b.questions.splice(parentIdx + 1, 0, fq);
              spawned.push(fq);
            }
          }
        });

        logActivity(actor, `${actor === "client" ? "Client" : "Team"} answered “${q.category}”: ${q.client_answer}${spawned.length ? ` (AI added ${spawned.length} follow-up question)` : ""}`);
        computeClarity(b, false);
        updateAutoSummary(b);
        return true;
      }

      function recomputeCounts() {
        const reqs = state.brief.requirements;
        state.brief.counts = {
          confirmed: reqs.filter((r) => r.status === "confirmed").length,
          unclear: reqs.filter((r) => r.status === "unclear").length,
          missing: reqs.filter((r) => r.status === "missing").length,
          out_of_scope: reqs.filter((r) => r.status === "out_of_scope").length
        };
      }

      function syncDeliv(req) {
        const skip = new Set(["Timeline", "Budget", "Audience", "Goals"]);
        const idx = state.brief.deliverables.findIndex((d) => d.source_req_id === req.id);
        if (req.status === "confirmed" && !skip.has(req.category)) {
          if (idx === -1) {
            state.brief.deliverables.push({
              id: `del-c-${++state.customSeq}`,
              title: req.title,
              category: req.category,
              source_req_id: req.id,
              evidence_summary: req.evidence && req.evidence.length ? req.evidence.map((e) => `“${e.phrase}”`).join(", ") : "Confirmed via AI Connect",
              checked: false
            });
          } else {
            state.brief.deliverables[idx].title = req.title;
          }
        } else if (idx !== -1) {
          state.brief.deliverables.splice(idx, 1);
        }
      }

      // ---------------------------------------------------------------------
      // Export / Messages
      // ---------------------------------------------------------------------
      function renderMarkdown() {
        const b = state.brief;
        const lines = [`# ${b.title}`, "", `> **Brief Clarity:** ${b.clarity.score}/100 (${b.clarity.readiness})`, "", "## Summary", b.summary, ""];
        const sec = (st, h) => {
          lines.push(`## ${h}`);
          const items = b.requirements.filter((r) => r.status === st);
          if (!items.length) lines.push("_None._");
          items.forEach((r) => {
            const ev = r.evidence.length ? ` — Source: ${r.evidence.map((e) => `“${e.phrase}”`).join(", ")}` : "";
            lines.push(`- **[${r.category}] ${r.title}**${st === "missing" ? " (**To be confirmed.**)" : ""}: ${r.detail}${ev}`);
          });
          lines.push("");
        };
        sec("confirmed", "Confirmed Requirements");
        sec("unclear", "Unclear / Needs Clarification");
        sec("missing", "Missing Decisions (To be confirmed)");
        sec("out_of_scope", "Explicitly Out of Scope");
        lines.push("## Supported Deliverables Checklist");
        b.deliverables.length ? b.deliverables.forEach((d) => lines.push(`- [${d.checked ? "x" : " "}] ${d.title} (${d.category})`)) : lines.push("_No confirmed deliverables yet._");
        lines.push("", "## Guided Client Q&A Log");
        b.questions.length ? b.questions.forEach((q, i) => lines.push(`${i + 1}. **[${q.priority.toUpperCase()}] ${q.category}** — ${q.question}${q.client_answer ? `\n   - *Reply (${q.answered_by || "note"}):* ${q.client_answer}` : ""}`)) : lines.push("_No open questions._");
        if (b.notes) lines.push("", "## Review Notes", b.notes);
        return lines.join("\n");
      }

      function renderClientMessage(channel) {
        const b = state.brief;
        const open = b.questions.filter((q) => !q.answered && !q.unsure_mode);
        if (!open.length) return "All questions have been answered — your brief is aligned and ready to finalize!";
        const fmtOpts = (q) => q.options.slice(0, 4).map((o, idx) => `${String.fromCharCode(65 + idx)}) ${o.label}${o.recommended ? " ★" : ""}`).join("  |  ");
        if (channel === "whatsapp") {
          return [
            `Hi! Quick 2-min check for *${b.title}* so we quote accurately with zero surprises. Just reply with the letter (or use the interactive guide link):`,
            "",
            ...open.map((q, i) => `*${i + 1}. ${q.question}*\n   ${fmtOpts(q)}`),
            "",
            "★ = Recommended starting pick. Reply “Not sure” on anything you want us to advise on!"
          ].join("\n");
        }
        const out = [`Subject: Quick clarification choices — ${b.title}`, "", "Hi,", "", b.greeting, ""];
        open.forEach((q, i) => {
          out.push(`${i + 1}. [${q.priority.toUpperCase()}] ${q.question}`);
          q.options.slice(0, 5).forEach((o, idx) => {
            out.push(`   (${String.fromCharCode(65 + idx)}) ${o.label}${o.recommended ? " [Recommended]" : ""} — ${o.desc}`);
          });
          out.push(`   (Other) Not sure yet / custom reply`, "");
        });
        out.push("Best regards,");
        return out.join("\n");
      }

      function renderShareOutput() {
        const code = buildClientShareCode();
        const urlOrCode = makeShareUrl("client-q", code);
        const isUrl = urlOrCode !== code;
        const count = state.brief.questions.filter((q) => q.included_in_link !== false).length;
        $("share-meta").textContent = `${count} guided question(s) · ${code.length.toLocaleString()} chars · ${isUrl ? "Shareable URL + offline code" : "Offline code (paste in Open Client Code)"}`;

        if (state.shareChannel === "code") {
          $("share-output").value = code;
        } else if (state.shareChannel === "whatsapp") {
          $("share-output").value = `Hi! I made a quick 2-minute interactive guide for *${state.brief.title}* so you can just tap options instead of writing a long reply:\n\n${isUrl ? urlOrCode : `Guide Code:\n${code}`}\n\nWhen you finish, tap “Copy Reply Code” and send it back here!`;
        } else {
          $("share-output").value = `Subject: Quick guided questions — ${state.brief.title}\n\nHi,\n\n${state.brief.greeting}\n\nOpen this interactive guide and tap your preferred options:\n${isUrl ? urlOrCode : `Code (paste into BriefReady → Open Client Code):\n${code}`}\n\nOnce done, send back the generated Reply Code so we can finalize the brief.\n\nBest regards,`;
        }
      }

      function renderClientWhatsAppSummary() {
        const b = state.brief;
        const lines = [`Hi! I completed the quick guide for *${b.title}*. Here’s my summary:`, ""];
        b.questions.filter((q) => q.answered || q.unsure_mode).forEach((q, i) => {
          lines.push(`${i + 1}. *${q.category}:* ${q.client_answer}`);
        });
        lines.push("", "Let’s review any open items and confirm next steps!");
        return lines.join("\n");
      }

      // ---------------------------------------------------------------------
      // Main Render Functions (Team Workspace)
      // ---------------------------------------------------------------------
      function renderAll() {
        if (!state.brief) return;
        recomputeCounts();
        computeClarity(state.brief, false);
        const b = state.brief;
        const openCount = b.questions.filter((q) => !q.answered).length;
        const alerts = detectRiskAlerts(b);

        $("workspace-title").textContent = b.title;
        $("count-confirmed").textContent = b.counts.confirmed;
        $("count-unclear").textContent = b.counts.unclear;
        $("count-missing").textContent = b.counts.missing;
        $("count-excluded").textContent = b.counts.out_of_scope;
        $("tab-count-req").textContent = b.requirements.length;
        $("tab-count-del").textContent = b.deliverables.length;
        $("tab-count-q").textContent = openCount;
        $("tab-count-connect").textContent = openCount;

        // Role badge
        const rBadge = $("role-client-badge");
        if (openCount > 0) {
          rBadge.textContent = openCount;
          rBadge.classList.remove("hidden");
        } else {
          rBadge.classList.add("hidden");
        }

        // Top readiness + risk badge
        const rTag = $("readiness-tag");
        rTag.textContent = b.clarity.readiness;
        const rc = b.clarity.readiness === "Ready to Estimate" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
          : b.clarity.score >= 40 ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
          : "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30";
        rTag.className = `text-xs font-semibold px-2.5 py-0.5 rounded-full border ${rc}`;

        const riskBadge = $("risk-badge-top");
        const hiAlerts = alerts.filter((a) => a.level === "high");
        if (hiAlerts.length) {
          riskBadge.textContent = `⚠ ${hiAlerts.length} Risk Alert${hiAlerts.length > 1 ? "s" : ""}`;
          riskBadge.classList.remove("hidden");
        } else {
          riskBadge.classList.add("hidden");
        }

        // Clarity panel
        $("clarity-score").textContent = b.clarity.score;
        const delta = b.clarity.score - (b.initial_score || 0);
        const deltaEl = $("clarity-delta");
        if (delta > 0) {
          deltaEl.textContent = `+${delta} pts gained`;
          deltaEl.classList.remove("hidden");
        } else {
          deltaEl.classList.add("hidden");
        }
        $("clarity-note").textContent = b.clarity.readiness_note;
        const fill = $("score-fill");
        fill.style.width = `${b.clarity.score}%`;
        fill.style.background = b.clarity.readiness === "Ready to Estimate" ? "#1b6041" : b.clarity.score >= 40 ? "#cf771d" : "#a83232";
        $("breakdown-list").innerHTML = b.clarity.breakdown.map((i) => `<li class="flex justify-between"><span>${esc(i.dimension)}</span><span class="font-mono text-[var(--muted-foreground)]">${i.earned}/${i.max}</span></li>`).join("");
        if (b.clarity.penalty > 0) {
          $("penalty-note").textContent = `Vagueness adjustment: −${b.clarity.penalty} pts for multiple unanchored subjective terms.`;
          $("penalty-note").classList.remove("hidden");
        } else {
          $("penalty-note").classList.add("hidden");
        }

        // Sidebar bridge card
        $("sidebar-open-pill").textContent = openCount === 0 ? "All aligned" : `${openCount} open`;
        $("sidebar-open-pill").className = openCount === 0
          ? "font-mono text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          : "font-mono text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300";

        renderSource();
        renderConnectHub(alerts);
        renderRequirements();
        renderDeliverables();
        renderQuestions();
        renderBriefDoc();
        if (state.role === "client") renderClientGuide();
        updateTourMenuItems();
        updateChatUI();
      }

      function renderConnectHub(alerts) {
        const b = state.brief;
        const total = b.questions.length || 1;
        const done = b.questions.filter((q) => q.answered).length;
        const pct = Math.round((done / total) * 100);
        const mins = Math.max(1, Math.ceil(b.questions.filter((q) => q.included_in_link !== false && !q.answered).length * 0.35));

        $("connect-eta").textContent = `~${mins} min for client`;
        $("client-greeting-input").value = b.greeting || "";
        $("alignment-pct-pill").textContent = `${pct}% aligned (${done}/${b.questions.length})`;
        $("alignment-bar").style.width = `${pct}%`;

        // Risk Alerts
        const riskBox = $("risk-alerts-list");
        riskBox.innerHTML = "";
        if (!alerts.length) {
          riskBox.innerHTML = `<div class="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-300"><strong>Zero conflicts detected.</strong> All high-priority questions are aligned and ready for your proposal.</div>`;
        } else {
          alerts.forEach((a) => {
            const cls = a.level === "high"
              ? "border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200"
              : a.level === "medium"
              ? "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200"
              : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]";
            const row = document.createElement("div");
            row.className = `rounded-lg border px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${cls}`;
            row.innerHTML = `
              <div class="text-xs leading-relaxed">
                <strong>${esc(a.title)}:</strong> ${esc(a.body)}
              </div>
              ${a.fixLabel ? `<button type="button" class="btn-risk-fix shrink-0 px-2.5 py-1 rounded-md border border-current/25 bg-[var(--card)]/70 hover:bg-[var(--card)] text-xs font-semibold cursor-pointer">${esc(a.fixLabel)}</button>` : ""}
            `;
            if (a.fixAction) row.querySelector(".btn-risk-fix").onclick = a.fixAction;
            riskBox.appendChild(row);
          });
        }

        // Guided Question Flow Composer
        const incCount = b.questions.filter((q) => q.included_in_link !== false).length;
        $("included-q-count").textContent = `${incCount} of ${b.questions.length} in Client Guide`;
        const flowBox = $("connect-flow-list");
        flowBox.innerHTML = "";
        b.questions.forEach((q, idx) => {
          const item = document.createElement("div");
          item.className = `rounded-xl border p-3.5 space-y-2 ${q.answered ? "border-emerald-500/35 bg-emerald-500/5" : q.unsure_mode ? "border-amber-500/35 bg-amber-500/5" : "border-[var(--border)] bg-[var(--background)]"}`;
          const stText = q.answered
            ? `<span class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">✓ ${esc(q.answered_by === "client" ? "Client replied" : "Confirmed")}</span>`
            : q.unsure_mode
            ? `<span class="text-xs font-semibold text-amber-700 dark:text-amber-300">? Needs advice (TBC)</span>`
            : `<span class="text-xs font-semibold uppercase text-[var(--muted-foreground)]">${esc(q.priority)}</span>`;
          item.innerHTML = `
            <div class="flex items-start justify-between gap-2">
              <label class="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                <input type="checkbox" class="chk-inc mt-0.5 accent-[#c95414] w-4 h-4 cursor-pointer shrink-0" ${q.included_in_link !== false ? "checked" : ""} />
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-mono text-xs text-[var(--muted-foreground)]">Q${idx + 1}</span>
                    <span class="text-xs font-semibold text-[var(--foreground)]">${esc(q.category)}</span>
                    ${q.is_followup ? `<span class="font-mono text-xs px-1.5 py-0 rounded bg-[#c95414]/15 text-[#c95414]">Follow-up</span>` : ""}
                    <span class="text-xs text-[var(--muted-foreground)]">· ${q.input_type === "multi" ? "Multi-select" : "Single choice"}</span>
                  </div>
                  <div class="text-xs text-[var(--foreground)] mt-0.5">${esc(q.question)}</div>
                </div>
              </label>
              <div class="shrink-0 flex items-center gap-2">
                ${stText}
              </div>
            </div>
            <div class="pl-6 flex flex-wrap gap-1.5">
              ${q.options.map((o) => `
                <span class="text-xs px-2 py-0.5 rounded-full border ${q.selected_options.includes(o.id) ? "border-[#c95414] bg-[#c95414]/15 text-[var(--foreground)] font-semibold" : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)]"}">
                  ${o.recommended ? "★ " : ""}${esc(o.label)}
                </span>
              `).join("")}
              <button type="button" class="btn-add-opt text-xs px-2 py-0.5 rounded-full border border-dashed border-[var(--border)] hover:border-[#c95414] text-[var(--muted-foreground)] hover:text-[#c95414] cursor-pointer">+ Add option</button>
            </div>
            ${q.client_answer ? `<div class="pl-6 text-xs text-emerald-700 dark:text-emerald-300"><strong>Answer:</strong> ${esc(q.client_answer)}</div>` : ""}
          `;
          item.querySelector(".chk-inc").onchange = (e) => {
            q.included_in_link = e.target.checked;
            $("included-q-count").textContent = `${b.questions.filter((x) => x.included_in_link !== false).length} of ${b.questions.length} in Client Guide`;
            if (!$("share-box").classList.contains("hidden")) renderShareOutput();
          };
          item.querySelector(".btn-add-opt").onclick = () => {
            const label = window.prompt(`Add a new quick option for “${q.category}”:`);
            if (!label || !label.trim()) return;
            q.options.push({ id: `opt-c-${++state.customSeq}`, label: label.trim(), desc: "Custom option added by team", recommended: false });
            logActivity("team", `Added custom option “${label.trim()}” to ${q.category}.`);
            renderAll();
            toast("Option added to Client Guide!");
          };
          flowBox.appendChild(item);
        });

        // Activity log
        const actBox = $("activity-timeline");
        actBox.innerHTML = b.activity.slice(0, 8).map((ev) => {
          const dotCls = ev.actor === "client" ? "bg-[#1b6041]" : ev.actor === "team" ? "bg-[#c95414]" : "bg-slate-500";
          const who = ev.actor === "client" ? "Client" : ev.actor === "team" ? "Team" : "AI Guide";
          return `<li class="flex items-start gap-2.5"><span class="w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotCls}"></span><div class="flex-1 text-[var(--foreground)]"><strong class="font-semibold">${who}:</strong> ${esc(ev.text)}</div><span class="font-mono text-xs text-[var(--muted-foreground)] shrink-0">${esc(ev.time)}</span></li>`;
        }).join("");
      }

      function renderSource() {
        const text = state.brief.original_text;
        const spans = [];
        state.brief.requirements.forEach((r) => {
          if (!state.visibleLayers[r.status]) return;
          r.evidence.forEach((ev) => spans.push({ ...ev, status: r.status, reqId: r.id, title: r.title }));
        });
        spans.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
        let html = "", pos = 0;
        for (const sp of spans) {
          if (sp.start < pos) continue;
          html += esc(text.slice(pos, sp.start));
          html += `<mark class="ev-mark ${sp.status}${sp.reqId === state.highlightedReqId ? " is-highlighted" : ""}" data-req="${esc(sp.reqId)}" title="${esc(sp.title)} (${statusLabel(sp.status)})">${esc(text.slice(sp.start, sp.end))}</mark>`;
          pos = sp.end;
        }
        html += esc(text.slice(pos));
        $("annotated-source").innerHTML = html;
        $("annotated-source").querySelectorAll(".ev-mark").forEach((m) => {
          m.onclick = () => {
            state.highlightedReqId = m.dataset.req;
            state.activeFilter = "all";
            switchTab("requirements");
            renderSource();
            renderRequirements();
            const card = $("requirements-list").querySelector(`[data-req="${m.dataset.req}"]`);
            if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
          };
        });
      }

      function setHighlight(id) {
        state.highlightedReqId = id;
        $("annotated-source").querySelectorAll(".ev-mark").forEach((m) => m.classList.toggle("is-highlighted", m.dataset.req === id));
      }

      function renderRequirements() {
        const list = state.brief.requirements.filter((r) => state.activeFilter === "all" || r.status === state.activeFilter);
        const box = $("requirements-list");
        if (!list.length) {
          box.innerHTML = `<div class="rounded-xl border border-dashed border-[var(--border)] p-8 text-center text-xs text-[var(--muted-foreground)]">No requirements in this filter.</div>`;
          return;
        }
        box.innerHTML = "";
        list.forEach((req) => {
          const card = document.createElement("div");
          card.dataset.req = req.id;
          card.className = `bg-[var(--card)] border ${req.id === state.highlightedReqId ? "border-[#c95414]" : "border-[var(--border)]"} rounded-xl p-4 space-y-2 transition`;
          const evHtml = req.evidence.length
            ? `<div class="flex flex-wrap items-center gap-1.5 pt-1"><span class="text-xs text-[var(--muted-foreground)]">Source:</span>${req.evidence.map((e) => `<button type="button" class="ev-chip font-mono text-xs px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--background)] hover:border-[#c95414] cursor-pointer">“${esc(e.phrase)}”</button>`).join("")}</div>`
            : req.status === "missing" ? `<div class="text-xs font-mono italic text-rose-700 dark:text-rose-400">Marked: To be confirmed.</div>` : "";
          card.innerHTML = `
            <div class="flex items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <select class="status-sel text-xs font-bold uppercase px-2.5 py-0.5 rounded-full border cursor-pointer ${badgeCls(req.status)}">
                  <option value="confirmed" ${req.status === "confirmed" ? "selected" : ""}>Confirmed</option>
                  <option value="unclear" ${req.status === "unclear" ? "selected" : ""}>Unclear</option>
                  <option value="missing" ${req.status === "missing" ? "selected" : ""}>Missing</option>
                  <option value="out_of_scope" ${req.status === "out_of_scope" ? "selected" : ""}>Excluded</option>
                </select>
                <span class="text-xs text-[var(--muted-foreground)]">${esc(req.category)}</span>
              </div>
              <button type="button" class="btn-del text-base leading-none text-[var(--muted-foreground)] hover:text-rose-600 px-1.5 cursor-pointer" title="Remove">×</button>
            </div>
            <input type="text" class="inp-title w-full text-sm font-semibold bg-transparent border border-transparent hover:border-[var(--border)] focus:border-[#c95414] focus:outline-none rounded px-1 -mx-1 text-[var(--foreground)]" value="${esc(req.title)}" />
            <input type="text" class="inp-detail w-full text-xs bg-transparent border border-transparent hover:border-[var(--border)] focus:border-[#c95414] focus:outline-none rounded px-1 -mx-1 text-[var(--muted-foreground)]" value="${esc(req.detail)}" />
            ${evHtml}
          `;
          card.onmouseenter = () => setHighlight(req.id);
          card.onmouseleave = () => { if (state.highlightedReqId === req.id) setHighlight(null); };
          card.querySelector(".status-sel").onchange = (e) => {
            req.status = e.target.value;
            req.marker = req.status === "missing" ? "To be confirmed." : null;
            syncDeliv(req);
            renderAll();
            toast(`Moved to ${statusLabel(req.status)}`);
          };
          card.querySelector(".inp-title").oninput = (e) => { req.title = e.target.value; syncDeliv(req); renderDeliverables(); };
          card.querySelector(".inp-detail").oninput = (e) => { req.detail = e.target.value; };
          card.querySelector(".btn-del").onclick = () => {
            state.brief.requirements = state.brief.requirements.filter((r) => r.id !== req.id);
            state.brief.deliverables = state.brief.deliverables.filter((d) => d.source_req_id !== req.id);
            renderAll();
          };
          card.querySelectorAll(".ev-chip").forEach((c) => c.onclick = () => {
            setHighlight(req.id);
            const mark = $("annotated-source").querySelector(`[data-req="${req.id}"]`);
            if (mark) mark.scrollIntoView({ behavior: "smooth", block: "center" });
          });
          box.appendChild(card);
        });
      }

      function renderDeliverables() {
        const b = state.brief;
        const held = b.counts.unclear + b.counts.missing;
        const notice = $("deliverables-notice");
        if (held > 0) {
          notice.className = "rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 px-4 py-3 text-xs leading-relaxed";
          notice.innerHTML = `<strong>Evidence-only checklist:</strong> Showing only confirmed deliverables. <strong>${held}</strong> unclear/missing item(s) are intentionally held back until confirmed with the client.`;
        } else {
          notice.className = "rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 px-4 py-3 text-xs";
          notice.innerHTML = `<strong>All clear:</strong> No unclear or missing requirements remain outside this checklist.`;
        }
        $("deliverables-progress").textContent = `${b.deliverables.filter((d) => d.checked).length} of ${b.deliverables.length} confirmed deliverable(s) checked`;
        const ul = $("deliverables-list");
        ul.innerHTML = "";
        if (!b.deliverables.length) {
          ul.innerHTML = `<li class="rounded-xl border border-dashed border-[var(--border)] p-8 text-center text-xs text-[var(--muted-foreground)]">No confirmed deliverables yet.</li>`;
          return;
        }
        b.deliverables.forEach((d) => {
          const li = document.createElement("li");
          li.className = "flex items-start gap-3 bg-[var(--card)] border border-[var(--border)] rounded-xl p-3.5";
          li.innerHTML = `
            <input type="checkbox" ${d.checked ? "checked" : ""} class="mt-0.5 accent-[#1b6041] w-4 h-4 cursor-pointer" />
            <div class="flex-1">
              <div class="text-sm font-semibold ${d.checked ? "line-through text-[var(--muted-foreground)]" : "text-[var(--foreground)]"}">${esc(d.title)}</div>
              <div class="text-xs text-[var(--muted-foreground)]">${esc(d.category)}${d.evidence_summary ? ` · Source: ${esc(d.evidence_summary)}` : ""}</div>
            </div>
          `;
          li.querySelector("input").onchange = (e) => { d.checked = e.target.checked; renderDeliverables(); };
          ul.appendChild(li);
        });
      }

      function renderQuestions() {
        const b = state.brief;
        const open = b.questions.filter((q) => !q.answered).length;
        $("questions-progress").textContent = `${open} open · ${b.questions.length - open} confirmed`;
        const box = $("questions-list");
        box.innerHTML = "";
        b.questions.forEach((q) => {
          const pCls = q.priority === "high" ? "bg-rose-500/15 text-rose-700 dark:text-rose-300" : q.priority === "medium" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300" : "bg-slate-500/15 text-slate-600 dark:text-slate-300";
          const card = document.createElement("div");
          card.className = `rounded-xl border p-4 space-y-3 ${q.answered ? "bg-emerald-500/10 border-emerald-500/35" : q.unsure_mode ? "bg-amber-500/10 border-amber-500/35" : "bg-[var(--card)] border-[var(--border)]"}`;
          card.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold uppercase px-2 py-0.5 rounded ${pCls}">${esc(q.priority)}</span>
                <span class="text-xs font-semibold text-[var(--muted-foreground)]">${esc(q.category)}</span>
                ${q.is_followup ? `<span class="font-mono text-xs px-1.5 py-0.5 rounded bg-[#c95414]/15 text-[#c95414]">AI Follow-Up</span>` : ""}
                ${q.unsure_mode ? `<span class="text-xs font-semibold text-amber-700 dark:text-amber-300">· Client asked for recommendation</span>` : q.answered_by === "client" ? `<span class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">· Answered by Client</span>` : ""}
              </div>
              <div class="flex items-center gap-2.5">
                <button type="button" class="btn-q-chat text-xs font-semibold text-[var(--muted-foreground)] hover:text-[#c95414] cursor-pointer">💬 Chat</button>
                <button type="button" class="btn-ask-guide text-xs font-semibold text-[#c95414] hover:underline cursor-pointer">Ask via Guide →</button>
              </div>
            </div>
            <div class="space-y-1">
              <p class="text-sm font-medium text-[var(--foreground)] leading-relaxed">${esc(q.question)}</p>
              <p class="text-xs text-[var(--muted-foreground)]">Why we ask: ${esc(q.why_asking)}</p>
            </div>
            <!-- Tap-to-Select Quick Option Chips -->
            <div class="flex flex-wrap gap-1.5">
              ${q.options.map((o) => {
                const active = q.selected_options.includes(o.id);
                return `<button type="button" data-oid="${esc(o.id)}" class="q-chip text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer transition inline-flex items-center gap-1.5 ${active ? "border-[#c95414] bg-[#c95414]/15 text-[var(--foreground)] font-semibold" : "border-[var(--border)] bg-[var(--background)] hover:border-[#c95414] text-[var(--foreground)]"}">
                  <span>${esc(o.label)}</span>
                  ${o.recommended ? `<span class="font-mono text-xs px-1.5 rounded bg-[#c95414] text-white leading-4">AI</span>` : ""}
                </button>`;
              }).join("")}
              <button type="button" class="q-unsure text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer transition ${q.unsure_mode ? "border-amber-600 bg-amber-500/20 font-semibold text-amber-900 dark:text-amber-200" : "border-dashed border-[var(--border)] hover:border-amber-600 text-[var(--muted-foreground)]"}">
                Not sure (TBC)
              </button>
            </div>
            <div class="flex flex-wrap gap-2">
              <input type="text" value="${esc(q.custom_note || (q.answered && !q.selected_options.length ? q.client_answer : ""))}" placeholder="Optional custom reply or reference link..." class="ans-inp flex-1 min-w-[180px] rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs text-[var(--foreground)]" />
              <button type="button" class="btn-promote px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--background)] hover:border-[#c95414] text-xs font-semibold cursor-pointer">${q.answered ? "Update Reply" : "Confirm Reply"}</button>
            </div>
          `;
          const inp = card.querySelector(".ans-inp");
          card.querySelectorAll(".q-chip").forEach((chip) => {
            chip.onclick = () => {
              const oid = chip.dataset.oid;
              if (q.input_type === "multi") {
                const next = new Set(q.selected_options || []);
                next.has(oid) ? next.delete(oid) : next.add(oid);
                applyAnswerToQuestion(q, { selectedIds: [...next], unsure: false, custom: inp.value, actor: "team" });
              } else {
                applyAnswerToQuestion(q, { selectedIds: [oid], unsure: false, custom: inp.value, actor: "team" });
              }
              renderAll();
              if (!$("message-preview-card").classList.contains("hidden")) $("message-textarea").value = renderClientMessage(state.channel);
              toast("Option saved & Brief Clarity updated!");
            };
          });
          card.querySelector(".q-unsure").onclick = () => {
            applyAnswerToQuestion(q, { selectedIds: [], unsure: true, custom: inp.value, actor: "team" });
            renderAll();
            toast("Marked as “To be confirmed” (no assumptions made).");
          };
          card.querySelector(".btn-promote").onclick = () => {
            const customVal = inp.value.trim();
            if (!customVal && !q.selected_options.length) { toast("Tap an option or type a reply first."); return; }
            applyAnswerToQuestion(q, { selectedIds: q.selected_options, unsure: false, custom: customVal, actor: "team" });
            renderAll();
            if (!$("message-preview-card").classList.contains("hidden")) $("message-textarea").value = renderClientMessage(state.channel);
            toast("Reply saved & promoted to Confirmed!");
          };
          card.querySelector(".btn-q-chat").onclick = () => openDirectChatWithContext(q.category, q.question);
          card.querySelector(".btn-ask-guide").onclick = () => {
            const guideList = getClientGuideQuestions();
            const pos = guideList.findIndex((x) => x.id === q.id);
            state.clientCardIdx = pos >= 0 ? pos : 0;
            state.clientEditingQId = q.id;
            state.clientShowSummary = false;
            switchRole("client");
          };
          box.appendChild(card);
        });
      }

      function renderBriefDoc() {
        const b = state.brief;
        $("brief-title-input").value = b.title;
        $("brief-summary-input").value = b.summary;
        $("brief-notes-input").value = b.notes;
        $("brief-doc-meta").textContent = `Clarity Score: ${b.clarity.score}/100 (${b.clarity.readiness}) · ${b.counts.confirmed} confirmed · ${b.counts.unclear} unclear · ${b.counts.missing} missing`;
        const sec = (title, items, fn, empty) => `
          <div class="space-y-2">
            <h4 class="serif-display text-lg font-medium border-b border-[var(--border)] pb-1">${esc(title)}</h4>
            ${items.length ? `<ul class="list-disc pl-5 space-y-1 text-sm">${items.map(fn).join("")}</ul>` : `<p class="text-xs italic text-[var(--muted-foreground)]">${esc(empty)}</p>`}
          </div>`;
        const bySt = (s) => b.requirements.filter((r) => r.status === s);
        $("brief-dynamic-sections").innerHTML = [
          sec("Confirmed Requirements", bySt("confirmed"), (r) => `<li><strong>[${esc(r.category)}] ${esc(r.title)}:</strong> ${esc(r.detail)}${r.evidence.length ? ` <em>(Source: ${r.evidence.map((e) => `“${esc(e.phrase)}”`).join(", ")})</em>` : ""}</li>`, "No confirmed requirements."),
          sec("Unclear / Needs Clarification", bySt("unclear"), (r) => `<li><strong>[${esc(r.category)}] ${esc(r.title)}:</strong> ${esc(r.detail)}</li>`, "No unclear wording flagged."),
          sec("Missing Decisions (To be confirmed)", bySt("missing"), (r) => `<li><strong>[${esc(r.category)}] ${esc(r.title)}</strong> <em>(To be confirmed.)</em> — ${esc(r.detail)}</li>`, "No missing decisions."),
          sec("Explicitly Out of Scope", bySt("out_of_scope"), (r) => `<li><strong>[${esc(r.category)}] ${esc(r.title)}:</strong> ${esc(r.detail)}</li>`, "No exclusions recorded."),
          sec("Supported Deliverables Checklist", b.deliverables, (d) => `<li>${d.checked ? "☑" : "☐"} <strong>${esc(d.title)}</strong> (${esc(d.category)})</li>`, "No confirmed deliverables yet."),
          sec("Guided Client Q&A Log", b.questions, (q) => `<li><strong>[${esc(q.priority.toUpperCase())}] ${esc(q.category)}:</strong> ${esc(q.question)}${q.client_answer ? ` — <em>${esc(q.client_answer)}</em>` : ""}</li>`, "No open questions.")
        ].join("");
      }

      // ---------------------------------------------------------------------
      // CLIENT GUIDE VIEW (Domino's Help-Desk Conversational UI + Card Stepper)
      // ---------------------------------------------------------------------
      function getClientGuideQuestions() {
        return state.brief.questions.filter((q) => q.included_in_link !== false);
      }

      function renderClientGuide() {
        const b = state.brief;
        const qs = getClientGuideQuestions();
        const doneCount = qs.filter((q) => q.answered || q.unsure_mode).length;
        const pct = qs.length ? Math.round((doneCount / qs.length) * 100) : 100;
        const rem = Math.max(0, qs.length - doneCount);

        $("client-brief-title").textContent = b.title;
        $("client-greeting-display").textContent = b.greeting || "";
        $("client-eta-pill").textContent = rem > 0 ? `~${Math.max(1, Math.ceil(rem * 0.35))} min left` : "All done!";
        $("client-progress-label").textContent = `${doneCount} of ${qs.length} answered`;
        $("client-progress-fill").style.width = `${pct}%`;
        $("client-exit-bar").classList.toggle("hidden", state.externalClientMode);

        // Mode buttons
        $("cmode-chat").className = `px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition ${state.clientMode === "chat" ? "bg-[#3D1C0E] text-[#FAF8F1]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;
        $("cmode-cards").className = `px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition ${state.clientMode === "cards" ? "bg-[#3D1C0E] text-[#FAF8F1]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;

        // Quick jump pills
        const pills = $("client-step-pills");
        pills.innerHTML = "";
        qs.forEach((q, idx) => {
          const pill = document.createElement("button");
          pill.type = "button";
          const isDone = q.answered || q.unsure_mode;
          const isCur = !state.clientShowSummary && (state.clientEditingQId === q.id || (state.clientMode === "cards" && idx === state.clientCardIdx));
          pill.className = `shrink-0 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer transition ${
            isCur ? "border-[#c95414] bg-[#c95414] text-white"
            : isDone ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"
            : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:border-[#c95414]"
          }`;
          pill.textContent = `${isDone ? "✓ " : ""}${q.category}`;
          pill.onclick = () => {
            state.clientShowSummary = false;
            state.clientCardIdx = idx;
            state.clientEditingQId = q.id;
            renderClientGuide();
          };
          pills.appendChild(pill);
        });

        // Summary panel vs active mode
        const allDone = qs.length > 0 && doneCount === qs.length;
        const showSum = state.clientShowSummary || (allDone && !state.clientEditingQId);
        $("client-summary-panel").classList.toggle("hidden", !showSum);
        $("client-chat-view").classList.toggle("hidden", showSum || state.clientMode !== "chat");
        $("client-cards-view").classList.toggle("hidden", showSum || state.clientMode !== "cards");

        if (showSum) {
          renderClientSummaryPanel(qs);
          return;
        }
        if (state.clientMode === "chat") {
          renderClientChatStream(qs);
        } else {
          renderClientCardStepper(qs);
        }
      }

      function buildInteractiveOptionPicker(q, onDone) {
        const wrap = document.createElement("div");
        wrap.className = "space-y-3";
        const isMulti = q.input_type === "multi";
        let localSelected = new Set(q.selected_options || []);

        const grid = document.createElement("div");
        grid.className = "grid grid-cols-1 sm:grid-cols-2 gap-2";

        q.options.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          const sel = localSelected.has(opt.id);
          btn.className = `opt-card text-left rounded-xl border p-3.5 cursor-pointer flex flex-col gap-1 ${sel ? "is-selected border-[#c95414]" : "border-[var(--border)] bg-[var(--background)]"}`;
          btn.innerHTML = `
            <div class="flex items-start justify-between gap-2 w-full">
              <span class="text-sm font-semibold text-[var(--foreground)] leading-snug">${isMulti ? (sel ? "☑ " : "☐ ") : ""}${esc(opt.label)}</span>
              ${opt.tag ? `<span class="shrink-0 font-mono text-xs font-semibold px-1.5 py-0.5 rounded-full ${opt.recommended ? "bg-[#c95414] text-white" : "bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]"}">${esc(opt.tag)}</span>` : ""}
            </div>
            <span class="text-xs text-[var(--muted-foreground)] leading-relaxed">${esc(opt.desc)}</span>
          `;
          btn.onclick = () => {
            if (isMulti) {
              localSelected.has(opt.id) ? localSelected.delete(opt.id) : localSelected.add(opt.id);
              Array.from(grid.children).forEach((el, i) => {
                const o = q.options[i];
                const nowSel = localSelected.has(o.id);
                el.classList.toggle("is-selected", nowSel);
                el.classList.toggle("border-[#c95414]", nowSel);
                el.querySelector("span").textContent = `${nowSel ? "☑ " : "☐ "}${o.label}`;
              });
              const confBtn = wrap.querySelector(".btn-confirm-multi");
              if (confBtn) confBtn.disabled = localSelected.size === 0 && !customInp.value.trim();
            } else {
              applyAnswerToQuestion(q, { selectedIds: [opt.id], unsure: false, custom: customInp.value, actor: "client" });
              onDone();
            }
          };
          grid.appendChild(btn);
        });
        wrap.appendChild(grid);

        // Helper row: Not sure + Custom input
        const extra = document.createElement("div");
        extra.className = "space-y-2 pt-1";

        const customRow = document.createElement("div");
        customRow.className = "flex flex-col sm:flex-row gap-2";
        const customInp = document.createElement("input");
        customInp.type = "text";
        customInp.value = q.custom_note || "";
        customInp.placeholder = isMulti ? "Add another feature or note (optional)..." : "Or write your own answer / paste reference link...";
        customInp.className = "flex-1 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-xs text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[#c95414]/30 focus:border-[#c95414]";
        customRow.appendChild(customInp);

        const confirmBtn = document.createElement("button");
        confirmBtn.type = "button";
        confirmBtn.className = "btn-confirm-multi px-4 py-2.5 rounded-xl bg-[#c95414] hover:bg-[#a8420c] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer transition shrink-0";
        confirmBtn.textContent = isMulti ? "Confirm Selected →" : "Use Custom Answer →";
        confirmBtn.onclick = () => {
          if (isMulti) {
            if (!localSelected.size && !customInp.value.trim()) { toast("Pick at least one option or add a note."); return; }
            applyAnswerToQuestion(q, { selectedIds: [...localSelected], unsure: false, custom: customInp.value, actor: "client" });
            onDone();
          } else {
            if (!customInp.value.trim()) { toast("Type your answer first."); return; }
            applyAnswerToQuestion(q, { selectedIds: [], unsure: false, custom: customInp.value, actor: "client" });
            onDone();
          }
        };
        customRow.appendChild(confirmBtn);
        extra.appendChild(customRow);

        if (q.allow_unsure) {
          const unsureBtn = document.createElement("button");
          unsureBtn.type = "button";
          unsureBtn.className = `opt-card is-unsure w-full sm:w-auto px-3.5 py-2 rounded-xl border border-dashed text-xs font-semibold cursor-pointer ${q.unsure_mode ? "is-selected border-amber-600 text-amber-800 dark:text-amber-200" : "border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;
          unsureBtn.textContent = `🤔 ${q.unsure_label || "Not sure yet — recommend for me"}`;
          unsureBtn.onclick = () => {
            applyAnswerToQuestion(q, { selectedIds: [], unsure: true, custom: customInp.value, actor: "client" });
            onDone();
          };
          extra.appendChild(unsureBtn);
        }

        const escalateBtn = document.createElement("button");
        escalateBtn.type = "button";
        escalateBtn.className = "client-escalate-btn text-xs font-semibold text-[#c95414] hover:underline inline-flex items-center gap-1 pt-0.5 cursor-pointer";
        escalateBtn.innerHTML = `<span aria-hidden="true">💬</span><span>Confused or none of these fit? Ask the team directly</span>`;
        escalateBtn.onclick = () => openDirectChatWithContext(q.category, q.question);
        extra.appendChild(escalateBtn);

        wrap.appendChild(extra);
        return wrap;
      }

      function getReactionForQuestion(q) {
        if (q.unsure_mode) return "No problem at all! We’ll keep that open and bring a smart recommendation to our quick review.";
        const chosen = q.options.find((o) => q.selected_options.includes(o.id) && o.reaction);
        if (chosen) return chosen.reaction;
        return "Got it — noted cleanly in your project brief!";
      }

      function renderClientChatStream(qs) {
        const stream = $("client-chat-stream");
        stream.innerHTML = "";

        // Show all answered questions + the first unanswered (or currently editing) one!
        let activeShown = false;
        const afterAnswer = () => {
          state.clientEditingQId = null;
          renderAll();
          setTimeout(() => {
            const target = $("client-summary-panel").classList.contains("hidden")
              ? stream.lastElementChild
              : $("client-summary-panel");
            if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 80);
        };

        qs.forEach((q, idx) => {
          const isAnswered = q.answered || q.unsure_mode;
          const isEditing = state.clientEditingQId === q.id;
          const showAsActive = isEditing || (!isAnswered && !activeShown && !state.clientEditingQId);

          if (!isAnswered && !showAsActive) return;
          if (showAsActive) activeShown = true;

          // Bot Question Bubble
          const botRow = document.createElement("div");
          botRow.className = "bg-[var(--card)] border border-[var(--border)] rounded-2xl rounded-tl-sm p-4 sm:p-5 space-y-2 animate-in shadow-xs";
          botRow.innerHTML = `
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-full bg-[#3D1C0E] text-[#FAF8F1] font-mono text-xs font-bold inline-flex items-center justify-center">B</span>
                <span class="text-xs font-bold text-[var(--foreground)]">BriefReady Assistant</span>
                <span class="font-mono text-xs text-[var(--muted-foreground)]">· ${idx + 1}/${qs.length}</span>
                ${q.is_followup ? `<span class="font-mono text-xs px-1.5 py-0 rounded bg-[#c95414]/15 text-[#c95414]">Quick follow-up</span>` : ""}
              </div>
              <span class="text-xs text-[var(--muted-foreground)]">${esc(q.category)}</span>
            </div>
            <p class="serif-display text-lg text-[var(--foreground)] leading-snug">${esc(q.question)}</p>
            <p class="text-xs text-[var(--muted-foreground)]">Why we ask: ${esc(q.why_asking)}</p>
          `;

          if (showAsActive) {
            const picker = buildInteractiveOptionPicker(q, afterAnswer);
            picker.classList.add("pt-2");
            botRow.appendChild(picker);
            stream.appendChild(botRow);
          } else {
            stream.appendChild(botRow);
            // Client Reply Bubble
            const userRow = document.createElement("div");
            userRow.className = "flex justify-end animate-in";
            userRow.innerHTML = `
              <button type="button" class="btn-edit-reply max-w-[90%] text-left rounded-2xl rounded-tr-sm px-4 py-2.5 cursor-pointer transition border ${q.unsure_mode ? "bg-amber-500/15 border-amber-500/40 text-amber-900 dark:text-amber-200" : "bg-[#3D1C0E] border-[#3D1C0E] text-[#FAF8F1] hover:opacity-90"}">
                <div class="text-xs opacity-75 mb-0.5">You selected · tap to edit</div>
                <div class="text-sm font-medium">${esc(q.client_answer)}</div>
              </button>
            `;
            userRow.querySelector(".btn-edit-reply").onclick = () => {
              state.clientEditingQId = q.id;
              renderClientGuide();
            };
            stream.appendChild(userRow);

            // Instant AI Reaction Bubble
            const reaction = getReactionForQuestion(q);
            const hasRisk = q.options.some((o) => q.selected_options.includes(o.id) && o.risk_flag);
            const aiReact = document.createElement("div");
            aiReact.className = `ml-6 rounded-xl px-3.5 py-2 text-xs leading-relaxed border animate-in ${hasRisk ? "bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200" : "bg-[var(--background)] border-[var(--border)] text-[var(--muted-foreground)]"}`;
            aiReact.innerHTML = `<strong class="text-[var(--foreground)]">${hasRisk ? "Smart Tip:" : "Assistant:"}</strong> ${esc(reaction)}`;
            stream.appendChild(aiReact);
          }
        });
      }

      function renderClientCardStepper(qs) {
        const container = $("client-card-container");
        container.innerHTML = "";
        if (!qs.length) return;
        const idx = Math.max(0, Math.min(qs.length - 1, state.clientCardIdx));
        const q = qs[idx];

        const card = document.createElement("div");
        card.className = "bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm animate-in";
        card.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-xs font-semibold text-[#c95414]">Question ${idx + 1} of ${qs.length} · ${esc(q.category)}</span>
            ${q.is_followup ? `<span class="font-mono text-xs px-2 py-0.5 rounded bg-[#c95414]/15 text-[#c95414]">Follow-up</span>` : ""}
          </div>
          <div class="space-y-1">
            <h3 class="serif-display text-xl sm:text-2xl font-medium text-[var(--foreground)] leading-snug">${esc(q.question)}</h3>
            <p class="text-xs text-[var(--muted-foreground)]">Why we ask: ${esc(q.why_asking)}</p>
          </div>
        `;
        const picker = buildInteractiveOptionPicker(q, () => {
          state.clientEditingQId = null;
          const updatedQs = getClientGuideQuestions();
          const nextUn = updatedQs.findIndex((x, i) => i > idx && !x.answered && !x.unsure_mode);
          if (nextUn !== -1) state.clientCardIdx = nextUn;
          else if (idx + 1 < updatedQs.length) state.clientCardIdx = idx + 1;
          else state.clientShowSummary = true;
          renderAll();
        });
        card.appendChild(picker);

        const nav = document.createElement("div");
        nav.className = "flex items-center justify-between pt-3 border-t border-[var(--border)] text-xs";
        nav.innerHTML = `
          <button type="button" class="btn-prev px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] cursor-pointer ${idx === 0 ? "opacity-40 pointer-events-none" : ""}">← Previous</button>
          <button type="button" class="btn-skip text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer">${idx + 1 === qs.length ? "Review summary →" : "Skip for now →"}</button>
        `;
        nav.querySelector(".btn-prev").onclick = () => { state.clientCardIdx = Math.max(0, idx - 1); state.clientEditingQId = null; renderClientGuide(); };
        nav.querySelector(".btn-skip").onclick = () => {
          if (idx + 1 >= qs.length) state.clientShowSummary = true;
          else state.clientCardIdx = idx + 1;
          state.clientEditingQId = null;
          renderClientGuide();
        };
        card.appendChild(nav);
        container.appendChild(card);
      }

      function renderClientSummaryPanel(qs) {
        const body = $("client-summary-body");
        body.innerHTML = "";
        qs.forEach((q, idx) => {
          const row = document.createElement("div");
          row.className = "rounded-xl border border-[var(--border)] bg-[var(--background)] p-3.5 flex items-start justify-between gap-3";
          row.innerHTML = `
            <div class="space-y-0.5 min-w-0">
              <div class="text-xs font-semibold text-[var(--muted-foreground)]">${idx + 1}. ${esc(q.category)}</div>
              <div class="text-sm font-medium ${q.unsure_mode ? "text-amber-700 dark:text-amber-300" : "text-[var(--foreground)]"}">${esc(q.client_answer || "Skipped (To be confirmed)")}</div>
            </div>
            <button type="button" class="btn-sum-edit shrink-0 text-xs font-semibold text-[#c95414] hover:underline cursor-pointer">Edit</button>
          `;
          row.querySelector(".btn-sum-edit").onclick = () => {
            state.clientShowSummary = false;
            state.clientCardIdx = idx;
            state.clientEditingQId = q.id;
            renderClientGuide();
          };
          body.appendChild(row);
        });

        const riskBox = $("client-summary-risks");
        const alerts = detectRiskAlerts(state.brief).filter((a) => a.level !== "info");
        riskBox.innerHTML = alerts.map((a) => `
          <div class="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <strong>Heads up — ${esc(a.title)}:</strong> ${esc(a.body)}
          </div>
        `).join("");

        $("btn-client-sync-team").classList.toggle("hidden", state.externalClientMode);
      }

      // ---------------------------------------------------------------------
      // Navigation & Stage Switching
      // ---------------------------------------------------------------------
      function switchTab(tab) {
        state.activeTab = tab;
        document.querySelectorAll(".tab-btn").forEach((b) => {
          const active = b.dataset.tab === tab;
          b.className = `tab-btn px-2.5 sm:px-3 py-2.5 text-xs sm:text-sm font-semibold border-b-2 cursor-pointer inline-flex items-center gap-1 shrink-0 ${active ? "border-[#c95414] text-[var(--foreground)]" : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;
        });
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `panel-${tab}`));
        if (tab === "brief") renderBriefDoc();
      }

      function switchRole(role) {
        state.role = role;
        $("input-stage").classList.add("hidden");
        $("role-switcher").classList.toggle("hidden", state.externalClientMode);
        $("btn-reset-top").classList.toggle("hidden", state.externalClientMode);
        $("btn-export-top").classList.toggle("hidden", role === "client");
        $("workspace-stage").classList.toggle("hidden", role !== "team");
        $("client-stage").classList.toggle("hidden", role !== "client");

        $("role-team").className = `px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition ${role === "team" ? "bg-[#3D1C0E] text-[#FAF8F1]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;
        $("role-client").className = `px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition inline-flex items-center gap-1.5 ${role === "client" ? "bg-[#c95414] text-white" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;

        if (role === "client") {
          $("client-reply-code-box").classList.add("hidden");
          renderClientGuide();
        } else {
          renderAll();
        }
        if (state.chat.open && state.chat.tab === "direct") {
          if (role === "client") state.chat.unreadForClient = 0;
          else state.chat.unreadForTeam = 0;
        }
        updateTourMenuItems();
        updateChatUI();
        if (state.chat.open && state.chat.tab === "ai") seedAiGreetingIfEmpty();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      function runAnalyze() {
        const text = $("request-input").value.trim();
        $("input-error").classList.add("hidden");
        if (!text) {
          $("input-error").textContent = "Please paste a client request (or pick a sample above) first.";
          $("input-error").classList.remove("hidden");
          return;
        }
        state.externalClientMode = false;
        state.brief = analyzeRequest(text);
        state.activeFilter = "all";
        state.clientShowSummary = false;
        state.clientEditingQId = null;
        state.clientCardIdx = 0;
        state.chat.directMessages = [];
        state.chat.aiMessages = [];
        state.chat.topic = "General";
        state.chat.topicQuestion = "";
        state.chat.resolved = false;
        state.chat.unreadForTeam = 0;
        state.chat.unreadForClient = 0;
        $("message-preview-card").classList.add("hidden");
        $("share-box").classList.add("hidden");
        switchTab("connect");
        switchRole("team");
      }

      function showInput(keep) {
        state.role = "team";
        $("workspace-stage").classList.add("hidden");
        $("client-stage").classList.add("hidden");
        $("role-switcher").classList.add("hidden");
        $("input-stage").classList.remove("hidden");
        $("btn-reset-top").classList.add("hidden");
        $("btn-export-top").classList.add("hidden");
        if (!keep) $("request-input").value = "";
        $("char-counter").textContent = `${$("request-input").value.length.toLocaleString()} / 15,000`;
        updateTourMenuItems();
        updateChatUI();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      // ---------------------------------------------------------------------
      // Import Share Code / Reply Code / URL Hash
      // ---------------------------------------------------------------------
      function processIncomingCode(raw) {
        let s = raw.trim();
        if (!s) return { ok: false, error: "Paste a share code or link first." };

        const qMatch = s.match(/BRQ-[A-Za-z0-9\-_]+/);
        const aMatch = s.match(/BRA-[A-Za-z0-9\-_]+/);

        if (aMatch) {
          try {
            const payload = decodePayload(aMatch[0].slice(4));
            if (!Array.isArray(payload.a)) throw new Error("Invalid format");
            if (!state.brief) {
              return { ok: false, error: "Open or analyze the matching project brief first, then import this client reply code." };
            }
            applyReplyPayload(payload);
            return { ok: true, kind: "reply" };
          } catch (err) {
            return { ok: false, error: "Could not read that reply code. Make sure the full BRA-... text was copied." };
          }
        }

        if (qMatch) {
          try {
            const payload = decodePayload(qMatch[0].slice(4));
            if (!Array.isArray(payload.q)) throw new Error("Invalid format");
            state.brief = {
              title: payload.t || "Project Brief",
              summary: "",
              original_text: payload.o || "",
              domain: payload.d || "general",
              currency: payload.c || "INR",
              greeting: payload.g || "Hi! Please tap the best options below.",
              notes: "",
              counts: { confirmed: 0, unclear: 0, missing: 0, out_of_scope: 0 },
              initial_score: 0,
              clarity: { score: 0, readiness: "Needs Discovery", readiness_note: "", penalty: 0, breakdown: [] },
              requirements: [],
              deliverables: [],
              questions: payload.q.map((q) => ({
                ...q,
                selected_options: [],
                unsure_mode: false,
                custom_note: "",
                answered: false,
                client_answer: "",
                included_in_link: true
              })),
              activity: []
            };
            state.externalClientMode = true;
            state.role = "client";
            state.clientShowSummary = false;
            state.clientEditingQId = null;
            state.clientCardIdx = 0;
            state.chat.directMessages = [];
            state.chat.aiMessages = [];
            state.chat.topic = "General";
            state.chat.topicQuestion = "";
            state.chat.resolved = false;
            state.chat.unreadForTeam = 0;
            state.chat.unreadForClient = 0;
            $("role-switcher").classList.add("hidden");
            $("btn-reset-top").classList.add("hidden");
            $("btn-export-top").classList.add("hidden");
            $("input-stage").classList.add("hidden");
            $("workspace-stage").classList.add("hidden");
            $("client-stage").classList.remove("hidden");
            renderClientGuide();
            updateTourMenuItems();
            updateChatUI();
            return { ok: true, kind: "guide" };
          } catch (err) {
            return { ok: false, error: "Could not read that client guide code. Make sure the full BRQ-... text was copied." };
          }
        }

        return { ok: false, error: "No valid BRQ-... guide code or BRA-... reply code found." };
      }

      function applyReplyPayload(payload) {
        const b = state.brief;
        let updated = 0;
        payload.a.forEach((ans) => {
          let q = b.questions.find((x) => x.id === ans.id || (x.category === ans.category && x.question === ans.question));
          if (!q && ans.is_followup) {
            q = {
              id: ans.id, priority: "medium", category: ans.category, question: ans.question,
              why_asking: "Follow-up answered by client", risk_if_skipped: "", input_type: "single",
              options: [], selected_options: ans.selected_options || [], unsure_mode: !!ans.unsure_mode,
              custom_note: ans.custom_note || "", source_req_id: ans.source_req_id,
              answered: !ans.unsure_mode, answered_by: "client", answered_at: nowTime(),
              client_answer: ans.client_answer, included_in_link: true, is_followup: true
            };
            b.questions.push(q);
            updated++;
            return;
          }
          if (q) {
            applyAnswerToQuestion(q, {
              selectedIds: ans.selected_options || [],
              unsure: !!ans.unsure_mode,
              custom: ans.custom_note || (!ans.selected_options?.length ? ans.client_answer : ""),
              actor: "client"
            });
            updated++;
          }
        });

        let chatImported = 0;
        if (Array.isArray(payload.c) && payload.c.length) {
          const seenIds = new Set(state.chat.directMessages.map((m) => m.id));
          payload.c.forEach((m) => {
            if (m && m.text && !seenIds.has(m.id)) {
              state.chat.directMessages.push({
                id: m.id || `imp-${++state.customSeq}`,
                sender: m.sender === "team" ? "team" : m.sender === "system" ? "system" : "client",
                text: String(m.text),
                topic: m.topic || "General",
                topicQuestion: m.topicQuestion || "",
                time: m.time || nowTime()
              });
              seenIds.add(m.id);
              if (m.sender === "client") chatImported++;
            }
          });
          if (chatImported > 0) {
            state.chat.resolved = false;
            state.chat.unreadForTeam += chatImported;
            logActivity("client", `Sent ${chatImported} direct chat message(s) bundled inside the Reply Code.`);
          }
        }

        logActivity("client", `Imported ${updated} guided answer(s) via Reply Code — Brief Clarity recalculated!`);
        switchTab("connect");
        switchRole("team");
        toast(chatImported > 0
          ? `Applied ${updated} answer(s) + ${chatImported} client chat message(s)!`
          : `Applied ${updated} client answer(s)! Clarity score updated.`);
      }

      // ---------------------------------------------------------------------
      // Wire Events
      // ---------------------------------------------------------------------
      SAMPLES.forEach((s) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = s.label;
        btn.className = "px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--background)] hover:border-[#c95414] hover:text-[#c95414] text-xs font-medium cursor-pointer transition";
        btn.onclick = () => {
          $("request-input").value = s.text;
          $("char-counter").textContent = `${s.text.length.toLocaleString()} / 15,000`;
          $("input-error").classList.add("hidden");
        };
        $("sample-list").appendChild(btn);
      });

      $("request-input").oninput = () => { $("char-counter").textContent = `${$("request-input").value.length.toLocaleString()} / 15,000`; };
      $("request-input").onkeydown = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") runAnalyze(); };
      $("btn-analyze").onclick = runAnalyze;
      $("brand-home").onclick = () => { if (!state.externalClientMode) showInput(true); };
      $("btn-edit-original").onclick = () => showInput(true);
      $("btn-reset-top").onclick = () => showInput(false);
      $("btn-export-top").onclick = () => { switchRole("team"); switchTab("brief"); };

      $("role-team").onclick = () => switchRole("team");
      $("role-client").onclick = () => { state.clientEditingQId = null; state.clientShowSummary = false; switchRole("client"); };
      $("btn-back-to-team").onclick = () => switchRole("team");
      $("risk-badge-top").onclick = () => switchTab("connect");

      $("btn-sidebar-launch-client").onclick = () => switchRole("client");
      $("btn-launch-client-main").onclick = () => { state.clientEditingQId = null; state.clientShowSummary = false; switchRole("client"); };
      $("btn-sidebar-open-connect").onclick = () => { switchTab("connect"); $("share-box").classList.remove("hidden"); renderShareOutput(); };

      $("btn-generate-share-link").onclick = () => {
        $("share-box").classList.remove("hidden");
        renderShareOutput();
        $("share-box").scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
      $("btn-close-share").onclick = () => $("share-box").classList.add("hidden");
      $("btn-copy-share").onclick = () => copyText($("share-output").value, "Copied share message!");
      document.querySelectorAll(".share-ch-btn").forEach((b) => {
        b.onclick = () => {
          state.shareChannel = b.dataset.shareCh;
          document.querySelectorAll(".share-ch-btn").forEach((x) => {
            const act = x === b;
            x.className = `share-ch-btn px-2.5 py-1 text-xs font-semibold cursor-pointer ${act ? "bg-[var(--foreground)] text-[var(--background)]" : "bg-[var(--card)] text-[var(--muted-foreground)]"}`;
          });
          renderShareOutput();
        };
      });

      $("client-greeting-input").oninput = (e) => {
        state.brief.greeting = e.target.value;
        if (!$("share-box").classList.contains("hidden")) renderShareOutput();
      };

      // Import modal
      const openImport = () => { $("import-error").classList.add("hidden"); $("import-code-input").value = ""; $("import-modal").classList.remove("hidden"); };
      const closeImport = () => $("import-modal").classList.add("hidden");
      $("btn-open-import-home").onclick = openImport;
      $("btn-open-import-modal").onclick = openImport;
      $("btn-close-import-modal").onclick = closeImport;
      $("btn-cancel-import").onclick = closeImport;
      $("btn-submit-import").onclick = () => {
        const res = processIncomingCode($("import-code-input").value);
        if (!res.ok) {
          $("import-error").textContent = res.error;
          $("import-error").classList.remove("hidden");
          return;
        }
        closeImport();
      };

      // Client guide mode toggles
      $("cmode-chat").onclick = () => { state.clientMode = "chat"; state.clientShowSummary = false; renderClientGuide(); };
      $("cmode-cards").onclick = () => {
        state.clientMode = "cards";
        state.clientShowSummary = false;
        state.clientEditingQId = null;
        const firstOpen = getClientGuideQuestions().findIndex((q) => !q.answered && !q.unsure_mode);
        if (firstOpen !== -1) state.clientCardIdx = firstOpen;
        renderClientGuide();
      };
      $("btn-client-keep-editing").onclick = () => { state.clientShowSummary = false; state.clientCardIdx = 0; renderClientGuide(); };

      $("btn-client-sync-team").onclick = () => {
        logActivity("client", "Client confirmed summary & synced answers directly to Team View.");
        switchTab("connect");
        switchRole("team");
        toast("Answers synced! Brief Clarity & Deliverables updated.");
      };
      $("btn-client-copy-code").onclick = () => {
        const code = buildClientReplyCode();
        $("client-reply-code-text").value = code;
        $("client-reply-code-box").classList.remove("hidden");
        copyText(code, "Reply code copied! Send it back to your team.");
      };
      $("btn-client-copy-wa").onclick = () => copyText(renderClientWhatsAppSummary(), "WhatsApp summary copied!");

      document.querySelectorAll(".tab-btn").forEach((b) => b.onclick = () => switchTab(b.dataset.tab));
      document.querySelectorAll(".legend-toggle").forEach((b) => b.onclick = () => {
        const l = b.dataset.layer;
        state.visibleLayers[l] = !state.visibleLayers[l];
        b.classList.toggle("opacity-40", !state.visibleLayers[l]);
        renderSource();
      });
      document.querySelectorAll(".filter-pill").forEach((b) => b.onclick = () => {
        state.activeFilter = b.dataset.filter;
        document.querySelectorAll(".filter-pill").forEach((p) => {
          const act = p === b;
          p.className = `filter-pill px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${act ? "border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)]" : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)]"}`;
        });
        renderRequirements();
      });

      $("btn-toggle-add-req").onclick = () => $("add-req-form").classList.toggle("hidden");
      $("btn-cancel-add-req").onclick = () => $("add-req-form").classList.add("hidden");
      $("add-req-form").onsubmit = (e) => {
        e.preventDefault();
        const title = $("new-req-title").value.trim();
        if (!title) return;
        const st = $("new-req-status").value;
        const cat = $("new-req-category").value.trim() || "Features";
        const req = {
          id: `req-c-${++state.customSeq}`,
          status: st,
          category: cat,
          title,
          detail: $("new-req-detail").value.trim() || "Added manually during review.",
          evidence: [],
          priority: st === "confirmed" ? "medium" : "high",
          question: st === "missing" || st === "unclear" ? `How should we handle “${title}”?` : null,
          marker: st === "missing" ? "To be confirmed." : null
        };
        state.brief.requirements.unshift(req);
        syncDeliv(req);
        if (req.question) {
          const meta = buildGuidedQuestionMeta(req, { text: state.brief.original_text, domain: state.brief.domain, currency: state.brief.currency, confirmedFeatures: [] });
          state.brief.questions.push({
            id: `q-c-${++state.customSeq}`, priority: req.priority, category: req.category, question: req.question,
            why_asking: meta.why_asking, risk_if_skipped: meta.risk_if_skipped, input_type: "single",
            allow_custom: true, allow_unsure: true, unsure_label: meta.unsure_label, options: meta.options,
            selected_options: [], unsure_mode: false, custom_note: "", source_req_id: req.id, source_status: st,
            evidence_phrases: [], answered: false, answered_by: null, client_answer: "", included_in_link: true
          });
        }
        e.target.reset();
        $("add-req-form").classList.add("hidden");
        renderAll();
        toast("Requirement added");
      };

      // Add Smart Custom Question
      $("btn-toggle-add-q").onclick = () => $("add-q-form").classList.toggle("hidden");
      $("btn-cancel-add-q").onclick = () => $("add-q-form").classList.add("hidden");
      $("add-q-form").onsubmit = (e) => {
        e.preventDefault();
        const text = $("new-q-text").value.trim();
        if (!text) return;
        const rawOpts = $("new-q-options").value.split(",").map((x) => x.trim()).filter(Boolean);
        const options = (rawOpts.length ? rawOpts : ["Yes, include in v1", "Save for Phase 2", "Not needed"]).map((lbl, i) => ({
          id: `opt-u-${++state.customSeq}`,
          label: lbl,
          desc: i === 0 ? "Recommended default option" : "Alternative choice",
          recommended: i === 0,
          tag: i === 0 ? "AI Pick" : null
        }));
        const q = {
          id: `q-u-${++state.customSeq}`,
          priority: $("new-q-priority").value,
          category: $("new-q-category").value.trim() || "Scope & Features",
          question: text,
          why_asking: $("new-q-why").value.trim() || "Aligns expectations early.",
          risk_if_skipped: "Avoids misunderstandings during development.",
          input_type: "single",
          allow_custom: true,
          allow_unsure: true,
          unsure_label: "Not sure yet — recommend for me",
          options,
          selected_options: [],
          unsure_mode: false,
          custom_note: "",
          source_req_id: null,
          source_status: "unclear",
          evidence_phrases: [],
          answered: false,
          answered_by: null,
          client_answer: "",
          included_in_link: true
        };
        state.brief.questions.unshift(q);
        logActivity("team", `Added smart guided question: “${text}”`);
        e.target.reset();
        $("add-q-form").classList.add("hidden");
        renderAll();
        toast("Smart question added to Client Guide!");
      };

      $("btn-copy-checklist").onclick = () => {
        const text = state.brief.deliverables.map((d) => `- [${d.checked ? "x" : " "}] ${d.title} (${d.category})`).join("\n");
        copyText(`${state.brief.title} — Confirmed Deliverables\n\n${text}`, "Checklist copied!");
      };
      $("btn-copy-message-open").onclick = () => {
        $("message-preview-card").classList.remove("hidden");
        $("message-textarea").value = renderClientMessage(state.channel);
      };
      $("btn-close-message").onclick = () => $("message-preview-card").classList.add("hidden");
      document.querySelectorAll(".channel-btn").forEach((b) => b.onclick = () => {
        state.channel = b.dataset.channel;
        document.querySelectorAll(".channel-btn").forEach((x) => {
          const act = x === b;
          x.className = `channel-btn px-3 py-1 text-xs font-semibold cursor-pointer ${act ? "bg-[var(--foreground)] text-[var(--background)]" : "bg-[var(--card)] text-[var(--muted-foreground)]"}`;
        });
        $("message-textarea").value = renderClientMessage(state.channel);
      });
      $("btn-copy-message").onclick = () => copyText($("message-textarea").value, "Client message copied!");

      $("brief-title-input").oninput = (e) => { state.brief.title = e.target.value; $("workspace-title").textContent = e.target.value || "Project Brief"; };
      $("brief-summary-input").oninput = (e) => { state.brief.summary = e.target.value; };
      $("brief-notes-input").oninput = (e) => { state.brief.notes = e.target.value; };
      $("btn-copy-md").onclick = () => copyText(renderMarkdown(), "Markdown brief copied!");
      $("btn-download-md").onclick = () => download(renderMarkdown(), "briefready-brief.md", "text/markdown");
      $("btn-download-json").onclick = () => download(JSON.stringify(state.brief, null, 2), "briefready-brief.json", "application/json");
      $("btn-print-brief").onclick = () => { renderBriefDoc(); window.print(); };

      $("btn-dismiss-incoming").onclick = () => { state.pendingReplyPayload = null; $("incoming-reply-banner").classList.add("hidden"); };
      $("btn-apply-incoming").onclick = () => {
        if (state.pendingReplyPayload && state.brief) {
          applyReplyPayload(state.pendingReplyPayload);
          state.pendingReplyPayload = null;
          $("incoming-reply-banner").classList.add("hidden");
        } else {
          toast("Analyze the original client message first, then click Apply Answers.");
        }
      };

      // ---------------------------------------------------------------------
      // Interactive Onboarding Spotlight Tour (? Guide)
      // ---------------------------------------------------------------------
      const TOUR_STORAGE_KEY = "briefready_tour_seen_v1";

      const TOURS = {
        landing: [
          {
            selector: "#request-input",
            title: "Paste any client message",
            body: "Drop in a messy email, WhatsApp note, or short idea. BriefReady spots what is confirmed, unclear, or missing — zero guesswork."
          },
          {
            selector: "#sample-list",
            title: "Try a ready-made sample",
            body: "New here? Click any sample chip like “Pitch Deck Example” or “Bakery Redesign” to test the entire workflow in one tap."
          },
          {
            selector: "#btn-open-import-home",
            title: "Open a shared code or reply",
            body: "Clients can paste a BRQ-… link/code here to open their guide, and teams can import BRA-… replies (including direct chat messages)."
          },
          {
            selector: "#btn-analyze",
            title: "Analyze & build your guide",
            body: "Click here to generate an evidence-linked project brief, Clarity Score, and a tap-to-answer Client Guide."
          },
          {
            selector: "#chat-fab",
            title: "Help Assistant & Direct Chatbox",
            body: "Stuck on a feature or unsure about an AI suggestion? Open Help & Chat anytime to ask the AI Helper or message the team directly."
          }
        ],
        team: [
          {
            selector: "#role-switcher",
            title: "Switch Team ↔ Client views",
            body: "Preview the exact tap-to-answer Client Guide your client sees, then hop right back to the Team Workspace anytime."
          },
          {
            selector: "#annotated-source",
            title: "Evidence-linked highlights",
            body: "Every phrase is color-coded: green confirmed, amber unclear, gray excluded. Click any highlight to jump straight to its requirement."
          },
          {
            selector: "#clarity-score",
            closest: ".rounded-xl",
            title: "Live Brief Clarity score",
            body: "Shows how ready the request is to estimate. Every answered question recalculates this score automatically."
          },
          {
            selector: "[role='tablist']",
            title: "Five focused workspace tabs",
            body: "Switch between AI Connect, Questions, Requirements, Deliverables, and the editable Brief Draft — all synced together."
          },
          {
            selector: "#btn-launch-client-main",
            tab: "connect",
            title: "Share your interactive guide",
            body: "Preview the Client Guide or generate a WhatsApp / Email invite and offline BRQ-… code with one click."
          },
          {
            selector: "#connect-chat-inbox",
            tab: "connect",
            title: "Direct Client Chatbox inbox",
            body: "When a client isn’t clear about an AI suggestion, they escalate directly to you here with the exact question topic attached."
          },
          {
            selector: "#chat-fab",
            title: "Reply live from anywhere",
            body: "Open the floating chatbox anytime to talk directly with the client, copy the transcript, or mark resolved once aligned."
          }
        ],
        client: [
          {
            selector: "#client-progress-fill",
            closest: ".rounded-2xl",
            title: "Your quick 2-minute check-in",
            body: "Track your progress and tap any topic pill to jump straight to a question — you can change any answer whenever you like."
          },
          {
            selector: "#cmode-chat",
            closest: ".inline-flex",
            title: "Chat Guide or Step Cards",
            body: "Pick Chat Guide for a friendly conversation feel, or switch to Step Cards to answer one question card at a time."
          },
          {
            selector: "#client-chat-stream",
            altSelector: "#client-card-container",
            title: "Tap smart choices — no stress",
            body: "Look for the AI Pick tag for recommended options. Not sure? Pick “Not sure yet” or type your own thought below."
          },
          {
            selector: ".client-escalate-btn",
            altSelector: "#chat-fab",
            title: "Unclear about an AI suggestion?",
            body: "Tap “Confused or none of these fit? Ask the team directly” on any question to connect straight with the team in the chatbox."
          },
          {
            selector: "#chat-fab",
            title: "AI Helper & Direct Team Chat",
            body: "Need a quick explanation of a term or want to share extra thoughts? Open Help & Chat anytime — nothing gets lost."
          }
        ]
      };

      function getTourSeen() {
        try { return localStorage.getItem(TOUR_STORAGE_KEY) === "1"; } catch { return false; }
      }
      function markTourSeen() {
        try { localStorage.setItem(TOUR_STORAGE_KEY, "1"); } catch {}
      }

      function getCurrentTourKey() {
        if (state.brief && (state.role === "client" || state.externalClientMode)) return "client";
        if (state.brief && state.role === "team") return "team";
        return "landing";
      }

      function updateTourMenuItems() {
        const hasBrief = !!state.brief;
        $("btn-start-tour-team").classList.toggle("hidden", !hasBrief || state.externalClientMode);
        $("btn-start-tour-client").classList.toggle("hidden", !hasBrief);
      }

      function closeTourMenu() {
        $("tour-menu-dropdown").classList.add("hidden");
        $("btn-tour-menu").setAttribute("aria-expanded", "false");
      }

      function isTourElVisible(el) {
        if (!el) return false;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
        return el.getClientRects().length > 0;
      }

      function resolveTourTarget(step) {
        let el = step.selector ? document.querySelector(step.selector) : null;
        if (!isTourElVisible(el) && step.altSelector) {
          el = document.querySelector(step.altSelector);
        }
        if (el && step.closest) {
          el = el.closest(step.closest) || el;
        }
        if (!isTourElVisible(el)) return null;
        return el;
      }

      function positionTourSpotlight() {
        if (!state.tour.active) return;
        const steps = TOURS[state.tour.key] || TOURS.landing;
        const step = steps[state.tour.idx];
        if (!step) return;

        const target = resolveTourTarget(step);
        const ring = $("tour-ring");
        const pop = $("tour-popover");
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const pad = 8;

        const popW = Math.min(340, vw - 24);
        pop.style.width = `${popW}px`;

        if (!target) {
          ring.style.top = `${vh / 2}px`;
          ring.style.left = `${vw / 2}px`;
          ring.style.width = "0px";
          ring.style.height = "0px";
          pop.style.top = `${Math.max(16, (vh - pop.offsetHeight) / 2)}px`;
          pop.style.left = `${Math.max(12, (vw - popW) / 2)}px`;
          return;
        }

        const r = target.getBoundingClientRect();
        const clampedTop = Math.max(4, r.top - pad);
        const clampedLeft = Math.max(4, r.left - pad);
        const clampedW = Math.min(vw - 8 - clampedLeft, Math.max(24, r.width + pad * 2));
        const clampedH = Math.min(vh - 8, Math.max(24, r.height + pad * 2));

        ring.style.top = `${clampedTop}px`;
        ring.style.left = `${clampedLeft}px`;
        ring.style.width = `${clampedW}px`;
        ring.style.height = `${Math.min(clampedH, vh - clampedTop - 4)}px`;

        const popH = pop.offsetHeight || 190;
        const spaceBelow = vh - (r.bottom + pad + 12);
        const spaceAbove = r.top - pad - 12;

        let top;
        if (spaceBelow >= popH || spaceBelow >= spaceAbove) {
          top = Math.min(vh - popH - 12, r.bottom + pad + 12);
        } else {
          top = Math.max(12, r.top - pad - popH - 12);
        }
        top = Math.max(12, Math.min(vh - popH - 12, top));

        let left = r.left + (r.width / 2) - (popW / 2);
        left = Math.max(12, Math.min(vw - popW - 12, left));

        pop.style.top = `${top}px`;
        pop.style.left = `${left}px`;
      }

      function renderTourStep() {
        const steps = TOURS[state.tour.key] || TOURS.landing;
        const idx = Math.max(0, Math.min(steps.length - 1, state.tour.idx));
        state.tour.idx = idx;
        const step = steps[idx];

        if (state.tour.key === "team" && step.tab && state.activeTab !== step.tab) {
          switchTab(step.tab);
        }
        if (state.tour.key === "client" && state.clientShowSummary) {
          state.clientShowSummary = false;
          renderClientGuide();
        }

        $("tour-step-badge").textContent = `Step ${idx + 1} of ${steps.length}`;
        $("tour-title").textContent = step.title;
        $("tour-body").textContent = step.body;
        $("btn-tour-prev").disabled = idx === 0;
        $("btn-tour-prev").classList.toggle("opacity-40", idx === 0);
        $("btn-tour-next").textContent = idx === steps.length - 1 ? "Finish ✓" : "Next →";

        const dots = $("tour-dots");
        dots.innerHTML = "";
        steps.forEach((_, i) => {
          const d = document.createElement("button");
          d.type = "button";
          d.setAttribute("aria-label", `Go to step ${i + 1}`);
          d.className = `h-2 rounded-full transition-all cursor-pointer ${i === idx ? "w-5 bg-[#c95414]" : "w-2 bg-[var(--border)] hover:bg-[#c95414]/60"}`;
          d.onclick = () => { state.tour.idx = i; renderTourStep(); };
          dots.appendChild(d);
        });

        const target = resolveTourTarget(step);
        if (target) {
          const r = target.getBoundingClientRect();
          const outOfView = r.top < 72 || r.bottom > window.innerHeight - 40;
          if (outOfView) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          setTimeout(positionTourSpotlight, outOfView ? 240 : 20);
        } else {
          positionTourSpotlight();
        }
      }

      function startTour(key) {
        closeTourMenu();
        closeWelcomeModal();
        closeChatDrawer();
        const chosen = key || getCurrentTourKey();
        if (chosen === "team" && state.brief && !state.externalClientMode) switchRole("team");
        if (chosen === "client" && state.brief) switchRole("client");
        state.tour = { active: true, key: chosen, idx: 0 };
        $("tour-layer").classList.remove("hidden");
        renderTourStep();
        setTimeout(positionTourSpotlight, 100);
      }

      function endTour(completed = false) {
        state.tour.active = false;
        $("tour-layer").classList.add("hidden");
        markTourSeen();
        if (completed) toast("You’re all set! Replay anytime from ? Guide.");
      }

      function closeWelcomeModal() {
        $("welcome-tour-modal").classList.add("hidden");
      }

      // Wire Tour events
      $("btn-tour-menu").onclick = (e) => {
        e.stopPropagation();
        updateTourMenuItems();
        const dd = $("tour-menu-dropdown");
        const willOpen = dd.classList.contains("hidden");
        dd.classList.toggle("hidden", !willOpen);
        $("btn-tour-menu").setAttribute("aria-expanded", String(willOpen));
      };
      document.addEventListener("click", (e) => {
        if (!$("tour-menu-dropdown").contains(e.target) && e.target !== $("btn-tour-menu")) {
          closeTourMenu();
        }
      });
      $("btn-start-tour-auto").onclick = () => startTour(getCurrentTourKey());
      $("btn-start-tour-team").onclick = () => startTour("team");
      $("btn-start-tour-client").onclick = () => startTour("client");
      $("btn-open-chat-from-menu").onclick = () => { closeTourMenu(); openChatDrawer(); };

      $("btn-tour-skip").onclick = () => endTour(false);
      $("btn-tour-prev").onclick = () => {
        if (state.tour.idx > 0) { state.tour.idx--; renderTourStep(); }
      };
      $("btn-tour-next").onclick = () => {
        const steps = TOURS[state.tour.key] || TOURS.landing;
        if (state.tour.idx >= steps.length - 1) endTour(true);
        else { state.tour.idx++; renderTourStep(); }
      };
      $("tour-backdrop-click").onclick = () => {
        const pop = $("tour-popover");
        pop.classList.remove("tour-popover-pulse");
        void pop.offsetWidth;
        pop.classList.add("tour-popover-pulse");
      };

      $("btn-welcome-close").onclick = () => { closeWelcomeModal(); markTourSeen(); };
      $("btn-welcome-skip").onclick = () => { closeWelcomeModal(); markTourSeen(); toast("Replay the tour anytime from ? Guide."); };
      $("btn-welcome-start-tour").onclick = () => startTour(getCurrentTourKey());

      let tourRaf = 0;
      const scheduleTourPos = () => {
        if (!state.tour.active) return;
        cancelAnimationFrame(tourRaf);
        tourRaf = requestAnimationFrame(positionTourSpotlight);
      };
      window.addEventListener("resize", scheduleTourPos);
      window.addEventListener("scroll", scheduleTourPos, true);
      document.addEventListener("keydown", (e) => {
        if (state.tour.active) {
          if (e.key === "Escape") endTour(false);
          else if (e.key === "ArrowRight") $("btn-tour-next").click();
          else if (e.key === "ArrowLeft") $("btn-tour-prev").click();
        } else if (e.key === "Escape") {
          closeTourMenu();
          if (state.chat.open) closeChatDrawer();
          if (!$("welcome-tour-modal").classList.contains("hidden")) { closeWelcomeModal(); markTourSeen(); }
        }
      });

      // ---------------------------------------------------------------------
      // AI Helper Chatbot + Direct Team <-> Client Chatbox
      // ---------------------------------------------------------------------
      function isClientPerspective() {
        return state.externalClientMode || (!!state.brief && state.role === "client");
      }

      function addAiMsg(sender, text, actions = []) {
        state.chat.aiMessages.push({
          id: `ai-${++state.customSeq}`,
          sender, // "bot" | "user"
          text,
          actions,
          time: nowTime()
        });
      }

      function seedAiGreetingIfEmpty() {
        if (state.chat.aiMessages.length) return;
        if (isClientPerspective()) {
          addAiMsg("bot",
            "Hi! I’m your BriefReady Helper. Ask me why an option has the “AI Pick” tag or how anything works. If you’re still unclear or want to share your own thoughts, tap below to connect directly with the team!",
            [{ label: "Take Client Guide Tour", action: () => startTour("client") }, { label: "Connect to Team →", primary: true, action: () => openDirectChatWithContext(state.chat.topic || "General", state.chat.topicQuestion || "") }]
          );
        } else if (state.brief) {
          addAiMsg("bot",
            "Welcome to your Team Helper! I can explain your live Clarity Score, share codes (BRQ/BRA), or Risk Radar alerts. You can also switch to Direct Client Chat to reply to escalated questions.",
            [{ label: "Tour Workspace", action: () => startTour("team") }, { label: "Open Client Chat →", primary: true, action: () => switchChatTab("direct") }]
          );
        } else {
          addAiMsg("bot",
            "Hi! New to BriefReady? I can walk you through pasting a message, trying a sample, sharing a guided Client Guide, or jumping straight into the Direct Chatbox.",
            [{ label: "Start 30s Tour", primary: true, action: () => startTour("landing") }, { label: "Try a Sample", action: () => { $("request-input").value = SAMPLES[1].text; $("char-counter").textContent = `${SAMPLES[1].text.length.toLocaleString()} / 15,000`; closeChatDrawer(); toast("Loaded Bakery Redesign sample!"); } }]
          );
        }
      }

      function generateAiHelpReply(raw) {
        const q = raw.toLowerCase();
        const b = state.brief;
        const clientSide = isClientPerspective();
        const escalateLabel = clientSide ? "Connect Directly with Team →" : "Open Client Chatbox →";
        const escalateAction = () => openDirectChatWithContext(state.chat.topic || "General", state.chat.topicQuestion || raw);

        // Explicit human / confusion / unclear thoughts escalation
        if (/(human|person|real\s*user|team|talk\s*to|connect|escalat|call|chat\s*with|confus|not\s*clear|unclear|dont\s*understand|don't\s*understand|disagree|thought|my\s*idea|custom|stuck|issue|problem|frustrat|none\s*of\s*these)/.test(q)) {
          return {
            text: clientSide
              ? "Totally fair — sometimes AI suggestions don’t capture your exact thoughts! I can connect you directly with the team right here in the chatbox so they can hear you out personally (your topic stays attached)."
              : "You can jump straight into the Direct Client Chatbox to clarify thoughts personally with your client, copy the transcript, or mark the thread resolved.",
            actions: [{ label: escalateLabel, primary: true, action: escalateAction }]
          };
        }

        // Tour / guide request
        if (/(tour|guide|walkthrough|tutorial|how\s+to\s+use|new\s+here|intro|start|help\s+me)/.test(q)) {
          return {
            text: "I can launch a quick interactive spotlight tour that highlights every key button on this page — takes about 30 seconds and you can skip anytime!",
            actions: [{ label: "Start Quick Tour →", primary: true, action: () => startTour(getCurrentTourKey()) }]
          };
        }

        // AI Pick / suggestion explanation
        if (/(ai\s*pick|recommend|suggest|why\s*did|best\s*option|which\s*option|not\s*sure)/.test(q)) {
          const domText = b ? ` For your “${b.domain}” project, ` : " ";
          return {
            text: `The “AI Pick” badge highlights the safest starting option based on your message.${domText}It’s only a suggestion — tap “Not sure yet” to ask the team to advise, or connect directly in chat if none of the choices feel right.`,
            actions: [{ label: escalateLabel, primary: true, action: escalateAction }]
          };
        }

        // Clarity score
        if (/(score|clarity|points|readiness|percent|%)/.test(q)) {
          if (!b) {
            return {
              text: "Brief Clarity (0–100) measures how complete a client request is across project type, scope, design, timeline, budget, audience, assets, goals, and hosting. Analyze a message first to see a live breakdown!",
              actions: [{ label: "Start Quick Tour", action: () => startTour("landing") }]
            };
          }
          const topMissing = (b.clarity.breakdown || []).filter((i) => i.earned < i.max).slice(0, 3).map((i) => `${i.dimension} (${i.earned}/${i.max})`).join(", ");
          return {
            text: `Your Brief Clarity is currently ${b.clarity.score}/100 (${b.clarity.readiness}).${topMissing ? ` Biggest room to boost: ${topMissing}.` : " All tracked dimensions look strong!"}${b.clarity.penalty > 0 ? ` There is a −${b.clarity.penalty} pt penalty for open vague wording.` : ""}`,
            actions: [{ label: "Open AI Connect", action: () => { if (!clientSide) { switchTab("connect"); closeChatDrawer(); } } }, { label: escalateLabel, action: escalateAction }]
          };
        }

        // Share links / BRQ / BRA codes
        if (/(share|link|code|brq|bra|sync|whatsapp|email|send|import)/.test(q)) {
          return {
            text: "BriefReady works 100% offline using compact codes: Teams share a BRQ-… guide code (or URL link) from the AI Connect tab. Clients answer and tap “Copy Reply Code” to send back a BRA-… code — which also bundles any Direct Chat messages!",
            actions: [{ label: clientSide ? "Connect Directly with Team →" : "Go to AI Connect", primary: true, action: () => { if (clientSide) escalateAction(); else { switchTab("connect"); closeChatDrawer(); } } }]
          };
        }

        // Budget / timeline / scope / risk
        if (/(budget|price|cost|money|timeline|deadline|urgent|fast|scope|risk|mismatch|alert)/.test(q)) {
          return {
            text: "If a timeline feels too tight or a budget doesn’t match the feature list, BriefReady flags it in the Misunderstanding Risk Radar so both sides can align early (for example, shipping a lean Phase 1 MVP first). Want to discuss your exact numbers directly?",
            actions: [{ label: escalateLabel, primary: true, action: escalateAction }]
          };
        }

        // Sample / demo
        if (/(sample|example|demo|test)/.test(q)) {
          return {
            text: "You can load any sample on the home screen — “Pitch Deck Example” shows how vague words get flagged, while “Bakery Redesign” and “Fitness Booking App” show rich guided follow-up questions.",
            actions: [{ label: "Tour This Page", action: () => startTour(getCurrentTourKey()) }, { label: escalateLabel, action: escalateAction }]
          };
        }

        // Friendly fallback with direct team handoff
        return {
          text: clientSide
            ? "I want to make sure you get a clear answer! I can explain how “AI Pick” options, “Not sure yet”, or sharing replies work — or connect you directly with the team in the chatbox if you’d like to talk through your thoughts."
            : "Good question! Ask me about Clarity Scores, Risk Alerts, BRQ/BRA share codes, or launching the walkthrough tour — or switch to Direct Client Chat to message your client.",
          actions: [
            { label: escalateLabel, primary: true, action: escalateAction },
            { label: "Start Quick Tour", action: () => startTour(getCurrentTourKey()) }
          ]
        };
      }

      function renderAiPane() {
        seedAiGreetingIfEmpty();
        const box = $("chat-ai-messages");
        box.innerHTML = "";
        state.chat.aiMessages.forEach((m) => {
          const wrap = document.createElement("div");
          wrap.className = `flex flex-col ${m.sender === "user" ? "items-end" : "items-start"} gap-1.5`;

          const bubble = document.createElement("div");
          bubble.className = m.sender === "user"
            ? "max-w-[88%] rounded-2xl rounded-tr-sm px-3.5 py-2 bg-[#3D1C0E] text-[#FAF8F1] leading-relaxed"
            : "max-w-[92%] rounded-2xl rounded-tl-sm px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] leading-relaxed space-y-2";
          bubble.innerHTML = `<div>${esc(m.text)}</div>`;

          if (m.actions && m.actions.length) {
            const actRow = document.createElement("div");
            actRow.className = "flex flex-wrap gap-1.5 pt-0.5";
            m.actions.forEach((a) => {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = a.primary
                ? "px-2.5 py-1 rounded-lg bg-[#c95414] hover:bg-[#a8420c] text-white text-xs font-semibold cursor-pointer transition"
                : "px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[#c95414] text-[var(--foreground)] text-xs font-semibold cursor-pointer transition";
              btn.textContent = a.label;
              btn.onclick = a.action;
              actRow.appendChild(btn);
            });
            bubble.appendChild(actRow);
          }

          const meta = document.createElement("span");
          meta.className = "text-xs text-[var(--muted-foreground)] px-1";
          meta.textContent = m.sender === "user" ? `You · ${m.time}` : `AI Helper · ${m.time}`;

          wrap.appendChild(bubble);
          wrap.appendChild(meta);
          box.appendChild(wrap);
        });
        box.scrollTop = box.scrollHeight;

        // Chips
        const chipsBox = $("chat-ai-chips");
        chipsBox.innerHTML = "";
        const clientSide = isClientPerspective();
        const chips = clientSide
          ? ["Explain AI Pick", "What if I’m not sure?", "Start quick tour", "Talk to the team →"]
          : state.brief
          ? ["Explain Clarity Score", "How do share codes work?", "Start workspace tour", "Open client chat →"]
          : ["How does this work?", "Start quick tour", "Try a sample", "Connect to team →"];

        chips.forEach((lbl) => {
          const btn = document.createElement("button");
          btn.type = "button";
          const isEsc = lbl.includes("→");
          btn.className = isEsc
            ? "px-2.5 py-1 rounded-full border border-[#c95414]/50 bg-[#c95414]/10 text-[#c95414] text-xs font-semibold cursor-pointer hover:bg-[#c95414] hover:text-white transition"
            : "px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] hover:border-[#c95414] text-[var(--foreground)] text-xs cursor-pointer transition";
          btn.textContent = lbl;
          btn.onclick = () => {
            if (isEsc) openDirectChatWithContext(state.chat.topic || "General", state.chat.topicQuestion || "");
            else handleAiSubmit(lbl);
          };
          chipsBox.appendChild(btn);
        });
      }

      function handleAiSubmit(text) {
        const clean = text.trim();
        if (!clean) return;
        addAiMsg("user", clean);
        renderAiPane();

        // Typing indicator bubble
        const box = $("chat-ai-messages");
        const typing = document.createElement("div");
        typing.className = "flex items-start";
        typing.innerHTML = `<div class="rounded-2xl rounded-tl-sm px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] inline-flex items-center gap-1"><span class="chat-typing-dot"></span><span class="chat-typing-dot"></span><span class="chat-typing-dot"></span></div>`;
        box.appendChild(typing);
        box.scrollTop = box.scrollHeight;

        setTimeout(() => {
          typing.remove();
          const reply = generateAiHelpReply(clean);
          addAiMsg("bot", reply.text, reply.actions || []);
          renderAiPane();
        }, 260);
      }

      function populateTopicSelect() {
        const sel = $("chat-topic-select");
        const prev = state.chat.topic || "General";
        const opts = [{ value: "General", label: "Topic: General / Idea" }];
        if (state.brief && Array.isArray(state.brief.questions)) {
          const seen = new Set(["General"]);
          state.brief.questions.forEach((q) => {
            if (!seen.has(q.category)) {
              seen.add(q.category);
              opts.push({ value: q.category, label: `Topic: ${q.category}` });
            }
          });
        }
        if (prev && !opts.some((o) => o.value === prev)) {
          opts.push({ value: prev, label: `Topic: ${prev}` });
        }
        sel.innerHTML = opts.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("");
        sel.value = prev;
      }

      function renderDirectPane() {
        const clientSide = isClientPerspective();
        populateTopicSelect();

        // Context banner
        const ctx = $("chat-direct-context");
        const ctxText = $("chat-context-text");
        const clrBtn = $("btn-chat-clear-topic");
        if (state.chat.resolved) {
          ctx.className = "px-3.5 py-2 border-b border-[var(--border)] bg-emerald-500/10 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2 shrink-0";
          ctxText.textContent = "Resolved ✓ — client can still message to reopen";
          clrBtn.classList.add("hidden");
        } else if (state.chat.topicQuestion) {
          ctx.className = "px-3.5 py-2 border-b border-[var(--border)] bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2 shrink-0";
          ctxText.textContent = `Re: ${state.chat.topic} — ${state.chat.topicQuestion}`;
          clrBtn.classList.remove("hidden");
        } else {
          ctx.className = "px-3.5 py-2 border-b border-[var(--border)] bg-[var(--background)] text-xs text-[var(--muted-foreground)] flex items-center justify-between gap-2 shrink-0";
          ctxText.textContent = `Topic: ${state.chat.topic || "General"} · Direct human chatbox`;
          clrBtn.classList.toggle("hidden", (state.chat.topic || "General") === "General");
        }

        // Resolve button (Team only)
        const resBtn = $("btn-chat-resolve");
        resBtn.classList.toggle("hidden", clientSide || !state.chat.directMessages.length);
        resBtn.textContent = state.chat.resolved ? "Reopen" : "Resolve";

        // Sync note
        const noteText = $("chat-sync-note-text");
        const switchBtn = $("btn-chat-switch-role");
        if (state.externalClientMode) {
          noteText.textContent = "Saved in your Reply Code (BRA-…) when you finish.";
          switchBtn.classList.add("hidden");
        } else if (state.brief) {
          noteText.textContent = clientSide
            ? "Connected live to Team View — replies sync instantly."
            : "Connected live to Client Guide — replies sync instantly.";
          switchBtn.textContent = clientSide ? "Open Team View →" : "Preview Client →";
          switchBtn.classList.remove("hidden");
        } else {
          noteText.textContent = "Analyze or open a brief to connect both sides live.";
          switchBtn.classList.add("hidden");
        }

        $("chat-direct-input").placeholder = clientSide
          ? "Share your question or thought with the team..."
          : "Reply directly to the client...";

        // Messages
        const box = $("chat-direct-messages");
        box.innerHTML = "";
        if (!state.chat.directMessages.length) {
          box.innerHTML = `
            <div class="rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)] p-4 text-center space-y-1.5 my-2">
              <div class="text-sm font-semibold text-[var(--foreground)]">${clientSide ? "Connected to the Team" : "Direct Client Chatbox"}</div>
              <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">
                ${clientSide
                  ? "Confused by an AI suggestion or have a different idea? Send a note below — a real person will read it with your question context attached."
                  : "When a client isn’t clear about an AI suggestion, their escalated messages appear right here. You can also start the conversation proactively!"}
              </p>
            </div>`;
        } else {
          state.chat.directMessages.forEach((m) => {
            if (m.sender === "system") {
              const sys = document.createElement("div");
              sys.className = "text-center text-xs text-[var(--muted-foreground)] bg-[var(--background)] border border-[var(--border)] rounded-full px-3 py-1 mx-auto max-w-[92%]";
              sys.textContent = m.text;
              box.appendChild(sys);
              return;
            }
            const isMine = (clientSide && m.sender === "client") || (!clientSide && m.sender === "team");
            const wrap = document.createElement("div");
            wrap.className = `flex flex-col ${isMine ? "items-end" : "items-start"} gap-1`;

            const bubble = document.createElement("div");
            bubble.className = isMine
              ? "max-w-[88%] rounded-2xl rounded-tr-sm px-3.5 py-2 bg-[#1b6041] text-white leading-relaxed space-y-1"
              : "max-w-[88%] rounded-2xl rounded-tl-sm px-3.5 py-2 bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] leading-relaxed space-y-1";

            const topicPill = m.topic && m.topic !== "General"
              ? `<div class="text-xs font-mono ${isMine ? "opacity-85" : "text-[#c95414]"}">${esc(m.topic)}</div>`
              : "";
            bubble.innerHTML = `${topicPill}<div>${esc(m.text)}</div>`;

            const meta = document.createElement("span");
            meta.className = "text-xs text-[var(--muted-foreground)] px-1";
            const who = m.sender === "client" ? (clientSide ? "You (Client)" : "Client") : (clientSide ? "Team" : "You (Team)");
            meta.textContent = `${who} · ${m.time}`;

            wrap.appendChild(bubble);
            wrap.appendChild(meta);
            box.appendChild(wrap);
          });
        }
        box.scrollTop = box.scrollHeight;

        // Quick replies
        const qBox = $("chat-direct-quick");
        qBox.innerHTML = "";
        const starters = clientSide
          ? ["I’m confused by the AI suggestions", "My budget/timeline is different", "Can we do a quick call?", "I have another idea"]
          : ["Happy to clarify! Which option feels closest?", "We can keep that for Phase 2", "Let’s do a quick 10-min call", "Updated the brief for you!"];

        starters.forEach((txt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "shrink-0 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] hover:border-[#1b6041] text-xs text-[var(--foreground)] cursor-pointer transition";
          btn.textContent = txt;
          btn.onclick = () => sendDirectMessage(txt);
          qBox.appendChild(btn);
        });
      }

      function sendDirectMessage(raw) {
        const text = raw.trim();
        if (!text) return;
        const clientSide = isClientPerspective();
        const sender = clientSide ? "client" : "team";

        state.chat.directMessages.push({
          id: chatId("dm"),
          sender,
          text,
          topic: state.chat.topic || "General",
          topicQuestion: state.chat.topicQuestion || "",
          time: nowTime()
        });

        if (clientSide) {
          state.chat.resolved = false;
          state.chat.unreadForTeam++;
          logActivity("client", `Direct chat (${state.chat.topic || "General"}): “${text}”`);
          if (state.chat.directMessages.filter((m) => m.sender === "client").length === 1) {
            state.chat.directMessages.push({
              id: chatId("sys"),
              sender: "system",
              text: state.externalClientMode
                ? "Saved! Copy your Reply Code (or WhatsApp summary) so the team receives this chat."
                : "Sent to Team View! Switch views to reply live right inside this chatbox.",
              time: nowTime()
            });
          }
        } else {
          state.chat.unreadForClient++;
          logActivity("team", `Replied in direct chat (${state.chat.topic || "General"}): “${text}”`);
        }

        updateChatUI();
        if (state.brief && state.role === "team" && state.activeTab === "connect") {
          renderConnectHub(detectRiskAlerts(state.brief));
        }
      }

      function updateChatUI() {
        const clientSide = isClientPerspective();
        const unread = clientSide ? state.chat.unreadForClient : state.chat.unreadForTeam;

        // FAB badge & pulse
        const fab = $("chat-fab");
        const fabBadge = $("chat-fab-badge");
        $("chat-fab-label").textContent = clientSide ? "Help & Team Chat" : "Help & Chat";
        if (unread > 0) {
          fabBadge.textContent = unread;
          fabBadge.classList.remove("hidden");
          fab.classList.add("chat-fab-unread");
        } else {
          fabBadge.classList.add("hidden");
          fab.classList.remove("chat-fab-unread");
        }

        // Drawer header + tab labels
        $("chat-drawer-title").textContent = clientSide ? "Help & Direct Team Chat" : "BriefReady Help & Client Chat";
        $("chat-drawer-subtitle").textContent = clientSide
          ? "Ask AI helper first · or talk directly with the team"
          : "AI helper · live escalations from your client";
        $("chat-direct-tab-label").textContent = clientSide ? "Direct Team Chat" : "Direct Client Chat";
        $("btn-ai-escalate-now").textContent = clientSide ? "Connect to team →" : "Open client chat →";
        $("chat-ai-handoff-hint").textContent = clientSide ? "Unclear with AI suggestions?" : "Need to clarify with client?";

        const dBadge = $("chat-direct-badge");
        if (unread > 0) {
          dBadge.textContent = unread;
          dBadge.classList.remove("hidden");
        } else {
          dBadge.classList.add("hidden");
        }

        // Active tab styling
        const aiActive = state.chat.tab === "ai";
        $("chat-tab-ai").className = `flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${aiActive ? "bg-[#3D1C0E] text-[#FAF8F1]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;
        $("chat-tab-direct").className = `flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition inline-flex items-center justify-center gap-1.5 ${!aiActive ? "bg-[#1b6041] text-white" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;
        $("chat-pane-ai").classList.toggle("hidden", !aiActive);
        $("chat-pane-direct").classList.toggle("hidden", aiActive);

        // Team Connect Inbox card
        const inboxPill = $("connect-chat-status-pill");
        const inboxPrev = $("connect-chat-preview");
        if (inboxPill && inboxPrev) {
          const nonSys = state.chat.directMessages.filter((m) => m.sender !== "system");
          const last = nonSys[nonSys.length - 1];
          if (state.chat.unreadForTeam > 0) {
            inboxPill.textContent = `${state.chat.unreadForTeam} new from client`;
            inboxPill.className = "font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-[#c95414] text-white";
          } else if (state.chat.resolved && nonSys.length) {
            inboxPill.textContent = "Resolved ✓";
            inboxPill.className = "font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30";
          } else if (nonSys.length) {
            inboxPill.textContent = `${nonSys.length} message${nonSys.length === 1 ? "" : "s"}`;
            inboxPill.className = "font-mono text-xs px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]";
          } else {
            inboxPill.textContent = "No messages yet";
            inboxPill.className = "font-mono text-xs px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]";
          }
          inboxPrev.textContent = last
            ? `${last.sender === "client" ? "Client" : "Team"}${last.topic && last.topic !== "General" ? ` (${last.topic})` : ""}: “${last.text}”`
            : "When a client isn’t clear about an AI suggestion, they connect with you directly here.";
        }

        if (state.chat.open) {
          if (aiActive) renderAiPane();
          else renderDirectPane();
        }
      }

      function switchChatTab(tab) {
        state.chat.tab = tab;
        if (tab === "direct") {
          if (isClientPerspective()) state.chat.unreadForClient = 0;
          else state.chat.unreadForTeam = 0;
        }
        updateChatUI();
        setTimeout(() => {
          const inp = tab === "ai" ? $("chat-ai-input") : $("chat-direct-input");
          if (inp && state.chat.open) inp.focus();
        }, 40);
      }

      function openChatDrawer(tab = null) {
        closeTourMenu();
        state.chat.open = true;
        $("chat-drawer").classList.remove("hidden");
        if (tab) state.chat.tab = tab;
        if (state.chat.tab === "direct") {
          if (isClientPerspective()) state.chat.unreadForClient = 0;
          else state.chat.unreadForTeam = 0;
        }
        updateChatUI();
        setTimeout(() => {
          const inp = state.chat.tab === "ai" ? $("chat-ai-input") : $("chat-direct-input");
          if (inp) inp.focus();
        }, 60);
      }

      function closeChatDrawer() {
        state.chat.open = false;
        $("chat-drawer").classList.add("hidden");
      }

      function openDirectChatWithContext(topic = "General", questionText = "") {
        const cleanTopic = (topic || "General").trim() || "General";
        const cleanQ = (questionText || "").trim();
        const changedContext = cleanQ && (state.chat.topic !== cleanTopic || state.chat.topicQuestion !== cleanQ);
        state.chat.topic = cleanTopic;
        state.chat.topicQuestion = cleanQ;
        if (changedContext) {
          state.chat.resolved = false;
          state.chat.directMessages.push({
            id: chatId("sys"),
            sender: "system",
            text: `Escalated from “${cleanTopic}” — ${isClientPerspective() ? "tell the team what’s unclear or what you have in mind." : "reply directly to help clarify this question."}`,
            time: nowTime()
          });
        }
        openChatDrawer("direct");
      }

      function buildDirectTranscript() {
        const title = state.brief ? state.brief.title : "BriefReady Project";
        const lines = [`Direct Chat Transcript — ${title}`, ""];
        const msgs = state.chat.directMessages.filter((m) => m.sender !== "system");
        if (!msgs.length) return `No direct chat messages yet for ${title}.`;
        msgs.forEach((m) => {
          const who = m.sender === "client" ? "Client" : "Team";
          const topic = m.topic && m.topic !== "General" ? ` [${m.topic}]` : "";
          lines.push(`[${m.time}] ${who}${topic}: ${m.text}`);
        });
        return lines.join("\n");
      }

      // Wire Chat events
      $("chat-fab").onclick = () => (state.chat.open ? closeChatDrawer() : openChatDrawer());
      $("btn-chat-close").onclick = closeChatDrawer;
      $("chat-tab-ai").onclick = () => switchChatTab("ai");
      $("chat-tab-direct").onclick = () => switchChatTab("direct");
      $("btn-ai-escalate-now").onclick = () => openDirectChatWithContext(state.chat.topic || "General", state.chat.topicQuestion || "");
      $("btn-connect-open-direct-chat").onclick = () => openChatDrawer("direct");
      $("btn-client-summary-chat").onclick = () => openDirectChatWithContext("General", "Summary review — I have a few questions before confirming.");

      $("chat-ai-form").onsubmit = (e) => {
        e.preventDefault();
        const val = $("chat-ai-input").value;
        $("chat-ai-input").value = "";
        handleAiSubmit(val);
      };
      $("chat-direct-form").onsubmit = (e) => {
        e.preventDefault();
        const val = $("chat-direct-input").value;
        $("chat-direct-input").value = "";
        sendDirectMessage(val);
      };
      $("chat-topic-select").onchange = (e) => {
        state.chat.topic = e.target.value;
        state.chat.topicQuestion = "";
        renderDirectPane();
      };
      $("btn-chat-clear-topic").onclick = () => {
        state.chat.topic = "General";
        state.chat.topicQuestion = "";
        renderDirectPane();
      };
      $("btn-chat-copy-transcript").onclick = () => copyText(buildDirectTranscript(), "Chat transcript copied!");
      $("btn-chat-resolve").onclick = () => {
        state.chat.resolved = !state.chat.resolved;
        state.chat.directMessages.push({
          id: chatId("sys"),
          sender: "system",
          text: state.chat.resolved ? "Team marked this discussion as Resolved ✓" : "Discussion reopened.",
          time: nowTime()
        });
        logActivity("team", state.chat.resolved ? "Marked direct client chat as Resolved." : "Reopened direct client chat.");
        updateChatUI();
        toast(state.chat.resolved ? "Chat marked Resolved!" : "Chat reopened.");
      };
      $("btn-chat-switch-role").onclick = () => {
        if (!state.brief || state.externalClientMode) return;
        const nextRole = state.role === "client" ? "team" : "client";
        switchRole(nextRole);
        openChatDrawer("direct");
      };

      // Auto-load hash if opened from a share link (#client-q=... or #client-a=...)
      function loadShareHash() {
      if (window.location.hash && window.location.hash.includes("client-q=BRQ-")) {
        const res = processIncomingCode(window.location.hash);
        return !!res.ok;
      } else if (window.location.hash && window.location.hash.includes("client-a=BRA-")) {
        const m = window.location.hash.match(/BRA-[A-Za-z0-9\-_]+/);
        if (m) {
          try {
            const p = decodePayload(m[0].slice(4));
            state.pendingReplyPayload = p;
            $("incoming-reply-text").textContent = `Found ${p.a?.length || 0} answer(s)${p.c?.length ? ` + ${p.c.length} chat message(s)` : ""} for “${p.t || "your brief"}”. Analyze the brief first or apply once loaded.`;
            $("incoming-reply-banner").classList.remove("hidden");
          } catch {}
        }
      }
        return false;
      }
      const openedViaShareLink = loadShareHash();
      // Changing only the #fragment does not reload the page, so listen for it.
      window.addEventListener("hashchange", loadShareHash);

      // Initial sync + friendly first-visit tour invitation
      updateTourMenuItems();
      updateChatUI();
      if (openedViaShareLink) {
        if (!getTourSeen()) {
          setTimeout(() => toast("Tip: Tap “? Guide” for a quick tour, or “Help & Team Chat” anytime!"), 600);
        }
      } else if (!getTourSeen()) {
        setTimeout(() => {
          if (!state.tour.active && !state.chat.open) {
            $("welcome-tour-modal").classList.remove("hidden");
          }
        }, 420);
      }
    })();
