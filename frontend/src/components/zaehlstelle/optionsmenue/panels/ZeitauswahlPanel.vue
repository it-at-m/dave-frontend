<template>
  <v-expansion-panel>
    <v-expansion-panel-title>
      <div>
        <v-icon
          start
          icon="mdi-clock-time-four-outline"
        />
        Zeitauswahl
      </div>
    </v-expansion-panel-title>
    <v-expansion-panel-text class="mt-1">
      <panel-header
        font-size="0.875rem"
        font-weight="bold"
        padding="10px 0 0 0"
        header-text="Zeitauswahl"
      />

      <v-row
        align="start"
        justify="center"
        dense
        no-gutters
      >
        <v-col cols="8">
          <v-radio-group
            v-model="chosenOptionsCopy.zeitauswahl"
            class="mt-3"
            color="quaternary"
            density="compact"
            @update:model-value="zeitauswahlChanged"
          >
            <v-row>
              <v-col cols="6">
                <v-radio
                  label="Tageswert"
                  :value="Zeitauswahl.TAGESWERT"
                  :disabled="
                    (isTeilzaehlung && isOnlyFussverkehrSelected) ||
                    (isSonderzaehldauer && !isSonderzaehldauerKurzzeitzaehlung)
                  "
                  @mouseover="hoverTageswert = true"
                  @mouseleave="hoverTageswert = false"
                />
                <v-radio
                  label="Block"
                  :value="Zeitauswahl.BLOCK"
                  :disabled="isZeitblockValuesEmpty"
                  @mouseover="hoverBlock = true"
                  @mouseleave="hoverBlock = false"
                />
                <v-radio
                  label="Stunde"
                  :value="Zeitauswahl.STUNDE"
                  @mouseover="hoverStunde = true"
                  @mouseleave="hoverStunde = false"
                />
              </v-col>
              <v-col cols="6">
                <v-radio
                  label="Spitzenstunde KFZ"
                  :value="Zeitauswahl.SPITZENSTUNDE_KFZ"
                  :disabled="isTypeDisabled('KFZ')"
                  @mouseover="hoverSpitzenstundeKfz = true"
                  @mouseleave="hoverSpitzenstundeKfz = false"
                />
                <v-radio
                  label="Spitzenstunde Rad"
                  :value="Zeitauswahl.SPITZENSTUNDE_RAD"
                  :disabled="isTypeDisabled('RAD')"
                  @mouseover="hoverSpitzenstundeRad = true"
                  @mouseleave="hoverSpitzenstundeRad = false"
                />
                <v-radio
                  label="Spitzenstunde Fuß"
                  :value="Zeitauswahl.SPITZENSTUNDE_FUSS"
                  :disabled="isTypeDisabled('FUSS')"
                  @mouseover="hoverSpitzenstundeFuss = true"
                  @mouseleave="hoverSpitzenstundeFuss = false"
                />
              </v-col>
            </v-row>
          </v-radio-group>
        </v-col>
        <v-col cols="4">
          <v-card variant="flat">
            {{ helpTextZeitauswahl }}
          </v-card>
        </v-col>
      </v-row>
      <!-- Auszuwählende Zeitblöcke für Blockauswahl oder Spitzenstunde -->
      <v-row no-gutters>
        <v-col cols="4">
          <v-select
            v-if="isZeitauswahlSpitzenstundeOrBlock && !isZeitblockValuesEmpty"
            v-model="chosenOptionsCopy.zeitblock"
            label="Zeitblock"
            :items="zeitblockValues"
            variant="filled"
            density="compact"
            @mouseover="hoverSelectBlockOrSpitzenstunde = true"
            @mouseleave="hoverSelectBlockOrSpitzenstunde = false"
          />
          <!-- Auszuwählende Stunden -->
          <v-select
            v-if="isZeitauswahlStunde"
            v-model="chosenOptionsCopy.zeitblock"
            label="Stunde"
            :items="stuendlichValues"
            variant="filled"
            density="compact"
            @mouseover="hoverSelectStunde = true"
            @mouseleave="hoverSelectStunde = false"
          />
        </v-col>
        <v-spacer />
      </v-row>

      <v-divider />
      <panel-header
        font-size="0.875rem"
        font-weight="bold"
        padding="10px 0 0 0"
        header-text="Zeitintervall"
      />
      <panel-header
        font-size="small"
        font-weight="normal"
        padding="0 0 10px 0"
        header-text="(außer Belastungsplan und Zeitreihe)"
      />

      <v-row
        align="start"
        justify="center"
        dense
        no-gutters
      >
        <v-col cols="4">
          <v-select
            v-model="chosenOptionsCopy.intervall"
            :items="zaehldatenIntervalle"
            label="Zeitintervall"
            variant="filled"
            density="compact"
            :disabled="isZeitauswahlSpitzenstunde"
            @mouseover="hoverSelectZeitintervall = true"
            @mouseleave="hoverSelectZeitintervall = false"
          />
        </v-col>
        <v-spacer />
        <v-col cols="4">
          <v-card variant="flat">
            {{ helpTextZeitintervall }}
          </v-card>
        </v-col>
      </v-row>
    </v-expansion-panel-text>
  </v-expansion-panel>
