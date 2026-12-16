import { lucideIcon } from "./icons.js";

const SETTINGS_KEY = "use-it-up-accessibility";
const DEFAULTS = {
  language: "en",
  font: "default",
  textSize: 100,
  spacing: "normal",
  width: "standard",
  contrast: "standard"
};

const MESSAGES = {
  page_title: ["Use It Up | Pantry tracker", "Use It Up | Gestion du garde-manger"],
  page_description: ["A simple pantry tracker to help you remember what food you have and use it in time.", "Un outil simple pour suivre les aliments du garde-manger et les utiliser à temps."],
  skip_main: ["Skip to main content", "Passer au contenu principal"],
  home: ["Use It Up home", "Accueil Use It Up"],
  your_kitchen: ["YOUR KITCHEN", "VOTRE CUISINE"],
  nav_label: ["Pantry views", "Vues du garde-manger"],
  nav_pantry: ["My pantry", "Mon garde-manger"],
  nav_soon: ["Use soon", "À utiliser bientôt"],
  nav_history: ["Food history", "Historique des aliments"],
  reset_sample: ["Reset sample pantry", "Réinitialiser le garde-manger exemple"],
  my_kitchen: ["My kitchen", "Ma cuisine"],
  breadcrumb_pantry: ["Pantry", "Garde-manger"],
  pantry_summary: ["Pantry summary", "Résumé du garde-manger"],
  in_pantry: ["IN YOUR PANTRY", "DANS LE GARDE-MANGER"],
  items_tracked: ["items tracked", "aliments suivis"],
  tracked_across: ["Across your pantry, fridge, and freezer", "Dans le garde-manger, le réfrigérateur et le congélateur"],
  use_up_soon: ["USE UP SOON", "À UTILISER BIENTÔT"],
  items_to_check: ["items to check", "aliments à vérifier"],
  upcoming_best_before: ["Best-before date is today or coming up", "La date « meilleur avant » approche ou est aujourd’hui"],
  used_this_week: ["USED THIS WEEK", "UTILISÉS CETTE SEMAINE"],
  items_finished: ["items finished", "aliments terminés"],
  priority_title: ["Use the good stuff first", "Utilisez d’abord les aliments à consommer"],
  view_list: ["View list", "Voir la liste"],
  my_pantry: ["My pantry", "Mon garde-manger"],
  pantry_description: ["A clear list of what is at home right now.", "La liste des aliments que vous avez à la maison."],
  add_item: ["Add an item", "Ajouter un aliment"],
  search_food: ["Search food", "Rechercher un aliment"],
  search_placeholder: ["Search your food", "Rechercher vos aliments"],
  filter_category: ["Filter by category", "Filtrer par catégorie"],
  all_categories: ["All categories", "Toutes les catégories"],
  category_produce: ["Produce", "Fruits et légumes"],
  category_dairy: ["Dairy & eggs", "Produits laitiers et œufs"],
  category_meat: ["Meat & seafood", "Viande et fruits de mer"],
  category_pantry: ["Pantry staples", "Produits de base"],
  category_bakery: ["Bakery", "Boulangerie"],
  category_frozen: ["Frozen", "Surgelés"],
  category_other: ["Other", "Autre"],
  filter_location: ["Filter by storage location", "Filtrer par lieu de rangement"],
  all_locations: ["All locations", "Tous les lieux"],
  location_pantry: ["Pantry", "Garde-manger"],
  location_fridge: ["Fridge", "Réfrigérateur"],
  location_freezer: ["Freezer", "Congélateur"],
  location_other: ["Other", "Autre"],
  sort_items: ["Sort items", "Trier les aliments"],
  soonest_date: ["Soonest date", "Date la plus proche"],
  name_a_to_z: ["Name A to Z", "Nom de A à Z"],
  recently_added: ["Recently added", "Ajoutés récemment"],
  clear_filters: ["Clear filters", "Effacer les filtres"],
  storage_loading: ["Loading pantry storage", "Chargement du garde-manger"],
  results_one: ["{count} item", "{count} aliment"],
  results_many: ["{count} items", "{count} aliments"],
  priority_empty: ["Nothing needs your attention right now. Your use-soon list will appear here when you add dates.", "Rien ne demande votre attention pour le moment. Les aliments à utiliser bientôt apparaîtront ici."],
  empty_pantry_title: ["Your pantry is ready for its first item.", "Votre garde-manger attend son premier aliment."],
  empty_pantry_text: ["Add an item to start tracking food and dates.", "Ajoutez un aliment pour commencer à suivre vos provisions et leurs dates."],
  empty_soon_title: ["Nothing is on your use-soon list.", "Aucun aliment à utiliser bientôt."],
  empty_soon_text: ["Items with a best-before date within the next three days will show here.", "Les aliments dont la date « meilleur avant » arrive dans les trois prochains jours apparaîtront ici."],
  empty_history_title: ["Your food history is empty.", "Votre historique d’aliments est vide."],
  empty_history_text: ["When you mark food as used or discarded, it will appear here.", "Les aliments marqués comme utilisés ou jetés apparaîtront ici."],
  view_soon_title: ["Use these soon", "À utiliser bientôt"],
  view_soon_description: ["Check items with a best-before date coming up or passed.", "Vérifiez les aliments dont la date « meilleur avant » approche ou est dépassée."],
  view_history_title: ["Food history", "Historique des aliments"],
  view_history_description: ["Used or discarded items. Restore one if needed.", "Aliments utilisés ou jetés. Restaurez un aliment au besoin."],
  add_first_item: ["Add your first item", "Ajouter votre premier aliment"],
  banner_pantry_lead: ["Know what you have.", "Sachez ce que vous avez."],
  banner_pantry_accent: ["Use it before it goes.", "Utilisez-le avant qu’il ne soit trop tard."],
  banner_pantry_description: ["Keep the food you already bought in sight, so it is easier to use what you have and avoid buying it twice.", "Gardez vos aliments en vue pour les utiliser et éviter de les acheter en double."],
  banner_soon_lead: ["Use it up soon.", "Utilisez ces aliments bientôt."],
  banner_soon_accent: ["Check what's next.", "Vérifiez les prochaines dates."],
  banner_soon_description: ["See what needs attention and plan a meal with what's already at home.", "Repérez les aliments à surveiller et planifiez un repas avec ce que vous avez."],
  banner_history_lead: ["Food history.", "Historique des aliments."],
  banner_history_accent: ["What you've used.", "Ce que vous avez utilisé."],
  banner_history_description: ["Review what you finished or discarded. Restore items when needed.", "Consultez les aliments utilisés ou jetés. Restaurez un aliment au besoin."],
  image_placeholder: ["Your image here", "Votre image ici"],
  image_pantry_label: ["Pantry banner image placeholder", "Espace réservé pour l’image du garde-manger"],
  image_soon_label: ["Use Soon banner image placeholder", "Espace réservé pour l’image « À utiliser bientôt »"],
  image_history_label: ["Food History banner image placeholder", "Espace réservé pour l’image de l’historique"],
  image_pantry_alt: ["Woman checking her refrigerator with a smartphone", "Une femme vérifie son réfrigérateur avec un téléphone"],
  image_soon_alt: ["Preparing fresh vegetables in a kitchen", "Préparation de légumes frais dans une cuisine"],
  image_history_alt: ["Choosing food from a refrigerator", "Choix d’aliments dans un réfrigérateur"],
  image_placeholder_path: ["Add the banner image at {path}.", "Ajoutez l’image de bannière ici : {path}."],
  pantry_record: ["PANTRY RECORD", "ALIMENT DU GARDE-MANGER"],
  update_record: ["UPDATE PANTRY RECORD", "MODIFIER L’ALIMENT"],
  add_pantry_item: ["Add pantry item", "Ajouter un aliment"],
  edit_food_item: ["Edit food item", "Modifier l’aliment"],
  close_form: ["Close form", "Fermer le formulaire"],
  form_intro: ["Choose a food to fill in common details. Confirm the best-before date before saving.", "Choisissez un aliment pour remplir les détails courants. Vérifiez la date « meilleur avant » avant d’enregistrer."],
  form_error_summary: ["Please fix the highlighted fields.", "Veuillez corriger les champs indiqués."],
  food_name: ["Food name", "Nom de l’aliment"],
  name_placeholder: ["e.g. Baby spinach", "p. ex. jeunes épinards"],
  name_help: ["Start typing for food suggestions and automatic details, or enter any name.", "Commencez à taper pour voir des suggestions et remplir les détails, ou saisissez un nom."],
  category: ["Category", "Catégorie"],
  quantity: ["Quantity", "Quantité"],
  quantity_unit: ["Quantity unit", "Unité de quantité"],
  unit_item: ["item", "article"],
  unit_item_plural: ["items", "articles"],
  unit_bag: ["bag", "sac"],
  unit_bag_plural: ["bags", "sacs"],
  unit_bunch: ["bunch", "botte"],
  unit_bunch_plural: ["bunches", "bottes"],
  unit_bottle: ["bottle", "bouteille"],
  unit_bottle_plural: ["bottles", "bouteilles"],
  unit_box: ["box", "boîte"],
  unit_box_plural: ["boxes", "boîtes"],
  unit_can: ["can", "conserve"],
  unit_can_plural: ["cans", "conserves"],
  unit_carton: ["carton", "carton"],
  unit_carton_plural: ["cartons", "cartons"],
  unit_jar: ["jar", "pot"],
  unit_jar_plural: ["jars", "pots"],
  unit_pack: ["pack", "paquet"],
  unit_pack_plural: ["packs", "paquets"],
  unit_g: ["g", "g"],
  unit_g_plural: ["g", "g"],
  unit_kg: ["kg", "kg"],
  unit_kg_plural: ["kg", "kg"],
  unit_ml: ["ml", "ml"],
  unit_ml_plural: ["ml", "ml"],
  unit_l: ["L", "L"],
  unit_l_plural: ["L", "L"],
  storage_location: ["Storage location", "Lieu de rangement"],
  best_before: ["Best-before date", "Date « meilleur avant »"],
  best_required_help: ["Required. A typical estimate is filled in for foods in the list.", "Obligatoire. Une estimation courante est proposée pour les aliments répertoriés."],
  note_optional: ["Optional: add a note", "Facultatif : ajouter une note"],
  note: ["Note", "Note"],
  note_placeholder: ["Add a reminder if useful", "Ajoutez un rappel au besoin"],
  notes_help: ["Optional, up to 240 characters.", "Facultatif, jusqu’à 240 caractères."],
  cancel: ["Cancel", "Annuler"],
  save_item: ["Save item", "Enregistrer l’aliment"],
  save_changes: ["Save changes", "Enregistrer les modifications"],
  type_category: ["Type a name for a category suggestion. Other is the default.", "Saisissez un nom pour suggérer une catégorie. « Autre » est sélectionné par défaut."],
  category_suggested: ["Suggested: {category}. Change if needed.", "Suggestion : {category}. Modifiez au besoin."],
  category_filled: ["Filled from food list: {category}. Change if needed.", "Rempli à partir de la liste : {category}. Modifiez au besoin."],
  category_selected: ["Selected: {category}.", "Sélection : {category}."],
  category_no_match: ["No match. Other is selected; change if needed.", "Aucune correspondance. « Autre » est sélectionné; modifiez au besoin."],
  category_default: ["Type a name for a category suggestion. Other is selected by default.", "Saisissez un nom pour suggérer une catégorie. « Autre » est sélectionné par défaut."],
  location_default: ["Default: Pantry. Change if needed.", "Par défaut : garde-manger. Modifiez au besoin."],
  location_suggested: ["Suggested: {location}. Change if needed.", "Suggestion : {location}. Modifiez au besoin."],
  location_filled: ["Filled from food list: {location}. Change if needed.", "Rempli à partir de la liste : {location}. Modifiez au besoin."],
  location_selected: ["Selected: {location}.", "Sélection : {location}."],
  location_saved: ["Saved location. Change if needed.", "Lieu enregistré. Modifiez au besoin."],
  category_saved: ["Saved category. Change if needed.", "Catégorie enregistrée. Modifiez au besoin."],
  date_saved: ["Saved best-before date. Change if needed.", "Date « meilleur avant » enregistrée. Modifiez au besoin."],
  date_manual: ["Date set by you. Check the package label if available.", "Date saisie par vous. Vérifiez l’emballage si possible."],
  date_enter: ["Enter the best-before date from the package or your own estimate.", "Saisissez la date de l’emballage ou votre propre estimation."],
  date_estimate: ["Typical estimate only: about {days} days from today. Check the package label and adjust.", "Estimation courante seulement : environ {days} jours à partir d’aujourd’hui. Vérifiez et ajustez selon l’emballage."],
  error_food_name: ["Enter a food name.", "Saisissez le nom d’un aliment."],
  error_name_length: ["Keep the name to 80 characters or fewer.", "Limitez le nom à 80 caractères."],
  error_category: ["Choose a category.", "Choisissez une catégorie."],
  error_quantity_positive: ["Enter a quantity greater than zero.", "Saisissez une quantité supérieure à zéro."],
  error_quantity_max: ["Quantity must be 9,999 or less.", "La quantité doit être de 9 999 ou moins."],
  error_quantity_decimal: ["Use up to one decimal place.", "Utilisez au plus une décimale."],
  error_unit: ["Choose a unit.", "Choisissez une unité."],
  error_location: ["Choose a storage location.", "Choisissez un lieu de rangement."],
  error_date_required: ["Enter a best-before date.", "Saisissez une date « meilleur avant »."],
  error_date_invalid: ["Enter a valid calendar date.", "Saisissez une date valide."],
  error_notes_length: ["Keep notes to 240 characters or fewer.", "Limitez la note à 240 caractères."],
  date_none: ["No date added", "Aucune date"],
  date_passed: ["Check this date", "Vérifiez cette date"],
  date_has_passed: ["Date has passed", "La date est dépassée"],
  date_today: ["Best before today", "Meilleur avant aujourd’hui"],
  date_use_soon: ["Use soon", "À utiliser bientôt"],
  date_coming_up: ["Coming up", "À venir"],
  date_plenty: ["Plenty of time", "Vous avez le temps"],
  marked_used: ["Used", "Utilisé"],
  marked_discarded: ["Discarded", "Jeté"],
  marked_used_on: ["Marked used {date}", "Marqué comme utilisé le {date}"],
  marked_discarded_on: ["Marked discarded {date}", "Marqué comme jeté le {date}"],
  best_before_date: ["Best before {date}", "Meilleur avant le {date}"],
  no_date_reminder: ["Add a date if you want a reminder in your list.", "Ajoutez une date pour recevoir un rappel dans votre liste."],
  edit: ["Edit", "Modifier"],
  restore: ["Restore", "Restaurer"],
  delete: ["Delete", "Supprimer"],
  mark_used: ["Mark used", "Marquer comme utilisé"],
  discard: ["Discard", "Jeter"],
  delete_eyebrow: ["REMOVE FOOD RECORD", "SUPPRIMER L’ALIMENT"],
  delete_title: ["Delete this item?", "Supprimer cet aliment?"],
  delete_message: ["This will permanently remove the item from your pantry history.", "Cet aliment sera supprimé définitivement de l’historique."],
  delete_message_named: ["“{name}” will be permanently removed from your pantry history.", "« {name} » sera supprimé définitivement de l’historique du garde-manger."],
  keep_item: ["Keep item", "Garder l’aliment"],
  delete_item: ["Delete item", "Supprimer l’aliment"],
  confirm_reset: ["Replace every item in the pantry database with the original sample items?", "Remplacer tous les aliments du garde-manger par les données exemples d’origine?"],
  toast_added: ["Food added to your pantry.", "Aliment ajouté au garde-manger."],
  toast_updated: ["Pantry item updated.", "Aliment mis à jour."],
  toast_used: ["Marked as used. Nice work.", "Marqué comme utilisé. Bravo!"],
  toast_discarded: ["Marked as discarded.", "Marqué comme jeté."],
  toast_restored: ["Item restored to your pantry.", "Aliment restauré dans le garde-manger."],
  toast_deleted: ["Pantry record deleted.", "Aliment supprimé du garde-manger."],
  toast_reset: ["Sample pantry restored.", "Garde-manger exemple restauré."],
  request_failed: ["The pantry request could not be completed.", "La demande n’a pas pu être effectuée."],
  load_failed: ["Could not load pantry items.", "Impossible de charger les aliments."],
  save_failed: ["Could not save this pantry item.", "Impossible d’enregistrer cet aliment."],
  update_failed: ["Could not update this pantry item.", "Impossible de mettre à jour cet aliment."],
  restore_failed: ["Could not restore this pantry item.", "Impossible de restaurer cet aliment."],
  delete_failed: ["Could not delete this pantry item.", "Impossible de supprimer cet aliment."],
  reset_failed: ["Could not restore the sample pantry.", "Impossible de restaurer le garde-manger exemple."],
  status_connecting: ["Connecting to pantry database", "Connexion à la base de données"],
  status_demo: ["Demo memory (not saved)", "Démo temporaire (non enregistrée)"],
  status_saved: ["Saved to pantry database", "Enregistré dans la base de données"],
  status_unavailable: ["Database unavailable", "Base de données indisponible"],
  storage_preview: ["Preview data resets when the server stops", "Les données exemples sont effacées à l’arrêt du serveur"],
  storage_saved: ["Your list is stored in the pantry database", "Votre liste est enregistrée dans la base de données"],
  storage_unavailable: ["Pantry storage is currently unavailable", "Le stockage du garde-manger est actuellement indisponible"],
  accessibility_settings: ["Accessibility settings", "Paramètres d’accessibilité"],
  accessibility_title: ["Accessibility", "Accessibilité"],
  close_accessibility: ["Close accessibility settings", "Fermer les paramètres d’accessibilité"],
  language: ["Language", "Langue"],
  language_english: ["English (Canada)", "Anglais (Canada)"],
  language_french: ["French (Canada)", "Français (Canada)"],
  font_style: ["Font style", "Style de police"],
  font_default: ["Current: Lora + Source Sans 3", "Actuel : Lora + Source Sans 3"],
  font_accessible: ["Atkinson Hyperlegible", "Atkinson Hyperlegible"],
  font_size: ["Text size", "Taille du texte"],
  letter_spacing: ["Letter spacing", "Espacement des lettres"],
  spacing_standard: ["Standard", "Standard"],
  spacing_wide: ["Wider", "Plus large"],
  text_width: ["Text column width", "Largeur de la colonne de texte"],
  width_standard: ["Standard", "Standard"],
  width_narrow: ["Narrower", "Plus étroite"],
  contrast_mode: ["Contrast theme", "Thème de contraste"],
  contrast_standard: ["Standard", "Standard"],
  contrast_light: ["High contrast - light", "Contraste élevé - clair"],
  contrast_dark: ["High contrast - dark", "Contraste élevé - sombre"],
  contrast_warm: ["Warm light", "Clair chaud"],
  contrast_help: ["WCAG requires contrast, not a particular palette: 4.5:1 for normal text and 3:1 for large text and controls. Statuses have text labels too.", "Les WCAG exigent du contraste, pas une palette précise : 4,5:1 pour le texte courant et 3:1 pour le texte de grande taille et les commandes. Les statuts ont aussi des libellés."],
  read_aloud: ["Read page aloud", "Lire la page à voix haute"],
  stop_reading: ["Stop reading", "Arrêter la lecture"],
  speech_reading: ["Reading page content aloud.", "Lecture de la page en cours."],
  settings_saved: ["Accessibility settings saved.", "Paramètres d’accessibilité enregistrés."],
  settings_not_saved: ["Settings are active but could not be saved for next time.", "Les paramètres sont actifs, mais n’ont pas pu être enregistrés."],
  speech_unavailable: ["Speech playback is not supported in this browser.", "La lecture vocale n’est pas prise en charge par ce navigateur."],
  speech_error: ["Speech playback stopped because the browser reported an error.", "La lecture vocale s’est arrêtée en raison d’une erreur du navigateur."]
};

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const panel = $("#accessibilityPanel");
const toggle = $("#accessibilityToggle");
const status = $("#accessibilityStatus");
const readButton = $("#readPageAloud");

