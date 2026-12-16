const ICON_PATHS = {
  accessibility: '<path d="M9 9.98098L9.30668 9.52623C10.1254 8.31219 10.5348 7.70516 11.1776 7.48717C11.8203 7.26917 12.5205 7.49988 13.9208 7.96129L14.8388 8.2638C15.8614 8.60073 16.3726 8.7692 16.5481 9.18793C16.7236 9.60666 16.4825 10.0832 16.0005 11.0361L14.0228 14.9461M14.0228 14.9461H16.0319C17.3949 14.9461 18.0764 14.9461 18.3746 15.3883C18.6729 15.8305 18.4108 16.4524 17.8865 17.696L16.5342 20.9043M14.0228 14.9461H13.8075C12.3309 14.9461 11.5926 14.9461 11.2991 14.4694C11.0055 13.9927 11.3446 13.3445 12.0228 12.0479L14.0228 8.22408" stroke-linejoin="round" /><path d="M16.5 6C17.3284 6 18 5.32843 18 4.5C18 3.67157 17.3284 3 16.5 3C15.6716 3 15 3.67157 15 4.5C15 5.32843 15.6716 6 16.5 6Z" fill="currentColor" stroke-linejoin="round" /><path d="M8 12.4668C6.51828 13.2031 5.5 14.7322 5.5 16.499C5.5 18.9843 7.51472 20.999 10 20.999C11.5602 20.999 12.935 20.205 13.7422 18.999" />',
  leaf: '<path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20" /><path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13" />',
  milk: '<path d="M8 2h8" /><path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2" /><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0" />',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7" />',
  croissant: '<path d="M10.2 18H4.774a1.5 1.5 0 0 1-1.352-.97 11 11 0 0 1 .132-6.487" /><path d="M18 10.2V4.774a1.5 1.5 0 0 0-.97-1.352 11 11 0 0 0-6.486.132" /><path d="M18 5a4 3 0 0 1 4 3 2 2 0 0 1-2 2 10 10 0 0 0-5.139 1.42" /><path d="M5 18a3 4 0 0 0 3 4 2 2 0 0 0 2-2 10 10 0 0 1 1.42-5.14" /><path d="M8.709 2.554a10 10 0 0 0-6.155 6.155 1.5 1.5 0 0 0 .676 1.626l9.807 5.42a2 2 0 0 0 2.718-2.718l-5.42-9.807a1.5 1.5 0 0 0-1.626-.676" />',
  snowflake: '<path d="m10 20-1.25-2.5L6 18" /><path d="M10 4 8.75 6.5 6 6" /><path d="m14 20 1.25-2.5L18 18" /><path d="m14 4 1.25 2.5L18 6" /><path d="m17 21-3-6h-4" /><path d="m17 3-3 6 1.5 3" /><path d="M2 12h6.5L10 9" /><path d="m20 10-1.5 2 1.5 2" /><path d="M22 12h-6.5L14 15" /><path d="m4 10 1.5 2L4 14" /><path d="m7 21 3-6-1.5-3" /><path d="m7 3 3 6h4" />',
  package: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /><path d="M12 22V12" /><polyline points="3.29 7 12 12 20.71 7" /><path d="m7.5 4.27 9 5.15" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6h4" />',
  archive: '<rect width="20" height="5" x="2" y="3" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" /><path d="M10 12h4" />',
  check: '<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />'
};

const CATEGORY_ICONS = {
  produce: "leaf",
  dairy: "milk",
  "meat-seafood": "utensils",
  pantry: "package",
  bakery: "croissant",
  frozen: "snowflake",
  other: "package"
};

export function lucideIcon(name, className = "") {
  const paths = ICON_PATHS[name];
  if (!paths) throw new RangeError("Unknown Lucide icon: " + name);
  return '<svg class="lucide-icon ' + className + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + paths + '</svg>';
}

export function categoryIcon(category) {
  return lucideIcon(CATEGORY_ICONS[category] || "package", "category-icon");
}
