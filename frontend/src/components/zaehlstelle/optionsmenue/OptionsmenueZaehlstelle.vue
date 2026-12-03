<template>
  <div>
    <v-btn
      class="text-none"
      color="secondary"
      prepend-icon="mdi-filter-outline"
      density="default"
      text="Filtereinstellungen"
      @click="dialog = true"
    />

    <v-dialog
      v-model="dialog"
      max-width="900px"
    >
      <v-card
        width="900px"
        variant="flat"
      >
        <v-card-title>
          <v-icon
            start
            icon="mdi-filter-outline"
          />
          Filtereinstellungen
        </v-card-title>

        <v-card-text>
          <v-sheet
            width="100%"
            :max-height="getContentSheetHeight"
            class="overflow-y-auto"
          >
            <v-expansion-panels
              v-model="activePanel"
              variant="accordion"
              focusable
              elevation="0"
            >
              <zeitauswahl-panel v-model="chosenOptions" />

              <fahrzeug-panel v-model="chosenOptions" />

              <verkehrsbeziehungen-panel v-model="chosenOptions" />

              <zaehlungsvergleich-panel
                v-model="chosenOptions"
                :reset-notification="resetNotificationVergleichszaehlung"
              />

              <darstellungsoptionen-panel v-model="chosenOptions" />
            </v-expansion-panels>
          </v-sheet>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            class="text-none"
            color="secondary"
            text="Aktualisiere Daten"
            variant="elevated"
            @click="setOptions"
          />
          <v-spacer />
          <v-btn
            class="text-none"
            color="tertiary"
            text="Zurücksetzen"
            variant="elevated"
            @click="resetOptionsmenu"
          />
          <v-spacer />
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import type LadeZaehlung from "@/types/zaehlung/LadeZaehlung";
import type Options from "@/types/zaehlung/Options";

import { isEmpty, isNil } from "lodash";
import { computed, ref, watch } from "vue";
import { useDisplay } from "vuetify";

import { Fahrzeug, Zaehlart, Zaehldauer, Zeitblock } from "@/api/client";
import DarstellungsoptionenPanel from "@/components/zaehlstelle/optionsmenue/panels/DarstellungsoptionenPanel.vue";
import FahrzeugPanel from "@/components/zaehlstelle/optionsmenue/panels/FahrzeugPanel.vue";
import VerkehrsbeziehungenPanel from "@/components/zaehlstelle/optionsmenue/panels/VerkehrsbeziehungenPanel.vue";
import ZaehlungsvergleichPanel from "@/components/zaehlstelle/optionsmenue/panels/ZaehlungsvergleichPanel.vue";
import ZeitauswahlPanel from "@/components/zaehlstelle/optionsmenue/panels/ZeitauswahlPanel.vue";
import { useSnackbarStore } from "@/store/SnackbarStore";
import { useZaehlstelleStore } from "@/store/ZaehlstelleStore";
import Zeitauswahl from "@/types/enum/Zeitauswahl";
import { zeitblockOrder } from "@/types/enum/ZeitblockText";
import DefaultObjectCreator from "@/util/DefaultObjectCreator";
import { useZaehlstelleUtils } from "@/util/ZaehlstelleUtils";

/**
 * Beschreibung Optionsmenü
 *
 * - Wenn der Tageswert ausgewählt ist, kann kein Radverkehr gewählt werden, da dieser keine Hochrechnungsfaktoren besitzt (Ausnahme 24h-Zählungen)
 * - Bei Auswahl der Spitzenstunde wird per Default erstmal nur die dazugehörige Einheit angezeigt. Alle anderen sind erstmal abgewählt und können
 *    bei Bedarf vom Nutzer aktiviert werden
 * - Per Default werden anfangs nur KFZ, SV, GV, SV% und GV% angezeigt. Alle anderen Werte müssen vom Nutzer selbständig aktiviert werden.
 */

const zaehlstelleStore = useZaehlstelleStore();
const zaehlstelleUtils = useZaehlstelleUtils();
const snackbarStore = useSnackbarStore();
const display = useDisplay();

const dialog = ref(false);
const activePanel = ref(-1);
const chosenOptions = ref(
  DefaultObjectCreator.createDefaultZaehlstelleOptionsDto()
);
const resetNotificationVergleichszaehlung = ref(0);

const options = computed<Options>(() => {
  return zaehlstelleStore.getFilteroptions;
});

const getContentSheetHeight = computed(() => {
  if (display.xl.value) {
    return "750px";
  }
  return "500px";
});

const activeZaehlung = computed<LadeZaehlung>(() => {
  return zaehlstelleStore.getAktiveZaehlung;
});

const isTeilzaehlungFussverkehr = computed(() => {
  return (
    activeZaehlung.value.kategorien.length === 1 &&
    activeZaehlung.value.kategorien[0] === Fahrzeug.Fuss &&
    activeZaehlung.value.zaehldauer !== Zaehldauer.Dauer24Stunden
  );
});

/**
 * Ist {@link true}, wenn für die Zählung NUR die Verkehrsart FUSS beauftragt wurde.
 */
