export type Slide = {
  id: number
  title: string
  shortTitle: string
  eyebrow: string
}

export const slides: Slide[] = [
  { id: 1, title: 'Restaurant Complaints', shortTitle: 'Welcome', eyebrow: 'Lesson 2' },
  { id: 2, title: 'Warm-Up Revision', shortTitle: 'Warm-up', eyebrow: 'Practice 1' },
  { id: 3, title: 'Restaurant Complaint Dialogue', shortTitle: 'Dialogue', eyebrow: 'Watch & listen' },
  { id: 4, title: 'Comprehension Check', shortTitle: 'Comprehension', eyebrow: 'Practice 2' },
  { id: 5, title: 'New Vocabulary', shortTitle: 'Vocabulary', eyebrow: 'Essential terms' },
  { id: 6, title: 'Apologies & Resolution', shortTitle: 'New language', eyebrow: 'Useful expressions' },
  { id: 7, title: 'Unjumble Complaining at a Restaurant', shortTitle: 'Sentence practice', eyebrow: 'Practice 3' },
]

export const neighbourPairs = [
  {
    complaint: 'Hi, excuse me. Your music is very loud at night. Could you please turn it down?',
    response: 'Sorry! I’m having a small party tonight, but I’ll lower the music.',
  },
  {
    complaint: 'Your dog keeps barking very early in the morning. I can’t sleep well.',
    response: 'I’m sorry about that. I’ll try to keep the dog inside at night.',
  },
  {
    complaint: 'Could you please stop parking in front of my garage?',
    response: 'I’m really sorry. I’ll park somewhere else from now on.',
  },
  {
    complaint: 'The washing machine is very loud every evening. Can you do the laundry earlier?',
    response: 'Of course. That is a good idea. I will try to finish before 8 p.m.',
  },
  {
    complaint: 'There is a bad smell coming from your apartment sometimes.',
    response: 'Oh, I didn’t realize that. I’ll check the problem.',
  },
]

export const dialogue = [
  { speaker: 'Customer', text: 'Excuse me. Could I tell you something about my food?' },
  { speaker: 'Waiter', text: 'Of course. What’s the problem?' },
  { speaker: 'Customer', text: 'My chicken pasta is cold and the chicken looks a little undercooked.' },
  { speaker: 'Waiter', text: 'I’m very sorry about that. That shouldn’t happen. Let me take it back to the kitchen.' },
  { speaker: 'Customer', text: 'Thank you.' },
  { speaker: 'Waiter', text: 'Would you like the same dish again or something different?' },
  { speaker: 'Customer', text: 'The same dish is fine, but please make sure it’s cooked well.' },
  { speaker: 'Waiter', text: 'No problem. I’ll tell the chef. Thank you for your patience.' },
  { speaker: 'Customer', text: 'Thanks for helping.' },
  { speaker: 'Waiter', text: 'While you wait, can I offer you a free drink? Maybe a soft drink or some water?' },
  { speaker: 'Customer', text: 'A glass of water would be great. Thank you.' },
  { speaker: 'Waiter', text: 'Of course. I’ll bring that right away.' },
  { speaker: 'Waiter', text: 'Here is your new chicken pasta. Could you check if it’s okay now?' },
  { speaker: 'Customer', text: 'Yes, it’s hot and tastes good now.' },
  { speaker: 'Waiter', text: 'Wonderful. We also removed it from your bill.' },
  { speaker: 'Customer', text: 'Oh, thank you very much.' },
  { speaker: 'Waiter', text: 'You’re welcome. Enjoy the rest of your meal.' },
]

