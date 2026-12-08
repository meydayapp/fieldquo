// app/data/standardAddOns.i18n.js
//
// The standard add-ons of app/data/standardAddOns.js in every document
// language beyond French (which lives in standardAddOns.fr.js, the original
// of this shape). Keyed by the English NAME, for the reason that file gives:
// it is how a seeded Product row is found again.
//
// ── Why the presets ship translated ─────────────────────────────────────────
//
// The owner: "anything in /app/settings/translations should be things that
// don't yet have translations, like custom services." A seeded add-on is not
// something the company wrote; asking them to translate "Soft-Close Hinges"
// into Punjabi is homework FieldQuo set itself. So every language the
// documents can be issued in (app/i18n/languages.js) is here, the seeder
// writes all of them at creation marked `source: "catalogue"`, and the
// translations page hides a row whose catalogue translation is current.
//
// Same rules as the English and the French: what is done, per what unit. No
// price, no brand, no promise beyond what the English already makes.
// scripts/check-preset-translations.mjs holds every name to every language.

export const STANDARD_ADDONS_I18N = {
  es: {
    "New Handles — supply & install": { name: "Tiradores nuevos — suministro e instalación", description: "Perforación e instalación de tiradores nuevos, por orificio." },
    "Soft-Close Hinges": { name: "Bisagras de cierre suave", description: "Instalación de bisagras de cierre suave, por puerta." },
    "Soft-Close Drawer Slides": { name: "Correderas de cajón de cierre suave", description: "Instalación de correderas de extensión total y cierre suave, por cajón." },
    "Two-Tone Finish": { name: "Acabado en dos tonos", description: "Segundo color — enmascarado, preparación y ciclos de pulverizado adicionales." },
    "Glass Inserts": { name: "Insertos de vidrio", description: "Preparación de las puertas para insertos de vidrio, por puerta (vidrio aparte)." },
    "New Painted MDF Doors": { name: "Puertas nuevas de MDF pintadas", description: "Puertas nuevas de MDF para pintar, por puerta." },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "Puertas de termolaminado / vinilo", description: "Puertas nuevas de MDF revestidas de termolaminado o vinilo, por puerta." },
    "Cabinet Box Skinning — veneer/laminate": { name: "Revestimiento de cuerpos — chapa/laminado", description: "Revestimiento de las caras visibles de los cuerpos con chapa o laminado." },
    "Crown Moulding": { name: "Moldura de corona", description: "Suministro e instalación de moldura de corona, por pie lineal." },
    "Under-Cabinet LED Lighting": { name: "Iluminación LED bajo gabinete", description: "Iluminación LED bajo gabinete, por pie lineal." },
    "Pull-Out Shelf": { name: "Estante extraíble", description: "Suministro e instalación de un estante extraíble." },
    "Countertop Supply & Installation": { name: "Suministro e instalación de encimera", description: "Suministro e instalación de la encimera. El fabricante incluye la instalación en el precio de la losa, por lo que no es una línea aparte." },
    "Backsplash": { name: "Salpicadero", description: "Salpicadero a juego — altura elegida en la cotización." },
    "Sink / Undermount Cutout": { name: "Corte para fregadero / bajo encimera", description: "Corte y pulido de la abertura para fregadero o montaje bajo encimera." },
    "Waterfall Edge": { name: "Borde en cascada", description: "Fabricación e instalación de un borde en cascada." },
    "Countertop Removal": { name: "Retiro de encimera", description: "Retiro de las encimeras existentes." },
    "Disposal Fee": { name: "Cargo por disposición", description: "Transporte y disposición de las encimeras viejas." },
    "Travel Fee": { name: "Cargo por desplazamiento", description: "Desplazamiento fuera del área de servicio habitual." },
    "Stair Treads — refinishing": { name: "Huellas de escalera — refinado", description: "Lijado, tinte y acabado de cada huella." },
    "Risers — painting": { name: "Contrahuellas — pintura", description: "Preparación y pintura de cada contrahuella." },
    "Balusters / Spindles — painting": { name: "Balaustres — pintura", description: "Preparación y pintura de cada balaustre." },
    "Newel Posts — painting": { name: "Postes de arranque — pintura", description: "Preparación y pintura de cada poste de arranque." },
    "Handrail — refinishing": { name: "Pasamanos — refinado", description: "Lijado, tinte y acabado del pasamanos, por pie lineal." },
    "Landing / Hallway — refinishing": { name: "Descanso / pasillo — refinado", description: "Refinado del piso del descanso o del pasillo contiguo, por pie cuadrado." },
  },
  uk: {
    "New Handles — supply & install": { name: "Нові ручки — постачання та встановлення", description: "Свердління та встановлення нових ручок, за отвір." },
    "Soft-Close Hinges": { name: "Завіси з плавним закриванням", description: "Встановлення завіс із плавним закриванням, за дверцята." },
    "Soft-Close Drawer Slides": { name: "Напрямні шухляд із плавним закриванням", description: "Встановлення напрямних повного висування з плавним закриванням, за шухляду." },
    "Two-Tone Finish": { name: "Двоколірне оздоблення", description: "Другий колір — додаткове маскування, підготовка та цикли розпилення." },
    "Glass Inserts": { name: "Скляні вставки", description: "Підготовка дверцят під скляні вставки, за дверцята (скло окремо)." },
    "New Painted MDF Doors": { name: "Нові фарбовані фасади з МДФ", description: "Нові фасади з МДФ під фарбування, за дверцята." },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "Фасади в термоплівці / вінілі", description: "Нові фасади з МДФ у термоплівці або вінілі, за дверцята." },
    "Cabinet Box Skinning — veneer/laminate": { name: "Облицювання корпусів — шпон/ламінат", description: "Облицювання видимих поверхонь корпусів шпоном або ламінатом." },
    "Crown Moulding": { name: "Карниз", description: "Постачання та встановлення карниза, за погонний фут." },
    "Under-Cabinet LED Lighting": { name: "LED-підсвітка під шафами", description: "LED-підсвітка під шафами, за погонний фут." },
    "Pull-Out Shelf": { name: "Висувна полиця", description: "Постачання та встановлення висувної полиці." },
    "Countertop Supply & Installation": { name: "Постачання та встановлення стільниці", description: "Постачання та встановлення стільниці. Виробник включає монтаж у ціну плити, тому це не окремий рядок." },
    "Backsplash": { name: "Фартух", description: "Фартух у тон — висота за кошторисом." },
    "Sink / Undermount Cutout": { name: "Виріз під мийку / врізну мийку", description: "Вирізання та полірування отвору під мийку або врізну мийку." },
    "Waterfall Edge": { name: "Край «водоспад»", description: "Виготовлення та встановлення краю «водоспад»." },
    "Countertop Removal": { name: "Демонтаж стільниці", description: "Демонтаж наявних стільниць." },
    "Disposal Fee": { name: "Плата за утилізацію", description: "Вивезення та утилізація старих стільниць." },
    "Travel Fee": { name: "Плата за виїзд", description: "Виїзд за межі стандартної зони обслуговування." },
    "Stair Treads — refinishing": { name: "Сходинки — реставрація", description: "Шліфування, тонування та оздоблення кожної сходинки." },
    "Risers — painting": { name: "Підсходинки — фарбування", description: "Підготовка та фарбування кожної підсходинки." },
    "Balusters / Spindles — painting": { name: "Балясини — фарбування", description: "Підготовка та фарбування кожної балясини." },
    "Newel Posts — painting": { name: "Опорні стовпи — фарбування", description: "Підготовка та фарбування кожного опорного стовпа." },
    "Handrail — refinishing": { name: "Поручень — реставрація", description: "Шліфування, тонування та оздоблення поручня, за погонний фут." },
    "Landing / Hallway — refinishing": { name: "Сходовий майданчик / коридор — реставрація", description: "Реставрація підлоги майданчика або суміжного коридору, за квадратний фут." },
  },
  pa: {
    "New Handles — supply & install": { name: "ਨਵੇਂ ਹੈਂਡਲ — ਸਪਲਾਈ ਅਤੇ ਫਿਟਿੰਗ", description: "ਨਵੇਂ ਹੈਂਡਲ/ਖਿੱਚਣ ਵਾਲਿਆਂ ਦੀ ਡ੍ਰਿਲਿੰਗ ਅਤੇ ਫਿਟਿੰਗ, ਪ੍ਰਤੀ ਛੇਕ।" },
    "Soft-Close Hinges": { name: "ਸੌਫਟ-ਕਲੋਜ਼ ਕਬਜ਼ੇ", description: "ਸੌਫਟ-ਕਲੋਜ਼ ਕਬਜ਼ਿਆਂ ਦੀ ਫਿਟਿੰਗ, ਪ੍ਰਤੀ ਦਰਵਾਜ਼ਾ।" },
    "Soft-Close Drawer Slides": { name: "ਸੌਫਟ-ਕਲੋਜ਼ ਦਰਾਜ਼ ਸਲਾਈਡਾਂ", description: "ਪੂਰੀ ਖੁੱਲ੍ਹਣ ਵਾਲੀਆਂ ਸੌਫਟ-ਕਲੋਜ਼ ਦਰਾਜ਼ ਸਲਾਈਡਾਂ ਦੀ ਫਿਟਿੰਗ, ਪ੍ਰਤੀ ਦਰਾਜ਼।" },
    "Two-Tone Finish": { name: "ਦੋ-ਰੰਗੀ ਫਿਨਿਸ਼", description: "ਦੂਜਾ ਰੰਗ — ਵਾਧੂ ਮਾਸਕਿੰਗ, ਤਿਆਰੀ ਅਤੇ ਸਪਰੇਅ ਗੇੜ।" },
    "Glass Inserts": { name: "ਕੱਚ ਦੇ ਇਨਸਰਟ", description: "ਕੱਚ ਦੇ ਇਨਸਰਟਾਂ ਲਈ ਦਰਵਾਜ਼ਿਆਂ ਦੀ ਤਿਆਰੀ, ਪ੍ਰਤੀ ਦਰਵਾਜ਼ਾ (ਕੱਚ ਵੱਖਰਾ)।" },
    "New Painted MDF Doors": { name: "ਨਵੇਂ ਪੇਂਟ ਕੀਤੇ MDF ਦਰਵਾਜ਼ੇ", description: "ਪੇਂਟ ਲਈ ਤਿਆਰ ਨਵੇਂ MDF ਦਰਵਾਜ਼ੇ, ਪ੍ਰਤੀ ਦਰਵਾਜ਼ਾ।" },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "ਥਰਮੋਫੌਇਲ / ਵਿਨਾਇਲ ਲਪੇਟੇ ਦਰਵਾਜ਼ੇ", description: "ਥਰਮੋਫੌਇਲ ਜਾਂ ਵਿਨਾਇਲ ਨਾਲ ਲਪੇਟੇ ਨਵੇਂ MDF ਦਰਵਾਜ਼ੇ, ਪ੍ਰਤੀ ਦਰਵਾਜ਼ਾ।" },
    "Cabinet Box Skinning — veneer/laminate": { name: "ਕੈਬਿਨੇਟ ਬਾਕਸ ਸਕਿਨਿੰਗ — ਵਿਨੀਅਰ/ਲੈਮੀਨੇਟ", description: "ਕੈਬਿਨੇਟ ਬਾਕਸਾਂ ਦੀਆਂ ਦਿਸਦੀਆਂ ਸਤਹਾਂ 'ਤੇ ਵਿਨੀਅਰ ਜਾਂ ਲੈਮੀਨੇਟ ਲਗਾਉਣਾ।" },
    "Crown Moulding": { name: "ਕ੍ਰਾਊਨ ਮੋਲਡਿੰਗ", description: "ਕ੍ਰਾਊਨ ਮੋਲਡਿੰਗ ਦੀ ਸਪਲਾਈ ਅਤੇ ਫਿਟਿੰਗ, ਪ੍ਰਤੀ ਲੀਨੀਅਰ ਫੁੱਟ।" },
    "Under-Cabinet LED Lighting": { name: "ਕੈਬਿਨੇਟ ਹੇਠਾਂ LED ਰੋਸ਼ਨੀ", description: "ਕੈਬਿਨੇਟ ਹੇਠਾਂ LED ਰੋਸ਼ਨੀ, ਪ੍ਰਤੀ ਲੀਨੀਅਰ ਫੁੱਟ।" },
    "Pull-Out Shelf": { name: "ਬਾਹਰ ਖਿੱਚਣ ਵਾਲੀ ਸ਼ੈਲਫ", description: "ਬਾਹਰ ਖਿੱਚਣ ਵਾਲੀ ਸ਼ੈਲਫ ਦੀ ਸਪਲਾਈ ਅਤੇ ਫਿਟਿੰਗ।" },
    "Countertop Supply & Installation": { name: "ਕਾਊਂਟਰਟੌਪ ਸਪਲਾਈ ਅਤੇ ਫਿਟਿੰਗ", description: "ਕਾਊਂਟਰਟੌਪ ਦੀ ਸਪਲਾਈ ਅਤੇ ਫਿਟਿੰਗ। ਫੈਬਰੀਕੇਟਰ ਫਿਟਿੰਗ ਨੂੰ ਸਲੈਬ ਦੀ ਕੀਮਤ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਵੱਖਰੀ ਲਾਈਨ ਨਹੀਂ ਹੈ।" },
    "Backsplash": { name: "ਬੈਕਸਪਲੈਸ਼", description: "ਮੇਲ ਖਾਂਦਾ ਬੈਕਸਪਲੈਸ਼ — ਉਚਾਈ ਕੋਟ ਵਿੱਚ ਚੁਣੀ ਗਈ।" },
    "Sink / Undermount Cutout": { name: "ਸਿੰਕ / ਅੰਡਰਮਾਊਂਟ ਕੱਟਆਊਟ", description: "ਸਿੰਕ ਜਾਂ ਅੰਡਰਮਾਊਂਟ ਲਈ ਖੁੱਲ੍ਹ ਦੀ ਕਟਾਈ ਅਤੇ ਪਾਲਿਸ਼।" },
    "Waterfall Edge": { name: "ਵਾਟਰਫਾਲ ਕਿਨਾਰਾ", description: "ਵਾਟਰਫਾਲ ਕਿਨਾਰੇ ਦੀ ਬਣਤਰ ਅਤੇ ਫਿਟਿੰਗ।" },
    "Countertop Removal": { name: "ਕਾਊਂਟਰਟੌਪ ਹਟਾਉਣਾ", description: "ਮੌਜੂਦਾ ਕਾਊਂਟਰਟੌਪਾਂ ਨੂੰ ਹਟਾਉਣਾ।" },
    "Disposal Fee": { name: "ਨਿਪਟਾਰਾ ਫੀਸ", description: "ਪੁਰਾਣੇ ਕਾਊਂਟਰਟੌਪਾਂ ਨੂੰ ਲੈ ਜਾਣਾ ਅਤੇ ਨਿਪਟਾਰਾ।" },
    "Travel Fee": { name: "ਸਫ਼ਰ ਫੀਸ", description: "ਮਿਆਰੀ ਸੇਵਾ ਖੇਤਰ ਤੋਂ ਬਾਹਰ ਦਾ ਸਫ਼ਰ।" },
    "Stair Treads — refinishing": { name: "ਪੌੜੀ ਦੇ ਪੈਰ-ਪੱਟ — ਰੀਫਿਨਿਸ਼ਿੰਗ", description: "ਹਰ ਪੈਰ-ਪੱਟ ਦੀ ਸੈਂਡਿੰਗ, ਸਟੇਨ ਅਤੇ ਫਿਨਿਸ਼।" },
    "Risers — painting": { name: "ਰਾਈਜ਼ਰ — ਪੇਂਟਿੰਗ", description: "ਹਰ ਰਾਈਜ਼ਰ ਦੀ ਤਿਆਰੀ ਅਤੇ ਪੇਂਟ।" },
    "Balusters / Spindles — painting": { name: "ਬੈਲਸਟਰ / ਸਪਿੰਡਲ — ਪੇਂਟਿੰਗ", description: "ਹਰ ਬੈਲਸਟਰ ਜਾਂ ਸਪਿੰਡਲ ਦੀ ਤਿਆਰੀ ਅਤੇ ਪੇਂਟ।" },
    "Newel Posts — painting": { name: "ਨਿਊਲ ਪੋਸਟ — ਪੇਂਟਿੰਗ", description: "ਹਰ ਨਿਊਲ ਪੋਸਟ ਦੀ ਤਿਆਰੀ ਅਤੇ ਪੇਂਟ।" },
    "Handrail — refinishing": { name: "ਹੈਂਡਰੇਲ — ਰੀਫਿਨਿਸ਼ਿੰਗ", description: "ਹੈਂਡਰੇਲ ਦੀ ਸੈਂਡਿੰਗ, ਸਟੇਨ ਅਤੇ ਫਿਨਿਸ਼, ਪ੍ਰਤੀ ਲੀਨੀਅਰ ਫੁੱਟ।" },
    "Landing / Hallway — refinishing": { name: "ਲੈਂਡਿੰਗ / ਹਾਲਵੇਅ — ਰੀਫਿਨਿਸ਼ਿੰਗ", description: "ਲੈਂਡਿੰਗ ਜਾਂ ਨਾਲ ਲੱਗਦੇ ਹਾਲਵੇਅ ਦੇ ਫਰਸ਼ ਦੀ ਰੀਫਿਨਿਸ਼ਿੰਗ, ਪ੍ਰਤੀ ਵਰਗ ਫੁੱਟ।" },
  },
  tl: {
    "New Handles — supply & install": { name: "Mga bagong hawakan — supply at pagkabit", description: "Pagbutas at pagkabit ng mga bagong hawakan, bawat butas." },
    "Soft-Close Hinges": { name: "Soft-close na bisagra", description: "Pagkabit ng soft-close na bisagra, bawat pinto." },
    "Soft-Close Drawer Slides": { name: "Soft-close na slide ng drawer", description: "Pagkabit ng full-extension na soft-close na slide ng drawer, bawat drawer." },
    "Two-Tone Finish": { name: "Two-tone na finish", description: "Pangalawang kulay — karagdagang masking, paghahanda at spray cycle." },
    "Glass Inserts": { name: "Mga glass insert", description: "Paghahanda ng mga pinto para sa glass insert, bawat pinto (hiwalay ang salamin)." },
    "New Painted MDF Doors": { name: "Mga bagong pintadong MDF na pinto", description: "Mga bagong MDF na pinto na handa nang pintahan, bawat pinto." },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "Mga pintong thermofoil / vinyl", description: "Mga bagong MDF na pintong nababalot ng thermofoil o vinyl, bawat pinto." },
    "Cabinet Box Skinning — veneer/laminate": { name: "Pagbabalot ng cabinet box — veneer/laminate", description: "Pagbabalot ng mga nakikitang mukha ng cabinet box ng veneer o laminate." },
    "Crown Moulding": { name: "Crown moulding", description: "Supply at pagkabit ng crown moulding, bawat linear foot." },
    "Under-Cabinet LED Lighting": { name: "LED na ilaw sa ilalim ng cabinet", description: "LED na ilaw sa ilalim ng cabinet, bawat linear foot." },
    "Pull-Out Shelf": { name: "Pull-out na estante", description: "Supply at pagkabit ng pull-out na estante." },
    "Countertop Supply & Installation": { name: "Supply at pagkabit ng countertop", description: "Supply at pagkabit ng countertop. Kasama na ng fabricator ang pagkabit sa presyo ng slab, kaya hindi ito hiwalay na linya." },
    "Backsplash": { name: "Backsplash", description: "Katernong backsplash — taas na pinili sa quote." },
    "Sink / Undermount Cutout": { name: "Hiwa para sa lababo / undermount", description: "Paghiwa at pagpakinis ng butas para sa lababo o undermount." },
    "Waterfall Edge": { name: "Waterfall na gilid", description: "Paggawa at pagkabit ng waterfall na gilid." },
    "Countertop Removal": { name: "Pagtanggal ng countertop", description: "Pagtanggal ng mga umiiral na countertop." },
    "Disposal Fee": { name: "Bayad sa pagtatapon", description: "Paghakot at pagtatapon ng mga lumang countertop." },
    "Travel Fee": { name: "Bayad sa biyahe", description: "Biyahe sa labas ng karaniwang lugar ng serbisyo." },
    "Stair Treads — refinishing": { name: "Mga baitang ng hagdan — refinishing", description: "Pagliha, pag-stain at pag-finish ng bawat baitang." },
    "Risers — painting": { name: "Mga riser — pagpipinta", description: "Paghahanda at pagpipinta ng bawat riser." },
    "Balusters / Spindles — painting": { name: "Mga baluster — pagpipinta", description: "Paghahanda at pagpipinta ng bawat baluster." },
    "Newel Posts — painting": { name: "Mga newel post — pagpipinta", description: "Paghahanda at pagpipinta ng bawat newel post." },
    "Handrail — refinishing": { name: "Handrail — refinishing", description: "Pagliha, pag-stain at pag-finish ng handrail, bawat linear foot." },
    "Landing / Hallway — refinishing": { name: "Landing / pasilyo — refinishing", description: "Refinishing ng sahig ng landing o katabing pasilyo, bawat square foot." },
  },
  de: {
    "New Handles — supply & install": { name: "Neue Griffe — Lieferung und Montage", description: "Bohren und Montieren neuer Griffe, je Bohrung." },
    "Soft-Close Hinges": { name: "Scharniere mit Dämpfung", description: "Montage gedämpfter Scharniere, je Tür." },
    "Soft-Close Drawer Slides": { name: "Schubladenauszüge mit Dämpfung", description: "Montage gedämpfter Vollauszüge, je Schublade." },
    "Two-Tone Finish": { name: "Zweifarbige Lackierung", description: "Zweite Farbe — zusätzliches Abkleben, Vorbereiten und Spritzdurchgänge." },
    "Glass Inserts": { name: "Glaseinsätze", description: "Vorbereitung der Türen für Glaseinsätze, je Tür (Glas separat)." },
    "New Painted MDF Doors": { name: "Neue lackierte MDF-Fronten", description: "Neue lackierfähige MDF-Fronten, je Tür." },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "Folienbeschichtete Fronten", description: "Neue MDF-Fronten mit Thermofolie oder Vinyl beschichtet, je Tür." },
    "Cabinet Box Skinning — veneer/laminate": { name: "Korpusverkleidung — Furnier/Laminat", description: "Verkleidung der sichtbaren Korpusflächen mit Furnier oder Laminat." },
    "Crown Moulding": { name: "Kranzleiste", description: "Lieferung und Montage einer Kranzleiste, je laufendem Fuß." },
    "Under-Cabinet LED Lighting": { name: "LED-Unterbaubeleuchtung", description: "LED-Beleuchtung unter den Oberschränken, je laufendem Fuß." },
    "Pull-Out Shelf": { name: "Auszugsboden", description: "Lieferung und Montage eines Auszugsbodens." },
    "Countertop Supply & Installation": { name: "Arbeitsplatte — Lieferung und Montage", description: "Lieferung und Montage der Arbeitsplatte. Der Hersteller rechnet die Montage in den Plattenpreis ein, daher keine eigene Position." },
    "Backsplash": { name: "Rückwand", description: "Passende Rückwand — Höhe laut Angebot." },
    "Sink / Undermount Cutout": { name: "Ausschnitt für Spüle / Unterbau", description: "Schneiden und Polieren des Ausschnitts für Spüle oder Unterbaubecken." },
    "Waterfall Edge": { name: "Wangenkante", description: "Fertigung und Montage einer seitlich herabgezogenen Wangenkante." },
    "Countertop Removal": { name: "Ausbau der Arbeitsplatte", description: "Ausbau der vorhandenen Arbeitsplatten." },
    "Disposal Fee": { name: "Entsorgungspauschale", description: "Abtransport und Entsorgung der alten Arbeitsplatten." },
    "Travel Fee": { name: "Anfahrtspauschale", description: "Anfahrt außerhalb des üblichen Einsatzgebiets." },
    "Stair Treads — refinishing": { name: "Trittstufen — Aufarbeitung", description: "Schleifen, Beizen und Versiegeln jeder Trittstufe." },
    "Risers — painting": { name: "Setzstufen — Lackierung", description: "Vorbereiten und Lackieren jeder Setzstufe." },
    "Balusters / Spindles — painting": { name: "Geländerstäbe — Lackierung", description: "Vorbereiten und Lackieren jedes Geländerstabs." },
    "Newel Posts — painting": { name: "Geländerpfosten — Lackierung", description: "Vorbereiten und Lackieren jedes Geländerpfostens." },
    "Handrail — refinishing": { name: "Handlauf — Aufarbeitung", description: "Schleifen, Beizen und Versiegeln des Handlaufs, je laufendem Fuß." },
    "Landing / Hallway — refinishing": { name: "Podest / Flur — Aufarbeitung", description: "Aufarbeitung des Podest- oder angrenzenden Flurbodens, je Quadratfuß." },
  },
  it: {
    "New Handles — supply & install": { name: "Maniglie nuove — fornitura e posa", description: "Foratura e posa delle maniglie nuove, per foro." },
    "Soft-Close Hinges": { name: "Cerniere a chiusura ammortizzata", description: "Posa di cerniere a chiusura ammortizzata, per anta." },
    "Soft-Close Drawer Slides": { name: "Guide cassetto a chiusura ammortizzata", description: "Posa di guide a estrazione totale con chiusura ammortizzata, per cassetto." },
    "Two-Tone Finish": { name: "Finitura bicolore", description: "Secondo colore — mascherature, preparazione e cicli di verniciatura aggiuntivi." },
    "Glass Inserts": { name: "Inserti in vetro", description: "Preparazione delle ante per inserti in vetro, per anta (vetro escluso)." },
    "New Painted MDF Doors": { name: "Ante nuove in MDF verniciate", description: "Ante nuove in MDF da verniciare, per anta." },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "Ante in termofoil / vinile", description: "Ante nuove in MDF rivestite in termofoil o vinile, per anta." },
    "Cabinet Box Skinning — veneer/laminate": { name: "Rivestimento fianchi — impiallacciatura/laminato", description: "Rivestimento delle superfici a vista dei mobili con impiallacciatura o laminato." },
    "Crown Moulding": { name: "Cornice superiore", description: "Fornitura e posa della cornice superiore, per piede lineare." },
    "Under-Cabinet LED Lighting": { name: "Illuminazione LED sottopensile", description: "Illuminazione LED sottopensile, per piede lineare." },
    "Pull-Out Shelf": { name: "Ripiano estraibile", description: "Fornitura e posa di un ripiano estraibile." },
    "Countertop Supply & Installation": { name: "Fornitura e posa del piano di lavoro", description: "Fornitura e posa del piano di lavoro. Il fabbricante include la posa nel prezzo della lastra, quindi non è una voce separata." },
    "Backsplash": { name: "Alzatina", description: "Alzatina coordinata — altezza scelta nel preventivo." },
    "Sink / Undermount Cutout": { name: "Foro per lavello / sottopiano", description: "Taglio e lucidatura dell'apertura per lavello o sottopiano." },
    "Waterfall Edge": { name: "Bordo a cascata", description: "Realizzazione e posa di un bordo a cascata." },
    "Countertop Removal": { name: "Rimozione del piano di lavoro", description: "Rimozione dei piani di lavoro esistenti." },
    "Disposal Fee": { name: "Costo di smaltimento", description: "Trasporto e smaltimento dei vecchi piani di lavoro." },
    "Travel Fee": { name: "Costo di trasferta", description: "Trasferta fuori dalla zona di servizio abituale." },
    "Stair Treads — refinishing": { name: "Pedate — rifinitura", description: "Levigatura, tinteggiatura e finitura di ogni pedata." },
    "Risers — painting": { name: "Alzate — verniciatura", description: "Preparazione e verniciatura di ogni alzata." },
    "Balusters / Spindles — painting": { name: "Balaustri — verniciatura", description: "Preparazione e verniciatura di ogni balaustro." },
    "Newel Posts — painting": { name: "Pilastrini — verniciatura", description: "Preparazione e verniciatura di ogni pilastrino." },
    "Handrail — refinishing": { name: "Corrimano — rifinitura", description: "Levigatura, tinteggiatura e finitura del corrimano, per piede lineare." },
    "Landing / Hallway — refinishing": { name: "Pianerottolo / corridoio — rifinitura", description: "Rifinitura del pavimento del pianerottolo o del corridoio adiacente, per piede quadrato." },
  },
  // ── Chinese, between it and ru, which is app/i18n/languages.js's order ────
  //
  // CATALOGUE_LANGUAGES is ["fr", ...Object.keys(STANDARD_ADDONS_I18N)], so
  // adding this block is what makes zh a catalogue language at all and what
  // the seeder iterates — the position is for a reader, the presence is not.
  //
  // Nothing here branches on a count: the table is names and descriptions,
  // with no interpolation and no one/many form to collapse. That is worth
  // saying rather than assuming, because Chinese marks no plural and an
  // English-shaped "{n} door{s}" would print a Latin "s" on a quote.
  //
  // ── What the font subset allowed ──────────────────────────────────────────
  //
  // These names PRINT: a seeded add-on picked on a Chinese quote renders
  // through Product.translations into the PDF, so every character was swept
  // against the GB 2312 level 1 cut of Noto Sans SC that lib/documents/
  // pdfFont.js bundles, read out of the shipped face's own cmap. Nothing had
  // to be reworded — unlike lib/documents/serviceContent.zh.js, which lost
  // 封檐板, 檐底板 and 氡 to that cut. Worth knowing: this file is NOT on
  // scripts/check-cjk-pdf-charset.mjs's list, so nothing re-checks it when
  // someone edits a name here.
  //
  // Trade words come from serviceContent.zh.js and app/i18n/industries/zh.js
  // rather than being re-coined — 柜门, 台面, 饰面, 热覆膜, 乙烯基,
  // 中密度板, 踏板, 立板, 栏杆立柱, 大柱, 扶手, 转角平台. 栏杆立柱 covers
  // both of the English's "balusters / spindles": Chinese has one word, and
  // inventing a second to mirror the slash would read as two different parts.
  // Like the French, a name used by two categories (Two-Tone Finish on
  // cabinets and on stairs; Glass Inserts with and without the glass note)
  // gets ONE sentence, written to fit both.
  zh: {
    "New Handles — supply & install": { name: "新拉手 — 供货与安装", description: "钻孔并安装新的拉手或把手，按孔计价。" },
    "Soft-Close Hinges": { name: "阻尼铰链", description: "在每扇柜门上安装阻尼铰链，按门计价。" },
    "Soft-Close Drawer Slides": { name: "阻尼抽屉滑轨", description: "安装全展式阻尼抽屉滑轨，按每个抽屉计价。" },
    "Two-Tone Finish": { name: "双色饰面", description: "第二种颜色 — 需要额外的遮蔽、准备和喷涂道次。" },
    "Glass Inserts": { name: "玻璃嵌板", description: "柜门按玻璃嵌板做好准备，按门计价（玻璃另行供应）。" },
    "New Painted MDF Doors": { name: "新的中密度板喷漆柜门", description: "可供喷漆的新中密度板柜门，按门计价。" },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "热覆膜 / 乙烯基包覆柜门", description: "表面覆热覆膜或乙烯基的新中密度板柜门，按门计价。" },
    "Cabinet Box Skinning — veneer/laminate": { name: "柜体饰面贴皮 — 木皮/防火板", description: "用木皮或防火板重做柜体可见面的饰面。" },
    "Crown Moulding": { name: "顶部装饰线条", description: "供货并安装顶部装饰线条，按延长英尺计价。" },
    "Under-Cabinet LED Lighting": { name: "橱柜下 LED 灯带", description: "安装在吊柜下方的 LED 照明，按延长英尺计价。" },
    "Pull-Out Shelf": { name: "抽拉式搁板", description: "供货并安装一块抽拉式或滑出式搁板。" },
    "Countertop Supply & Installation": { name: "台面 — 供货与安装", description: "供货并安装台面。加工厂已把安装费含在板材价格内，所以不单列一行。" },
    "Backsplash": { name: "挡水板", description: "与台面配套的挡水板 — 高度在报价单上选定。" },
    "Sink / Undermount Cutout": { name: "水槽 / 台下盆开孔", description: "按水槽或台下盆切割并打磨台面开孔。" },
    "Waterfall Edge": { name: "瀑布边", description: "加工并安装台面的瀑布式落地侧边。" },
    "Countertop Removal": { name: "拆除原有台面", description: "把已经装好的原有台面全部拆除下来。" },
    "Disposal Fee": { name: "清运费", description: "把拆下来的旧台面运走，并送去处置。" },
    "Travel Fee": { name: "交通费", description: "超出标准服务区域范围的出行路程。" },
    "Stair Treads — refinishing": { name: "楼梯踏板 — 重做饰面", description: "每一块踏板打磨、上色并做保护涂层。" },
    "Risers — painting": { name: "立板 — 油漆", description: "每一块立板都做基层处理并上漆。" },
    "Balusters / Spindles — painting": { name: "栏杆立柱 — 油漆", description: "每一根栏杆立柱都做基层处理并上漆。" },
    "Newel Posts — painting": { name: "楼梯大柱 — 油漆", description: "每一根楼梯大柱都做基层处理并上漆。" },
    "Handrail — refinishing": { name: "扶手 — 重做饰面", description: "扶手打磨、上色并做保护涂层，按延长英尺计价。" },
    "Landing / Hallway — refinishing": { name: "转角平台 / 走廊 — 重做饰面", description: "转角平台或相邻走廊的地面重做饰面，按平方英尺计价。" },
  },
  // ── Korean, beside Chinese for the same reason ────────────────────────────
  //
  // Like the Chinese block: no interpolation and no one/many branch to
  // collapse here, which is the shape Korean wants anyway — it marks no
  // grammatical number. And because nothing is interpolated, no postposition
  // in this table ever follows a value the code cannot sound out; the per-unit
  // phrasing is "<단위>당 …합니다", so 당 attaches to a Korean counter noun
  // (구멍, 문짝, 서랍, 피트) and never to a number or a name.
  //
  // Every syllable is inside the KS X 1001 cut of Noto Sans KR that
  // lib/documents/pdfFont.js bundles, read from the shipped face's cmap —
  // these names print on a homeowner's quote. Nothing had to be reworded,
  // which matches what serviceContent.ko.js found: KS X 1001 covers the stair
  // parts (디딤판, 챌판, 난간 동자, 엄지기둥, 손스침) and the cabinet
  // vocabulary whole.
  //
  // Words come from serviceContent.ko.js and app/i18n/industries/ko.js rather
  // than being re-coined — 문짝, 캐비닛 몸통, 상판, 경첩, 손잡이, 마감,
  // 연마, 착색, 뿜칠, 보양, 반출 — and 견적서 for the quote itself. Polite
  // -습니다 throughout, because this is a line a client reads. As in the
  // French, a name two categories share gets one sentence written to fit both.
  ko: {
    "New Handles — supply & install": { name: "새 손잡이 — 공급 및 설치", description: "구멍당 타공하여 새 손잡이를 설치합니다." },
    "Soft-Close Hinges": { name: "소프트클로징 경첩", description: "문짝당 소프트클로징 경첩을 설치합니다." },
    "Soft-Close Drawer Slides": { name: "소프트클로징 서랍 레일", description: "서랍당 완전 인출형 소프트클로징 레일을 설치합니다." },
    "Two-Tone Finish": { name: "투톤 마감", description: "두 번째 색상 — 추가 보양과 준비, 추가 뿜칠 공정이 들어갑니다." },
    "Glass Inserts": { name: "유리 인서트", description: "문짝당 유리 인서트를 넣을 수 있도록 문짝을 가공합니다(유리는 별도 공급)." },
    "New Painted MDF Doors": { name: "새 도장용 MDF 문짝", description: "문짝당 도장할 수 있는 새 MDF 문짝을 공급합니다." },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "써모포일 / 비닐 랩핑 문짝", description: "문짝당 써모포일이나 비닐로 감싼 새 MDF 문짝을 공급합니다." },
    "Cabinet Box Skinning — veneer/laminate": { name: "캐비닛 몸통 전면 마감 — 무늬목/라미네이트", description: "캐비닛 몸통의 보이는 면을 무늬목이나 라미네이트로 다시 마감합니다." },
    "Crown Moulding": { name: "크라운 몰딩", description: "피트당 크라운 몰딩을 공급하여 설치합니다." },
    "Under-Cabinet LED Lighting": { name: "캐비닛 하부 LED 조명", description: "피트당 캐비닛 하부에 LED 조명을 설치합니다." },
    "Pull-Out Shelf": { name: "슬라이딩 선반", description: "빼서 쓰는 슬라이딩 선반을 공급하여 설치합니다." },
    "Countertop Supply & Installation": { name: "상판 — 공급 및 설치", description: "상판을 공급하여 설치합니다. 제작 업체가 설치비를 슬래브 금액에 포함하므로 별도 항목으로 적지 않습니다." },
    "Backsplash": { name: "백스플래시", description: "상판과 어울리는 백스플래시 — 높이는 견적서에서 정합니다." },
    "Sink / Undermount Cutout": { name: "싱크 / 언더마운트 타공", description: "싱크나 언더마운트 개구부를 타공하고 절단면을 연마합니다." },
    "Waterfall Edge": { name: "워터폴 엣지", description: "워터폴 엣지를 제작하여 설치합니다." },
    "Countertop Removal": { name: "기존 상판 철거", description: "기존에 설치된 상판을 철거합니다." },
    "Disposal Fee": { name: "폐기 비용", description: "철거한 기존 상판을 반출하여 폐기합니다." },
    "Travel Fee": { name: "출장비", description: "기본 서비스 지역을 벗어난 출장입니다." },
    "Stair Treads — refinishing": { name: "계단 디딤판 — 재마감", description: "디딤판마다 연마하고 착색한 뒤 마감합니다." },
    "Risers — painting": { name: "챌판 — 도장", description: "챌판마다 바탕을 정리하고 도장합니다." },
    "Balusters / Spindles — painting": { name: "난간 동자 — 도장", description: "난간 동자마다 바탕을 정리하고 도장합니다." },
    "Newel Posts — painting": { name: "엄지기둥 — 도장", description: "엄지기둥마다 바탕을 정리하고 도장합니다." },
    "Handrail — refinishing": { name: "손스침 — 재마감", description: "피트당 손스침을 연마하고 착색한 뒤 마감합니다." },
    "Landing / Hallway — refinishing": { name: "계단참 / 복도 — 재마감", description: "제곱피트당 계단참이나 이어지는 복도 바닥을 재마감합니다." },
  },
  ru: {
    "New Handles — supply & install": { name: "Новые ручки — поставка и установка", description: "Сверление и установка новых ручек, за отверстие." },
    "Soft-Close Hinges": { name: "Петли с доводчиком", description: "Установка петель с доводчиком, за дверцу." },
    "Soft-Close Drawer Slides": { name: "Направляющие ящиков с доводчиком", description: "Установка направляющих полного выдвижения с доводчиком, за ящик." },
    "Two-Tone Finish": { name: "Двухцветная отделка", description: "Второй цвет — дополнительная оклейка, подготовка и циклы покраски." },
    "Glass Inserts": { name: "Стеклянные вставки", description: "Подготовка дверец под стеклянные вставки, за дверцу (стекло отдельно)." },
    "New Painted MDF Doors": { name: "Новые фасады МДФ под покраску", description: "Новые фасады из МДФ под покраску, за дверцу." },
    "Thermofoil / Vinyl-Wrapped Doors": { name: "Фасады в термоплёнке / виниле", description: "Новые фасады из МДФ в термоплёнке или виниле, за дверцу." },
    "Cabinet Box Skinning — veneer/laminate": { name: "Облицовка корпусов — шпон/ламинат", description: "Облицовка видимых поверхностей корпусов шпоном или ламинатом." },
    "Crown Moulding": { name: "Карниз", description: "Поставка и установка карниза, за погонный фут." },
    "Under-Cabinet LED Lighting": { name: "Светодиодная подсветка под шкафами", description: "Светодиодная подсветка под навесными шкафами, за погонный фут." },
    "Pull-Out Shelf": { name: "Выдвижная полка", description: "Поставка и установка выдвижной полки." },
    "Countertop Supply & Installation": { name: "Столешница — поставка и установка", description: "Поставка и установка столешницы. Изготовитель включает установку в стоимость плиты, поэтому это не отдельная строка." },
    "Backsplash": { name: "Фартук", description: "Фартук в тон — высота указана в смете." },
    "Sink / Undermount Cutout": { name: "Вырез под мойку", description: "Вырезание и полировка отверстия под накладную или подстольную мойку." },
    "Waterfall Edge": { name: "Край «водопад»", description: "Изготовление и установка края «водопад»." },
    "Countertop Removal": { name: "Демонтаж столешницы", description: "Демонтаж существующих столешниц." },
    "Disposal Fee": { name: "Плата за утилизацию", description: "Вывоз и утилизация старых столешниц." },
    "Travel Fee": { name: "Плата за выезд", description: "Выезд за пределы стандартной зоны обслуживания." },
    "Stair Treads — refinishing": { name: "Ступени — реставрация", description: "Шлифовка, тонирование и покрытие каждой ступени." },
    "Risers — painting": { name: "Подступёнки — покраска", description: "Подготовка и покраска каждого подступёнка." },
    "Balusters / Spindles — painting": { name: "Балясины — покраска", description: "Подготовка и покраска каждой балясины." },
    "Newel Posts — painting": { name: "Опорные столбы — покраска", description: "Подготовка и покраска каждого опорного столба." },
    "Handrail — refinishing": { name: "Поручень — реставрация", description: "Шлифовка, тонирование и покрытие поручня, за погонный фут." },
    "Landing / Hallway — refinishing": { name: "Лестничная площадка / коридор — реставрация", description: "Реставрация пола площадки или смежного коридора, за квадратный фут." },
  },
};