</template>

<script setup lang="ts">
import type KeyVal from "@/types/common/KeyVal";
import type LadeZaehlung from "@/types/zaehlung/LadeZaehlung";
import type Options from "@/types/zaehlung/Options";

import { isEmpty, isNil } from "lodash";
import { computed, ref, watch } from "vue";

import { Zaehldauer, Zeitblock } from "@/api/client";
import PanelHeader from "@/components/common/PanelHeader.vue";
import { useZaehlstelleStore } from "@/store/ZaehlstelleStore";
import { ZaehldatenIntervallToSelect } from "@/types/enum/ZaehldatenIntervallExtension";
import Zeitauswahl from "@/types/enum/Zeitauswahl";
import {
  zeitblockInfo,
  zeitblockOrder,
  zeitblockStuendlichInfo,
} from "@/types/enum/ZeitblockText";
import { useEnumUtils } from "@/util/EnumUtils";
import { useZaehlstelleUtils } from "@/util/ZaehlstelleUtils";

const chosenOptionsCopy = defineModel<Options>({
  required: true,
});

const zaehlstelleStore = useZaehlstelleStore();
const zaehlstelleUtils = useZaehlstelleUtils();
const enumUtils = useEnumUtils();

// Zeitauswahl
const hoverTageswert = ref(false);
const hoverBlock = ref(false);
const hoverStunde = ref(false);
const hoverSpitzenstundeKfz = ref(false);
const hoverSpitzenstundeRad = ref(false);
const hoverSpitzenstundeFuss = ref(false);

const hoverSelectBlockOrSpitzenstunde = ref(false);
const hoverSelectStunde = ref(false);

// Zeitintervall
const hoverSelectZeitintervall = ref(false);

const activeZaehlung = computed<LadeZaehlung>(() => {
  return zaehlstelleStore.getAktiveZaehlung;
});

const isZeitauswahlSpitzenstundeOrBlock = computed(() => {
  return (
    chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.BLOCK ||
    isZeitauswahlSpitzenstunde.value
  );
});

const isZeitauswahlStunde = computed(() => {
  return chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.STUNDE;
});

const isZeitauswahlSpitzenstunde = computed(() => {
  return (
    chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.SPITZENSTUNDE_KFZ ||
    chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.SPITZENSTUNDE_RAD ||
    chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.SPITZENSTUNDE_FUSS
  );
});

const helpTextZeitauswahl = computed(() => {
  if (hoverTageswert.value) {
    return "";
  }
  if (hoverBlock.value) {
    return "";
  }
  if (hoverStunde.value) {
    return "";
  }
  if (hoverSpitzenstundeKfz.value) {
    return "Stunde der höchsten Belastung des Kraftfahrzeugverkehrs an einem Knoten (gleitend).";
  }
  if (hoverSpitzenstundeRad.value) {
    return "Stunde der höchsten Belastung des Radverkehrs an einem Knoten (gleitend).";
  }
  if (hoverSpitzenstundeFuss.value) {
    return "Stunde der höchsten Belastung des Fußverkehrs an einem Knoten (gleitend).";
  }
  if (hoverSelectBlockOrSpitzenstunde.value) {
    return "";
  }
  if (hoverSelectStunde.value) {
    return "";
  }
  return "";
});

