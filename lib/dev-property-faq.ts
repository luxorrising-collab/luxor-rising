// Buyer FAQ for foreigners buying property in Egypt (Red Sea, Luxor, Aswan), in plain English,
// answer first. From research_notes/Egypt property search terms and market/
// buyer_faq_and_articles.md (checked 10 Dec 2026). Not legal advice: where the
// sources disagree the answer says so.

export type FaqSource = { name: string; url: string };
export type FaqItem = { q: string; a: string; src: FaqSource[]; check?: boolean };
export type FaqGroup = { id: string; title: string; blurb?: string; items: FaqItem[] };

export const FAQ_CHECKED = "10 December 2026";

const GAFI: FaqSource = { name: "GAFI (Invest in Egypt), 2026", url: "https://www.investinegypt.gov.eg/PublishingImages/Lists/ContentPageDetails/AllItems/Ownership%20of%20Real%20Property%20for%20Private%20Residential%20Purposes%20by.pdf" };
const GOVUK: FaqSource = { name: "GOV.UK", url: "https://www.gov.uk/guidance/buying-property-in-egypt" };
const BAYUT: FaqSource = { name: "Bayut, 1 Dec 2026", url: "https://www.bayut.eg/mybayut/en/can-foreigners-buy-property-in-egypt-rules-costs/" };
const ENT_REG: FaqSource = { name: "Enterprise, 15 Sep 2023", url: "https://enterpriseam.com/egypt/2023/09/15/how-do-you-register-your-property-in-egypt/" };
const PWC: FaqSource = { name: "PwC tax summaries, Aug 2026", url: "https://taxsummaries.pwc.com/Egypt/Individual/Other-taxes" };

