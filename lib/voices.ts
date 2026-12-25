import type { LanguageCode } from "./languages";

/** One Bulbul v4 Flash voice per language, from the Voices page in the Sarvam docs. */
export const VOICES: Record<LanguageCode, string> = {
  "en-IN": "ritu_en_edtech",
  "hi-IN": "ishita_hi_edtech",
  "bn-IN": "roopa_bn_conversational",
  "gu-IN": "pooja_gu_conversational",
  "kn-IN": "chaitra_kn_conversation",
  "ml-IN": "anagha_ml_companion",
  "mr-IN": "ishita_mr_conversational",
  "pa-IN": "harpreet_pa_narration",
  "ta-IN": "gokul_ta_narration",
  "te-IN": "kavitha_te_conversation",
  "od-IN": "jyotirmayee_or_edtech",
};
