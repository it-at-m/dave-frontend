<template>
  <v-app>
    <the-snackbar />

    <v-app-bar
      color="primary"
      height="50"
      class="px-4"
    >
      <v-row align="center">
        <v-col
          cols="3"
          class="d-flex align-center justify-start"
        >
          <router-link
            to="/"
            style="text-decoration: none"
            @click="resetMapAndSearch"
          >
            <v-toolbar-title class="text-white font-weight-medium">
              <span class="font-weight-medium">DAVe</span>
              <span class="font-weight-thin">
                |
                {{
                  configurationStore.getTenantConfiguration.datenportalHeader
                }}</span
              >
            </v-toolbar-title>
          </router-link>
        </v-col>
        <v-spacer />
        <v-col
          cols="4"
          class="d-flex align-center justify-center"
        >
          <search-and-filter-dialog />
        </v-col>
        <v-spacer />
        <v-col
          cols="3"
          class="d-flex align-center justify-end"
        >
          <v-btn
            v-if="showGesamtauswertung"
            v-tooltip:bottom="'Gesamtauswertungen'"
            density="compact"
            icon="mdi-clipboard-pulse-outline"
            class="mr-3"
            to="/auswertung"
          />
          <v-btn
            v-tooltip:bottom="'PDF-Report'"
            density="compact"
            class="mr-3"
            icon="mdi-file-chart"
            to="/pdfreport"
          />
          <visit-history />
          <info-message />
          <v-btn
            v-tooltip:bottom="'Anwenderhandbuch'"
            class="mr-3"
            density="compact"
            icon="mdi-clippy"
            @click="navigateToHandbuch"
          />
          <span> {{ loggedInUser }} </span>
        </v-col>
      </v-row>
    </v-app-bar>

    <router-view
      v-slot="{ Component }"
      :key="route.fullPath"
    >
      <v-fade-transition mode="out-in">
        <component :is="Component" />
      </v-fade-transition>
    </router-view>
  </v-app>
</template>

<script setup lang="ts">
import type {
  ConfigurationDTO,
  GebietseinheitenDTO,
  MessstelleAuswertungDTO,
  OptionsmenueSettingsDTO,
} from "@/api/client";

import { ref } from "vue";
import { useRoute } from "vue-router";

import goldTrophy from "@/../public/easteregg/trophy-outline-gold.svg";
import silverTrophy from "@/../public/easteregg/trophy-outline-silver.svg";
import ConfigurationService from "@/api/service/ConfigurationService";
import MessstelleAuswertungService from "@/api/service/MessstelleAuswertungService";
import OptionsmenueSettingsService from "@/api/service/OptionsmenueSettingsService";
import SsoUserInfoService from "@/api/service/SsoUserInfoService";
import StadtbezirkService from "@/api/service/StadtbezirkService";
import VersionInfoService from "@/api/service/VersionInfoService";
import InfoMessage from "@/components/app/InfoMessage.vue";
import VisitHistory from "@/components/app/VisitHistory.vue";
import TheSnackbar from "@/components/common/TheSnackbar.vue";
import SearchAndFilterDialog from "@/components/search/SearchAndFilterDialog.vue";
import { useConfigurationStore } from "@/store/ConfigurationStore";
import { useGesamtauswertungStore } from "@/store/GesamtauswertungStore";
import { useMapOptionsStore } from "@/store/MapOptionsStore";
import { useOptionsmenueSettingsStore } from "@/store/OptionsmenueSettingsStore";
import { useSearchStore } from "@/store/SearchStore";
import { useSnackbarStore } from "@/store/SnackbarStore";
import { useStadtbezirkStore } from "@/store/StadtbezirkStore";
import { useUserStore } from "@/store/UserStore";
import SsoUserInfoResponse from "@/types/app/SsoUserInfoResponse";
import VersionInfoResponse from "@/types/app/VersionInfoResponse";

const URL_HANDBUCH_LINK =
  "https://it-at-m.github.io/dave/de/DAVe_Anwenderhandbuch_Datenportal.pdf";