function readPreferences() {
  let stored;
  try {
    stored = window.localStorage.getItem(SETTINGS_KEY);
  } catch (error) {
    console.error("Could not read accessibility preferences.", error);
    return { ...DEFAULTS };
  }
  if (!stored) return { ...DEFAULTS };

  try {
    const saved = JSON.parse(stored);
    return {
      ...DEFAULTS,
      language: saved.language === "fr" ? "fr" : "en",
      font: saved.font === "hyperlegible" ? "hyperlegible" : "default",
      textSize: [100, 110, 120, 130, 140, 150].includes(Number(saved.textSize)) ? Number(saved.textSize) : 100,
      spacing: saved.spacing === "wide" ? "wide" : "normal",
      width: saved.width === "narrow" ? "narrow" : "standard",
      contrast: ["standard", "high-light", "high-dark", "warm-light"].includes(saved.contrast)
        ? saved.contrast
        : saved.highContrast === true ? "high-light" : "standard"
    };
  } catch (error) {
    console.error("Could not parse saved accessibility preferences.", error);
    return { ...DEFAULTS };
  }
}

let preferences = readPreferences();
let activeUtterance = null;
let reading = false;

export function getLanguage() {
  return preferences.language;
}

export function t(key, values = {}) {
  const message = MESSAGES[key];
  if (!message) return key;
  let result = message[preferences.language === "fr" ? 1 : 0];
  Object.entries(values).forEach(([name, value]) => {
    result = result.replaceAll("{" + name + "}", String(value));
  });
  return result;
}

