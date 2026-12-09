import type { ConfigurationDto } from "@/api/client";

import { defineStore } from "pinia";
import { computed, ref } from "vue";

import DefaultObjectCreator from "@/util/DefaultObjectCreator";

export const useConfigurationStore = defineStore("configurationStore", () => {
  const configuration = ref<ConfigurationDto>(
    DefaultObjectCreator.createDefaultConfigurationDTO()
  );

  const getZaehlstelleConfiguration = computed(
    () => configuration.value.zaehlstelle
  );

  const getTenantConfiguration = computed(() => configuration.value.tenant);

  function setConfiguration(payload: ConfigurationDto) {
    configuration.value = payload;
  }

  return {
    getZaehlstelleConfiguration,
    getTenantConfiguration,
    setConfiguration,
  };
});
