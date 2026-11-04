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
]

export const PERSONA_BY_ID: Record<string, Persona> = Object.fromEntries(
  PERSONAS.map((p) => [p.id, p]),
)