function setStatus(message) {
  status.textContent = message;
}

function translateStaticContent() {
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
    element.setAttribute("alt", t(element.dataset.i18nAlt));
  });
  document.querySelectorAll("[data-i18n-content]").forEach((element) => {
    element.setAttribute("content", t(element.dataset.i18nContent));
  });
  document.title = t("page_title");
  updateReadButton();
}

function applyVisualSettings() {
  root.lang = preferences.language === "fr" ? "fr-CA" : "en-CA";
  root.dataset.fontMode = preferences.font;
  root.dataset.letterSpacing = preferences.spacing;
  root.dataset.contentWidth = preferences.width;
  root.dataset.contrast = preferences.contrast;
  refreshAccessibleTextSize();
}

function persistPreferences() {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(preferences));
    setStatus(t("settings_saved"));
  } catch (error) {
    console.error("Could not save accessibility preferences.", error);
    setStatus(t("settings_not_saved"));
  }
}

function applyLanguage() {
  translateStaticContent();
  window.dispatchEvent(new CustomEvent("useitup:languagechange", {
    detail: { language: preferences.language }
  }));
}

export function refreshAccessibleTextSize() {
  document.querySelectorAll("[data-accessibility-scaled]").forEach((element) => {
    element.style.removeProperty("font-size");
    element.removeAttribute("data-accessibility-scaled");
  });
  const scale = preferences.textSize / 100;
  if (scale === 1) return;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textElements = new Set();
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue.trim()) continue;
    const element = node.parentElement;
    if (!element || element.closest("script, style, svg, [aria-hidden='true']")) continue;
    textElements.add(element);
  }
  document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select').forEach((element) => {
    textElements.add(element);
  });
  textElements.forEach((element) => {
    const baseSize = Number.parseFloat(window.getComputedStyle(element).fontSize);
    if (!Number.isFinite(baseSize)) return;
    element.style.fontSize = (baseSize * scale) + "px";
    element.dataset.accessibilityScaled = "true";
  });
}

