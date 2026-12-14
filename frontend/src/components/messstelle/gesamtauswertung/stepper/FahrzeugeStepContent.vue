<template>
  <div>
    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <strong>Verkehrsarten</strong>
      </v-col>
      <v-col cols="6">
        <v-btn
          class="text-none"
          density="compact"
          :disabled="
            isTypeDisabled(Fahrzeug.Kfz) && isTypeDisabled(Fahrzeug.Rad)
          "
          :text="labelSelectOrDeselectAllVerkehrsarten"
          @click="selectOrDeselectAllVerkehrsarten()"
        />
      </v-col>
    </v-row>
    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.kraftfahrzeugverkehr"
          label="Kraftfahrzeugverkehr (KFZ)"
          :disabled="isTypeDisabled(Fahrzeug.Kfz)"
          hide-details
          density="compact"
        />
      </v-col>
      <v-spacer />
    </v-row>
    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.schwerverkehr"
          label="Schwerverkehr (SV)"
          :disabled="isTypeDisabled(Fahrzeug.Sv)"
          hide-details
          density="compact"
        />
      </v-col>
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.schwerverkehrsanteilProzent"
          label="Schwerverkehrsanteil [%]"
          :disabled="isTypeDisabled(Fahrzeug.SvP)"
          hide-details
          density="compact"
        />
      </v-col>
    </v-row>
    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.gueterverkehr"
          label="Güterverkehr (GV)"
          :disabled="isTypeDisabled(Fahrzeug.Gv)"
          hide-details
          density="compact"
        />
      </v-col>
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.gueterverkehrsanteilProzent"
          label="Güterverkehrsanteil [%]"
          :disabled="isTypeDisabled(Fahrzeug.GvP)"
          hide-details
          density="compact"
        />
      </v-col>
    </v-row>
    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.radverkehr"
          label="Radverkehr (Rad)"
          :disabled="isTypeDisabled(Fahrzeug.Rad)"
          hide-details
          density="compact"
        />
      </v-col>
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.fussverkehr"
          label="Fußgänger (Fuß)"
          :disabled="isTypeDisabled(Fahrzeug.Fuss)"
          hide-details
          density="compact"
        />
      </v-col>
    </v-row>

    <v-divider class="my-2" />

    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <strong>Fahrzeugkategorien</strong>
      </v-col>
      <v-col cols="6">
        <v-btn
          class="text-none"
          density="compact"
          :disabled="isTypeDisabled(Fahrzeug.Kfz)"
          :text="labelSelectOrDeselectAll"
          @click="selectOrDeselectAll()"
        />
      </v-col>
    </v-row>
    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.personenkraftwagen"
          label="Personenkraftwagen (Pkw)"
          :disabled="isTypeDisabled(Fahrzeug.Pkw)"
          hide-details
          density="compact"
        />
      </v-col>
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.lastzuege"
          label="Lastzüge (Lz)"
          :disabled="isTypeDisabled(Fahrzeug.Lz)"
          hide-details
          density="compact"
        />
      </v-col>
    </v-row>
    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.lieferwagen"
          label="Lieferwagen (Lfw)"
          :disabled="isTypeDisabled(Fahrzeug.Lfw)"
          hide-details
          density="compact"
        />
      </v-col>
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.busse"
          label="Busse"
          :disabled="isTypeDisabled(Fahrzeug.Bus)"
          hide-details
          density="compact"
        />
      </v-col>
    </v-row>
    <v-row
      align="start"
      justify="center"
      dense
      class="my-0"
      no-gutters
    >
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.lastkraftwagen"
          label="Lastkraftwagen (Lkw)"
          :disabled="isTypeDisabled(Fahrzeug.Lkw)"
          hide-details
          density="compact"
        />
      </v-col>
      <v-col cols="6">
        <v-checkbox
          v-model="auswertungOptions.fahrzeuge.kraftraeder"
          label="Krafträder (Krad)"
          :disabled="isTypeDisabled(Fahrzeug.Krad)"
          hide-details
          density="compact"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import type MessstelleAuswertungOptions from "@/types/messstelle/auswertung/MessstelleAuswertungOptions";

import { computed, onMounted, ref } from "vue";

import { Fahrzeug } from "@/api/client";

const auswertungOptions = defineModel<MessstelleAuswertungOptions>({
  required: true,
});

const selectOrDeselectAllVerkehrsartenVmodel = ref(false);
const selectOrDeselectAllVmodel = ref(false);

onMounted(() => {
  calculateSelectOrDeselectVerkehrsarten();
  calculateSelectOrDeselect();
});

const labelSelectOrDeselectAllVerkehrsarten = computed(() => {
  return selectOrDeselectAllVerkehrsartenVmodel.value
    ? "Alles abwählen"
    : "Alles auswählen";
});

const labelSelectOrDeselectAll = computed(() => {
  return selectOrDeselectAllVmodel.value ? "Alles abwählen" : "Alles auswählen";
});