export const quizQuestions = [
  {
    type: 'choice',
    question: 'What was wrong with the pasta?',
    options: ['It was too spicy', 'It was cold', 'It was expensive'],
    answer: 'It was cold',
  },
  {
    type: 'choice',
    question: 'What did the waiter offer the customer?',
    options: ['A dessert', 'A free drink', 'Another table'],
    answer: 'A free drink',
  },
  {
    type: 'choice',
    question: 'What happened at the end?',
    options: ['The customer left angry', 'The food stayed cold', 'The restaurant removed the dish from the bill'],
    answer: 'The restaurant removed the dish from the bill',
  },
  {
    type: 'text',
    question: 'The chicken pasta was __________.',
    answer: 'cold',
  },
  {
    type: 'text',
    question: 'The waiter offered a free __________.',
    answer: 'drink',
  },
  {
    type: 'boolean',
    question: 'The customer asked for a different dish.',
    answer: 'False',
  },
  {
    type: 'boolean',
    question: 'The waiter listened politely and solved the problem.',
    answer: 'True',
  },
] as const

export const vocabulary = [
  {
    word: 'undercooked',
    meaning: 'not cooked enough',
    image: '/assets/vocabulary/undercooked.png',
    imageAlt: 'A sliced steak with a pink, undercooked center',
  },
  {
    word: 'dish',
    meaning: 'a type of prepared food',
    image: '/assets/vocabulary/dish.jpg',
    imageAlt: 'A plated restaurant dish with grilled food and vegetables',
  },
  {
    word: 'kitchen',
    meaning: 'the place where food is cooked',
    image: '/assets/vocabulary/kitchen.png',
    imageAlt: 'A modern kitchen with a countertop, appliances, and cabinets',
  },
  {
    word: 'chef',
    meaning: 'the main cook in a restaurant',
    image: '/assets/vocabulary/chef.png',
    imageAlt: 'Illustration of a chef cooking at a stovetop',
  },
  {
    word: 'patience',
    meaning: 'waiting calmly',
    image: '/assets/vocabulary/patience.png',
    imageAlt: 'A man checks his wristwatch while waiting',
  },
  {
    word: 'offer',
    meaning: 'to give something',
    image: '/assets/vocabulary/offer.jpg',
    imageAlt: 'A waiter carrying a drink on a serving tray',
  },
  {
    word: 'free drink',
    meaning: 'a drink with no cost',
    image: '/assets/vocabulary/free-drink.jpg',
    imageAlt: 'A hand holding a glass of water',
  },
  {
    word: 'bill',
    meaning: 'the paper showing the total cost',
    image: '/assets/vocabulary/bill.jpg',
    imageAlt: 'A paper receipt showing a purchase total',
  },
  {
    word: 'remove from the bill',
    meaning: 'not charge money for something',
    image: '/assets/vocabulary/remove-from-bill.jpg',
    imageAlt: 'A person using a point-of-sale payment terminal',
  },
  {
    word: 'make sure',
    meaning: 'check carefully',
    image: '/assets/vocabulary/make-sure.jpg',
    imageAlt: 'A chef carefully plating a dish',
  },
] as const

export const languageGroups = [
  {
    title: 'Apologizing',
    tone: 'A staff member expresses regret',
    color: 'coral',
    phrases: [
      'I’m very sorry for the inconvenience.',
      'I apologize for the mistake.',
      'That’s our fault.',
      'I’m sorry we didn’t meet your expectations.',
      'Please accept our apologies.',
    ],
  },
  {
    title: 'Accepting an apology',
    tone: 'The customer accepts the resolution',
    color: 'mint',
    phrases: ['That’s okay, thank you.', 'Thank you.', 'I appreciate your apology.', 'It’s alright.', 'No worries.'],
  },
  {
    title: 'Refusing an apology',
    tone: 'The customer is still dissatisfied',
    color: 'violet',
    phrases: [
      'I’m still not happy with this.',
      'That’s not acceptable.',
      'I don’t think that’s enough.',
      'I would like a better solution.',
      'I’m disappointed.',
    ],
  },
]

export const complaintSentences = [
  'This dish is too spicy.',
  'There’s a mistake with my order.',
  'The chicken sandwich is too spicy.',
  'The food is completely cold.',
  'The steak is overcooked.',
  'The steak is undercooked.',
  'This is the wrong order.',
]