function updateReadButton() {
  if (!readButton) return;
  readButton.textContent = t(reading ? "stop_reading" : "read_aloud");
  readButton.setAttribute("aria-pressed", String(reading));
}

function stopReading(announce = false) {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  reading = false;
  activeUtterance = null;
  updateReadButton();
  if (announce) setStatus(t("stop_reading"));
}

function readPageAloud() {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    setStatus(t("speech_unavailable"));
    return;
  }
  if (reading || window.speechSynthesis.speaking) {
    stopReading(true);
    return;
  }

  const pageText = $("#mainContent").innerText.replace(/\s+/g, " ").trim();
  if (!pageText) {
    setStatus(t("speech_unavailable"));
    return;
  }
  activeUtterance = new SpeechSynthesisUtterance(pageText);
  activeUtterance.lang = preferences.language === "fr" ? "fr-CA" : "en-CA";
  activeUtterance.rate = 0.95;
  activeUtterance.onstart = () => {
    reading = true;
    updateReadButton();
    setStatus(t("speech_reading"));
  };
  activeUtterance.onend = () => {
    reading = false;
    activeUtterance = null;
    updateReadButton();
  };
  activeUtterance.onerror = (event) => {
    if (!reading) return;
    reading = false;
    activeUtterance = null;
    updateReadButton();
    console.error("Speech playback failed.", event.error);
    setStatus(t("speech_error"));
  };
  reading = true;
  updateReadButton();
  window.speechSynthesis.speak(activeUtterance);
}