const loggedInUser = ref("no-security");
const backendVersion = ref("");
const frontendVersion = ref("");
const showGesamtauswertung = ref(false);

const snackbarStore = useSnackbarStore();
const userStore = useUserStore();
const searchStore = useSearchStore();
const optionsmenueSettingsStore = useOptionsmenueSettingsStore();
const mapOptionsStore = useMapOptionsStore();
const configurationStore = useConfigurationStore();
const gesamtauswertungStore = useGesamtauswertungStore();
const stadtbezirkStore = useStadtbezirkStore();
const route = useRoute();

created();

function created() {
  SsoUserInfoService.getUserInfo()
    .then((ssoUserInfoResponse: SsoUserInfoResponse) => {
      userStore.setSsoUserInfoResponse(ssoUserInfoResponse);
      loggedInUser.value = userStore.getName;
    })
    .catch((error) => {
      snackbarStore.showApiError(error);
      return false;
    });
  VersionInfoService.getFrontendInfo()
    .then((frontendInfoResponse: VersionInfoResponse) => {
      frontendVersion.value = frontendInfoResponse.application.version;
    })
    .catch(() => {
      frontendVersion.value = "error";
    });
  VersionInfoService.getBackendInfo()
    .then((backendInfoResponse: VersionInfoResponse) => {
      backendVersion.value = backendInfoResponse.application.version;
    })
    .catch(() => {
      backendVersion.value = "error";
    });
  OptionsmenueSettingsService.getAllOptionsmenueSettingsForMessstellen().then(
    (optionsmenueSettings: Array<OptionsmenueSettingsDTO>) => {
      optionsmenueSettingsStore.setOptionsmenueSettingsByIntervallAndFahrzeugklasse(
        optionsmenueSettings
      );
    }
  );
  ConfigurationService.getConfiguration().then(
    (configuration: ConfigurationDTO) => {
      configurationStore.setConfiguration(configuration);
    }
  );
  StadtbezirkService.getGebietseinheiten().then(
    (gebietseinheiten: GebietseinheitenDTO) => {
      stadtbezirkStore.setGebietseinheiten(gebietseinheiten);
    }
  );
  MessstelleAuswertungService.getAllVisibleMessstellen().then(
    (messstellen: Array<MessstelleAuswertungDTO>) => {
      showGesamtauswertung.value = messstellen.length > 0;
    }
  );
  window.addEventListener("keypress", shortCuts);
}

function navigateToHandbuch() {
  window.open(URL_HANDBUCH_LINK);
}

// Easter Egg
const easterEgg = ref<Array<string>>([]);
const easterEggReq = ref<Array<string>>(["B", "o", "u", "l", "e"]);
function shortCuts(event: KeyboardEvent) {
  const location = window.location.host;
  if (location.includes("localhost") || location.includes("muenchen")) {
    if (easterEggReq.value.includes(event.key)) {
      easterEgg.value.push(event.key);
      if (
        easterEgg.value.length === easterEggReq.value.length &&
        easterEgg.value.join() === easterEggReq.value.join()
      ) {
        const split = loggedInUser.value.split(" ");
        if (
          split.length === 2 &&
          split[0].startsWith("R") &&
          split[1].startsWith("B")
        ) {
          window.open(goldTrophy, "Image", "width=700,height=700");
        } else {
          window.open(silverTrophy, "Image", "width=700,height=700");
        }
        easterEgg.value = [];
      }
    } else {
      easterEgg.value = [];
    }
  }
}

function resetMapAndSearch() {
  mapOptionsStore.resetMapOptions();
  searchStore.resetSearchAndFilterOptions();
  searchStore.resetAndTriggerSearch();
  gesamtauswertungStore.resetStore();
}
</script>

<style>
/* Alle Hinweise werden nun rot eingefärbt */
.v-messages {
  color: #e57373 !important;
  padding-bottom: 5px;
}

.dave-default {
  --app-bar-height: 50px;
  width: 100%;
  height: 100%;
  /* Um auf der Y-Achse direkt unter der App Bar zu liegen */
  padding-top: var(--app-bar-height);
  position: fixed;
}
</style>