const helpTextZeitintervall = computed(() => {
  if (hoverSelectZeitintervall.value) {
    return "";
  }
  return "";
});

/**
 * Lädt - abhängig von der aktuellen Zählung - die Labels und Werte für das Zeitblock Select Control
 * Wurde bei der Zeitauswahl die Option Spitzenstunde gewählt, so wird der Zeitblock 0-24 Uhr an
 * den Array der Zeitblöcke angehangen.
 */
const zeitblockValues = computed<Array<KeyVal>>(() => {
  const result = new Array<KeyVal>();
  // die möglichen Blöcke aus der Zählung
  const blocks = Array.from(activeZaehlung.value.zeitauswahl.blocks);

  if (blocks.length > 0) {
    // Select Control mit den entsprechenden text/value Werten füllen
    blocks.forEach((block) => {
      const zb = enumUtils.toZeitblock(block);
      const kv = zb ? zeitblockInfo.get(zb) : null;
      if (kv) {
        result.push(kv);
      }
    });
    // Block 0-24 bei Zeitauswahl Spitzenstunde hinzufügen falls kein Zeitblock Zb0619 oder Zb0622 existiert.
    if (
      isZeitauswahlSpitzenstunde.value &&
      !result.some(
        (keyVal) => keyVal === zeitblockInfo.get(Zeitblock.Zb0619)
      ) &&
      !result.some((keyVal) => keyVal === zeitblockInfo.get(Zeitblock.Zb0622))
    ) {
      if (activeZaehlung.value.zaehldauer === Zaehldauer.Sonstige) {
        if (!isEmpty(result)) {
          const zeitBlockMaximal: KeyVal = {} as KeyVal;
          zeitBlockMaximal.value = Zeitblock.Zb0024;
          zeitBlockMaximal.title = "maximal";
          result.push(zeitBlockMaximal);
        } else {
          chosenOptionsCopy.value.zeitblock = Zeitblock.Zb0024;
        }
      } else {
        result.push(zeitblockInfo.get(Zeitblock.Zb0024) as KeyVal);
      }
    }
  }
  return result;
});

const isZeitblockValuesEmpty = computed<boolean>(() => {
  return isEmpty(zeitblockValues.value);
});

/**
 * Lädt - abhängig von der aktuellen Zählung - die Labels und Werte für das Stunden Select Control
 */
const stuendlichValues = computed<Array<KeyVal>>(() => {
  const result = new Array<KeyVal>();
  // die möglichen Stunden aus der Zählung
  const hrs = Array.from(activeZaehlung.value.zeitauswahl.hours);

  if (hrs.length > 0) {
    // Select Control mit den entsprechenden text/value Werten füllen
    hrs.forEach((h) => {
      const kv = zeitblockStuendlichInfo.get(h);
      if (kv) {
        result.push(kv);
      }
    });
  }
  return result;
});

/**
 * Gibt die ZaehldatenIntervalle zurück welche für den Intervall Select zur Anzeige relevant sind.
 */
const zaehldatenIntervalle = computed<Array<KeyVal>>(() => {
  return ZaehldatenIntervallToSelect;
});

const isTeilzaehlung = computed(() => {
  return activeZaehlung.value.zaehldauer !== Zaehldauer.Dauer24Stunden;
});

/**
 * Ist {@link true}, wenn die Zählung die Zähldauer "Sonderzähldauer" bzw. Zaehldauer.Sonstige hat.
 */
const isSonderzaehldauer = computed(() => {
  return activeZaehlung.value.zaehldauer === Zaehldauer.Sonstige;
});

/**
 * Ist {@link true}, wenn im Filtermenü als einzige Verkehrsart "Fußverkehr" ausgewählt ist.
 */