const isOnlyVerkehrsartFuss = computed(() => {
  return (
    activeZaehlung.value.kategorien.length === 1 &&
    activeZaehlung.value.kategorien.includes(Fahrzeug.Fuss)
  );
});

/**
 * Ist {@link true}, wenn für die Zählung NUR die Verkehrsart Rad beauftragt wurde.
 */
const isOnlyVerkehrsartRad = computed(() => {
  return (
    activeZaehlung.value.kategorien.length === 2 &&
    activeZaehlung.value.kategorien.includes(Fahrzeug.Rad) &&
    activeZaehlung.value.kategorien.includes(Fahrzeug.PkwEinheit)
  );
});

/**
 * Ist {@link true}, wenn für die Zählung NUR die Verkehrsarten Rad und FUSS beauftragt wurden.
 */
const areOnlyVerkehrsartenRadAndFuss = computed(() => {
  return (
    activeZaehlung.value.kategorien.length === 3 &&
    activeZaehlung.value.kategorien.includes(Fahrzeug.Rad) &&
    activeZaehlung.value.kategorien.includes(Fahrzeug.PkwEinheit) &&
    activeZaehlung.value.kategorien.includes(Fahrzeug.Fuss)
  );
});

/**
 * Gibt an, ob die Verkehrsart FUSS im Filtermenü vorbelegt sein soll.
 */
const isFussPreselected = computed(() => {
  // FUSS soll nur bei Zählarten FjS, Qu, QjS aktiviert sein oder bei
  // anderen Zählarten, wenn als einzige Verkehrsart NUR FUSS oder NUR Rad
  // UND FUSS beauftragt wurde
  const fussZaehlarten: Zaehlart[] = [Zaehlart.Fjs, Zaehlart.Qu, Zaehlart.Qjs];
  return (
    fussZaehlarten.includes(activeZaehlung.value.zaehlart as Zaehlart) ||
    isOnlyVerkehrsartFuss.value ||
    areOnlyVerkehrsartenRadAndFuss.value
  );
});

/**
 * Gibt an, ob die Verkehrsart Rad im Filtermenü vorbelegt sein soll.
 */
const isRadPreselected = computed(() => {
  // Rad soll nur bei bestimmten Zählarten aktiviert sein oder bei anderen
  // Zählarten, wenn als einzige Verkehrsart NUR Rad oder NUR Rad UND FUSS
  // beauftragt wurde
  const radZaehlarten: Zaehlart[] = [
    Zaehlart.R,
    Zaehlart.Qr,
    Zaehlart.Fjs,
    Zaehlart.Qu,
    Zaehlart.Qjs,
  ];
  return (
    radZaehlarten.includes(activeZaehlung.value.zaehlart as Zaehlart) ||
    isOnlyVerkehrsartRad.value ||
    areOnlyVerkehrsartenRadAndFuss.value
  );
});

/**
 * Ist {@link true}, wenn die Zählung die Zähldauer "Sonderzähldauer" bzw. Zaehldauer.Sonstige hat.
 */
const isSonderzaehldauer = computed(() => {
  return activeZaehlung.value.zaehldauer === Zaehldauer.Sonstige;
});

/**
 * Ist {@link true}, wenn die Zählung die Zähldauer "Sonderzähldauer" hat und die Zeitblöcke Zeitblock.Zb0610 und
 * Zeitblock.Zb1519 vollständig enthalten sind.
 */
const isSonderzaehldauerKurzzeitzaehlung = computed(() => {
  return (
    isSonderzaehldauer.value &&
    activeZaehlung.value.zeitauswahl?.blocks?.has(Zeitblock.Zb0610) &&
    activeZaehlung.value.zeitauswahl?.blocks?.has(Zeitblock.Zb1519)
  );
});

/**
 * Setzt die Default-Einstellungen für das Optionsmenü je nach Zählung
 */