function syncControls() {
  $("#accessibilityLanguage").value = preferences.language;
  $("#accessibilityFont").value = preferences.font;
  $("#accessibilityTextSize").value = String(preferences.textSize);
  $("#accessibilityTextSizeValue").textContent = preferences.textSize + "%";
  $("#accessibilityLetterSpacing").value = preferences.spacing;
  $("#accessibilityContentWidth").value = preferences.width;
  $("#accessibilityContrast").value = preferences.contrast;
}

function openPanel() {
  panel.hidden = false;
  toggle.setAttribute("aria-expanded", "true");
  refreshAccessibleTextSize();
  $("#accessibilityLanguage").focus();
}

function closePanel(returnFocus = true) {
  panel.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
  if (returnFocus) toggle.focus();
}

function updateSetting(changeLanguage = false) {
  applyVisualSettings();
  if (changeLanguage) {
    if (reading) stopReading();
    applyLanguage();
  }
  persistPreferences();
}

function wirePanel() {
  if (!panel || !toggle || !status || !readButton) {
    throw new Error("The accessibility panel markup is incomplete.");
  }
  toggle.innerHTML = lucideIcon("accessibility");
  syncControls();
  translateStaticContent();
  applyVisualSettings();

  toggle.addEventListener("click", () => {
    if (panel.hidden) openPanel();
    else closePanel(false);
  });
  $("#closeAccessibilityPanel").addEventListener("click", () => closePanel());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });
  $("#accessibilityLanguage").addEventListener("change", (event) => {
    preferences.language = event.target.value === "fr" ? "fr" : "en";
    updateSetting(true);
  });
  $("#accessibilityFont").addEventListener("change", (event) => {
    preferences.font = event.target.value === "hyperlegible" ? "hyperlegible" : "default";
    updateSetting();
  });
  $("#accessibilityTextSize").addEventListener("input", (event) => {
    preferences.textSize = Number(event.target.value);
    $("#accessibilityTextSizeValue").textContent = preferences.textSize + "%";
    applyVisualSettings();
  });
  $("#accessibilityTextSize").addEventListener("change", persistPreferences);
  $("#accessibilityLetterSpacing").addEventListener("change", (event) => {
    preferences.spacing = event.target.value === "wide" ? "wide" : "normal";
    updateSetting();
  });
  $("#accessibilityContentWidth").addEventListener("change", (event) => {
    preferences.width = event.target.value === "narrow" ? "narrow" : "standard";
    updateSetting();
  });
  $("#accessibilityContrast").addEventListener("change", (event) => {
    preferences.contrast = ["standard", "high-light", "high-dark", "warm-light"].includes(event.target.value)
      ? event.target.value
      : "standard";
    updateSetting();
  });
  readButton.addEventListener("click", readPageAloud);
  window.addEventListener("resize", refreshAccessibleTextSize, { passive: true });
}

wirePanel();