export const BUYER_FAQ: FaqGroup[] = [
  {
    id: "can-i-buy",
    title: "Can I buy?",
    blurb: "Who may own what, and where in Egypt",
    items: [
      { q: "Can foreigners buy property in Egypt?", a: "Yes. Under Law 230 of 1996 a foreigner can own a home for their own and their family's use. You cannot buy farmland or anything classed as an antiquity, and Sinai and border zones have extra rules. You only fully own it once it is registered in your name.", src: [GAFI, GOVUK] },
      { q: "Where in Egypt can foreigners buy?", a: "Almost anywhere homes are sold: Cairo, the North Coast, the Red Sea and Luxor all follow Law 230 of 1996. Hurghada and the Red Sea tourist areas have easier rules (Decree 548/2005). In Sinai, such as Sharm el-Sheikh and Dahab, foreigners usually get long use rights (usufruct) rather than full ownership. Farmland, antiquities and border zones are off limits.", src: [GAFI, BAYUT], check: true },
      { q: "How many homes can a foreigner own?", a: "Two, each up to 4,000 m², under the law as it stands. In July 2026 the government announced it would scrap the cap for buyers paying in foreign currency, but in December 2026 guides still call it a proposal. Planning a third home? Ask a lawyer first.", src: [BAYUT, { name: "Al-Ahram Weekly, 2 Jul 2026", url: "https://english.ahram.org.eg/News/571983.aspx" }], check: true },
      { q: "Are the rules different in Hurghada?", a: "Yes, easier. A 2005 decree (548/2005) treats foreigners like Egyptians for homes in Hurghada and the Red Sea tourist areas, after a security approval, and lets you resell straight away. The Sinai \"use only\" rule does not apply to Hurghada.", src: [GAFI, BAYUT] },
      { q: "Can foreigners buy property in Luxor?", a: "Yes, under the general rules: up to two homes, no farmland, no antiquities. Luxor is not on the 2005 list of tourist areas, so the normal rule applies: you cannot sell within five years unless you get an exemption. Have a lawyer check the land type before you pay.", src: [GAFI, { name: "Andersen, Jul 2025", url: "https://eg.andersen.com/can-foreigners-own-property-in-egypt/" }], check: true },
      { q: "Can I buy a house with land near the Nile in Luxor?", a: "Not on farmland: foreigners may not own agricultural land, and many houses outside town stand on land that is or was farmland, or was never registered. Building on the Nile bank is policed; a state campaign removed 1,439 encroachments by September 2026. A lawyer must confirm the land type.", src: [{ name: "Daily News Egypt, 8 Aug 2026", url: "https://www.dailynewsegypt.com/2026/08/08/egypt-intensifies-campaign-to-remove-nile-encroachments-under-national-river-management-project/" }] },
      { q: "Can I put the home in an Egyptian friend's name?", a: "Don't. A nominee to get round the rules can get the contract cancelled, and legally your friend would own your home. Companies can own property for a real business, not to dodge the home rules.", src: [GOVUK, { name: "Lex Council, Aug 2026", url: "https://lexcouncil.com/en/insights/buying-property-in-egypt-as-a-foreigner-2026-rules" }] },
    ],
  },
  {
    id: "steps",
    title: "The steps",
    blurb: "From reservation to registered title",
    items: [
      { q: "What are the steps to buy?", a: "Six: pick the home and sign a reservation; hire your own lawyer to check title, permit and debts; sign a bilingual contract; pay by bank transfer from abroad; get the security clearance; register at the Real Estate Publicity Department (Shahr El Akary). Off-plan, pay in stages tied to building work.", src: [GOVUK, ENT_REG] },
      { q: "Is it safe for a foreigner to buy property in Egypt?", a: "It can be, if you buy the paperwork as carefully as the view. Get registered title or a written plan to get it, use a lawyer who does not work for the seller, pay only by bank transfer from abroad, and pay off-plan homes in stages against what is built. Most problems buyers report come from skipping one of these.", src: [GOVUK, ENT_REG] },
      { q: "Do I need my own lawyer?", a: "Yes. Use one who does not work for the agent or developer, and agree the fee up front. Brokers must now hold a government licence (Law 21 of 2022, deadline July 2026); how well that is enforced is not known.", src: [GOVUK, { name: "Daily News Egypt, 12 Jul 2026", url: "https://www.dailynewsegypt.com/2026/07/12/goeic-property-finder-sign-agreement-to-support-real-estate-brokerage-regulation/" }] },
      { q: "What is a \"green contract\"?", a: "The nickname for a sale registered at the state registry (Shahr El Akary); Enterprise calls it the \"blue contract\". Registration is what makes you the legal owner. Most Egyptian homes change hands on unregistered contracts, so ask for registered title or a written plan to get it.", src: [ENT_REG] },
      { q: "What are \"sehat tawqi\" and \"sehha wa nafaz\"?", a: "Court steps people use when full registration is not done. Sehat tawqi only confirms the signature on your contract is real; sehha wa nafaz confirms the sale itself and is stronger. Neither is registration: treat both as second best and ask your lawyer which one you have.", src: [{ name: "Rio Times, 2026", url: "https://www.riotimesonline.com/buying-property-egypt-foreigners-2026/" }, ENT_REG], check: true },
      { q: "How long does registration take?", a: "Months. The paperwork can take about 37 days once the file is complete; the security clearance for foreigners then takes from 60 days to a year. In Red Sea tourist areas the registry should act within 10 days of a complete file, but the clearance is the slow part.", src: [ENT_REG, GAFI], check: true },
      { q: "Can I buy without travelling to Egypt?", a: "Usually, with a power of attorney (tawkeel) signed at an Egyptian consulate or before a notary and legalised. Keep it narrow: this home, buying only. Never sign a general power, which would let someone sell your home.", src: [GOVUK, ENT_REG] },
      { q: "New from a developer or resale: which is safer?", a: "A finished resale home with registered title is safest: you can see it and check the title chain. Off-plan is cheaper with payment plans, but delivery can be years late and there is no regulator for complaints yet.", src: [{ name: "Marsad Omran, Nov 2026", url: "https://marsadomran.info/en/2026/11/4557/" }] },
    ],
  },
  {
    id: "money",
    title: "Money",
    blurb: "Paying from abroad, currency, mortgages",
    items: [
      { q: "How do I pay from abroad?", a: "By bank transfer in foreign currency from outside Egypt to a bank licensed by the Central Bank. Since 26 March 2024 the registry needs proof of this before it records a foreigner's purchase. Cash does not count. Keep the bank's transfer certificate: you need it for registration, residency and resale.", src: [BAYUT, { name: "Chambers, 2024", url: "https://chambers.com/articles/egypt-enforces-strict-payment-regulations-on-real-estate-sales-to-foreigners" }] },
      { q: "Is the price in pounds, dollars or euros?", a: "Any, but the money must arrive as foreign currency. Homes priced in pounds lose euro value when the pound falls (it passed 56 to the dollar in October 2026), so the contract currency matters.", src: [BAYUT] },
      { q: "Can a foreigner get a mortgage in Egypt?", a: "Rarely. GOV.UK calls official mortgages \"extremely rare\" and non-residents find it very hard. Most buyers use developer payment plans instead.", src: [GOVUK] },
      { q: "Can I take the money out when I sell?", a: "Usually yes, if it came in through a bank: guides say buyers who paid in foreign currency from abroad can send sale money back out. Banks ask for the purchase and sale papers, proof of payment and tax receipts. Ask a lawyer before you sell.", src: [{ name: "Mondaq, 2026", url: "https://www.mondaq.com/financial-services/1836968/how-to-get-your-money-out-of-egypt-legally" }], check: true },
    ],
  },
  {
    id: "costs",
    title: "Costs and taxes",
    blurb: "Fees and taxes, buying and owning",
    items: [
      { q: "What does registration cost?", a: "The official fee goes by floor area (reportedly EGP 500 up to 100 m², EGP 2,000 above 300 m²). Survey, registry and the Lawyers' Syndicate stamp (1 %, capped at EGP 25,000) come on top: about EGP 30,000–50,000 in all in 2023, plus your lawyer.", src: [ENT_REG], check: true },
      { q: "Who pays the 2.5 % tax on a sale?", a: "Normally the seller. It is 2.5 % of the full sale price, with no deductions, due within 60 days. Check the contract says who pays.", src: [PWC, BAYUT] },
      { q: "Is there a yearly property tax on a holiday flat?", a: "Probably yes. It is 10 % of the officially assessed rental value after a cost allowance. The 2026 exemption covers only one main family home; second and holiday homes stay taxable.", src: [{ name: "Daily News Egypt, 15 Feb 2026", url: "https://www.dailynewsegypt.com/2026/02/15/only-2-million-of-egypts-55-million-properties-liable-for-tax-after-amendments-rta/" }, PWC], check: true },
      { q: "How much are compound (service) fees?", a: "It depends on the compound: ask for the last three years' bills in writing. Owners have reported roughly €600–700 a year for a one- or two-bed flat in Hurghada; prestige resorts charge much more.", src: [{ name: "Expat.com forum (older posts)", url: "https://www.expat.com/en/forum/africa/egypt/hurghada/145120-considering-buying-tiba-apartment-in-al-ahyaa-hurgada-p3.html" }], check: true },
      { q: "What do agents and lawyers charge?", a: "There is no official scale. Guides put agent commission at about 1–2.5 % of the price; agree it in writing before viewings. Lawyer fees are negotiated: ask for an itemised quote.", src: [GOVUK], check: true },
    ],
  },
  {
    id: "residency",
    title: "Residency",
    blurb: "Visas and residence through a purchase",
    items: [
      { q: "Does buying property give me residency?", a: "It can, but you apply separately. Decree 977/2023 is reported to give one year for a home worth US$50,000, three years for US$100,000 and five years for US$200,000, renewable while you own it, but only once the home is registered: off-plan homes and homes held under a court \"signature validity\" judgment don't count until then. We found no official Interior Ministry text, so confirm before you rely on it.", src: [BAYUT, { name: "Legal 500, Nov 2022", url: "https://www.legal500.com/intelligence/egypt/real-estate-and-construction/real-estate-residence" }], check: true },
      { q: "What do I need to apply?", a: "A 2022 law-firm guide lists your passport, the registered title deed, proof the full price came from abroad through an Egyptian bank, and paid property tax. Confirm the current list locally.", src: [{ name: "Legal 500, Nov 2022", url: "https://www.legal500.com/intelligence/egypt/real-estate-and-construction/real-estate-residence" }], check: true },
      { q: "Can I get citizenship by buying property?", a: "Only at a much higher price: at least US$300,000 sent from abroad, with a holding period, through a separate process the state decides case by case.", src: [BAYUT] },
    ],
  },
  {
    id: "renting",
    title: "Renting it out",
    blurb: "Licences, real returns and tax",
    items: [
      { q: "Is Airbnb legal in Hurghada and Luxor?", a: "Yes, with a licence. Since Decree 209/2025 a home offered to tourists needs a Touristic Eligibility Certificate, applied for online. Whether every single flat needs its own is still unclear.", src: [{ name: "Invest-Gate, 7 Apr 2025", url: "https://invest-gate.me/news/in-a-major-move-to-boost-egypts-tourism-sector-minister-issues-decree-regulating-holiday-home-licenses/" }, { name: "Egyptian Gazette, Nov 2025", url: "https://egyptian-gazette.com/egypt/egypt-launches-new-holiday-home-license-for-tourists" }], check: true },
      { q: "How much can I really earn from renting?", a: "Less than adverts say. Measured data for the year to October 2026: about 36 % of nights booked in Hurghada, 46 % in El Gouna and 31 % in Luxor, against the 65–90 % brokers quote. After management, fees and service charges, many owners net 2–5 % a year.", src: [{ name: "AirROI Hurghada, Oct 2026", url: "https://www.airroi.com/airbnb-data/egypt/red-sea-governorate/hurghada" }, { name: "AirROI Luxor, Oct 2026", url: "https://airroi.com/airbnb-data/egypt/luxor" }] },
      { q: "Do I pay tax on rent if I live abroad?", a: "Yes. Egypt taxes rent from Egyptian property. Half the rent is knocked off for costs, and the rest is taxed at normal personal rates. Your home country may tax it too: check its tax treaty with Egypt.", src: [{ name: "PwC, Aug 2026", url: "https://taxsummaries.pwc.com/egypt/individual/income-determination" }] },
    ],
  },
  {
    id: "risks",
    title: "Risks and checks",
    blurb: "What goes wrong and how to check",
    items: [
      { q: "What if my off-plan project is late?", a: "It happens and protection is weak: a 2026 study found contracts more than 10 years late. A draft law (October 2026) would add escrow accounts, but it is not law yet. Pay only in stages tied to what is built.", src: [{ name: "Marsad Omran, Nov 2026", url: "https://marsadomran.info/en/2026/11/4557/" }, { name: "Daily News Egypt, 4 Oct 2026", url: "https://www.dailynewsegypt.com/2026/10/04/egypt-drafts-new-real-estate-developers-law-with-escrow-accounts-buyer-protection-funds/" }] },
      { q: "How do I check the title and permits?", a: "Ask your lawyer for the full ownership chain, the building permit, a survey and zoning certificate, proof of no building violations, and paid tax and utility bills. Check the seller owns the land too.", src: [ENT_REG, GOVUK] },
      { q: "Could a developer lose its land?", a: "Yes. In the first half of 2026 the state took back more than 200 unbuilt coastal plots on the Red Sea, and projects under 20 % built face seizure. Ask how far the project is built and whether its land contract is registered.", src: [{ name: "Enterprise, 5 Oct 2026", url: "https://enterpriseam.com/egypt/2026/10/05/red-sea-hotel-developers-get-a-lifeline-as-mostakbal-misr-steps-in-with-discounted-settlement-framework/" }] },
      { q: "Is there a flood risk?", a: "Rarely, but yes near desert valleys (wadis): heavy rain flooded parts of the Red Sea coast in 2016. Ask whether the plot sits in a wadi path and whether the compound has flood channels.", src: [{ name: "Ahram Online, 2016", url: "https://english.ahram.org.eg/News/246916.aspx" }] },
      { q: "How long does it take to resell?", a: "Nobody publishes it, so plan for months or longer. Red Sea developer sales fell 13 % in the first nine months of 2026, and new homes on long payment plans compete with resales. Budget for the 2.5 % tax and an agent fee.", src: [{ name: "Daily News Egypt, 8 Nov 2026", url: "https://www.dailynewsegypt.com/2026/11/08/egypts-real-estate-sales-reach-egp-1-065trn-in-9m-2026-up-2/" }] },
    ],
  },
  {
    id: "living",
    title: "Living there",
    blurb: "Health, schools, internet and costs",
    items: [
      { q: "What is healthcare like?", a: "Fine for everyday needs; serious cases often go to larger hospitals, so get insurance that covers medical evacuation. Pharmacies outside hotels are usually cheaper.", src: [{ name: "GOV.UK travel advice", url: "https://www.gov.uk/foreign-travel-advice/egypt/health" }] },
      { q: "Are there international schools?", a: "In Hurghada and El Gouna, yes: British, American, German and international curricula are listed. We found none in Luxor. Check fees and accreditation with each school.", src: [{ name: "El Gouna", url: "https://www.elgouna.com/the-town/education/egis" }], check: true },
      { q: "Is the internet good? Are there power cuts?", a: "Internet is usually good: Ookla rated Egypt's fixed broadband the fastest in Africa in early 2026. Rolling blackouts hit in 2023–24; in 2026 the government used shop hours instead of home cuts. A backup battery is still sensible.", src: [{ name: "Enterprise, 30 Sep 2026", url: "https://enterpriseam.com/egypt/2026/09/30/how-egypt-decides-who-loses-power-when-gas-runs-short/" }] },
      { q: "Is living there cheap?", a: "Everyday costs in pounds are low for someone earning euros, but prices rise fast (urban inflation 12.7 % in October 2026), and compound fees, imports, private schools and healthcare are closer to European prices.", src: [{ name: "Enterprise, 10 Nov 2026", url: "https://enterpriseam.com/egypt/2026/11/10/egypts-urban-inflation-slowed-to-12-7-in-october-despite-non-food-momentum/" }] },
    ],
  },
  {
    id: "selling",
    title: "Selling and inheritance",
    blurb: "Resale, wills and inheritance",
    items: [
      { q: "When can I sell?", a: "In Hurghada and other Red Sea tourist areas, straight away. Elsewhere, including Luxor, the law bars a sale within five years unless you get an exemption. You will need registered title, tax receipts and your original transfer proof.", src: [GAFI] },
      { q: "Should I make an Egyptian will?", a: "Most lawyers say yes if you own property in Egypt. A will made in Egypt can say which law applies to your estate, which matters most for non-Muslims, and it can speed things up for your heirs. A will from home may need translating and legalising first.", src: [{ name: "Mondaq, 2025", url: "https://www.mondaq.com/wills-intestacy-estate-planning/1580748/inheritance-law-in-egypt-rights-and-obligations" }], check: true },
      { q: "What happens to my property when I die?", a: "Egypt has no inheritance tax, but which country's law applies is disputed: some lawyers say your nationality's law, others say Egyptian law for property in Egypt. Most advise making an Egyptian will. Ask a lawyer.", src: [PWC, { name: "Andersen", url: "https://eg.andersen.com/inheritance-law-in-egypt/" }], check: true },
    ],
  },
];
