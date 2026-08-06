/**
 * Driver Academy — course content (P6).
 * Swap lesson/quiz copy without schema changes.
 */

export type AcademyQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  /** Index into choices */
  correctIndex: number;
};

export type AcademyModule = {
  id: string;
  title: string;
  subtitle: string;
  earnMoreHint: string;
  badgeId: string;
  badgeLabel: string;
  lessons: string[];
  questions: AcademyQuestion[];
  /** Score % required to pass */
  passPercent: number;
};

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: "safety-first",
    title: "Safety first",
    subtitle: "How MitchellsCAB keeps riders and drivers safe",
    earnMoreHint: "Complete this to unlock the Safety Pro badge — riders see it on your profile.",
    badgeId: "safety_pro",
    badgeLabel: "Safety Pro",
    passPercent: 70,
    lessons: [
      "Before you go online, your ID, licence, PDP and vehicle registration must be approved.",
      "Never share a trip if you feel unsafe — use Help / support and stay in well-lit areas when waiting.",
      "Confirm the rider’s name and destination before they enter the vehicle.",
      "SafeJourney™ lets riders share live trips with trusted contacts — respect that trust.",
    ],
    questions: [
      {
        id: "s1",
        prompt: "What must be approved before you can go online?",
        choices: [
          "Only your phone number",
          "ID, licence, PDP and vehicle registration",
          "A social media profile",
          "Nothing — anyone can drive",
        ],
        correctIndex: 1,
      },
      {
        id: "s2",
        prompt: "Before a rider gets in, you should:",
        choices: [
          "Drive off immediately",
          "Confirm their name and destination",
          "Ask for their password",
          "Turn off your phone",
        ],
        correctIndex: 1,
      },
      {
        id: "s3",
        prompt: "SafeJourney™ is mainly for:",
        choices: [
          "Playing music",
          "Sharing a live trip with trusted contacts",
          "Changing fare prices",
          "Skipping document checks",
        ],
        correctIndex: 1,
      },
    ],
  },
  {
    id: "requests-earn",
    title: "Requests & earnings",
    subtitle: "How offers and your 90% work",
    earnMoreHint: "Earn the Earnings Smart badge — shows riders you understand the business.",
    badgeId: "earnings_smart",
    badgeLabel: "Earnings Smart",
    passPercent: 70,
    lessons: [
      "When you are online, nearby ride requests appear with pickup, drop-off and what you earn.",
      "You keep about 90% of the fare; the platform keeps about 10%.",
      "Accept only when you can reach the pickup safely and on time.",
      "Decline politely when you cannot take the trip — your acceptance rate still matters for reputation.",
    ],
    questions: [
      {
        id: "e1",
        prompt: "Roughly how much of the fare do you keep?",
        choices: ["10%", "50%", "90%", "100%"],
        correctIndex: 2,
      },
      {
        id: "e2",
        prompt: "A good reason to decline a request is:",
        choices: [
          "You don’t like the passenger’s name",
          "You cannot reach the pickup safely or on time",
          "You want to inflate surge",
          "You prefer cash only always",
        ],
        correctIndex: 1,
      },
      {
        id: "e3",
        prompt: "Where do you see what you will earn on a request?",
        choices: [
          "Only after the trip ends",
          "On the request card before you Accept",
          "Only in an email next week",
          "Never — fares are secret",
        ],
        correctIndex: 1,
      },
    ],
  },
  {
    id: "trip-flow",
    title: "Trip flow",
    subtitle: "Pickup → onboard → destination → complete",
    earnMoreHint: "Complete for the Trip Pro badge — riders trust clear, professional drivers.",
    badgeId: "trip_pro",
    badgeLabel: "Trip Pro",
    passPercent: 70,
    lessons: [
      "Use Google Maps or Waze from the trip screen to navigate to pickup and drop-off.",
      "Mark progress honestly: en route, arrived, passenger onboard, completed.",
      "Call or message the rider only about the trip.",
      "After the trip, help with lost items through Lost & Found when needed.",
    ],
    questions: [
      {
        id: "t1",
        prompt: "Navigation from the trip screen should open:",
        choices: ["A random website", "Google Maps or Waze", "Social media", "Nothing"],
        correctIndex: 1,
      },
      {
        id: "t2",
        prompt: "Trip status should be updated:",
        choices: [
          "Randomly",
          "Honestly as the trip progresses",
          "Only once a month",
          "Never — status doesn’t matter",
        ],
        correctIndex: 1,
      },
      {
        id: "t3",
        prompt: "If a rider leaves a bag in your car:",
        choices: [
          "Throw it away",
          "Keep it without telling anyone",
          "Use Lost & Found / support so it can be returned",
          "Sell it",
        ],
        correctIndex: 2,
      },
    ],
  },
  {
    id: "community-trust",
    title: "Community trust",
    subtitle: "MitchellsCAB is local mobility technology",
    earnMoreHint: "Earn Community Trusted — shown to riders when they match with you.",
    badgeId: "community_trusted",
    badgeLabel: "Community Trusted",
    passPercent: 70,
    lessons: [
      "MitchellsCAB starts in Mitchells Plain and grows community by community.",
      "Be on time, be polite, and keep the car clean — that is the brand.",
      "Ratings go both ways; treat every trip as someone’s important journey.",
      "Completing Academy courses can unlock bonus eligibility when demand is high.",
    ],
    questions: [
      {
        id: "c1",
        prompt: "MitchellsCAB is best described as:",
        choices: [
          "A random taxi rank",
          "A mobility technology platform for communities",
          "A grocery store",
          "A bank",
        ],
        correctIndex: 1,
      },
      {
        id: "c2",
        prompt: "What best builds rider trust?",
        choices: [
          "Being late often",
          "On-time, polite service and a clean vehicle",
          "Ignoring messages",
          "Hiding your plate number",
        ],
        correctIndex: 1,
      },
      {
        id: "c3",
        prompt: "Academy courses can help you:",
        choices: [
          "Skip document checks",
          "Unlock badges and bonus eligibility",
          "Change the law",
          "Disable ratings",
        ],
        correctIndex: 1,
      },
    ],
  },
];

export function getAcademyModule(id: string) {
  return ACADEMY_MODULES.find((m) => m.id === id) || null;
}

export function scoreQuiz(module: AcademyModule, answers: Record<string, number>) {
  let correct = 0;
  for (const q of module.questions) {
    if (answers[q.id] === q.correctIndex) correct += 1;
  }
  const percent = Math.round((correct / module.questions.length) * 100);
  return { correct, total: module.questions.length, percent, passed: percent >= module.passPercent };
}
