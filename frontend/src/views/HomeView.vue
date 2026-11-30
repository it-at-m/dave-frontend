<template>
  <v-main class="dave-default">
    <zaehlstelle-map
      ref="map"
      height="100%"
      width="100%"
      :zoom="configurationStore.getTenantConfiguration.mapConfiguration.zoom"
    />

    <v-speed-dial
      v-model="speedDialOpen"
      location="top"
    >
      <template #activator="{ props: activatorProps }">
        <v-btn
          v-bind="activatorProps"
          key="speedDial"
          v-tooltip:start="'Exportfunktionen'"
          :color="speedDialColor"
          :icon="speedDialOpen ? 'mdi-close-thick' : 'mdi-plus-thick'"
          size="large"
          density="default"
          elevation="6"
          location="bottom end"
          position="absolute"
          class="mr-4 mb-4"
          style="z-index: 400"
          :data-x="activatorProps"
          :loading="creatingPicture || printingSearchResult"
        />
      </template>
      <v-btn
        key="printSearchResult"
        v-tooltip:start="'Suchergebnis als CSV herunterladen'"
        icon="mdi-file-delimited"
        color="secondary"
        size="small"
        density="default"
        @click="printSearchResult"
      />
      <v-btn
        key="takePicture"
        v-tooltip:start="'Karte dem PDF Report hinzufügen'"
        icon="mdi-camera"
        color="secondary"
        size="small"
        density="default"
        @click="takePicture"
      />
    </v-speed-dial>
  </v-main>
</template>

<script lang="ts" setup>
import type {
  ErhebungsstelleKarteDTO,
  ErhebungsstelleTooltipDTO,
  MessstelleKarteDTO,
  MessstelleTooltipDTO,
  ZaehlstelleKarteDTO,
  ZaehlstelleTooltipDTO,
} from "@/api/client";

import html2canvas from "html2canvas";
import { computed, onMounted, ref } from "vue";

import ZaehlstelleMap from "@/components/map/ZaehlstelleMap.vue";
import { useConfigurationStore } from "@/store/ConfigurationStore";
import { usePdfReportStore } from "@/store/PdfReportStore";
import { useSearchStore } from "@/store/SearchStore";
import { useSnackbarStore } from "@/store/SnackbarStore";
import { useStadtbezirkStore } from "@/store/StadtbezirkStore";
import { messstelleStatusText } from "@/types/enum/MessstelleStatus";
import { useAssetUtil } from "@/util/AssetUtil";
import { useDownloadUtils } from "@/util/DownloadUtils";

const pdfReportStore = usePdfReportStore();
const searchStore = useSearchStore();
const snackbarStore = useSnackbarStore();
const downloadUtils = useDownloadUtils();
const configurationStore = useConfigurationStore();
const map = ref<InstanceType<typeof ZaehlstelleMap> | null>();
const speedDialOpen = ref(false);
const creatingPicture = ref(false);
const printingSearchResult = ref(false);
const assetUtil = useAssetUtil();
const stadtbezirkStore = useStadtbezirkStore();

onMounted(() => {
  window.scrollTo(0, 0);
});

function takePicture() {
  if (map.value != null) {
    creatingPicture.value = true;
    html2canvas(map.value.$el, { useCORS: true })
      .then((canvas) => {
        const image = assetUtil.createImageAsset(
          "Hauptkarte",
          canvas.toDataURL("image/jpeg")
        );
        image.width = 100;
        pdfReportStore.addAsset(image);
        snackbarStore.showSuccess(
          `Die Karte wurde dem PDF Report hinzugefügt.`
        );
      })
      .catch(() => {
        snackbarStore.showError(
          `Die Karte konnte dem PDF Report nicht hinzugefügt werden.`
        );
      })
      .finally(() => {
        creatingPicture.value = false;
      });
  }
}

/**
 * Erzeugt aus dem Suchergebnis eine CSV-Datei und
 * bietet diese als Download an
 */
function printSearchResult(): void {
  printingSearchResult.value = true;
  const searchResult: Array<ErhebungsstelleKarteDTO> = getSearchResult.value;
  const searchQuery: string = getSearchQuery.value;

  const zaehlstellenResult = [...searchResult].filter(
    (value: ErhebungsstelleKarteDTO) => value.type === "zaehlstelle"
  ) as Array<ZaehlstelleKarteDTO>;

  const messstellenResult = [...searchResult].filter(
    (value: ErhebungsstelleKarteDTO) => value.type === "messstelle"
  ) as Array<MessstelleKarteDTO>;

  if (zaehlstellenResult.length > 0) {
    printZaehlstellenOfSearchResult(zaehlstellenResult, searchQuery);
  }
  if (messstellenResult.length > 0) {
    printMessstellenOfSearchResult(messstellenResult, searchQuery);
  }

  printingSearchResult.value = false;
}

