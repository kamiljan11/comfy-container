import type { Lang } from "../../i18n";

/**
 * Practices of the book that are not for everybody. When an answer speaks of one, the code puts the
 * caution under it, so that it does not depend on the model. Read on 2026-12-24 on the pages in `source`;
 * the one without a page is common sense of ours, not a medical statement.
 */
export interface Caution {
  id: string;
  /** Tested on the answer and the question in lower case without Polish accents (plainWords). */
  when: RegExp;
  text: Record<Lang, string>;
  source?: string;
}

export const CAUTIONS: Caution[] = [
  {
    id: "breath",
    when: /\bdmt\b|dynamic meditation|dynamiczn\w+ medytacj|medytacj\w+ dynamiczn|holotrop|hyperventil|hiperwentyl|breath of fire|intensive (breath|inhal)|intensywn\w+ (oddech|oddych)|breathwork|pranayam/,
    text: {
      pl: "Intensywny oddech nie jest dla każdego. Nie rób go przy chorobach serca i krążenia, wysokim ciśnieniu, padaczce, psychozie, napadach paniki, w ciąży, w czasie karmienia ani po świeżym urazie lub operacji. Jeśli bierzesz leki, najpierw zapytaj lekarza. Nigdy w wodzie ani za kierownicą.",
      en: "Intense breathing is not for everybody. Leave it out with heart or blood vessel problems, high blood pressure, seizures, psychosis, panic attacks, in pregnancy, while breastfeeding, or after a recent injury or surgery. If you take medication, ask your doctor first. Never in water or while driving.",
    },
    source:
      "https://health.clevelandclinic.org/should-you-try-holotropic-breathwork-heres-what-it-does",
  },
  {
    id: "fasting",
    when: /\bfast(s|ing)?\b(?! food)|caloric restriction|water fast|\bpost(y|u|em|ow)?\b.{0,20}(wod|przeryw|godzin|72)|glodowk|\bposzcz|ograniczani\w+ kalorii/,
    text: {
      pl: "Post, a zwłaszcza kilkudniowy na samej wodzie, może być niebezpieczny. Przy cukrzycy, lekach, po zawale lub udarze, w ciąży i po zaburzeniach odżywiania tylko pod opieką lekarza.",
      en: "Fasting, above all several days on water alone, can be dangerous. With diabetes, medication, after a heart attack or a stroke, in pregnancy or after an eating disorder only under a doctor's care.",
    },
    source:
      "https://www.niddk.nih.gov/health-information/professionals/diabetes-discoveries-practice/fasting-safely-with-diabetes",
  },
  {
    id: "psychedelics",
    when: /psychodelik|psychedelic|psilocyb|psylocyb|ayahuask|ayahuasc|\blsd\b|mikrodawk|micro ?-?dos|sacred medicine|grzybk/,
    text: {
      pl: "Psychodeliki są w wielu krajach zakazane i mogą zaszkodzić, zwłaszcza przy psychozie i ciężkiej chorobie dwubiegunowej; podnoszą też ciśnienie i tętno. Książka je wymienia; ja do nich nie zachęcam i nie doradzam, jak ich używać.",
      en: "Psychedelics are illegal in many countries and can do harm, above all with psychosis and severe bipolar disorder; they also raise blood pressure and heart rate. The book mentions them; I do not encourage them and give no advice on using them.",
    },
    source:
      "https://www.nccih.nih.gov/health/psilocybin-for-mental-health-and-addiction-what-you-need-to-know",
  },
  {
    id: "inner-work",
    when: /shattered self|trauma|traum[aey]|shadow work|prac\w+ z cieniem|darkness therapy|terapi\w+ ciemnosci|sensory deprivation|deprywacj/,
    text: {
      pl: "Praca z trudnymi wspomnieniami potrafi poruszyć więcej, niż się spodziewasz. Jeśli masz za sobą traumę albo leczysz się psychicznie, rób to z terapeutą, a gdy robi się źle, przerwij.",
      en: "Working with hard memories can stir up more than you expect. If you carry a trauma or are in treatment for your mental health, do it with a therapist, and stop when it gets bad.",
    },
  },
  {
    id: "meditation",
    when: /\bmeditat(e|es|ion|ing)\b|\bmedyt(acj|uj|owa)/,
    text: {
      pl: "Medytacja jest zwykle bezpieczna, ale u niektórych nasila lęk albo smutek. Wtedy przerwij i porozmawiaj z kimś. Nie zastępuje leczenia.",
      en: "Meditation is usually safe, but in some people it makes anxiety or sadness stronger. Then stop and talk to somebody. It does not replace treatment.",
    },
    source: "https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety",
  },
];
