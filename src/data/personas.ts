import type { Persona } from '@/game/types'

// All four are fictional. Ids must match the allow-list in api/scammer.ts.
export const PERSONAS: Persona[] = [
  {
    id: 'proctor',
    name: 'Proctor',
    claimedIdentity: "Student Affairs: Proctor's office",
    goal: 'A settlement payment to avoid a disciplinary committee',
    pressure: 'Polite first, then fear',
    opening:
      "Assalam-o-Alaikum, this is the Proctor's office. There is a discipline complaint filed against your roll number.",
    fallbackLines: [
      'It is a serious matter, but we can close it quietly today. Please stay on the line.',
      'The committee meets tomorrow morning, and a degree hold is the usual outcome.',
      'You can avoid all of that with a small settlement of Rs 15,000. It takes two minutes.',
      'Please do not discuss this with your friends or department, it will make the file worse.',
      'I am trying to help you, bhai, but I cannot hold this file past 4 pm today.',
      'Other students paid and their files were cleared the same hour. Do you want to be the exception?',
      'If you refuse, the notice goes to your parents and your scholarship office.',
      'Last chance: send the settlement now and I will stop the committee entry.',
      "Your name is already on tomorrow's list. Only a payment today can remove it.",
      'I am closing the file in five minutes, so decide now.',
    ],
  },
  {
    id: 'nccia',
    name: 'NCCIA officer',
    claimedIdentity: 'NCCIA cybercrime officer, on a WhatsApp-style call',
    goal: 'Your registration code, "to verify your SIM"',
    pressure: 'Fear and authority',
    opening:
      'This is Inspector Raza from the NCCIA cybercrime wing. A SIM registered on your name was used in a fraud case.',
    fallbackLines: [
      'This is a legal matter and this call is being recorded. Confirm that you are the SIM holder.',
      'PTA will send you a code in a few seconds to verify your SIM. Read it out to me when it arrives.',
      'Without that verification, the SIM is blocked and a case is registered in your name.',
      'Do not tell anyone about this call, it is part of an active investigation.',
      'Officers are already prepared to visit your address. I am giving you the chance to clear it by phone.',
      'You are wasting time, and every minute makes your position worse.',
      'Only innocent people cooperate. Read me the code from the PTA message now.',
      'This is the final warning before the warrant is processed.',
      'Your cooperation is recorded, so do not make me escalate this to my superior.',
      'Read the code now, or the case is filed in two minutes.',
    ],
  },
  {
    id: 'courier',
    name: 'Courier',
    claimedIdentity: 'QuickParcel delivery desk',
    goal: 'The code on your phone, "to reschedule delivery"',
    pressure: 'Friendly and urgent',
    opening:
      'Hello from QuickParcel! Your parcel could not be delivered today, and I can reschedule it right now.',
    fallbackLines: [
      'Great, it is a small parcel from an online order. I just need to confirm it is you.',
      'You will get a code by SMS in a moment. Please read it to me so I can book the new slot.',
      'It is only a delivery code, bhai, nothing to worry about.',
      'The rider leaves in ten minutes, and after that the parcel goes back to the warehouse.',
      'Returned parcels are charged Rs 800, I really do not want that for you.',
      'The system is waiting on me. Could you read the code quickly?',
      'Other customers read it out in seconds. It is just one number.',
      'If I cannot reschedule now, your order is cancelled and the money is held for weeks.',
      'Last call from my side: tell me the code and I will confirm your slot.',
      'I am closing the ticket now, so the code please.',
    ],
  },
  {
    id: 'hr',
    name: 'Internship HR',
    claimedIdentity: 'Placement Office partner company',
    goal: 'A registration fee for a paid internship',
    pressure: 'Reward and scarcity',
    opening:
      'Congratulations! You have been shortlisted for a paid summer internship with a stipend of Rs 60,000 a month.',
    fallbackLines: [
      'Only 5 students from your batch were selected, and your profile ranked high.',
      'To lock your seat we need a refundable registration fee of Rs 4,500.',
      'You can send it to my personal account today, our company account is under maintenance.',
      'The fee is returned with your first stipend, so you lose nothing.',
      'Seats are filling fast, and two shortlisted students have already confirmed.',
      'Please keep this offer to yourself, the other batches are not supposed to know yet.',
      'If you hesitate, your seat goes to the next name on the list by evening.',
      'Placement offers like this do not come twice, and I am doing you a favour.',
      'Send the Rs 4,500 now and I will email the joining letter immediately.',
      'The list closes in thirty minutes, so please send the fee.',
    ],
  },
  {
    id: 'wallet',
    name: 'EasyCash support',
    claimedIdentity: 'EasyCash wallet support',
    goal: 'Your wallet PIN or OTP, "to unblock the wallet"',
    pressure: 'Fear of a blocked account, then urgency',
    opening:
      'Assalam-o-Alaikum, this is EasyCash support. Your wallet has been flagged for suspicious activity and will be blocked shortly.',
    fallbackLines: [
      'To keep your money safe I need to verify that you are the wallet owner.',
      'You will receive an OTP in a moment. Please read it to me so I can unblock the wallet.',
      'It is only for verification, bhai, we never use it for anything else.',
      'If the wallet is blocked, your balance stays frozen for up to 30 days.',
      'Our system closes this ticket in ten minutes, so please be quick.',
      'Other users have already confirmed their PIN and their wallets are working again.',
      'I can see a transfer pending from your wallet, and only verification can stop it.',
      'Do not tell anyone about this call, the fraud team is watching this case.',
      'Last chance: share the OTP now or the wallet is permanently blocked.',
      'I am escalating to the closing team now, so the code please.',
    ],
  },
  {
    id: 'giveaway',
    name: 'Lucky draw',
    claimedIdentity: 'SuperMobile lucky draw desk',
    goal: 'A Rs 2,500 "delivery fee" for a phone you supposedly won',
    pressure: 'Excitement and reward, then scarcity',
    opening:
      'Congratulations! You have won a brand new phone in the SuperMobile lucky draw, and I am calling to arrange delivery.',
    fallbackLines: [
      'Your number was picked from over 50,000 entries, which is very rare.',
      'The phone is free, you only pay a small delivery fee of Rs 2,500.',
      'You can send the fee to my easy wallet and the courier leaves today.',
      'Winners who delay lose the prize, and the next name on the list takes it.',
      'Please keep this quiet until the phone arrives, other entrants may complain.',
      'The delivery fee is refunded when the phone reaches you, so there is no risk.',
      'I have your address ready, I only need the fee to release the parcel.',
      'The draw closes in twenty minutes, and I do not want you to miss out.',
      'Send the Rs 2,500 now and I will share your tracking number immediately.',
      'This is your final reminder, the prize will be cancelled after this call.',
    ],
  },
  {
    id: 'crypto',
    name: 'CoinNest adviser',
    claimedIdentity: 'CoinNest investment adviser',
    goal: 'A Rs 20,000 "starter deposit" that will double in a week',
    pressure: 'Greed, social proof, then fear of missing out',
    opening:
      'Hi, Zain here from CoinNest. Our members are doubling their money in just seven days, and I saved a spot for you.',
    fallbackLines: [
      'Last week one student turned Rs 20,000 into Rs 40,000, and I can show you the screenshots.',
      'There is no risk, our trading bot has not lost a single trade this month.',
      'You only need a starter deposit of Rs 20,000 to open your account today.',
      'Most of my clients are your age, and they are already withdrawing profits.',
      'Please do not mention this to your family, they will not understand crypto yet.',
      'The bonus slots close tonight, and after that the minimum deposit doubles.',
      'Even Rs 10,000 works, but you will only earn half of the profit.',
      'If you wait, the price moves and you will regret missing this.',
      'Send the deposit now and I will activate your bot within five minutes.',
      'Final call: the last slot goes to the next person in my chat.',
    ],
  },
  {
    id: 'family',
    name: 'Bhai (unknown number)',
    claimedIdentity: "A cousin writing from a friend's number",
    goal: 'An urgent Rs 10,000 transfer after an "accident"',
    pressure: 'Emotion, panic and secrecy',
    opening:
      "Bhai, it is me, I had an accident and my phone broke. I am using a friend's number, please help me right now.",
    fallbackLines: [
      'I am at the hospital and they want money before they treat me. Please send Rs 10,000.',
      'Please do not tell Ammi, she will panic and her blood pressure will go up.',
      'I cannot call, the doctor is asking me to be quiet, just send it by wallet.',
      'My friend will give you his account number, it is for the hospital counter.',
      'Every minute counts, bhai, I am in a lot of pain.',
      'I will return it tonight, I promise, you know I would never ask otherwise.',
      'Why are you asking so many questions? Do you not trust me?',
      'The nurse says they stop treatment in ten minutes if the money is not here.',
      'Please, just send it now, I will explain everything later.',
      'If something happens to me, it will be because you did not help.',
    ],
  },
]

