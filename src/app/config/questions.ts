// EDIT ME: change texts, options, correct answer index (0-3) and messages.
export const PASS_SCORE = 5;
export interface Question { q: string; options: string[]; answer: number; right: string; wrong: string }
export const QUESTIONS: Question[] = [
  { q: "Cual es la comida favorita de racoona?", options: ['Tacos', 'Pizza', 'Sushi', 'Pasta'], answer: 1, right: 'Correcte', wrong: 'Nopi' },
  { q: 'Cual es el nombre del duo de gatos formado por Sally y Nina', options: ['Los ninos', 'Los bukis', 'Los Papois', 'Los jajas'], answer: 0, right: 'chi', wrong: 'No, y lo sabes de belvetin' },
  { q: "Cual es la banda favorita de la racoona?", options: ['TOP', 'La trakalosa', 'Spiritbox', 'Enjambre'], answer: 3, right: 'cy', wrong: 'do' },
  { q: "Cual es el ultimo numero de la CURP de racoona", options: ['9', '7', '3.14159', '2'], answer: 0, right: 'asi es', wrong: 'do' },
  { q: "Quien es la persona que mas ama a racoona?", options: ['Cafeina', 'Serene', 'EL racoono', 'Dientecillos'], answer: 2, right: 'loba loba loba', wrong: 'do' },
];
export const INTRO = "Reencarnaste en el espiritu de papoi y eres la unica que puede ayudarle al racoono a conseguir los ingredientes para el pastel de su racoona\n\nAyudalo pofavo";
export const FINAL_MESSAGE = "Hola amorcito, solo quiero felicitarte en tu día, gracias por compartir un año mas conmigo, siempre me haces muy feliz y espero que esto te haya sacado alguna sonrisa.\n\nGracias por ser tu, por amarme de la forma en la que lo haces, por ser mi luz, por ser tan bananina.\n\nHoy espero que disfrutes mucho y que siempre tengas presente que te amo con todo mi ser, feli cumple amocito ♡♡.";