function printMessstellenOfSearchResult(
  searchResult: Array<MessstelleKarteDTO>,
  searchQuery: string
): void {
  let filenamePrefix = "Alle_Messstellen";
  if (searchQuery && searchQuery.trim() !== "") {
    filenamePrefix = `Messstellen_${searchQuery.replace(/\s/g, "_")}`;
  }
  const filename = `${filenamePrefix}_Suchergebnis.csv`;

  const searchResultAsCsvString: Array<string> = [];
  // Suchbegriff hinzufügen
  searchResultAsCsvString.push(`Suchbegriff: ${searchQuery}`);
  // Headerzeile hinzufügen
  searchResultAsCsvString.push(
    "ID Messstelle;Längengrad;Breitengrad;Stadtbezirksnummer;Stadtbezirk;Standort MS;Status;Datum Aufbau;Datum Abbau;Letzter plausibler Messtag"
  );

  // Baut für jede Zählstelle auf der karte eine eigene Zeile in der CSV zusammen
  searchResult.forEach((element: MessstelleKarteDTO) => {
    const tooltip: ErhebungsstelleTooltipDTO = element.tooltip;
    const elementAsCsvString: Array<string> = [];
    elementAsCsvString.push((tooltip as MessstelleTooltipDTO).mstId);
    elementAsCsvString.push(`${element.longitude}`);
    elementAsCsvString.push(`${element.latitude}`);
    elementAsCsvString.push(`${tooltip.stadtbezirknummer ?? "keine Angabe"}`);
    elementAsCsvString.push(
      tooltip.stadtbezirknummer
        ? (stadtbezirkStore.getStadtbezirkName(tooltip.stadtbezirknummer) ??
            "nicht gefunden")
        : "keine Angabe"
    );
    elementAsCsvString.push((tooltip as MessstelleTooltipDTO).standort);
    const statusAsText = messstelleStatusText.get(element.status);
    if (statusAsText) {
      elementAsCsvString.push(statusAsText);
    } else {
      elementAsCsvString.push(element.status);
    }
    elementAsCsvString.push(
      (tooltip as MessstelleTooltipDTO).realisierungsdatum
    );
    elementAsCsvString.push((tooltip as MessstelleTooltipDTO).abbaudatum);
    elementAsCsvString.push(
      (tooltip as MessstelleTooltipDTO).datumLetztePlausibleMessung
    );
    searchResultAsCsvString.push(elementAsCsvString.join(";"));
  });
  downloadUtils.downloadCsv(searchResultAsCsvString.join("\n"), filename);
}

function printZaehlstellenOfSearchResult(
  searchResult: Array<ZaehlstelleKarteDTO>,
  searchQuery: string
): void {
  let filenamePrefix = "Alle_Zaehlstellen";
  if (searchQuery && searchQuery.trim() !== "") {
    filenamePrefix = `Zaehlstellen_${searchQuery.replace(/\s/g, "_")}`;
  }
  const filename = `${filenamePrefix}_Suchergebnis.csv`;

  const searchResultAsCsvString: Array<string> = [];
  // Suchbegriff hinzufügen
  searchResultAsCsvString.push(`Suchbegriff: ${searchQuery}`);
  // Headerzeile hinzufügen
  searchResultAsCsvString.push(
    "Zählstellennummer;Längengrad;Breitengrad;Stadtbezirksnummer;Stadtbezirk;Kreuzungsname;Anzahl der Zählungen;Datum der letzten Zählung"
  );

  // Baut für jede Zählstelle auf der karte eine eigene Zeile in der CSV zusammen
  searchResult.forEach((element: ZaehlstelleKarteDTO) => {
    const tooltip: ErhebungsstelleTooltipDTO = element.tooltip;
    const elementAsCsvString: Array<string> = [];
    elementAsCsvString.push(
      (tooltip as ZaehlstelleTooltipDTO).zaehlstellennnummer
    );
    elementAsCsvString.push(element.longitude.toString());
    elementAsCsvString.push(element.latitude.toString());
    elementAsCsvString.push(`${tooltip.stadtbezirknummer ?? "keine Angabe"}`);
    elementAsCsvString.push(
      tooltip.stadtbezirknummer
        ? (stadtbezirkStore.getStadtbezirkName(tooltip.stadtbezirknummer) ??
            "nicht gefunden")
        : "keine Angabe"
    );
    elementAsCsvString.push((tooltip as ZaehlstelleTooltipDTO).kreuzungsname);
    elementAsCsvString.push(
      `${(tooltip as ZaehlstelleTooltipDTO).anzahlZaehlungen}`
    );
    elementAsCsvString.push(
      (tooltip as ZaehlstelleTooltipDTO).datumLetzteZaehlung
    );
    searchResultAsCsvString.push(elementAsCsvString.join(";"));
  });
  downloadUtils.downloadCsv(searchResultAsCsvString.join("\n"), filename);
}

const getSearchQuery = computed(() => {
  return searchStore.getLastSearchQuery;
});

const getSearchResult = computed(() => {
  return searchStore.getSearchResult;
});

const speedDialColor = computed(() => {
  return speedDialOpen.value ? "quaternary" : "secondary";
});
</script>