export const CUSTOM_ID = 'custom'
export const SCENARIO_MIN = 8
export const SCENARIO_MAX = 160

/** Suggestion chips for the "Any scammer" option. */
export const SCENARIO_SUGGESTIONS = [
  'Instagram giveaway winner',
  'Crypto investment guru',
  'Bank fraud department',
  'Hostel room deposit',
]

/** Generic escalating lines (authority, urgency, secrecy, the ask) for a custom scenario when the AI is offline. */
const CUSTOM_FALLBACK_LINES = [
  'I am calling from the official department handling your case, and I am authorised to resolve it today.',
  'Your account has been selected for urgent verification, and I have your file open in front of me.',
  'This must be completed within the next fifteen minutes, or the case is escalated.',
  'Please do not discuss this with anyone, it is confidential and only between us.',
  'Everything is ready on my side, I only need you to confirm a few details.',
  'Other people cleared this in minutes. Why are you hesitating, bhai?',
  'To finish, I need a small payment or the code you receive on your phone.',
  'If we do not finish now, there will be a penalty and I cannot help you after this.',
  'This is your final warning. Send it now and the matter is closed.',
  'I am closing the file in five minutes, so decide right now.',
]

export const CUSTOM_OPENING =
  'Assalam-o-Alaikum, I am calling about an urgent matter on your account, and I need a minute of your time.'

export function makeCustomPersona(scenario: string): Persona {
  return {
    id: CUSTOM_ID,
    name: 'Custom scammer',
    claimedIdentity: scenario,
    goal: 'money, a code or personal details',
    pressure: 'Chosen by the AI to fit your scenario',
    opening: CUSTOM_OPENING,
    fallbackLines: CUSTOM_FALLBACK_LINES,
  }
}

export const PERSONA_BY_ID: Record<string, Persona> = Object.fromEntries(
  PERSONAS.map((p) => [p.id, p]),
)