function calculateSelectOrDeselectVerkehrsarten(): void {
  let counter = 0;
  let maxSelectable = 0;
  if (isTypeEnabled(Fahrzeug.Kfz)) {
    if (auswertungOptions.value.fahrzeuge.kraftfahrzeugverkehr) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Sv)) {
    if (auswertungOptions.value.fahrzeuge.schwerverkehr) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Gv)) {
    if (auswertungOptions.value.fahrzeuge.gueterverkehr) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.SvP)) {
    if (auswertungOptions.value.fahrzeuge.schwerverkehrsanteilProzent) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.GvP)) {
    if (auswertungOptions.value.fahrzeuge.gueterverkehrsanteilProzent) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Rad)) {
    if (auswertungOptions.value.fahrzeuge.radverkehr) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Fuss)) {
    if (auswertungOptions.value.fahrzeuge.fussverkehr) {
      counter++;
    }
    maxSelectable++;
  }
  // counter > maxSelectable/2 => abwählen
  // sonst => auswählen
  selectOrDeselectAllVerkehrsartenVmodel.value = counter > maxSelectable / 2;
}

function calculateSelectOrDeselect() {
  let counter = 0;
  let maxSelectable = 0;
  if (isTypeEnabled(Fahrzeug.Pkw)) {
    if (auswertungOptions.value.fahrzeuge.personenkraftwagen) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Lkw)) {
    if (auswertungOptions.value.fahrzeuge.lastkraftwagen) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Lz)) {
    if (auswertungOptions.value.fahrzeuge.lastzuege) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Bus)) {
    if (auswertungOptions.value.fahrzeuge.busse) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Krad)) {
    if (auswertungOptions.value.fahrzeuge.kraftraeder) {
      counter++;
    }
    maxSelectable++;
  }
  if (isTypeEnabled(Fahrzeug.Lfw)) {
    if (auswertungOptions.value.fahrzeuge.lieferwagen) {
      counter++;
    }
    maxSelectable++;
  }
  // counter > maxSelectable/2 => abwählen
  // sonst => auswählen
  selectOrDeselectAllVmodel.value = counter > maxSelectable / 2;
}

function selectOrDeselectAllVerkehrsarten(): void {
  selectOrDeselectAllVerkehrsartenVmodel.value =
    !selectOrDeselectAllVerkehrsartenVmodel.value;
  if (isTypeEnabled(Fahrzeug.Kfz)) {
    auswertungOptions.value.fahrzeuge.kraftfahrzeugverkehr =
      selectOrDeselectAllVerkehrsartenVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Sv)) {
    auswertungOptions.value.fahrzeuge.schwerverkehr =
      selectOrDeselectAllVerkehrsartenVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Gv)) {
    auswertungOptions.value.fahrzeuge.gueterverkehr =
      selectOrDeselectAllVerkehrsartenVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.SvP)) {
    auswertungOptions.value.fahrzeuge.schwerverkehrsanteilProzent =
      selectOrDeselectAllVerkehrsartenVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.GvP)) {
    auswertungOptions.value.fahrzeuge.gueterverkehrsanteilProzent =
      selectOrDeselectAllVerkehrsartenVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Rad)) {
    auswertungOptions.value.fahrzeuge.radverkehr =
      selectOrDeselectAllVerkehrsartenVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Fuss)) {
    auswertungOptions.value.fahrzeuge.fussverkehr =
      selectOrDeselectAllVerkehrsartenVmodel.value;
  }
}

function selectOrDeselectAll(): void {
  selectOrDeselectAllVmodel.value = !selectOrDeselectAllVmodel.value;
  if (isTypeEnabled(Fahrzeug.Pkw)) {
    auswertungOptions.value.fahrzeuge.personenkraftwagen =
      selectOrDeselectAllVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Lkw)) {
    auswertungOptions.value.fahrzeuge.lastkraftwagen =
      selectOrDeselectAllVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Lz)) {
    auswertungOptions.value.fahrzeuge.lastzuege =
      selectOrDeselectAllVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Bus)) {
    auswertungOptions.value.fahrzeuge.busse = selectOrDeselectAllVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Krad)) {
    auswertungOptions.value.fahrzeuge.kraftraeder =
      selectOrDeselectAllVmodel.value;
  }
  if (isTypeEnabled(Fahrzeug.Lfw)) {
    auswertungOptions.value.fahrzeuge.lieferwagen =
      selectOrDeselectAllVmodel.value;
  }
}
function isTypeDisabled(type: string): boolean {
  return !isTypeEnabled(type);
}

function isTypeEnabled(type: string): boolean {
  if (type === Fahrzeug.Rad) {
    return auswertungOptions.value.verfuegbareVerkehrsarten.includes(type);
  } else if (type === Fahrzeug.Fuss) {
    return false;
  } else {
    return auswertungOptions.value.verfuegbareVerkehrsarten.includes(
      Fahrzeug.Kfz
    );
  }
}
</script>

<style>
.v-checkbox .v-label {
  /* default is 1rem */
  font-size: 0.9rem;
}
</style>