function setDefaultOptionsForZaehlung() {
  const optionsCopy = {} as Options;
  Object.assign(optionsCopy, options.value);

  optionsCopy.zaehldauer = activeZaehlung.value.zaehldauer;

  if (isTeilzaehlungFussverkehr.value && !isSonderzaehldauer.value) {
    optionsCopy.zeitauswahl = Zeitauswahl.BLOCK;
    if (activeZaehlung.value.zaehldauer === Zaehldauer.Dauer13Stunden) {
      optionsCopy.zeitblock = Zeitblock.Zb0619;
    } else if (activeZaehlung.value.zaehldauer === Zaehldauer.Dauer16Stunden) {
      optionsCopy.zeitblock = Zeitblock.Zb0622;
    } else if (activeZaehlung.value.zaehldauer === Zaehldauer.Dauer2X4Stunden) {
      optionsCopy.zeitblock = Zeitblock.Zb0610;
    } else {
      optionsCopy.zeitblock = Zeitblock.Zb0024;
    }
  } else if (
    isSonderzaehldauer.value &&
    !isSonderzaehldauerKurzzeitzaehlung.value
  ) {
    const zbMax = zeitblockOrder.find((zb) =>
      activeZaehlung.value.zeitauswahl?.blocks?.has(zb)
    );
    if (zbMax) {
      // Zeitblock verfügbar --> Zeitblock setzen
      optionsCopy.zeitauswahl = Zeitauswahl.BLOCK;
      optionsCopy.zeitblock = zbMax;
    } else {
      // Kein Zeitblock verfügbar --> Erste verfügbare Stunde setzen
      const firstHour = Array.from(
        activeZaehlung.value.zeitauswahl?.hours ?? []
      )[0];
      if (!isNil(firstHour)) {
        optionsCopy.zeitauswahl = Zeitauswahl.STUNDE;
        optionsCopy.zeitblock = firstHour;
      }
    }
  }

  activeZaehlung.value.kategorien.forEach((fahr) => {
    switch (fahr) {
      // Verkehrsarten
      case Fahrzeug.Kfz:
        optionsCopy.kraftfahrzeugverkehr = true;
        break;
      case Fahrzeug.Sv:
        optionsCopy.schwerverkehr = true;
        break;
      case Fahrzeug.SvP:
        optionsCopy.schwerverkehrsanteilProzent = true;
        break;
      case Fahrzeug.Gv:
        optionsCopy.gueterverkehr = true;
        break;
      case Fahrzeug.GvP:
        optionsCopy.gueterverkehrsanteilProzent = true;
        break;
      case Fahrzeug.Rad:
        optionsCopy.radverkehr = isRadPreselected.value;
        break;
      case Fahrzeug.Fuss:
        optionsCopy.fussverkehr = isFussPreselected.value;
        break;
    }
  });
  optionsCopy.beideRichtungen = false;

  optionsCopy.chosenLaengsverkehre = (
    activeZaehlung.value.laengsverkehr ?? []
  ).map((lv) => ({ ...lv }));
  optionsCopy.chosenQuerungsverkehre = (
    activeZaehlung.value.querungsverkehr ?? []
  ).map((qv) => ({ ...qv }));
  optionsCopy.chosenVerkehrsbeziehungen = (
    activeZaehlung.value.verkehrsbeziehungen ?? []
  ).map((vb) => ({
    von: vb.von,
    nach: vb.nach,
    strassenseite: vb.strassenseite,
  }));

  optionsCopy.idVergleichszaehlungZeitreihe = null;

  chosenOptions.value = optionsCopy;
  saveOptions();
}

/**
 * Speichert die aktuell gewählten Anzeigeoptionen im Vuex Store und schließt den Dialog.
 *
 * @private
 */
function setOptions() {
  if (
    !zaehlstelleUtils.hasSelectedVerkehrsarten(chosenOptions.value) &&
    !zaehlstelleUtils.hasSelectedFahrzeugkategorie(chosenOptions.value)
  ) {
    snackbarStore.showError(
      "Es muss mindestens eine Verkehrsart oder Fahrzeugkategorie ausgewählt sein."
    );
    return;
  }
  if (
    (activeZaehlung.value.zaehlart === Zaehlart.Fjs &&
      isEmpty(chosenOptions.value.chosenLaengsverkehre)) ||
    (activeZaehlung.value.zaehlart === Zaehlart.Qu &&
      isEmpty(chosenOptions.value.chosenQuerungsverkehre)) ||
    (activeZaehlung.value.zaehlart === Zaehlart.Qjs &&
      isEmpty(chosenOptions.value.chosenVerkehrsbeziehungen))
  ) {
    snackbarStore.showError(
      "Es muss mindestens eine Verkehrsbeziehung ausgewählt sein."
    );
    return;
  }
  saveOptions();
  dialog.value = false;
}

/**
 * Speichert die aktuell gewählten Anzeigeoptionen im Vuex Store.
 *
 * @private
 */
function saveOptions() {
  zaehlstelleStore.setFilteroptions(Object.assign({}, chosenOptions.value));
}

// Funktionalität für den "Zurücksetzen" Button
function resetOptionsmenu() {
  resetSizeBelastungsplan();
  resetOptions();
}

function resetOptions() {
  zaehlstelleStore.resetFilteroptions();
  setDefaultOptionsForZaehlung();

  // Signal an Panel senden, dass ein Reset erfolgte
  resetNotificationVergleichszaehlung.value++;
}

function resetSizeBelastungsplan() {
  zaehlstelleStore.resetSizeBelastungsplanSvg();
}

/**
 * Da das Options für die Auswahlfelder im Formular als
 * v-model genutzt wird, muss hier eine Kopie erzeugt werden. Andernfalls
 * würde es zu einer dirketen Veränderung des Stores kommen - was dieser
 * nicht mag.
 */
watch(options, (newOptions: Options) => {
  const options = {} as Options;
  Object.assign(options, newOptions);
  chosenOptions.value = options;
});

watch(
  () => activeZaehlung.value,
  () => {
    if (zaehlstelleStore.isInHistory && zaehlstelleStore.isCalledFromHistory) {
      zaehlstelleStore.reloadFilteroptions();
    } else {
      resetOptions();
    }
  }
);
</script>