const isOnlyFussverkehrSelected = computed(() => {
  return (
    chosenOptionsCopy.value.fussverkehr &&
    !(
      chosenOptionsCopy.value.kraftfahrzeugverkehr ||
      chosenOptionsCopy.value.schwerverkehr ||
      chosenOptionsCopy.value.gueterverkehr ||
      chosenOptionsCopy.value.radverkehr ||
      chosenOptionsCopy.value.schwerverkehrsanteilProzent ||
      chosenOptionsCopy.value.gueterverkehrsanteilProzent
    )
  );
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

watch(
  () => chosenOptionsCopy.value,
  () => {
    adaptOptionsUpdate();
  },
  { deep: true }
);

/**
 * Wechselt zurück auf Tageswert, wenn neben/statt Fussverkehr noch andere Verkehrsarten ausgewählt werden,
 * für die ein Tageswert vorhanden ist.
 */
watch(isOnlyFussverkehrSelected, (isOnlyFuss, wasOnlyFuss) => {
  if (
    wasOnlyFuss &&
    !isOnlyFuss &&
    (chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.BLOCK ||
      chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.STUNDE) &&
    isTeilzaehlung.value &&
    ((isSonderzaehldauer.value && isSonderzaehldauerKurzzeitzaehlung.value) ||
      !isSonderzaehldauer.value)
  ) {
    chosenOptionsCopy.value.zeitauswahl = Zeitauswahl.TAGESWERT;
    chosenOptionsCopy.value.zeitblock = Zeitblock.Zb0024;
  }
});

/**
 * Passt die Controls anhand ihrer Abhängigkeiten zu anderen Optionen an.
 */
function adaptOptionsUpdate() {
  if (
    (isOnlyFussverkehrSelected.value ||
      (isSonderzaehldauer.value &&
        !isSonderzaehldauerKurzzeitzaehlung.value)) &&
    chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.TAGESWERT &&
    isTeilzaehlung.value
  ) {
    const zbMax = zeitblockOrder.find((zb) =>
      zeitblockValues.value.some((zbv) => zbv.value === zb)
    );
    if (zbMax) {
      // Zeitblock verfügbar --> Zeitblock setzen
      chosenOptionsCopy.value.zeitauswahl = Zeitauswahl.BLOCK;
      chosenOptionsCopy.value.zeitblock = zbMax;
    } else {
      // Kein Zeitblock verfügbar --> Erste verfügbare Stunde setzen
      const firstHour = Array.from(
        activeZaehlung.value.zeitauswahl?.hours ?? []
      )[0];
      if (!isNil(firstHour)) {
        chosenOptionsCopy.value.zeitauswahl = Zeitauswahl.STUNDE;
        chosenOptionsCopy.value.zeitblock = firstHour;
      }
    }
  }
}

/**
 * Wird der Tageswert gewählt, so gibt es kein Dropdown Menü, da die Ansicht dann immer
 * über den kompletten Tag geht. Deshalb muss hier auf das "Change" event der Checkbox
 * Gruppe gelauscht werden.
 */
function zeitauswahlChanged() {
  if (chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.TAGESWERT) {
    chosenOptionsCopy.value.zeitblock = Zeitblock.Zb0024;
  }
  // Der erste Eintrag wird als ausgewählt gesetzt
  if (
    isZeitauswahlSpitzenstundeOrBlock.value &&
    zeitblockValues.value.length > 0
  ) {
    const zeitblock = enumUtils.toZeitblock(zeitblockValues.value[0]?.value);
    if (zeitblock) {
      chosenOptionsCopy.value.zeitblock = zeitblock;
    }
  }
  //Der erste Eintrag wird als ausgewählt gesetzt
  if (
    chosenOptionsCopy.value.zeitauswahl === Zeitauswahl.STUNDE &&
    stuendlichValues.value.length > 0
  ) {
    const zs = enumUtils.toZeitblock(stuendlichValues.value[0].value);
    if (zs) {
      chosenOptionsCopy.value.zeitblock = zs;
    }
  }
}

/**
 * Überprüft, ob eine Verkehrsart bei der Zählung erfasst wurde.
 * Wenn nicht, so wird die dazugehörige Checkbox deaktiviert.
 */
function isTypeDisabled(type: string): boolean {
  return zaehlstelleUtils.isTypeDisabled(type, activeZaehlung.value);
}
</script>
